"""
Flask Backend — Handwritten Character Recognition
Serves the built React frontend + exposes prediction APIs
"""

import os
import io
import base64
import json
import pickle
import csv
import struct
import numpy as np
from flask import Flask, send_from_directory, request, jsonify, Response
from flask_cors import CORS
from PIL import Image, ImageOps, ImageFilter

import tensorflow as tf
from word_predictor import predict_word, segment_word

# ── App setup ──────────────────────────────────────────────────────────────────
app = Flask(__name__, static_folder="dist", static_url_path="")
CORS(app)  # Allow React dev-server requests during development

MODEL_DIR = os.path.join(os.path.dirname(__file__), "model")

# ── Lazy model loading ─────────────────────────────────────────────────────────
cnn_model    = None
crnn_model   = None
mnist_classes  = None
emnist_classes = None
model_meta     = None


def load_models():
    global cnn_model, crnn_model, mnist_classes, emnist_classes, model_meta

    if cnn_model is not None:
        return  # already loaded

    print("[INFO] Loading CNN model (digits)…")
    cnn_model = tf.keras.models.load_model(
        os.path.join(MODEL_DIR, "mnist_cnn.keras")
    )

    print("[INFO] Loading CRNN model (letters)…")
    crnn_model = tf.keras.models.load_model(
        os.path.join(MODEL_DIR, "emnist_crnn.keras")
    )

    with open(os.path.join(MODEL_DIR, "mnist_classes.pkl"), "rb") as f:
        mnist_classes = pickle.load(f)

    with open(os.path.join(MODEL_DIR, "emnist_classes.pkl"), "rb") as f:
        emnist_classes = pickle.load(f)

    with open(os.path.join(MODEL_DIR, "meta.json")) as f:
        model_meta = json.load(f)

    print(f"[INFO] Models ready — CNN({len(mnist_classes)} classes)  CRNN({len(emnist_classes)} classes)")


# ── Image preprocessing ────────────────────────────────────────────────────────
def preprocess_image(img: Image.Image) -> np.ndarray:
    """Convert any PIL image → (1, 28, 28, 1) float32 ready for either model."""
    img = img.convert("L")

    # Invert if background is white (canvas drawings have white bg)
    if np.array(img).mean() > 127:
        img = ImageOps.invert(img)

    # Tight crop + padding
    bbox = img.getbbox()
    if bbox:
        img = img.crop(bbox)
    img = ImageOps.expand(img, border=int(max(img.size) * 0.15), fill=0)

    img = img.resize((28, 28), Image.LANCZOS)
    img = img.filter(ImageFilter.GaussianBlur(radius=0.5))

    x = np.array(img, dtype="float32") / 255.0
    return x.reshape(1, 28, 28, 1)


def run_prediction(x: np.ndarray, mode: str) -> dict:
    """Run model inference and return top-5 results."""
    if mode == "letter":
        preds  = crnn_model.predict(x, verbose=0)[0]
        labels = emnist_classes
        model_name = "CRNN"
        dataset    = "EMNIST"
        accuracy   = model_meta["crnn"]["accuracy"]
    else:
        preds  = cnn_model.predict(x, verbose=0)[0]
        labels = mnist_classes
        model_name = "CNN"
        dataset    = "MNIST"
        accuracy   = model_meta["cnn"]["accuracy"]

    top5_idx = preds.argsort()[::-1][:5]
    top5 = [
        {"char": labels[i], "conf": float(round(preds[i] * 100, 2))}
        for i in top5_idx
    ]

    return {
        "prediction": top5[0]["char"],
        "confidence": top5[0]["conf"],
        "topFive":    top5,
        "mode":       mode,
        "model":      model_name,
        "dataset":    dataset,
        "accuracy":   accuracy,
    }


# ─────────────────────────────────────────────────────────────────────────────
# API Routes
# ─────────────────────────────────────────────────────────────────────────────

@app.route("/api/predict", methods=["POST"])
def api_predict():
    """
    Predict from a base64-encoded canvas image.
    Body: { "image": "data:image/png;base64,…", "mode": "digit" | "letter" }
    """
    try:
        load_models()
        data  = request.get_json(force=True)
        mode  = data.get("mode", "digit")
        img_b64 = data.get("image", "")

        if not img_b64:
            return jsonify({"error": "No image provided"}), 400

        # Strip data URL prefix if present
        if "," in img_b64:
            img_b64 = img_b64.split(",", 1)[1]

        img_bytes = base64.b64decode(img_b64)
        img = Image.open(io.BytesIO(img_bytes))

        x      = preprocess_image(img)
        result = run_prediction(x, mode)
        return jsonify(result)

    except Exception as e:
        app.logger.exception("Predict error")
        return jsonify({"error": str(e)}), 500


