# ✍️ Handwritten Character Recognition

A full-stack handwriting recognition app — **Flask backend + React (Vite + Tailwind) frontend** — powered by two trained deep learning models: a CNN for digits and a CRNN for letters.

---

## Features

- **Single Character** — Draw a digit or letter on canvas, get instant prediction with top-5 confidence scores
- **Word Recognition** — Draw a full word; the app segments each character using vertical projection profiling and predicts them all
- **Image Upload** — Drag and drop images for batch prediction (auto-detects digit vs letter)
- **Dashboard** — View model accuracy, training history charts, and architecture diagrams
- **Export CSV** — Download prediction results as a CSV file

---

## Models

| Model | Architecture | Dataset | Classes | Accuracy |
|-------|-------------|---------|---------|----------|
| CNN   | Convolutional Neural Network | MNIST   | 10 (0–9) | **99.63%** |
| CRNN  | Conv + Recurrent Neural Network | EMNIST  | 26 (A–Z) | **95.56%** |

Both models are pre-trained and included in the `model/` directory — no training needed.

---

## Project Structure

```
handwriting_app/
├── app.py                  ← Flask backend (API + serves built React)
├── word_predictor.py       ← Word segmentation & multi-char prediction
├── requirements.txt        ← Python dependencies
├── package.json            ← Node dependencies
├── vite.config.ts          ← Vite config (proxies /api → Flask:5000)
│
├── model/                  ← Pre-trained model files
│   ├── mnist_cnn.keras     ← CNN model for digits (0–9)
│   ├── emnist_crnn.keras   ← CRNN model for letters (A–Z)
│   ├── best_crnn.keras     ← Best CRNN checkpoint
│   ├── mnist_classes.pkl
│   ├── emnist_classes.pkl
│   ├── meta.json
│   ├── cnn_history.png
│   ├── crnn_history.png
│   └── comparison.png
│
└── src/app/components/
    ├── Canvas.tsx          ← Single-character drawing canvas
    ├── WordCanvas.tsx      ← Multi-character word canvas
    ├── Upload.tsx          ← Image upload & batch predict
    ├── Dashboard.tsx       ← Model stats & training charts
    ├── Landing.tsx         ← Home page
    └── Architecture.tsx    ← CNN & CRNN architecture diagrams
```

---

## Setup & Run

### Prerequisites

- Python 3.9+
- Node.js 18+ with `pnpm` (or `npm`)

### Step 1 — Python dependencies

```bash
pip install -r requirements.txt
```

### Step 2 — Node dependencies

```bash
pnpm install
# or: npm install
```

### Step 3 — Run the app

---

## Option A — Production (Recommended)

Build React once, then Flask serves everything on a single port.

```bash
# Build the frontend
pnpm run build       # or: npm run build

# Start the server
python app.py
```

Open → **http://localhost:5000**

---

## Option B — Development (Hot Reload)

Run Flask and the Vite dev server separately. Vite proxies all `/api` requests to Flask automatically.

**Terminal 1 — Flask backend:**
```bash
python app.py
```

**Terminal 2 — React dev server:**
```bash
pnpm run dev     # or: npm run dev
```

Open → **http://localhost:5173**

React changes hot-reload instantly. Flask changes restart the backend.

---

## Pages

| Route            | Component      | Description                              |
|------------------|----------------|------------------------------------------|
| `/`              | Landing        | Hero page with navigation                |
| `/canvas`        | Canvas         | Draw a single character, see prediction  |
| `/word`          | WordCanvas     | Draw a word, segment and predict all characters |
| `/upload`        | Upload         | Drag-and-drop batch image prediction     |
| `/dashboard`     | Dashboard      | Model accuracy + training history charts |
| `/architecture`  | Architecture   | CNN & CRNN layer diagrams                |

---

## API Endpoints

