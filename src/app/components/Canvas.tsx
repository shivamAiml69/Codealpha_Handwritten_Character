import { useState, useRef, useCallback } from "react";
import { Link, useSearchParams } from "react-router";
import { motion, AnimatePresence } from "motion/react";

type Mode = "digit" | "letter";

interface TopFiveItem { char: string; conf: number; }
interface PredictionResult {
  prediction: string; confidence: number; topFive: TopFiveItem[];
  mode: Mode; model: string; dataset: string; accuracy: number;
}

export default function Canvas() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [mode, setMode]           = useState<Mode>((searchParams.get("mode") as Mode) || "digit");
  const [brushSize, setBrushSize] = useState(20);
  const [isDrawing, setIsDrawing] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult]       = useState<PredictionResult | null>(null);
  const [error, setError]         = useState<string | null>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const colors = mode === "digit"
    ? { active: "#F59E0B", secondary: "#1E40AF", model: "CNN",  dataset: "MNIST"  }
    : { active: "#06B6D4", secondary: "#0D9488", model: "CRNN", dataset: "EMNIST" };

  const getPos = (e: React.MouseEvent | React.TouchEvent) => {
    const canvas = canvasRef.current!;
    const rect   = canvas.getBoundingClientRect();
    const src = "touches" in e ? e.touches[0] : e;
    return [(src.clientX - rect.left) * (canvas.width / rect.width),
            (src.clientY - rect.top)  * (canvas.height / rect.height)];
  };

  const startDrawing = (e: React.MouseEvent | React.TouchEvent) => {
    e.preventDefault();
    setIsDrawing(true);
    const ctx = canvasRef.current!.getContext("2d")!;
    const [x, y] = getPos(e);
    ctx.beginPath(); ctx.moveTo(x, y);
  };

  const draw = (e: React.MouseEvent | React.TouchEvent) => {
    e.preventDefault();
    if (!isDrawing) return;
    const ctx = canvasRef.current!.getContext("2d")!;
    const [x, y] = getPos(e);
    ctx.strokeStyle = "#F5F5F0"; ctx.lineWidth = brushSize;
    ctx.lineCap = "round"; ctx.lineJoin = "round";
    ctx.lineTo(x, y); ctx.stroke();
  };

  const stopDrawing = () => setIsDrawing(false);

  const clearCanvas = () => {
    const canvas = canvasRef.current!;
    canvas.getContext("2d")!.clearRect(0, 0, canvas.width, canvas.height);
    setResult(null); setError(null);
  };

  const switchMode = (m: Mode) => {
    setMode(m); setSearchParams({ mode: m }); clearCanvas();
  };

  const recognise = useCallback(async () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const imgData = canvas.getContext("2d")!.getImageData(0, 0, canvas.width, canvas.height).data;
    if (!imgData.some((v, i) => i % 4 !== 3 && v > 0)) {
      setError("Canvas is empty — draw something first!"); return;
    }
    setIsLoading(true); setError(null); setResult(null);
    try {
      const res  = await fetch("/api/predict", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ image: canvas.toDataURL("image/png"), mode }),
      });
      if (!res.ok) throw new Error((await res.json()).error || `HTTP ${res.status}`);
      setResult(await res.json());
    } catch (e: any) {
      setError(e.message || "Prediction failed");
    } finally { setIsLoading(false); }
  }, [mode]);

  const confColor = (c: number) => c >= 90 ? "#F59E0B" : c >= 70 ? "#D97706" : "#DC2626";

  return (
    <div className="min-h-screen flex" style={{ backgroundColor: "#0D0D0D" }}>
      {/* Left */}
      <div className="w-1/2 p-12 flex flex-col">
        <div className="flex justify-between items-center mb-8">
          <Link to="/" className="text-[#94A3B8] hover:text-[#F5F5F0] text-sm">← Back</Link>
          <Link to="/upload" className="text-[#94A3B8] hover:text-[#EC4899] text-sm" style={{ fontFamily: "Space Mono, monospace" }}>Upload</Link>
        </div>

        <div className="flex gap-2 mb-8 bg-[#1A1A1A] p-1 rounded-full w-fit">
          {(["digit","letter"] as Mode[]).map(m => (
            <button key={m} onClick={() => switchMode(m)} className="px-6 py-3 rounded-full transition-all duration-300"
              style={{ fontFamily:"Space Mono,monospace", fontWeight:"bold",
                backgroundColor: mode===m ? (m==="digit"?"#F59E0B":"#06B6D4") : "transparent",
                color: mode===m ? "#0D0D0D" : "#94A3B8" }}>
              {m==="digit" ? "Digit" : "Letter"}
            </button>
          ))}
        </div>

        <div className="bg-[#111111] rounded-2xl p-6 mb-6 transition-all duration-300"
          style={{ boxShadow:`0 0 0 2px ${colors.active}40` }}>
          <canvas ref={canvasRef} width={400} height={400}
            className="bg-[#1A1A1A] rounded-lg w-full"
            style={{ cursor:"crosshair", touchAction:"none" }}
            onMouseDown={startDrawing} onMouseMove={draw} onMouseUp={stopDrawing} onMouseLeave={stopDrawing}
            onTouchStart={startDrawing} onTouchMove={draw} onTouchEnd={stopDrawing}
          />
        </div>

        <div className="mb-6">
          <label className="text-[#F5F5F0] mb-2 block text-sm">Brush: {brushSize}px</label>
          <input type="range" min="5" max="40" value={brushSize}
            onChange={e => setBrushSize(Number(e.target.value))}
            className="w-full" style={{ accentColor: colors.active }} />
        </div>

        <div className="flex gap-4 mb-6">
          <button onClick={recognise} disabled={isLoading}
            className="flex-1 py-4 rounded-full transition-all hover:brightness-110 disabled:opacity-60"
            style={{ background:`linear-gradient(135deg,${colors.active},${colors.secondary})`,
              color:"#0D0D0D", fontFamily:"Space Mono,monospace", fontWeight:"bold" }}>
            {isLoading ? "Analysing…" : "Recognise →"}
          </button>
          <button onClick={clearCanvas}
            className="px-8 py-4 bg-[#1A1A1A] text-[#94A3B8] rounded-full hover:bg-[#2A2A2A] transition-all"
            style={{ fontFamily:"Space Mono,monospace" }}>Clear</button>
        </div>

        <div className="px-4 py-2 rounded-full w-fit text-sm"
          style={{ backgroundColor:`${colors.secondary}20`, color:colors.secondary, fontFamily:"Space Mono,monospace" }}>
          {colors.model} · {colors.dataset}
        </div>
      </div>

      {/* Right */}
      <div className="w-1/2 bg-[#111111] p-12 flex flex-col justify-center">
        <AnimatePresence mode="wait">
          {isLoading && (
            <motion.div key="loading" initial={{opacity:0}} animate={{opacity:1}} exit={{opacity:0}}
              className="flex flex-col items-center gap-4">
              <div className="w-12 h-12 rounded-full border-4 border-[#1A1A1A]"
                style={{ borderTopColor:colors.active, animation:"spin 0.7s linear infinite" }} />
              <p style={{ color:"#94A3B8", fontFamily:"Space Mono,monospace" }}>Analysing…</p>
            </motion.div>
          )}

          {!isLoading && error && (
            <motion.div key="error" initial={{opacity:0,y:8}} animate={{opacity:1,y:0}} exit={{opacity:0}} className="text-center">
              <div className="text-4xl mb-4">⚠️</div>
              <p style={{ color:"#DC2626", fontFamily:"Space Mono,monospace" }}>{error}</p>
            </motion.div>
          )}

          {!isLoading && result && !error && (
            <motion.div key="result" initial={{opacity:0,scale:0.8}} animate={{opacity:1,scale:1}}
              exit={{opacity:0}} transition={{duration:0.2,ease:"backOut"}}>
              <div className="mb-8">
                <motion.div initial={{scale:0.5,opacity:0}} animate={{scale:1,opacity:1}}
                  transition={{duration:0.28,ease:"backOut"}}
                  style={{ fontSize:"5rem", fontFamily:"Space Mono,monospace", fontWeight:"bold",
                    color:colors.active, lineHeight:1, marginBottom:"0.5rem" }}>
                  {result.prediction}
                </motion.div>
                <motion.div initial={{opacity:0}} animate={{opacity:1}} transition={{delay:0.1}}
                  style={{ fontSize:"1.75rem", color:confColor(result.confidence), fontFamily:"Space Mono,monospace" }}>
                  {result.confidence.toFixed(1)}%
                </motion.div>
                {result.confidence < 60 && (
                  <motion.div initial={{opacity:0}} animate={{opacity:1}} transition={{delay:0.3}}
                    className="mt-2 px-3 py-1 rounded-full w-fit text-xs border-2"
                    style={{ borderColor:"#DC2626", color:"#DC2626", fontFamily:"Space Mono,monospace" }}>
                    Low confidence — try redrawing
                  </motion.div>
                )}
              </div>

              <div className="space-y-3 mb-12">
                {result.topFive.map((item, idx) => (
                  <motion.div key={idx} initial={{opacity:0,x:-12}} animate={{opacity:1,x:0}}
                    transition={{delay:0.1+idx*0.06}} className="flex items-center gap-4">
                    <div className="w-10 text-right" style={{ fontFamily:"Space Mono,monospace",
                      color:idx===0?colors.active:"#94A3B8", fontWeight:idx===0?"bold":"normal" }}>
                      {item.char}
                    </div>
                    <div className="flex-1 h-8 bg-[#1A1A1A] rounded-full overflow-hidden">
                      <motion.div initial={{width:0}} animate={{width:`${Math.max(item.conf,0)}%`}}
                        transition={{duration:0.4,ease:"easeOut",delay:0.15+idx*0.08}}
                        className="h-full rounded-full"
                        style={{ backgroundColor:idx===0?colors.active:"#374151",
                          boxShadow:idx===0?`0 0 8px ${colors.active}60`:"none" }} />
                    </div>
                    <div className="w-16 text-sm text-right"
                      style={{ fontFamily:"Space Mono,monospace", color:"#94A3B8" }}>
                      {item.conf.toFixed(1)}%
                    </div>
                  </motion.div>
                ))}
              </div>

              <motion.div initial={{opacity:0}} animate={{opacity:1}} transition={{delay:0.6}}
                className="flex items-center gap-2 text-sm">
                <div className="w-3 h-3 rounded-full" style={{ backgroundColor:colors.secondary }} />
                <span style={{ color:colors.secondary, fontFamily:"Space Mono,monospace" }}>
                  {result.model} · {result.dataset} · {result.accuracy}% accuracy
                </span>
              </motion.div>
            </motion.div>
          )}

          {!isLoading && !result && !error && (
            <motion.div key="empty" initial={{opacity:0}} animate={{opacity:1}} exit={{opacity:0}}
              className="text-center text-[#94A3B8]">
              <div className="text-6xl mb-4">✏️</div>
              <p style={{ fontFamily:"Space Mono,monospace" }}>Draw on the canvas and click Recognise</p>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  );
}
