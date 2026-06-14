import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Link } from "wouter";
import { ChevronLeft, Key, Sparkles, Star } from "lucide-react";

interface EasterEgg {
  id: number;
  title: string;
  content: string;
  contentType: string;
  triggerCode: string;
}

export default function EasterEggPage() {
  const [code, setCode] = useState("");
  const [result, setResult] = useState<EasterEgg | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [discovered, setDiscovered] = useState<EasterEgg[]>([]);

  const tryCode = async () => {
    if (!code.trim() || loading) return;
    setLoading(true);
    setError("");
    setResult(null);
    try {
      const resp = await fetch(`/api/easter-eggs/trigger/${encodeURIComponent(code.trim())}`);
      if (resp.ok) {
        const egg: EasterEgg = await resp.json();
        setResult(egg);
        setDiscovered(prev => prev.some(e => e.id === egg.id) ? prev : [egg, ...prev]);
      } else {
        setError("No secret found. Try another code...");
      }
    } catch {
      setError("Something went wrong. Try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#09090f] flex flex-col" style={{ fontFamily: "Inter, sans-serif" }}>
      {/* Stars */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        {Array.from({ length: 50 }).map((_, i) => (
          <motion.div key={i} className="absolute rounded-full bg-white"
            style={{ left: `${Math.random() * 100}%`, top: `${Math.random() * 100}%`, width: `${Math.random() * 2 + 0.5}px`, height: `${Math.random() * 2 + 0.5}px`, opacity: Math.random() * 0.4 + 0.1 }}
            animate={{ opacity: [null, Math.random() * 0.5 + 0.1, null] }}
            transition={{ duration: Math.random() * 4 + 2, repeat: Infinity, repeatType: "mirror" }} />
        ))}
      </div>

      <div className="relative z-10 max-w-2xl mx-auto w-full px-4 py-8 flex-1 flex flex-col">
        <div className="mb-10">
          <Link href="/universe">
            <button className="flex items-center gap-2 text-white/50 hover:text-white transition-colors text-sm">
              <ChevronLeft size={16} /> Back
            </button>
          </Link>
        </div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="text-center mb-12">
          <motion.div animate={{ rotate: [0, 10, -10, 0] }} transition={{ duration: 3, repeat: Infinity }}
            className="inline-flex items-center justify-center w-20 h-20 rounded-2xl mb-6"
            style={{ background: "linear-gradient(135deg, #0d1117 0%, #1a0a2e 100%)", border: "1px solid rgba(138,43,226,0.3)" }}>
            <Key size={36} className="text-purple-400" />
          </motion.div>
          <h1 className="text-5xl font-light text-white mb-3" style={{ fontFamily: "Cormorant Garamond, serif" }}>
            Hidden Secrets
          </h1>
          <p className="text-white/40 max-w-sm mx-auto text-base">
            Mariam's universe holds hidden treasures. Enter a secret code to unlock them.
          </p>
        </motion.div>

        {/* Code input */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="mb-8">
          <div className="flex gap-3">
            <input
              value={code}
              onChange={e => { setCode(e.target.value); setError(""); setResult(null); }}
              onKeyDown={e => e.key === "Enter" && tryCode()}
              placeholder="Enter the secret code..."
              className="flex-1 bg-transparent text-white placeholder-white/25 text-sm outline-none px-4 py-3 rounded-xl"
              style={{ background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.1)" }}
            />
            <button
              onClick={tryCode}
              disabled={!code.trim() || loading}
              className="px-6 py-3 rounded-xl text-sm font-medium transition-all hover:scale-105 disabled:opacity-40"
              style={{ background: "linear-gradient(135deg, #4b0082, #6a0dad)" }}
            >
              {loading ? "..." : "Unlock"}
            </button>
          </div>
          <AnimatePresence>
            {error && (
              <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="text-white/40 text-xs mt-2 pl-1">
                {error}
              </motion.p>
            )}
          </AnimatePresence>
        </motion.div>

        {/* Result reveal */}
        <AnimatePresence>
          {result && (
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className="rounded-3xl p-8 mb-8 text-center"
              style={{ background: "linear-gradient(135deg, rgba(75,0,130,0.2), rgba(106,13,173,0.15))", border: "1px solid rgba(138,43,226,0.3)" }}
            >
              <motion.div animate={{ rotate: 360, scale: [1, 1.2, 1] }} transition={{ duration: 0.6 }}>
                <Sparkles size={32} className="text-purple-300 mx-auto mb-4" />
              </motion.div>
              <h3 className="text-xl text-white mb-3" style={{ fontFamily: "Cormorant Garamond, serif" }}>{result.title}</h3>
              {result.contentType === "text" && (
                <p className="text-white/70 leading-relaxed">{result.content}</p>
              )}
              {result.contentType === "image" && (
                <img src={result.content} alt={result.title} className="rounded-xl mx-auto max-w-full mt-2" />
              )}
              {result.contentType === "video" && (
                <video src={result.content} controls className="rounded-xl mx-auto max-w-full mt-2" />
              )}
            </motion.div>
          )}
        </AnimatePresence>

        {/* Discovered */}
        {discovered.length > 0 && (
          <div>
            <p className="text-white/25 text-xs uppercase tracking-widest mb-4 flex items-center gap-2">
              <Star size={10} /> Discovered ({discovered.length})
            </p>
            <div className="flex flex-wrap gap-2">
              {discovered.map(egg => (
                <button key={egg.id} onClick={() => setResult(egg)}
                  className="px-3 py-1.5 rounded-full text-xs text-purple-300 transition-colors hover:bg-purple-900/20"
                  style={{ background: "rgba(75,0,130,0.2)", border: "1px solid rgba(138,43,226,0.2)" }}>
                  {egg.title}
                </button>
              ))}
            </div>
          </div>
        )}

        <div className="mt-auto pt-12 text-center">
          <p className="text-white/15 text-xs">Hints are hidden throughout the universe. Keep exploring.</p>
        </div>
      </div>
    </div>
  );
}
