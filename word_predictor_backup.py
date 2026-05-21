"""
word_predictor.py
─────────────────
Segments a word/sentence image into individual characters,
runs each through CNN (digit) or CRNN (letter),
and returns the full predicted word.

Pipeline:
  Image → Preprocess → Find contours → Sort L→R
        → Per-char 28×28 crop → Model predict → Join → Word
"""

import cv2
import numpy as np
from PIL import Image, ImageOps, ImageFilter
import io
import base64


# ── Character segmentation ────────────────────────────────────────────────────

def preprocess_for_segmentation(img: Image.Image) -> np.ndarray:
    """Convert PIL image to binary numpy array ready for contour detection."""
    # Greyscale
    img = img.convert("L")
    arr = np.array(img)

    # Invert if background is light (white bg → black bg)
    if arr.mean() > 127:
        arr = 255 - arr

    # Threshold → binary
    _, binary = cv2.threshold(arr, 40, 255, cv2.THRESH_BINARY)

    # Dilate slightly to connect broken strokes within a character
    kernel = cv2.getStructuringElement(cv2.MORPH_RECT, (3, 3))
    binary = cv2.dilate(binary, kernel, iterations=1)

    return binary


def find_character_boxes(binary: np.ndarray, min_area: int = 50) -> list[tuple]:
    """
    Find bounding boxes of individual characters via contours.
    Returns list of (x, y, w, h) sorted left → right.
    """
    contours, _ = cv2.findContours(binary, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_SIMPLE)

    boxes = []
    for cnt in contours:
        x, y, w, h = cv2.boundingRect(cnt)
        area = w * h
        if area < min_area:
            continue  # skip noise
        boxes.append((x, y, w, h))

    # Sort left → right by x coordinate
    boxes.sort(key=lambda b: b[0])
    return boxes


def merge_close_boxes(boxes: list[tuple], gap_threshold: float = 0.5) -> list[tuple]:
    """
    Merge horizontally overlapping or very close boxes
    (handles characters with multiple strokes like 'i', 'j', '!').
    gap_threshold: fraction of average char width to consider "same character"
    """
    if not boxes:
        return boxes

    avg_w = np.mean([b[2] for b in boxes])
    threshold = avg_w * gap_threshold

    merged = [list(boxes[0])]
    for x, y, w, h in boxes[1:]:
        prev = merged[-1]
        prev_right = prev[0] + prev[2]

        if x - prev_right < threshold:
            # Merge: expand the previous box
            new_x = min(prev[0], x)
            new_y = min(prev[1], y)
            new_right  = max(prev[0] + prev[2], x + w)
            new_bottom = max(prev[1] + prev[3], y + h)
            merged[-1] = [new_x, new_y, new_right - new_x, new_bottom - new_y]
        else:
            merged.append([x, y, w, h])

    return [tuple(b) for b in merged]


def crop_char(gray: np.ndarray, box: tuple, padding: int = 6) -> Image.Image:
    """
    Crop a single character from the grayscale image with padding.
    Returns a PIL Image.
    """
    x, y, w, h = box
    h_img, w_img = gray.shape

    x1 = max(0, x - padding)
    y1 = max(0, y - padding)
    x2 = min(w_img, x + w + padding)
    y2 = min(h_img, y + h + padding)

    crop = gray[y1:y2, x1:x2]
    return Image.fromarray(crop)


def segment_word(img: Image.Image) -> tuple[list[Image.Image], list[tuple], np.ndarray]:
    """
    Full segmentation pipeline.
    Returns:
      - list of cropped character PIL images
      - list of bounding boxes (x, y, w, h)
      - debug image with boxes drawn (BGR numpy array)
    """
    binary = preprocess_for_segmentation(img)
    boxes  = find_character_boxes(binary)
    boxes  = merge_close_boxes(boxes)

    # Grayscale for cropping
    gray = np.array(img.convert("L"))
    if gray.mean() > 127:
        gray = 255 - gray

    char_images = [crop_char(gray, box) for box in boxes]

    # Debug: draw boxes on original image
    debug = cv2.cvtColor(np.array(img.convert("RGB")), cv2.COLOR_RGB2BGR)
    for i, (x, y, w, h) in enumerate(boxes):
        cv2.rectangle(debug, (x-6, y-6), (x+w+6, y+h+6), (0, 220, 100), 2)
        cv2.putText(debug, str(i+1), (x-6, y-10),
                    cv2.FONT_HERSHEY_SIMPLEX, 0.5, (0, 220, 100), 1)

    return char_images, boxes, debug