| Method | Endpoint              | Description                                    |
|--------|-----------------------|------------------------------------------------|
| POST   | `/api/predict`        | Predict single character from canvas (base64 PNG) |
| POST   | `/api/predict_word`   | Predict a word from canvas (segments + predicts each char) |
| POST   | `/api/predict_upload` | Predict from uploaded image file(s)            |
| POST   | `/api/export_csv`     | Export prediction results as downloadable CSV  |
| GET    | `/api/model_info`     | JSON metadata for both models                  |
| GET    | `/api/history_chart`  | Training chart images as base64                |

### `POST /api/predict`

**Request:**
```json
{
  "image": "data:image/png;base64,iVBOR…",
  "mode": "letter"
}
```

**Response:**
```json
{
  "prediction": "A",
  "confidence": 97.34,
  "topFive": [
    { "char": "A", "conf": 97.34 },
    { "char": "H", "conf": 1.22 }
  ],
  "mode": "letter",
  "model": "CRNN",
  "dataset": "EMNIST",
  "accuracy": 95.56
}
```

### `POST /api/predict_word`

**Request:**
```json
{
  "image": "data:image/png;base64,iVBOR…",
  "mode": "letter"
}
```

**Response:**
```json
{
  "word": "HELLO",
  "char_count": 5,
  "avg_conf": 94.2,
  "characters": [
    { "index": 0, "char": "H", "confidence": 97.1, "model": "CRNN", "box": { "x": 12, "y": 8, "w": 48, "h": 90 } },
    ...
  ],
  "debug_image": "<base64 PNG with bounding boxes drawn>"
}
```

**Recognition modes:**

| Mode     | Behaviour |
|----------|-----------|
| `letter` | CRNN only — A–Z |
| `digit`  | CNN only — 0–9 |
| `auto`   | Best confidence per character (CNN vs CRNN) |
| `mixed`  | CNN if digit result, CRNN if letter result |

---

## How Word Segmentation Works

The word recognition pipeline uses **vertical projection profiling** — a column-by-column pixel counting approach that is robust for handwritten words:

```
Draw word on canvas
       ↓
Convert to greyscale → threshold → binary image
       ↓
Build vertical projection profile
(count ink pixels in each column)
       ↓
Find runs of "ink columns" (profile > 0)
→ each contiguous run = one character
       ↓
Find vertical ink extent per segment → bounding box
       ↓
Merge very close segments (handles i-dots, j-dots)
       ↓
Crop each character → 28×28 resize → model predict
       ↓
Join predictions → predicted word
```

This is more reliable than contour-based approaches because it never merges separate characters — it only splits on fully empty columns between them.

**Tips for best results:**
- Leave clear gaps between letters
- Write tall, capital letters (models are trained on EMNIST uppercase)
- Avoid strokes that connect across character boundaries
- Brush size 6–10px works well

---

## How Single-Character Prediction Works

```
User draws on canvas
       ↓
base64 PNG → POST /api/predict
       ↓
Preprocess:
  1. Greyscale
  2. Invert if white background
  3. Tight crop + 20% padding
  4. Resize to 28×28
  5. Gaussian blur (radius 0.5)
  6. Normalise to 0–1
       ↓
Route to model by mode:
  digit  → CNN  (mnist_cnn.keras)   → 10 classes (0–9)
  letter → CRNN (emnist_crnn.keras) → 26 classes (A–Z)
       ↓
Return top-5 predictions with confidence scores
```

---

## Dependencies

**Python (`requirements.txt`):**

```
flask>=3.0
flask-cors>=4.0
tensorflow>=2.15
numpy>=1.24
Pillow>=10.0
opencv-python-headless>=4.8
```

**Node (key packages):**

- React 18 + React Router
- Vite + TypeScript
- Tailwind CSS
- Framer Motion
- shadcn/ui components

---

## Troubleshooting

**Models not loading?**
Make sure the `model/` directory is present with all `.keras` and `.pkl` files. They are included in the zip.

**`dist/` folder missing (404 on http://localhost:5000)?**
Run `pnpm run build` before starting Flask in production mode.

**Low confidence on words?**
- Increase spacing between characters
- Use capital letters
- Avoid thin, faint strokes — brush size 6–10px recommended

**Port already in use?**
Edit the last line of `app.py`: `app.run(port=5001)` to use a different port.