@app.route("/api/predict_upload", methods=["POST"])
def api_predict_upload():
    """
    Predict from uploaded image file(s).
    Form field: file (single) or files[] (multiple)
    Optional form field: mode ("digit" | "letter" | "auto")
    """
    try:
        load_models()
        mode = request.form.get("mode", "auto")

        # Accept single 'file' or multiple 'files[]'
        files = request.files.getlist("files[]") or \
                ([request.files["file"]] if "file" in request.files else [])

        if not files:
            return jsonify({"error": "No files uploaded"}), 400

        results = []
        for f in files:
            img = Image.open(f.stream)
            x   = preprocess_image(img)

            # Auto-detect mode: run both models and pick higher confidence
            if mode == "auto":
                res_digit  = run_prediction(x, "digit")
                res_letter = run_prediction(x, "letter")
                res = res_digit if res_digit["confidence"] >= res_letter["confidence"] else res_letter
            else:
                res = run_prediction(x, mode)

            res["filename"] = f.filename
            results.append(res)

        return jsonify({"results": results, "count": len(results)})

    except Exception as e:
        app.logger.exception("Upload predict error")
        return jsonify({"error": str(e)}), 500


@app.route("/api/export_csv", methods=["POST"])
def api_export_csv():
    """
    Convert a results list to a downloadable CSV.
    Body: { "results": [...] }
    """
    try:
        data    = request.get_json(force=True)
        results = data.get("results", [])

        output = io.StringIO()
        writer = csv.writer(output)
        writer.writerow(["#", "Filename", "Prediction", "Confidence", "Model", "Dataset", "Mode"])

        for i, r in enumerate(results, 1):
            writer.writerow([
                i,
                r.get("filename", "-"),
                r.get("prediction", ""),
                f"{r.get('confidence', 0):.2f}%",
                r.get("model", ""),
                r.get("dataset", ""),
                r.get("mode", ""),
            ])

        output.seek(0)
        return Response(
            output.getvalue(),
            mimetype="text/csv",
            headers={"Content-Disposition": "attachment; filename=predictions.csv"}
        )

    except Exception as e:
        return jsonify({"error": str(e)}), 500


@app.route("/api/model_info", methods=["GET"])
def api_model_info():
    """Return metadata about loaded models."""
    try:
        load_models()
        return jsonify(model_meta)
    except Exception as e:
        return jsonify({"error": str(e)}), 503


@app.route("/api/predict_word", methods=["POST"])
def api_predict_word():
    """
    Predict a full word/sentence from an image.
    JSON: { "image": "data:image/png;base64,…", "mode": "letter|digit|auto|mixed" }
    OR multipart: file=<image>, mode=<string>
    """
    try:
        load_models()

        if request.is_json:
            data    = request.get_json(force=True)
            mode    = data.get("mode", "letter")
            img_b64 = data.get("image", "")
            if not img_b64:
                return jsonify({"error": "No image provided"}), 400
            if "," in img_b64:
                img_b64 = img_b64.split(",", 1)[1]
            img = Image.open(io.BytesIO(base64.b64decode(img_b64)))
        elif "file" in request.files:
            mode = request.form.get("mode", "letter")
            img  = Image.open(request.files["file"].stream)
        else:
            return jsonify({"error": "Send JSON {image,mode} or multipart file"}), 400

        result = predict_word(
            img,
            cnn_model=cnn_model,
            crnn_model=crnn_model,
            mnist_classes=mnist_classes,
            emnist_classes=emnist_classes,
            mode=mode,
        )
        return jsonify(result)

    except Exception as e:
        app.logger.exception("Word predict error")
        return jsonify({"error": str(e)}), 500


@app.route("/api/history_chart", methods=["GET"])
def api_history_chart():
    """Serve training history charts as base64 for the Dashboard."""
    charts = {}
    for name in ["cnn_history.png", "crnn_history.png", "comparison.png"]:
        path = os.path.join(MODEL_DIR, name)
        if os.path.exists(path):
            with open(path, "rb") as f:
                charts[name.replace(".png", "")] = base64.b64encode(f.read()).decode()
    return jsonify(charts)


# ─────────────────────────────────────────────────────────────────────────────
# Serve React frontend (production build)
# ─────────────────────────────────────────────────────────────────────────────

@app.route("/", defaults={"path": ""})
@app.route("/<path:path>")
def serve_react(path):
    """Serve the built React app for all non-API routes."""
    dist = os.path.join(os.path.dirname(__file__), "dist")
    if path and os.path.exists(os.path.join(dist, path)):
        return send_from_directory(dist, path)
    return send_from_directory(dist, "index.html")


# ─────────────────────────────────────────────────────────────────────────────
# Startup
# ─────────────────────────────────────────────────────────────────────────────

if __name__ == "__main__":
    print("[INFO] Pre-loading models…")
    try:
        load_models()
    except Exception as e:
        print(f"[WARN] Could not pre-load models: {e}")

    app.run(debug=True, host="0.0.0.0", port=5000)
