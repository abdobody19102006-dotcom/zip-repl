import { motion } from "framer-motion";
import { Link } from "wouter";
import { ShieldX, ArrowLeft, Star } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function AccessDenied() {
  return (
    <div className="min-h-screen bg-background flex flex-col items-center justify-center p-6 relative overflow-hidden">
      {/* Background */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_hsl(0_40%_8%)_0%,_hsl(231_42%_5%)_70%)]" />

      {/* Stars */}
      {[...Array(30)].map((_, i) => (
        <motion.div
          key={i}
          className="absolute rounded-full bg-white"
          style={{
            width: Math.random() * 2 + 1,
            height: Math.random() * 2 + 1,
            left: `${Math.random() * 100}%`,
            top: `${Math.random() * 100}%`,
          }}
          animate={{ opacity: [0.1, 0.5, 0.1] }}
          transition={{ duration: Math.random() * 4 + 2, repeat: Infinity, delay: Math.random() * 3 }}
        />
      ))}

      {/* Glow */}
      <div className="absolute top-1/3 left-1/2 -translate-x-1/2 w-96 h-96 bg-destructive/10 rounded-full blur-[120px]" />

      <motion.div
        initial={{ opacity: 0, scale: 0.8 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.6, ease: "easeOut" }}
        className="relative z-10 text-center max-w-md"
      >
        {/* Icon */}
        <motion.div
          initial={{ rotate: -10 }}
          animate={{ rotate: [0, -5, 5, 0] }}
          transition={{ duration: 0.5, delay: 0.3 }}
          className="w-24 h-24 mx-auto mb-8 rounded-3xl flex items-center justify-center"
          style={{
            background: "rgba(220, 38, 38, 0.1)",
            border: "1px solid rgba(220, 38, 38, 0.2)",
            boxShadow: "0 0 40px rgba(220, 38, 38, 0.15)",
          }}
        >
          <ShieldX className="w-12 h-12 text-red-400" />
        </motion.div>

        {/* Decorative stars */}
        <div className="flex items-center justify-center gap-3 mb-4">
          <div className="h-px w-12 bg-gradient-to-r from-transparent to-border" />
          <Star className="w-3 h-3 text-muted-foreground/40 fill-current" />
          <div className="h-px w-12 bg-gradient-to-l from-transparent to-border" />
        </div>

        <motion.h1
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="text-4xl md:text-5xl font-serif mb-4"
          style={{ color: "hsl(var(--foreground))" }}
        >
          Access Denied
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.35 }}
          className="text-muted-foreground text-lg mb-2"
        >
          This universe has only one guardian.
        </motion.p>

        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5 }}
          className="text-muted-foreground/60 text-sm mb-10"
        >
          The admin dashboard is reserved for the sole administrator. Your access attempt has been noted.
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6 }}
          className="flex flex-col sm:flex-row gap-3 justify-center"
        >
          <Button asChild variant="outline" className="gap-2 border-border">
            <Link href="/login">
              <ArrowLeft className="w-4 h-4" />
              Try Again
            </Link>
          </Button>
          <Button
            asChild
            style={{
              background: "linear-gradient(135deg, hsl(43 96% 62%), hsl(43 96% 52%))",
              color: "hsl(231 42% 7%)",
            }}
          >
            <Link href="/universe">
              Enter as Visitor
            </Link>
          </Button>
        </motion.div>

        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.8 }}
          className="text-xs text-muted-foreground/40 mt-10"
        >
          If you believe this is an error, please contact the universe administrator.
        </motion.p>
      </motion.div>
    </div>
  );
}
