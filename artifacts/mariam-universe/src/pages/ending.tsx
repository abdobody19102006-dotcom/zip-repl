import { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Link } from "wouter";
import { Heart, Sparkles, Star } from "lucide-react";
import confetti from "canvas-confetti";

const FINAL_MESSAGE = `To Mariam —

You are a universe unto yourself.
A collection of moments, laughter, tears, and triumphs
that no archive could ever fully capture.

Every memory here is a star in your constellation.
Every achievement, a beacon.
Every message from those who love you —
a testament to the light you carry.

This is not the end of your story.
This is merely the beginning of remembering
how extraordinary you truly are.

With love, always.`;

export default function EndingPage() {
  const [phase, setPhase] = useState<"idle" | "starting" | "revealing" | "complete">("idle");
  const [charIndex, setCharIndex] = useState(0);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const launchConfetti = () => {
    const duration = 6000;
    const end = Date.now() + duration;
    const colors = ["#b8860b", "#daa520", "#c9956a", "#9370db", "#4169e1", "#ffffff"];
    const frame = () => {
      confetti({ particleCount: 3, angle: 60, spread: 55, origin: { x: 0 }, colors });
      confetti({ particleCount: 3, angle: 120, spread: 55, origin: { x: 1 }, colors });
      if (Date.now() < end) requestAnimationFrame(frame);
    };
    frame();
    setTimeout(() => {
      confetti({ particleCount: 120, spread: 100, origin: { y: 0.6 }, colors });
    }, 2000);
    setTimeout(() => {
      confetti({ particleCount: 80, spread: 70, origin: { y: 0.4 }, colors, shapes: ["star"] });
    }, 4000);
  };

  const begin = () => {
    setPhase("starting");
    setTimeout(() => {
      setPhase("revealing");
      launchConfetti();
    }, 1500);
  };

  useEffect(() => {
    if (phase !== "revealing") return;
    intervalRef.current = setInterval(() => {
      setCharIndex(prev => {
        if (prev >= FINAL_MESSAGE.length) {
          clearInterval(intervalRef.current!);
          setPhase("complete");
          return prev;
        }
        return prev + 1;
      });
    }, 22);
    return () => { if (intervalRef.current) clearInterval(intervalRef.current); };
  }, [phase]);

  return (
    <div className="min-h-screen bg-[#04040a] flex flex-col items-center justify-center relative overflow-hidden"
      style={{ fontFamily: "Inter, sans-serif" }}>

      {/* Deep space stars */}
      {Array.from({ length: 120 }).map((_, i) => (
        <motion.div key={i} className="absolute rounded-full bg-white pointer-events-none"
          style={{ left: `${Math.random() * 100}%`, top: `${Math.random() * 100}%`, width: `${Math.random() * 2.5 + 0.5}px`, height: `${Math.random() * 2.5 + 0.5}px`, opacity: Math.random() * 0.6 + 0.1 }}
          animate={{ opacity: [null, Math.random() * 0.7 + 0.1, null], scale: [1, Math.random() * 0.5 + 0.8, 1] }}
          transition={{ duration: Math.random() * 5 + 2, repeat: Infinity, repeatType: "mirror", delay: Math.random() * 3 }} />
      ))}

      {/* Ambient glow */}
      <motion.div className="absolute inset-0 pointer-events-none"
        animate={{ opacity: phase === "idle" ? 0 : 1 }} transition={{ duration: 3 }}
        style={{ background: "radial-gradient(ellipse at center, rgba(184,134,11,0.06) 0%, transparent 70%)" }} />

      <div className="relative z-10 max-w-2xl mx-auto px-6 text-center w-full">

        {/* Idle state */}
        <AnimatePresence mode="wait">
          {phase === "idle" && (
            <motion.div key="idle" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }}>
              <motion.div animate={{ scale: [1, 1.08, 1], rotate: [0, 3, -3, 0] }} transition={{ duration: 4, repeat: Infinity }}
                className="inline-flex items-center justify-center w-24 h-24 rounded-3xl mb-8"
                style={{ background: "linear-gradient(135deg, #1a0a2e 0%, #0d1117 100%)", border: "1px solid rgba(184,134,11,0.2)" }}>
                <Heart size={40} className="text-rose-400" />
              </motion.div>
              <h1 className="text-5xl md:text-6xl text-white mb-4 font-light" style={{ fontFamily: "Cormorant Garamond, serif" }}>
                A Final Word
              </h1>
              <p className="text-white/40 text-base mb-12 max-w-sm mx-auto leading-relaxed">
                Before you leave this universe, there is one last thing to experience.
              </p>
              <motion.button onClick={begin} whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.97 }}
                className="px-10 py-4 rounded-full text-white font-medium text-base transition-all"
                style={{ background: "linear-gradient(135deg, #b8860b 0%, #daa520 50%, #c9956a 100%)", boxShadow: "0 0 40px rgba(184,134,11,0.3)" }}>
                Open the Ending
              </motion.button>
            </motion.div>
          )}

          {phase === "starting" && (
            <motion.div key="starting" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
              <motion.div animate={{ scale: [1, 1.3, 1], opacity: [1, 0.5, 1] }} transition={{ duration: 1.2, repeat: 1 }}>
                <Sparkles size={48} className="mx-auto text-amber-400" />
              </motion.div>
            </motion.div>
          )}

          {(phase === "revealing" || phase === "complete") && (
            <motion.div key="letter" initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 1.2 }}>
              {/* Floating stars */}
              {Array.from({ length: 8 }).map((_, i) => (
                <motion.div key={i} className="absolute pointer-events-none"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: [0, 0.6, 0], y: [20, -60], x: [(Math.random() - 0.5) * 100] }}
                  transition={{ duration: 3 + Math.random() * 2, delay: i * 0.5, repeat: Infinity, repeatDelay: 4 }}
                  style={{ left: `${20 + Math.random() * 60}%`, bottom: "10%" }}>
                  <Star size={10} className="text-amber-300" fill="currentColor" />
                </motion.div>
              ))}

              <div className="rounded-3xl p-8 md:p-12 text-left"
                style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(184,134,11,0.12)", backdropFilter: "blur(20px)" }}>
                <div className="flex justify-center mb-8">
                  <Heart size={28} className="text-rose-400" fill="currentColor" />
                </div>
                <p className="text-white/85 text-lg leading-[2] whitespace-pre-wrap"
                  style={{ fontFamily: "Cormorant Garamond, serif", letterSpacing: "0.01em" }}>
                  {FINAL_MESSAGE.slice(0, charIndex)}
                  {phase === "revealing" && (
                    <motion.span animate={{ opacity: [1, 0] }} transition={{ duration: 0.5, repeat: Infinity }}>|</motion.span>
                  )}
                </p>
              </div>

              {phase === "complete" && (
                <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 1.5 }} className="mt-10 flex flex-col items-center gap-4">
                  <p className="text-white/30 text-sm">You have experienced Mariam's Universe</p>
                  <div className="flex gap-3">
                    <Link href="/universe">
                      <button className="px-6 py-2.5 rounded-full text-white/70 hover:text-white text-sm transition-colors"
                        style={{ background: "rgba(255,255,255,0.06)", border: "1px solid rgba(255,255,255,0.1)" }}>
                        Back to Universe
                      </button>
                    </Link>
                    <button onClick={() => { setPhase("idle"); setCharIndex(0); }}
                      className="px-6 py-2.5 rounded-full text-amber-400 text-sm transition-colors"
                      style={{ background: "rgba(184,134,11,0.1)", border: "1px solid rgba(184,134,11,0.2)" }}>
                      Experience Again
                    </button>
                  </div>
                </motion.div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
