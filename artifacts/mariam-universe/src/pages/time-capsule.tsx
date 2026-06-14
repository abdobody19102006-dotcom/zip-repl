import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Link } from "wouter";
import { ChevronLeft, Lock, Unlock, Clock, Calendar } from "lucide-react";

interface TimeCapsuleItem {
  id: number;
  title: string;
  content: string | null;
  contentType: string;
  unlockDate: string;
  isUnlocked: boolean;
  previewHint: string | null;
  createdAt: string;
}

function useTimeCapsule() {
  const [items, setItems] = useState<TimeCapsuleItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/time-capsule")
      .then(r => r.json())
      .then(setItems)
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  return { items, loading };
}

function CountdownTimer({ targetDate }: { targetDate: string }) {
  const [timeLeft, setTimeLeft] = useState({ days: 0, hours: 0, minutes: 0, seconds: 0 });

  useEffect(() => {
    const calc = () => {
      const diff = new Date(targetDate).getTime() - Date.now();
      if (diff <= 0) return;
      setTimeLeft({
        days: Math.floor(diff / 86400000),
        hours: Math.floor((diff % 86400000) / 3600000),
        minutes: Math.floor((diff % 3600000) / 60000),
        seconds: Math.floor((diff % 60000) / 1000),
      });
    };
    calc();
    const id = setInterval(calc, 1000);
    return () => clearInterval(id);
  }, [targetDate]);

  return (
    <div className="flex gap-3 justify-center">
      {Object.entries(timeLeft).map(([unit, val]) => (
        <div key={unit} className="text-center">
          <div className="text-2xl font-bold text-amber-400 tabular-nums">{String(val).padStart(2, "0")}</div>
          <div className="text-white/30 text-xs uppercase tracking-wider">{unit}</div>
        </div>
      ))}
    </div>
  );
}