# ── Single character preprocessing (same as app.py) ──────────────────────────

def preprocess_char(img: Image.Image) -> np.ndarray:
    """Convert a cropped character PIL image → (1,28,28,1) float32."""
    img = img.convert("L")

    arr = np.array(img)
    if arr.mean() > 127:
        img = ImageOps.invert(img)

    bbox = img.getbbox()
    if bbox:
        img = img.crop(bbox)

    img = ImageOps.expand(img, border=int(max(img.size) * 0.2), fill=0)
    img = img.resize((28, 28), Image.LANCZOS)
    img = img.filter(ImageFilter.GaussianBlur(radius=0.5))

    x = np.array(img, dtype="float32") / 255.0
    return x.reshape(1, 28, 28, 1)


# ── Word prediction ───────────────────────────────────────────────────────────

def predict_word(
    img: Image.Image,
    cnn_model,
    crnn_model,
    mnist_classes: list,
    emnist_classes: list,
    mode: str = "auto",         # "digit", "letter", "auto", "mixed"
) -> dict:
    """
    Full word prediction pipeline.

    mode:
      "digit"  → use CNN for every character
      "letter" → use CRNN for every character
      "auto"   → pick whichever model is more confident per character
      "mixed"  → use CNN if result is 0-9, CRNN if A-Z (for alphanumeric words)

    Returns a rich dict with:
      word, characters, boxes, debug_image_b64, char_count
    """
    char_imgs, boxes, debug_img = segment_word(img)

    if not char_imgs:
        return {
            "word":          "",
            "characters":    [],
            "char_count":    0,
            "error":         "No characters detected — try a clearer image",
            "debug_image":   None,
        }

    characters = []

    for i, char_img in enumerate(char_imgs):
        x_char = preprocess_char(char_img)

        if mode == "digit":
            preds  = cnn_model.predict(x_char, verbose=0)[0]
            label  = mnist_classes[preds.argmax()]
            conf   = float(preds.max() * 100)
            model_used = "CNN"

        elif mode == "letter":
            preds  = crnn_model.predict(x_char, verbose=0)[0]
            label  = emnist_classes[preds.argmax()]
            conf   = float(preds.max() * 100)
            model_used = "CRNN"

        else:  # "auto" or "mixed"
            preds_cnn  = cnn_model.predict(x_char, verbose=0)[0]
            preds_crnn = crnn_model.predict(x_char, verbose=0)[0]
            conf_cnn   = float(preds_cnn.max()  * 100)
            conf_crnn  = float(preds_crnn.max() * 100)

            if conf_cnn >= conf_crnn:
                label, conf, model_used = mnist_classes[preds_cnn.argmax()],  conf_cnn,  "CNN"
            else:
                label, conf, model_used = emnist_classes[preds_crnn.argmax()], conf_crnn, "CRNN"

        x, y, w, h = boxes[i]
        characters.append({
            "index":      i,
            "char":       label,
            "confidence": round(conf, 2),
            "model":      model_used,
            "box":        {"x": int(x), "y": int(y), "w": int(w), "h": int(h)},
        })

    word = "".join(c["char"] for c in characters)
    avg_conf = round(float(np.mean([c["confidence"] for c in characters])), 2)

    # Encode debug image to base64
    _, buf = cv2.imencode(".png", debug_img)
    debug_b64 = base64.b64encode(buf.tobytes()).decode()

    return {
        "word":        word,
        "characters":  characters,
        "char_count":  len(characters),
        "avg_conf":    avg_conf,
        "mode":        mode,
        "debug_image": debug_b64,   # base64 PNG with boxes drawn
    }
