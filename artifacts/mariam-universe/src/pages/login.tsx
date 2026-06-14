import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { motion, AnimatePresence } from "framer-motion";
import { useToast } from "@/hooks/use-toast";
import { Sparkles, Loader2, Mail, Lock, Eye, EyeOff, Star, User, ChevronLeft } from "lucide-react";

const StarParticle = ({ index }: { index: number }) => {
  const size = (index % 3) * 0.8 + 0.8;
  const x = (index * 1.618 * 13.3) % 100;
  const y = (index * 1.618 * 7.7) % 100;
  const duration = (index % 4) + 3;
  const delay = (index % 6) * 0.9;
  return (
    <motion.div
      className="absolute rounded-full bg-white"
      style={{ width: size, height: size, left: `${x}%`, top: `${y}%` }}
      animate={{ opacity: [0.08, 0.5, 0.08], scale: [1, 1.2, 1] }}
      transition={{ duration, delay, repeat: Infinity, ease: "easeInOut" }}
    />
  );
};

type Mode = "login" | "register";

const inputBase =
  "w-full pl-11 pr-4 h-12 rounded-xl text-sm text-white placeholder-white/30 outline-none transition-all";
const inputStyle = {
  background: "rgba(255,255,255,0.05)",
  border: "1px solid rgba(255,255,255,0.1)",
};
const inputFocusStyle = {
  background: "rgba(255,255,255,0.07)",
  border: "1px solid rgba(218,165,32,0.4)",
};

function InputField({
  type,
  placeholder,
  value,
  onChange,
  icon: Icon,
  rightIcon,
  onRightIconClick,
}: {
  type: string;
  placeholder: string;
  value: string;
  onChange: (v: string) => void;
  icon: React.ElementType;
  rightIcon?: React.ElementType;
  onRightIconClick?: () => void;
}) {
  const [focused, setFocused] = useState(false);
  return (
    <div className="relative">
      <Icon
        className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 pointer-events-none"
        style={{ color: focused ? "#daa520" : "rgba(255,255,255,0.35)" }}
      />
      <input
        type={type}
        placeholder={placeholder}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        className={`${inputBase} ${rightIcon ? "pr-12" : "pr-4"}`}
        style={focused ? inputFocusStyle : inputStyle}
      />
      {rightIcon && onRightIconClick && (
        <button
          type="button"
          onClick={onRightIconClick}
          className="absolute right-4 top-1/2 -translate-y-1/2 text-white/30 hover:text-white transition-colors"
        >
          {(() => { const RIcon = rightIcon; return <RIcon className="w-4 h-4" />; })()}
        </button>
      )}
    </div>
  );
}