export default function TimeCapsulePage() {
  const { items, loading } = useTimeCapsule();
  const [selected, setSelected] = useState<TimeCapsuleItem | null>(null);

  const locked = items.filter(i => !i.isUnlocked);
  const unlocked = items.filter(i => i.isUnlocked);

  return (
    <div className="min-h-screen bg-[#09090f]" style={{ fontFamily: "Inter, sans-serif" }}>
      {/* Stars */}
      <div className="fixed inset-0 pointer-events-none">
        {Array.from({ length: 50 }).map((_, i) => (
          <motion.div key={i} className="absolute rounded-full bg-white"
            style={{ left: `${Math.random() * 100}%`, top: `${Math.random() * 100}%`, width: `${Math.random() * 2 + 0.5}px`, height: `${Math.random() * 2 + 0.5}px`, opacity: Math.random() * 0.4 + 0.1 }}
            animate={{ opacity: [null, Math.random() * 0.5 + 0.1, null] }}
            transition={{ duration: Math.random() * 4 + 2, repeat: Infinity, repeatType: "mirror" }} />
        ))}
      </div>

      <div className="relative z-10 max-w-4xl mx-auto px-4 py-8">
        {/* Header */}
        <div className="flex items-center gap-4 mb-10">
          <Link href="/universe">
            <button className="flex items-center gap-2 text-white/50 hover:text-white transition-colors text-sm">
              <ChevronLeft size={16} />
              Back
            </button>
          </Link>
        </div>

        {/* Hero */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="text-center mb-14">
          <div className="inline-flex items-center justify-center w-20 h-20 rounded-2xl mb-6"
            style={{ background: "linear-gradient(135deg, #1a1a3e 0%, #2d1b5c 100%)", border: "1px solid rgba(138,43,226,0.3)" }}>
            <Clock size={36} className="text-purple-300" />
          </div>
          <h1 className="text-5xl font-light text-white mb-3" style={{ fontFamily: "Cormorant Garamond, serif" }}>
            Time Capsule
          </h1>
          <p className="text-white/40 text-base max-w-sm mx-auto">
            Messages, memories, and surprises sealed in time — waiting for the right moment to be revealed.
          </p>
        </motion.div>

        {loading && (
          <div className="text-center text-white/30 py-20">
            <motion.div animate={{ rotate: 360 }} transition={{ duration: 2, repeat: Infinity, ease: "linear" }}>
              <Clock size={32} className="mx-auto" />
            </motion.div>
          </div>
        )}

        {!loading && items.length === 0 && (
          <div className="text-center text-white/30 py-20">
            <Lock size={40} className="mx-auto mb-4 opacity-40" />
            <p>No time capsule items yet. Check back soon.</p>
          </div>
        )}

        {/* Locked items */}
        {locked.length > 0 && (
          <div className="mb-10">
            <h2 className="text-white/40 text-xs uppercase tracking-widest mb-5 flex items-center gap-2">
              <Lock size={12} /> Sealed — Opening Soon
            </h2>
            <div className="grid gap-4 md:grid-cols-2">
              {locked.map((item, i) => (
                <motion.div key={item.id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.08 }}
                  className="rounded-2xl p-6 relative overflow-hidden"
                  style={{ background: "rgba(138,43,226,0.05)", border: "1px solid rgba(138,43,226,0.15)" }}>
                  <div className="absolute inset-0 opacity-20"
                    style={{ background: "repeating-linear-gradient(45deg, transparent, transparent 10px, rgba(138,43,226,0.05) 10px, rgba(138,43,226,0.05) 20px)" }} />
                  <div className="relative">
                    <div className="flex items-start justify-between mb-4">
                      <div>
                        <Lock size={14} className="text-purple-400 mb-2" />
                        <h3 className="text-white/80 font-medium text-base">{item.title}</h3>
                        {item.previewHint && (
                          <p className="text-white/30 text-sm mt-1 italic">{item.previewHint}</p>
                        )}
                      </div>
                    </div>
                    <div className="flex items-center gap-2 text-white/30 text-xs mb-4">
                      <Calendar size={12} />
                      Unlocks {new Date(item.unlockDate).toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" })}
                    </div>
                    <CountdownTimer targetDate={item.unlockDate} />
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        )}

        {/* Unlocked items */}
        {unlocked.length > 0 && (
          <div>
            <h2 className="text-white/40 text-xs uppercase tracking-widest mb-5 flex items-center gap-2">
              <Unlock size={12} /> Revealed
            </h2>
            <div className="grid gap-4 md:grid-cols-2">
              {unlocked.map((item, i) => (
                <motion.div key={item.id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.08 }}
                  onClick={() => setSelected(item)}
                  className="rounded-2xl p-6 cursor-pointer transition-all hover:scale-[1.02]"
                  style={{ background: "rgba(184,134,11,0.06)", border: "1px solid rgba(184,134,11,0.2)" }}>
                  <Unlock size={14} className="text-amber-400 mb-2" />
                  <h3 className="text-white font-medium text-base mb-1">{item.title}</h3>
                  <p className="text-white/40 text-sm line-clamp-2">{item.content}</p>
                  <p className="text-white/25 text-xs mt-3">
                    Revealed {new Date(item.unlockDate).toLocaleDateString()}
                  </p>
                </motion.div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Detail modal */}
      <AnimatePresence>
        {selected && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4"
            style={{ background: "rgba(0,0,0,0.85)" }}
            onClick={() => setSelected(null)}>
            <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.9, opacity: 0 }}
              className="rounded-3xl p-8 max-w-lg w-full max-h-[80vh] overflow-y-auto"
              style={{ background: "#141420", border: "1px solid rgba(184,134,11,0.2)" }}
              onClick={e => e.stopPropagation()}>
              <Unlock size={20} className="text-amber-400 mb-4" />
              <h2 className="text-2xl text-white mb-2" style={{ fontFamily: "Cormorant Garamond, serif" }}>{selected.title}</h2>
              <p className="text-white/30 text-xs mb-6">
                Revealed on {new Date(selected.unlockDate).toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" })}
              </p>
              <p className="text-white/80 leading-relaxed whitespace-pre-wrap text-sm">{selected.content}</p>
              <button onClick={() => setSelected(null)} className="mt-6 text-white/40 hover:text-white text-sm transition-colors">Close</button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
