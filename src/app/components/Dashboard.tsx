import { useState, useEffect } from "react";
import { Link } from "react-router";
import { motion } from "motion/react";

interface ModelMeta {
  model_file: string; classes_file: string;
  dataset: string; num_classes: number; accuracy: number;
}
interface Meta { cnn: ModelMeta; crnn: ModelMeta; }
interface Charts { cnn_history?: string; crnn_history?: string; comparison?: string; }

export default function Dashboard() {
  const [meta, setMeta]     = useState<Meta | null>(null);
  const [charts, setCharts] = useState<Charts>({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      fetch("/api/model_info").then(r => r.json()),
      fetch("/api/history_chart").then(r => r.json()),
    ]).then(([m, c]) => { setMeta(m); setCharts(c); setLoading(false); })
      .catch(() => setLoading(false));
  }, []);

  const StatCard = ({ label, value, color, sub }: { label:string; value:string|number; color:string; sub?:string }) => (
    <div className="bg-[#111111] rounded-2xl p-6" style={{ borderLeft:`4px solid ${color}` }}>
      <div style={{ fontSize:"2.5rem", fontFamily:"Space Mono,monospace", fontWeight:"bold", color }}>{value}</div>
      <div className="text-[#F5F5F0] mt-1">{label}</div>
      {sub && <div className="text-[#94A3B8] text-sm mt-1" style={{ fontFamily:"Space Mono,monospace" }}>{sub}</div>}
    </div>
  );

  return (
    <div className="min-h-screen bg-[#0A0F0A] p-12">
      <div className="max-w-6xl mx-auto">
        <div className="flex justify-between items-center mb-12">
          <Link to="/" className="text-[#94A3B8] hover:text-[#F5F5F0] text-sm">← Back</Link>
          <div className="flex gap-6">
            <Link to="/canvas" className="text-[#94A3B8] hover:text-[#F59E0B] transition-colors"
              style={{ fontFamily:"Space Mono,monospace" }}>Canvas</Link>
            <Link to="/architecture" className="text-[#94A3B8] hover:text-[#7C3AED] transition-colors"
              style={{ fontFamily:"Space Mono,monospace" }}>Architecture</Link>
          </div>
        </div>

        <h1 className="mb-2" style={{ fontSize:"3rem", fontFamily:"Space Mono,monospace", fontWeight:"bold",
          background:"linear-gradient(135deg,#84CC16,#16A34A)",
          WebkitBackgroundClip:"text", WebkitTextFillColor:"transparent" }}>
          Model Dashboard
        </h1>
        <p className="text-[#94A3B8] mb-12">Training performance & model statistics</p>

        {loading ? (
          <div className="flex items-center gap-4 text-[#94A3B8]">
            <div className="w-8 h-8 rounded-full border-2 border-[#1A1A1A]"
              style={{ borderTopColor:"#84CC16", animation:"spin 0.7s linear infinite" }} />
            <span style={{ fontFamily:"Space Mono,monospace" }}>Loading model info…</span>
          </div>
        ) : meta ? (
          <motion.div initial={{ opacity:0, y:16 }} animate={{ opacity:1, y:0 }}>
            {/* Stat Cards */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mb-12">
              <StatCard label="CNN Accuracy"  value={`${meta.cnn.accuracy}%`}  color="#84CC16" sub="MNIST digits" />
              <StatCard label="CRNN Accuracy" value={`${meta.crnn.accuracy}%`} color="#16A34A" sub="EMNIST letters" />
              <StatCard label="Digit Classes"  value={meta.cnn.num_classes}   color="#1E40AF" sub="0 – 9" />
              <StatCard label="Letter Classes" value={meta.crnn.num_classes}  color="#06B6D4" sub="A – Z" />
            </div>

            {/* Model Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-12">
              {[
                { key:"cnn",  label:"Model 1 — CNN",  color:"#1E40AF", badge:"Digits",  m:meta.cnn  },
                { key:"crnn", label:"Model 2 — CRNN", color:"#06B6D4", badge:"Letters", m:meta.crnn },
              ].map(({ key, label, color, badge, m }) => (
                <div key={key} className="bg-[#111111] rounded-2xl p-8" style={{ borderTop:`3px solid ${color}` }}>
                  <div className="flex items-center justify-between mb-6">
                    <h3 style={{ fontFamily:"Space Mono,monospace", fontWeight:"bold", color, fontSize:"1.1rem" }}>{label}</h3>
                    <span className="text-xs px-3 py-1 rounded-full"
                      style={{ backgroundColor:`${color}20`, color, fontFamily:"Space Mono,monospace" }}>{badge}</span>
                  </div>
                  <div className="space-y-3">
                    {[
                      ["Dataset",  m.dataset.toUpperCase()],
                      ["Classes",  m.num_classes],
                      ["Accuracy", `${m.accuracy}%`],
                      ["File",     m.model_file],
                    ].map(([k, v]) => (
                      <div key={String(k)} className="flex justify-between items-center py-2 border-b border-[#1A1A1A]">
                        <span className="text-[#94A3B8] text-sm">{k}</span>
                        <span style={{ fontFamily:"Space Mono,monospace", color:"#F5F5F0", fontSize:"0.85rem" }}>{v}</span>
                      </div>
                    ))}
                  </div>
                  {/* Accuracy bar */}
                  <div className="mt-6">
                    <div className="flex justify-between text-sm mb-2">
                      <span className="text-[#94A3B8]">Accuracy</span>
                      <span style={{ color, fontFamily:"Space Mono,monospace" }}>{m.accuracy}%</span>
                    </div>
                    <div className="h-3 bg-[#1A1A1A] rounded-full overflow-hidden">
                      <motion.div initial={{ width:0 }} animate={{ width:`${m.accuracy}%` }}
                        transition={{ duration:1, ease:"easeOut", delay:0.3 }}
                        className="h-full rounded-full"
                        style={{ background:`linear-gradient(90deg,${color},${color}99)` }} />
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Training Charts */}
            <div className="space-y-8">
              <h2 style={{ fontFamily:"Space Mono,monospace", color:"#84CC16", fontSize:"1.2rem" }}>
                Training History
              </h2>
              {charts.comparison && (
                <div className="bg-[#111111] rounded-2xl p-6">
                  <h3 className="text-[#F5F5F0] mb-4" style={{ fontFamily:"Space Mono,monospace" }}>Side-by-Side Comparison</h3>
                  <img src={`data:image/png;base64,${charts.comparison}`} alt="Comparison" className="w-full rounded-lg" />
                </div>
              )}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {charts.cnn_history && (
                  <div className="bg-[#111111] rounded-2xl p-6" style={{ borderTop:"3px solid #1E40AF" }}>
                    <h3 className="text-[#F5F5F0] mb-4" style={{ fontFamily:"Space Mono,monospace" }}>CNN — Digits</h3>
                    <img src={`data:image/png;base64,${charts.cnn_history}`} alt="CNN History" className="w-full rounded-lg" />
                  </div>
                )}
                {charts.crnn_history && (
                  <div className="bg-[#111111] rounded-2xl p-6" style={{ borderTop:"3px solid #06B6D4" }}>
                    <h3 className="text-[#F5F5F0] mb-4" style={{ fontFamily:"Space Mono,monospace" }}>CRNN — Letters</h3>
                    <img src={`data:image/png;base64,${charts.crnn_history}`} alt="CRNN History" className="w-full rounded-lg" />
                  </div>
                )}
              </div>
            </div>
          </motion.div>
        ) : (
          <div className="text-center py-16">
            <p className="text-[#94A3B8]" style={{ fontFamily:"Space Mono,monospace" }}>
              Could not load model info. Make sure Flask backend is running.
            </p>
          </div>
        )}
      </div>
      <style>{`@keyframes spin { to { transform:rotate(360deg); } }`}</style>
    </div>
  );
}
