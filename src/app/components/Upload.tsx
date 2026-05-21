import { useState } from "react";
import { Link } from "react-router";
import { Upload as UploadIcon, X, Download } from "lucide-react";
import { motion } from "motion/react";

interface UploadedImage {
  id: string; file: File; preview: string;
  prediction: string; confidence: number;
  model: string; dataset: string; mode: string;
  loading: boolean; error?: string;
}

export default function Upload() {
  const [images, setImages]     = useState<UploadedImage[]>([]);
  const [isDragging, setIsDragging] = useState(false);
  const [exporting, setExporting]   = useState(false);

  const predictFile = async (file: File, id: string) => {
    const form = new FormData();
    form.append("file", file);
    form.append("mode", "auto");
    // Try word prediction first, fall back to single char
    const wordRes = await fetch("/api/predict_word", { method: "POST", body: form });
    const wordData = await wordRes.json();

    // Use word result if multiple chars detected, else single char
    if (wordRes.ok && !wordData.error && wordData.char_count > 1) {
      setImages(prev => prev.map(img => img.id === id
        ? { ...img, loading:false, prediction: wordData.word,
            confidence: wordData.avg_conf, model: "CRNN+CNN",
            dataset: "WORD", mode: "word" }
        : img));
      return;
    }

    // Single character fallback
    const form2 = new FormData();
    form2.append("file", file);
    form2.append("mode", "auto");
    try {
      const res  = await fetch("/api/predict_upload", { method: "POST", body: form2 });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Prediction failed");
      const r = data.results[0];
      setImages(prev => prev.map(img => img.id === id
        ? { ...img, loading:false, prediction:r.prediction, confidence:r.confidence,
            model:r.model, dataset:r.dataset, mode:r.mode }
        : img));
    } catch (e: any) {
      setImages(prev => prev.map(img => img.id === id
        ? { ...img, loading:false, error: e.message }
        : img));
    }
  };

  const handleFiles = (files: FileList | null) => {
    if (!files) return;
    Array.from(files).forEach(file => {
      if (!file.type.startsWith("image/")) return;
      const id      = Math.random().toString(36).substr(2, 9);
      const preview = URL.createObjectURL(file);
      const newImg: UploadedImage = {
        id, file, preview, prediction:"", confidence:0,
        model:"", dataset:"", mode:"", loading:true
      };
      setImages(prev => [...prev, newImg]);
      predictFile(file, id);
    });
  };

  const removeImage = (id: string) => {
    setImages(prev => {
      const img = prev.find(i => i.id === id);
      if (img) URL.revokeObjectURL(img.preview);
      return prev.filter(i => i.id !== id);
    });
  };

  const exportCSV = async () => {
    setExporting(true);
    const results = images.filter(i => !i.loading && !i.error).map(i => ({
      filename: i.file.name, prediction: i.prediction, confidence: i.confidence,
      model: i.model, dataset: i.dataset, mode: i.mode,
    }));
    const res  = await fetch("/api/export_csv", {
      method:"POST", headers:{"Content-Type":"application/json"},
      body: JSON.stringify({ results }),
    });
    const blob = await res.blob();
    const url  = URL.createObjectURL(blob);
    const a    = document.createElement("a");
    a.href = url; a.download = "predictions.csv"; a.click();
    URL.revokeObjectURL(url);
    setExporting(false);
  };

  const confColor = (c: number) => c >= 90 ? "#F59E0B" : c >= 70 ? "#D97706" : "#DC2626";
  const typeColor = (m: string) => m==="digit"?"#F59E0B":m==="letter"?"#06B6D4":"#EC4899";

  return (
    <div className="min-h-screen bg-[#0D0D0D] p-12">
      <div className="max-w-6xl mx-auto">
        <div className="flex justify-between items-center mb-8">
          <Link to="/" className="text-[#94A3B8] hover:text-[#F5F5F0] text-sm">← Back</Link>
          <div className="flex gap-6">
            {images.some(i => !i.loading && !i.error) && (
              <button onClick={exportCSV} disabled={exporting}
                className="flex items-center gap-2 px-4 py-2 rounded-full text-sm transition-all hover:brightness-110"
                style={{ background:"linear-gradient(135deg,#EC4899,#F43F5E)", color:"#fff",
                  fontFamily:"Space Mono,monospace" }}>
                <Download className="w-4 h-4" />
                {exporting ? "Exporting…" : "Export CSV"}
              </button>
            )}
            <Link to="/dashboard" className="text-[#94A3B8] hover:text-[#84CC16] transition-colors"
              style={{ fontFamily:"Space Mono,monospace" }}>Dashboard</Link>
          </div>
        </div>

        <h1 className="mb-2" style={{ fontSize:"3rem", fontFamily:"Space Mono,monospace", fontWeight:"bold",
          background:"linear-gradient(135deg,#EC4899,#F43F5E)",
          WebkitBackgroundClip:"text", WebkitTextFillColor:"transparent" }}>
          Upload & Predict
        </h1>
        <p className="text-[#94A3B8] mb-12">Upload images — auto-detects digits or letters</p>

        <div onDrop={e=>{e.preventDefault();setIsDragging(false);handleFiles(e.dataTransfer.files);}}
          onDragOver={e=>{e.preventDefault();setIsDragging(true);}}
          onDragLeave={()=>setIsDragging(false)}
          onClick={()=>document.getElementById("file-input")?.click()}
          className={`border-4 border-dashed rounded-2xl p-16 mb-12 transition-all cursor-pointer ${
            isDragging ? "border-[#F43F5E] bg-[#1A0A0F]" : "border-[#EC4899] bg-[#0D0D0D]"}`}>
          <input id="file-input" type="file" accept="image/*" multiple
            onChange={e=>handleFiles(e.target.files)} className="hidden" />
          <div className="text-center">
            <UploadIcon className="w-16 h-16 mx-auto mb-4" style={{ color:"#EC4899" }} />
            <p className="mb-2" style={{ fontSize:"1.5rem", fontFamily:"Space Mono,monospace", color:"#EC4899" }}>
              Drop images here
            </p>
            <p className="text-[#94A3B8]">or click to browse · auto-detects digit or letter</p>
          </div>
        </div>

        {images.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {images.map(image => (
              <motion.div key={image.id} initial={{opacity:0,scale:0.9}} animate={{opacity:1,scale:1}}
                className="bg-[#1A0A0F] rounded-2xl overflow-hidden border border-[#EC4899]/20 hover:border-[#EC4899] transition-all relative group">
                <button onClick={()=>removeImage(image.id)}
                  className="absolute top-2 right-2 w-8 h-8 rounded-full bg-[#DC2626] text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity z-10">
                  <X className="w-4 h-4" />
                </button>
                <div className="aspect-square bg-[#0D0D0D]">
                  <img src={image.preview} alt="" className="w-full h-full object-contain" />
                </div>
                <div className="p-6">
                  {image.loading ? (
                    <div className="flex items-center gap-3">
                      <div className="w-6 h-6 rounded-full border-2 border-[#1A0A0F]"
                        style={{ borderTopColor:"#EC4899", animation:"spin 0.7s linear infinite" }} />
                      <span style={{ color:"#94A3B8", fontFamily:"Space Mono,monospace", fontSize:"0.85rem" }}>
                        Predicting…
                      </span>
                    </div>
                  ) : image.error ? (
                    <p style={{ color:"#DC2626", fontFamily:"Space Mono,monospace", fontSize:"0.8rem" }}>
                      ⚠ {image.error}
                    </p>
                  ) : (
                    <>
                      <div className="flex items-start justify-between mb-4">
                        <div>
                          <div style={{ fontSize:"2rem", fontFamily:"Space Mono,monospace",
                            fontWeight:"bold", color:"#EC4899" }}>{image.prediction}</div>
                          <div className="text-xs px-2 py-1 rounded-full w-fit mt-1"
                            style={{ backgroundColor:`${typeColor(image.mode)}20`,
                              color:typeColor(image.mode), fontFamily:"Space Mono,monospace" }}>
                            {image.mode}
                          </div>
                        </div>
                        <div className="text-right">
                          <div style={{ fontSize:"1.25rem", color:confColor(image.confidence),
                            fontFamily:"Space Mono,monospace", fontWeight:"bold" }}>
                            {image.confidence.toFixed(1)}%
                          </div>
                          <div className="text-xs" style={{ color:image.model==="CNN"?"#1E40AF":"#06B6D4",
                            fontFamily:"Space Mono,monospace" }}>{image.model}</div>
                        </div>
                      </div>
                      <div className="h-2 bg-[#0D0D0D] rounded-full overflow-hidden">
                        <motion.div initial={{width:0}} animate={{width:`${image.confidence}%`}}
                          transition={{duration:0.6,ease:"easeOut"}} className="h-full"
                          style={{ backgroundColor:confColor(image.confidence) }} />
                      </div>
                    </>
                  )}
                </div>
              </motion.div>
            ))}
          </div>
        )}

        {images.length === 0 && (
          <div className="text-center py-12">
            <p className="text-[#94A3B8]" style={{ fontFamily:"Space Mono,monospace" }}>
              No images yet. Drop some above to get started!
            </p>
          </div>
        )}
      </div>
      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  );
}