export default function LoginPage() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const [mode, setMode] = useState<Mode>("login");
  const [phase, setPhase] = useState<"idle" | "welcome">("idle");
  const [loading, setLoading] = useState(false);
  const [sessionLoading, setSessionLoading] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  // Login fields
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [rememberMe, setRememberMe] = useState(false);

  // Register fields
  const [regName, setRegName] = useState("");
  const [regEmail, setRegEmail] = useState("");
  const [regPassword, setRegPassword] = useState("");
  const [regConfirm, setRegConfirm] = useState("");

  useEffect(() => {
    fetch("/api/auth/me", { credentials: "include" })
      .then((r) => r.json())
      .then((s: { authenticated: boolean; role: string | null }) => {
        if (s.authenticated) {
          setLocation(s.role === "admin" ? "/dashboard" : "/universe");
        }
      })
      .catch(() => {})
      .finally(() => setSessionLoading(false));
  }, []);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) return;
    setLoading(true);
    try {
      const r = await fetch("/api/auth/login", {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password, rememberMe }),
      });
      const data = await r.json() as { success?: boolean; role?: string; name?: string; error?: string };
      if (!r.ok || !data.success) {
        toast({ variant: "destructive", title: "Access denied", description: data.error ?? "Invalid credentials." });
        setPassword("");
        return;
      }
      setPhase("welcome");
      setTimeout(() => {
        setLocation(data.role === "admin" ? "/dashboard" : "/universe");
      }, 1600);
    } catch {
      toast({ variant: "destructive", title: "Error", description: "Could not connect. Please try again." });
    } finally {
      setLoading(false);
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!regName || !regEmail || !regPassword) return;
    if (regPassword !== regConfirm) {
      toast({ variant: "destructive", title: "Passwords don't match", description: "Please make sure both passwords are the same." });
      return;
    }
    if (regPassword.length < 6) {
      toast({ variant: "destructive", title: "Password too short", description: "Password must be at least 6 characters." });
      return;
    }
    setLoading(true);
    try {
      const r = await fetch("/api/auth/register", {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: regName, email: regEmail, password: regPassword, rememberMe }),
      });
      const data = await r.json() as { success?: boolean; role?: string; name?: string; error?: string };
      if (!r.ok || !data.success) {
        toast({ variant: "destructive", title: "Registration failed", description: data.error ?? "Could not create account." });
        return;
      }
      setPhase("welcome");
      setTimeout(() => setLocation("/universe"), 1600);
    } catch {
      toast({ variant: "destructive", title: "Error", description: "Could not connect. Please try again." });
    } finally {
      setLoading(false);
    }
  };

  if (sessionLoading) {
    return (
      <div className="min-h-screen bg-[#09090f] flex items-center justify-center">
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
          className="w-8 h-8 border-2 border-amber-400 border-t-transparent rounded-full"
        />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#09090f] flex items-center justify-center p-4 relative overflow-hidden" style={{ fontFamily: "Inter, sans-serif" }}>
      <div className="absolute inset-0">
        <div className="absolute inset-0" style={{ background: "radial-gradient(ellipse at center, #0d0d1a 0%, #09090f 70%)" }} />
        {Array.from({ length: 55 }).map((_, i) => <StarParticle key={i} index={i} />)}
      </div>

      <div className="absolute top-1/4 left-1/4 w-96 h-96 rounded-full blur-[120px] pointer-events-none" style={{ background: "rgba(184,134,11,0.06)" }} />
      <div className="absolute bottom-1/4 right-1/4 w-80 h-80 rounded-full blur-[100px] pointer-events-none" style={{ background: "rgba(201,149,106,0.06)" }} />

      <AnimatePresence mode="wait">
        {phase === "welcome" ? (
          <motion.div key="welcome" initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="relative z-10 text-center">
            <motion.div animate={{ rotate: [0, 360] }} transition={{ duration: 2.5, ease: "linear", repeat: Infinity }}
              className="w-24 h-24 mx-auto mb-6 rounded-full flex items-center justify-center"
              style={{ border: "2px solid rgba(218,165,32,0.3)" }}>
              <Star className="w-10 h-10" style={{ color: "#daa520" }} />
            </motion.div>
            <h2 className="text-4xl font-light text-white mb-2" style={{ fontFamily: "Cormorant Garamond, serif" }}>Welcome</h2>
            <p className="text-white/40 text-sm">Entering The Mariam Universe...</p>
          </motion.div>
        ) : (
          <motion.div key="form" initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -24 }}
            transition={{ duration: 0.5 }} className="w-full max-w-md relative z-10">

            <div className="relative rounded-3xl p-8 md:p-10"
              style={{ background: "rgba(255,255,255,0.04)", backdropFilter: "blur(24px)", WebkitBackdropFilter: "blur(24px)", border: "1px solid rgba(255,255,255,0.08)", boxShadow: "0 32px 64px rgba(0,0,0,0.4)" }}>

              <div className="absolute top-0 left-1/2 -translate-x-1/2 w-32 h-px" style={{ background: "linear-gradient(to right, transparent, rgba(218,165,32,0.5), transparent)" }} />

              {/* Header */}
              <div className="text-center mb-7">
                <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ delay: 0.15, type: "spring" }}
                  className="w-14 h-14 mx-auto mb-4 rounded-2xl flex items-center justify-center relative"
                  style={{ background: "linear-gradient(135deg, rgba(218,165,32,0.15), rgba(201,149,106,0.15))", border: "1px solid rgba(218,165,32,0.2)" }}>
                  <Sparkles className="w-6 h-6" style={{ color: "#daa520" }} />
                </motion.div>
                <h1 className="text-3xl font-light text-white mb-1" style={{ fontFamily: "Cormorant Garamond, serif" }}>
                  {mode === "login" ? "Welcome Back" : "Join the Universe"}
                </h1>
                <p className="text-sm text-white/35">The Mariam Universe</p>
              </div>

              {/* Tabs */}
              <div className="flex rounded-xl p-1 mb-6" style={{ background: "rgba(255,255,255,0.05)" }}>
                {(["login", "register"] as const).map((m) => (
                  <button key={m} onClick={() => { setMode(m); setShowPassword(false); setShowConfirm(false); }}
                    className="flex-1 py-2 rounded-lg text-sm transition-all"
                    style={mode === m
                      ? { background: "rgba(218,165,32,0.2)", color: "#daa520", border: "1px solid rgba(218,165,32,0.3)" }
                      : { color: "rgba(255,255,255,0.4)" }}>
                    {m === "login" ? "Sign In" : "Register"}
                  </button>
                ))}
              </div>

              {/* Google Button */}
              <motion.button whileHover={{ scale: 1.01 }} whileTap={{ scale: 0.99 }} type="button"
                onClick={() => toast({ title: "Google sign-in coming soon", description: "Set GOOGLE_CLIENT_ID to enable Google authentication." })}
                className="w-full flex items-center justify-center gap-3 py-3 rounded-xl mb-4 text-sm transition-all text-white/70 hover:text-white"
                style={{ background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.1)" }}>
                <svg width="17" height="17" viewBox="0 0 18 18" xmlns="http://www.w3.org/2000/svg">
                  <path d="M17.64 9.2c0-.637-.057-1.251-.164-1.84H9v3.481h4.844c-.209 1.125-.843 2.078-1.796 2.717v2.258h2.908c1.702-1.567 2.684-3.874 2.684-6.615z" fill="#4285F4" />
                  <path d="M9 18c2.43 0 4.467-.806 5.956-2.184l-2.909-2.258c-.806.54-1.837.86-3.047.86-2.344 0-4.328-1.584-5.036-3.711H.957v2.332A8.997 8.997 0 009 18z" fill="#34A853" />
                  <path d="M3.964 10.707A5.41 5.41 0 013.682 9c0-.593.102-1.17.282-1.707V4.961H.957A8.996 8.996 0 000 9c0 1.452.348 2.827.957 4.039l3.007-2.332z" fill="#FBBC05" />
                  <path d="M9 3.58c1.321 0 2.508.454 3.44 1.345l2.582-2.58C13.463.891 11.426 0 9 0A8.997 8.997 0 00.957 4.961L3.964 7.293C4.672 5.163 6.656 3.58 9 3.58z" fill="#EA4335" />
                </svg>
                Continue with Google
              </motion.button>

              <div className="flex items-center gap-3 mb-5">
                <div className="flex-1 h-px" style={{ background: "rgba(255,255,255,0.08)" }} />
                <span className="text-xs text-white/25 uppercase tracking-wider">or</span>
                <div className="flex-1 h-px" style={{ background: "rgba(255,255,255,0.08)" }} />
              </div>

              {/* LOGIN FORM */}
              <AnimatePresence mode="wait">
                {mode === "login" ? (
                  <motion.form key="login-form" initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 10 }}
                    transition={{ duration: 0.2 }} onSubmit={handleLogin} className="space-y-4">
                    <div>
                      <label className="text-white/35 text-xs uppercase tracking-wider mb-1.5 block">Email</label>
                      <InputField type="email" placeholder="your@email.com" value={email} onChange={setEmail} icon={Mail} />
                    </div>
                    <div>
                      <label className="text-white/35 text-xs uppercase tracking-wider mb-1.5 block">Password</label>
                      <InputField type={showPassword ? "text" : "password"} placeholder="••••••••" value={password}
                        onChange={setPassword} icon={Lock} rightIcon={showPassword ? EyeOff : Eye} onRightIconClick={() => setShowPassword(v => !v)} />
                    </div>
                    <div className="flex items-center justify-between">
                      <label className="flex items-center gap-2 cursor-pointer">
                        <input type="checkbox" checked={rememberMe} onChange={e => setRememberMe(e.target.checked)}
                          className="w-4 h-4 rounded accent-amber-400" />
                        <span className="text-sm text-white/40">Remember me</span>
                      </label>
                      <button type="button" className="text-sm transition-colors hover:text-white"
                        style={{ color: "rgba(218,165,32,0.7)" }}
                        onClick={() => toast({ title: "Password reset", description: "Contact the universe administrator to reset your password." })}>
                        Forgot password?
                      </button>
                    </div>
                    <motion.button whileHover={{ scale: 1.01 }} whileTap={{ scale: 0.99 }} type="submit" disabled={loading || !email || !password}
                      className="w-full h-12 rounded-xl text-sm font-medium transition-all disabled:opacity-40 disabled:cursor-not-allowed"
                      style={{ background: "linear-gradient(135deg, #b8860b, #daa520)", color: "#09090f", boxShadow: "0 0 24px rgba(218,165,32,0.25)" }}>
                      {loading ? <Loader2 className="w-4 h-4 animate-spin mx-auto" /> : "Enter the Universe"}
                    </motion.button>
                    <p className="text-center text-xs text-white/20 mt-2">
                      No account?{" "}
                      <button type="button" onClick={() => setMode("register")} className="text-amber-400/60 hover:text-amber-400 transition-colors">
                        Create one
                      </button>
                    </p>
                  </motion.form>
                ) : (
                  <motion.form key="register-form" initial={{ opacity: 0, x: 10 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -10 }}
                    transition={{ duration: 0.2 }} onSubmit={handleRegister} className="space-y-4">
                    <div>
                      <label className="text-white/35 text-xs uppercase tracking-wider mb-1.5 block">Your Name</label>
                      <InputField type="text" placeholder="Mariam's friend" value={regName} onChange={setRegName} icon={User} />
                    </div>
                    <div>
                      <label className="text-white/35 text-xs uppercase tracking-wider mb-1.5 block">Email</label>
                      <InputField type="email" placeholder="your@email.com" value={regEmail} onChange={setRegEmail} icon={Mail} />
                    </div>
                    <div>
                      <label className="text-white/35 text-xs uppercase tracking-wider mb-1.5 block">Password</label>
                      <InputField type={showPassword ? "text" : "password"} placeholder="At least 6 characters" value={regPassword}
                        onChange={setRegPassword} icon={Lock} rightIcon={showPassword ? EyeOff : Eye} onRightIconClick={() => setShowPassword(v => !v)} />
                    </div>
                    <div>
                      <label className="text-white/35 text-xs uppercase tracking-wider mb-1.5 block">Confirm Password</label>
                      <InputField type={showConfirm ? "text" : "password"} placeholder="Repeat password" value={regConfirm}
                        onChange={setRegConfirm} icon={Lock} rightIcon={showConfirm ? EyeOff : Eye} onRightIconClick={() => setShowConfirm(v => !v)} />
                    </div>
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input type="checkbox" checked={rememberMe} onChange={e => setRememberMe(e.target.checked)} className="w-4 h-4 rounded accent-amber-400" />
                      <span className="text-sm text-white/40">Keep me signed in</span>
                    </label>
                    <motion.button whileHover={{ scale: 1.01 }} whileTap={{ scale: 0.99 }} type="submit"
                      disabled={loading || !regName || !regEmail || !regPassword || !regConfirm}
                      className="w-full h-12 rounded-xl text-sm font-medium transition-all disabled:opacity-40 disabled:cursor-not-allowed"
                      style={{ background: "linear-gradient(135deg, #b8860b, #daa520)", color: "#09090f", boxShadow: "0 0 24px rgba(218,165,32,0.25)" }}>
                      {loading ? <Loader2 className="w-4 h-4 animate-spin mx-auto" /> : "Create Account"}
                    </motion.button>
                    <p className="text-center text-xs text-white/20 mt-2">
                      Already have an account?{" "}
                      <button type="button" onClick={() => setMode("login")} className="text-amber-400/60 hover:text-amber-400 transition-colors">
                        Sign in
                      </button>
                    </p>
                  </motion.form>
                )}
              </AnimatePresence>

              <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-20 h-px" style={{ background: "linear-gradient(to right, transparent, rgba(201,149,106,0.35), transparent)" }} />
            </div>

            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.4 }} className="text-center mt-5">
              <a href="/universe" className="flex items-center justify-center gap-1.5 text-sm text-white/25 hover:text-white/50 transition-colors mx-auto w-fit">
                <ChevronLeft size={14} /> Back to The Mariam Universe
              </a>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
