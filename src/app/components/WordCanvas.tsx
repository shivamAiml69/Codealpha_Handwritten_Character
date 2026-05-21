import { useState, useRef, useCallback } from "react";
import { Link } from "react-router";
import { motion, AnimatePresence } from "motion/react";

type WordMode = "letter" | "digit" | "auto" | "mixed";

interface CharResult {
  index: number;
  char: string;
  confidence: number;
  model: string;
  box: { x: number; y: number; w: number; h: number };
}

interface WordResult {
  word: string;
  characters: CharResult[];
  char_count: number;
  avg_conf: number;
  mode: WordMode;
  debug_image: string;
  error?: string;
}

const MODE_OPTS: { value: WordMode; label: string; desc: string; color: string }[] = [
  { value: "letter", label: "Letters",  desc: "CRNN — A–Z only",           color: "#06B6D4" },
  { value: "digit",  label: "Digits",   desc: "CNN — 0–9 only",            color: "#F59E0B" },
  { value: "auto",   label: "Auto",     desc: "Best model per character",   color: "#84CC16" },
  { value: "mixed",  label: "Mixed",    desc: "Alphanumeric words",         color: "#EC4899" },
];

export default function WordCanvas() {
  const [mode, setMode]         = useState<WordMode>("letter");
  const [brushSize, setBrush]   = useState(8);
  const [isDrawing, setDrawing] = useState(false);
  const [isLoading, setLoading] = useState(false);
  const [result, setResult]     = useState<WordResult | null>(null);
  const [error, setError]       = useState<string | null>(null);
  const [showDebug, setDebug]   = useState(false);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const lastPos   = useRef<[number, number]>([0, 0]);

  const activeColor = MODE_OPTS.find(m => m.value === mode)?.color || "#06B6D4";

  const getPos = (e: React.MouseEvent | React.TouchEvent): [number, number] => {
    const canvas = canvasRef.current!;
    const rect   = canvas.getBoundingClientRect();
    const src    = "touches" in e ? e.touches[0] : e;
    return [
      (src.clientX - rect.left) * (canvas.width  / rect.width),
      (src.clientY - rect.top)  * (canvas.height / rect.height),
    ];
  };

  const startDraw = (e: React.MouseEvent | React.TouchEvent) => {
    e.preventDefault();
    setDrawing(true);
    lastPos.current = getPos(e);
  };

  const draw = (e: React.MouseEvent | React.TouchEvent) => {
    e.preventDefault();
    if (!isDrawing) return;
    const ctx  = canvasRef.current!.getContext("2d")!;
    const pos  = getPos(e);
    ctx.beginPath();
    ctx.moveTo(...lastPos.current);
    ctx.lineTo(...pos);
    ctx.strokeStyle = "#F5F5F0";
    ctx.lineWidth   = brushSize;
    ctx.lineCap     = "round";
    ctx.lineJoin    = "round";
    ctx.stroke();
    lastPos.current = pos;
  };

  const stopDraw = () => setDrawing(false);

  const clearCanvas = () => {
    const c = canvasRef.current!;
    c.getContext("2d")!.clearRect(0, 0, c.width, c.height);
    setResult(null); setError(null);
  };

  const recogniseWord = useCallback(async () => {
    const canvas = canvasRef.current!;
    const pixels = canvas.getContext("2d")!.getImageData(0, 0, canvas.width, canvas.height).data;
    if (!pixels.some((v, i) => i % 4 !== 3 && v > 0)) {
      setError("Canvas is empty — write a word first!"); return;
    }
    setLoading(true); setError(null); setResult(null);
    try {
      const res = await fetch("/api/predict_word", {
        method:  "POST",
        headers: { "Content-Type": "application/json" },
        body:    JSON.stringify({ image: canvas.toDataURL("image/png"), mode }),
      });
      const data: WordResult = await res.json();
      if (!res.ok || data.error) throw new Error(data.error || `HTTP ${res.status}`);
      setResult(data);
    } catch (e: any) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }, [mode]);

  const confColor = (c: number) => c >= 80 ? "#84CC16" : c >= 60 ? "#D97706" : "#DC2626";
  const modelColor = (m: string) => m === "CNN" ? "#F59E0B" : "#06B6D4";

  return (
    <div className="min-h-screen" style={{ backgroundColor: "#0D0D0D" }}>
      {/* Header */}
      <div className="flex justify-between items-center px-12 py-6 border-b border-[#1A1A1A]">
        <Link to="/" className="text-[#94A3B8] hover:text-[#F5F5F0] text-sm">← Back</Link>
        <h1 style={{ fontFamily: "Space Mono, monospace", fontWeight: "bold", fontSize: "1.1rem",
          background: `linear-gradient(135deg, ${activeColor}, #7C3AED)`,
          WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent",
          transition: "all 0.3s" }}>
          Word Recognition
        </h1>
        <Link to="/canvas" className="text-[#94A3B8] text-sm" style={{ fontFamily: "Space Mono, monospace" }}>
          Single Char →
        </Link>
      </div>

      <div className="flex min-h-[calc(100vh-73px)]">
        {/* ── Left Panel ── */}
        <div className="w-1/2 p-10 flex flex-col">

          {/* Mode selector */}
          <div className="mb-6">
            <p className="text-[#94A3B8] text-xs mb-3" style={{ fontFamily: "Space Mono, monospace" }}>
              RECOGNITION MODE
            </p>
            <div className="grid grid-cols-2 gap-2">
              {MODE_OPTS.map(opt => (
                <button key={opt.value} onClick={() => setMode(opt.value)}
                  className="p-3 rounded-xl text-left transition-all duration-200"
                  style={{
                    backgroundColor: mode === opt.value ? `${opt.color}18` : "#111111",
                    border: `2px solid ${mode === opt.value ? opt.color : "#2A2A2A"}`,
                  }}>
                  <div style={{ fontFamily: "Space Mono, monospace", color: opt.color, fontWeight: "bold", fontSize: "0.8rem" }}>
                    {opt.label}
                  </div>
                  <div className="text-[#94A3B8] text-xs mt-0.5">{opt.desc}</div>
                </button>
              ))}
            </div>
          </div>

          {/* Canvas — wide to accommodate words */}
          <div className="rounded-2xl p-4 mb-4 transition-all duration-300"
            style={{ backgroundColor: "#111111", boxShadow: `0 0 0 2px ${activeColor}40` }}>
            <p className="text-[#94A3B8] text-xs mb-2 text-center" style={{ fontFamily: "Space Mono, monospace" }}>
              Write a word here (e.g. HELLO, CAT, 1234)
            </p>
            <canvas ref={canvasRef} width={640} height={220}
              className="bg-[#1A1A1A] rounded-lg w-full block"
              style={{ cursor: "crosshair", touchAction: "none" }}
              onMouseDown={startDraw} onMouseMove={draw} onMouseUp={stopDraw} onMouseLeave={stopDraw}
              onTouchStart={startDraw} onTouchMove={draw} onTouchEnd={stopDraw}
            />
          </div>

          {/* Brush */}
          <div className="flex items-center gap-4 mb-6">
            <span className="text-[#94A3B8] text-sm w-24">Brush: {brushSize}px</span>
            <input type="range" min="3" max="20" value={brushSize}
              onChange={e => setBrush(Number(e.target.value))}
              className="flex-1" style={{ accentColor: activeColor }} />
          </div>

          {/* Buttons */}
          <div className="flex gap-4">
            <button onClick={recogniseWord} disabled={isLoading}
              className="flex-1 py-4 rounded-full transition-all hover:brightness-110 disabled:opacity-60"
              style={{ background: `linear-gradient(135deg, ${activeColor}, #7C3AED)`,
                color: "#0D0D0D", fontFamily: "Space Mono, monospace", fontWeight: "bold" }}>
              {isLoading ? "Segmenting & predicting…" : "Recognise Word →"}
            </button>
            <button onClick={clearCanvas}
              className="px-8 py-4 bg-[#1A1A1A] text-[#94A3B8] rounded-full hover:bg-[#2A2A2A] transition-all"
              style={{ fontFamily: "Space Mono, monospace" }}>Clear</button>
          </div>

          {/* How it works */}
          <div className="mt-6 p-4 rounded-xl bg-[#0F0F0F] border border-[#1A1A1A]">
            <p className="text-[#94A3B8] text-xs" style={{ fontFamily: "Space Mono, monospace" }}>
              HOW IT WORKS
            </p>
            <div className="flex items-center gap-2 mt-2 text-xs text-[#94A3B8]">
              {["Draw word", "Segment chars", "Predict each", "Join result"].map((step, i) => (
                <span key={i} className="flex items-center gap-2">
                  <span className="px-2 py-1 rounded-full text-xs"
                    style={{ backgroundColor: `${activeColor}20`, color: activeColor,
                      fontFamily: "Space Mono, monospace" }}>{step}</span>
                  {i < 3 && <span style={{ color: activeColor }}>→</span>}
                </span>
              ))}
            </div>
          </div>
        </div>

        {/* ── Right Panel ── */}
        <div className="w-1/2 bg-[#0A0A0A] p-10 flex flex-col">
          <AnimatePresence mode="wait">

            {/* Loading */}
            {isLoading && (
              <motion.div key="loading" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                className="flex-1 flex flex-col items-center justify-center gap-6">
                <div className="w-14 h-14 rounded-full border-4 border-[#1A1A1A]"
                  style={{ borderTopColor: activeColor, animation: "spin 0.7s linear infinite" }} />
                <div className="text-center">
                  <p style={{ color: activeColor, fontFamily: "Space Mono, monospace", fontWeight: "bold" }}>
                    Segmenting characters…
                  </p>
                  <p className="text-[#94A3B8] text-sm mt-1">Finding each character, then predicting</p>
                </div>
              </motion.div>
            )}

            {/* Error */}
            {!isLoading && error && (
              <motion.div key="error" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                className="flex-1 flex flex-col items-center justify-center text-center">
                <div className="text-5xl mb-4">⚠️</div>
                <p style={{ color: "#DC2626", fontFamily: "Space Mono, monospace" }}>{error}</p>
                <p className="text-[#94A3B8] text-sm mt-3">
                  Tips: Write larger · Leave space between letters · Use dark strokes
                </p>
              </motion.div>
            )}

            {/* Result */}
            {!isLoading && result && !error && (
              <motion.div key="result" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}
                className="flex-1 flex flex-col">

                {/* Hero word */}
                <div className="mb-8 p-6 rounded-2xl" style={{ backgroundColor: "#111111",
                  border: `2px solid ${activeColor}40` }}>
                  <p className="text-[#94A3B8] text-xs mb-2" style={{ fontFamily: "Space Mono, monospace" }}>
                    PREDICTED WORD
                  </p>
                  <motion.div initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}
                    transition={{ duration: 0.3, ease: "backOut" }}
                    style={{ fontSize: "3.5rem", fontFamily: "Space Mono, monospace", fontWeight: "bold",
                      color: activeColor, letterSpacing: "0.1em", lineHeight: 1 }}>
                    {result.word || "—"}
                  </motion.div>
                  <div className="flex items-center gap-4 mt-3">
                    <span className="text-[#94A3B8] text-sm">{result.char_count} characters</span>
                    <span className="text-sm" style={{ color: confColor(result.avg_conf),
                      fontFamily: "Space Mono, monospace" }}>
                      Avg confidence: {result.avg_conf}%
                    </span>
                  </div>
                </div>

                {/* Per-character breakdown */}
                <div className="mb-6">
                  <p className="text-[#94A3B8] text-xs mb-3" style={{ fontFamily: "Space Mono, monospace" }}>
                    CHARACTER BREAKDOWN
                  </p>
                  <div className="flex flex-wrap gap-3">
                    {result.characters.map((c, idx) => (
                      <motion.div key={idx} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: idx * 0.05 }}
                        className="flex flex-col items-center p-3 rounded-xl"
                        style={{ backgroundColor: "#111111",
                          border: `2px solid ${c.confidence >= 80 ? activeColor + "60" : "#2A2A2A"}`,
                          minWidth: "60px" }}>
                        <span style={{ fontSize: "1.8rem", fontFamily: "Space Mono, monospace",
                          fontWeight: "bold", color: confColor(c.confidence) }}>
                          {c.char}
                        </span>
                        <span className="text-xs mt-1" style={{ color: confColor(c.confidence),
                          fontFamily: "Space Mono, monospace" }}>
                          {c.confidence.toFixed(0)}%
                        </span>
                        <span className="text-xs mt-0.5 px-1.5 py-0.5 rounded-full"
                          style={{ backgroundColor: `${modelColor(c.model)}20`,
                            color: modelColor(c.model), fontFamily: "Space Mono, monospace" }}>
                          {c.model}
                        </span>
                      </motion.div>
                    ))}
                  </div>
                </div>

                {/* Segmentation debug image */}
                {result.debug_image && (
                  <div className="mt-auto">
                    <div className="flex justify-between items-center mb-2">
                      <p className="text-[#94A3B8] text-xs" style={{ fontFamily: "Space Mono, monospace" }}>
                        SEGMENTATION VIEW
                      </p>
                      <button onClick={() => setDebug(!showDebug)}
                        className="text-xs px-3 py-1 rounded-full transition-all"
                        style={{ color: activeColor, border: `1px solid ${activeColor}50`,
                          fontFamily: "Space Mono, monospace" }}>
                        {showDebug ? "Hide" : "Show"}
                      </button>
                    </div>
                    {showDebug && (
                      <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }}>
                        <img src={`data:image/png;base64,${result.debug_image}`}
                          alt="Segmentation" className="w-full rounded-xl"
                          style={{ border: `1px solid ${activeColor}30` }} />
                        <p className="text-[#94A3B8] text-xs mt-2 text-center">
                          Green boxes = detected character regions
                        </p>
                      </motion.div>
                    )}
                  </div>
                )}
              </motion.div>
            )}

            {/* Empty state */}
            {!isLoading && !result && !error && (
              <motion.div key="empty" initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                className="flex-1 flex flex-col items-center justify-center text-center gap-4">
                <div style={{ fontSize: "4rem" }}>✍️</div>
                <p style={{ fontFamily: "Space Mono, monospace", color: "#94A3B8", fontSize: "1.1rem" }}>
                  Write a word on the canvas
                </p>
                <p className="text-[#94A3B8] text-sm max-w-xs">
                  Try words like <span style={{ color: activeColor }}>HELLO</span>,{" "}
                  <span style={{ color: activeColor }}>CAT</span>,{" "}
                  <span style={{ color: activeColor }}>1234</span>,{" "}
                  or <span style={{ color: activeColor }}>PEACOCK</span>
                </p>
                <div className="flex flex-col gap-2 mt-4 text-left text-xs text-[#94A3B8] bg-[#111111] p-4 rounded-xl border border-[#1A1A1A]">
                  <p className="text-[#F5F5F0] mb-1" style={{ fontFamily: "Space Mono, monospace" }}>Tips for best results:</p>
                  <p>• Leave clear gaps between letters — segmentation splits on empty columns</p>
                  <p>• Use the full canvas height for tall, well-spaced letters</p>
                  <p>• Capital letters work best (EMNIST is uppercase)</p>
                  <p>• Brush size 6–10 for thin strokes
                  <p>• Avoid connecting strokes that cross between characters</p></p>
                </div>
              </motion.div>
            )}

          </AnimatePresence>
        </div>
      </div>

      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  );
}
