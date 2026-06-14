import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useLocation } from "wouter";
import confetti from "canvas-confetti";
import { Volume2, VolumeX } from "lucide-react";
import { Button } from "@/components/ui/button";

const LOADING_LINES = [
  "Initializing The Mariam Universe...",
  "Collecting memories...",
  "Processing adventures...",
  "Loading laughter...",
  "Building stories...",
  "Synchronizing universe..."
];

export default function IntroPage() {
  const [, setLocation] = useLocation();
  const [loadingStep, setLoadingStep] = useState(0);
  const [phase, setPhase] = useState<"loading" | "reveal">("loading");
  const [isMuted, setIsMuted] = useState(true);

  useEffect(() => {
    if (phase === "loading") {
      if (loadingStep < LOADING_LINES.length) {
        const timer = setTimeout(() => {
          setLoadingStep((prev) => prev + 1);
        }, 500);
        return () => clearTimeout(timer);
      } else {
        const timer = setTimeout(() => {
          setPhase("reveal");
        }, 1000);
        return () => clearTimeout(timer);
      }
    }
  }, [loadingStep, phase]);

  useEffect(() => {
    if (phase === "reveal") {
      triggerConfetti();
    }
  }, [phase]);

  const triggerConfetti = () => {
    const duration = 3000;
    const end = Date.now() + duration;

    const frame = () => {
      confetti({
        particleCount: 5,
        angle: 60,
        spread: 55,
        origin: { x: 0 },
        colors: ["#ffd700", "#b76e79", "#ffffff"]
      });
      confetti({
        particleCount: 5,
        angle: 120,
        spread: 55,
        origin: { x: 1 },
        colors: ["#ffd700", "#b76e79", "#ffffff"]
      });

      if (Date.now() < end) {
        requestAnimationFrame(frame);
      }
    };
    frame();
  };

  const ParticleBackground = () => (
    <div className="absolute inset-0 overflow-hidden pointer-events-none">
      {[...Array(50)].map((_, i) => (
        <motion.div
          key={i}
          className="absolute w-1 h-1 bg-white rounded-full opacity-30"
          initial={{
            x: Math.random() * (typeof window !== 'undefined' ? window.innerWidth : 1000),
            y: Math.random() * (typeof window !== 'undefined' ? window.innerHeight : 1000),
            scale: Math.random() * 2,
          }}
          animate={{
            y: [null, Math.random() * -100 - 50],
            opacity: [0.3, 0.8, 0],
          }}
          transition={{
            duration: Math.random() * 5 + 3,
            repeat: Infinity,
            ease: "linear",
          }}
        />
      ))}
    </div>
  );

  return (
    <div className="relative min-h-screen bg-background overflow-hidden flex flex-col items-center justify-center text-foreground font-sans">
      <ParticleBackground />

      <div className="absolute top-6 right-6 z-50">
        <Button
          variant="ghost"
          size="icon"
          className="text-primary hover:text-primary-foreground hover:bg-primary/20 rounded-full"
          onClick={() => setIsMuted(!isMuted)}
        >
          {isMuted ? <VolumeX className="w-5 h-5" /> : <Volume2 className="w-5 h-5" />}
        </Button>
      </div>

      <AnimatePresence mode="wait">
        {phase === "loading" && (
          <motion.div
            key="loading"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, transition: { duration: 1 } }}
            className="flex flex-col items-center justify-center space-y-4 max-w-md w-full px-6"
          >
            <div className="h-64 flex flex-col justify-end w-full">
              {LOADING_LINES.slice(0, loadingStep).map((line, idx) => (
                <motion.p
                  key={idx}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="text-sm md:text-base text-muted-foreground font-mono mb-2 text-center"
                >
                  {line}
                </motion.p>
              ))}
            </div>
          </motion.div>
        )}

        {phase === "reveal" && (
          <motion.div
            key="reveal"
            className="flex flex-col items-center justify-center z-10 px-6 text-center"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 1.5, ease: "easeOut" }}
          >
            <motion.h1 
              className="text-5xl md:text-7xl lg:text-8xl font-serif text-transparent bg-clip-text bg-gradient-to-br from-primary via-secondary to-white drop-shadow-lg mb-6"
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.5, duration: 1 }}
            >
              The Mariam Universe
            </motion.h1>
            
            <motion.p 
              className="text-lg md:text-xl text-muted-foreground max-w-2xl font-light tracking-wide mb-12"
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 1.5, duration: 1 }}
            >
              A universe built from memories, laughter, stories, and unforgettable moments.
            </motion.p>
            
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 2.5, duration: 1 }}
            >
              <Button 
                onClick={() => setLocation("/universe")}
                className="bg-primary hover:bg-primary/90 text-primary-foreground font-medium text-lg px-8 py-6 rounded-full shadow-[0_0_30px_rgba(255,215,0,0.3)] hover:shadow-[0_0_50px_rgba(255,215,0,0.5)] transition-all duration-500 hover:scale-105"
              >
                Enter The Universe
              </Button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
