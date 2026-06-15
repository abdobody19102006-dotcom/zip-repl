import { useState, useEffect } from "react";
import { useLocation, Link } from "wouter";
import { motion, AnimatePresence } from "framer-motion";
import { useToast } from "@/hooks/use-toast";
import { ChevronLeft, User, Mail, Edit, Check, X, LogOut, BookHeart, Sparkles, Loader2 } from "lucide-react";

interface VisitorSession {
  authenticated: boolean;
  role: "admin" | "visitor" | null;
  name: string | null;
  email: string | null;
}

const inputStyle = {
  background: "rgba(255,255,255,0.05)",
  border: "1px solid rgba(255,255,255,0.1)",
};

export default function ProfilePage() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();

  const [session, setSession] = useState<VisitorSession | null>(null);
  const [loading, setLoading] = useState(true);
  const [editingName, setEditingName] = useState(false);
  const [nameInput, setNameInput] = useState("");
  const [savingName, setSavingName] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  useEffect(() => {
    fetch("/api/auth/me", { credentials: "include" })
      .then((r) => r.json())
      .then((s: VisitorSession) => {
        if (!s.authenticated) { setLocation("/login"); return; }
        if (s.role === "admin") { setLocation("/dashboard"); return; }
        setSession(s);
        setNameInput(s.name ?? "");
      })
      .catch(() => setLocation("/login"))
      .finally(() => setLoading(false));
  }, []);

  const handleSaveName = async () => {
    if (!nameInput.trim() || nameInput.trim().length < 2) {
      toast({ variant: "destructive", title: "Name too short", description: "Name must be at least 2 characters." });
      return;
    }
    setSavingName(true);
    try {
      const r = await fetch("/api/auth/profile", {
        method: "PATCH",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: nameInput.trim() }),
      });
      const data = await r.json() as { success?: boolean; name?: string; error?: string };
      if (!r.ok || !data.success) {
        toast({ variant: "destructive", title: "Error", description: data.error ?? "Could not update name." });
        return;
      }
      setSession((prev) => prev ? { ...prev, name: data.name ?? prev.name } : prev);
      setEditingName(false);
      toast({ description: "Display name updated." });
    } catch {
      toast({ variant: "destructive", title: "Error", description: "Could not connect. Please try again." });
    } finally {
      setSavingName(false);
    }
  };

  const handleLogout = async () => {
    setLoggingOut(true);
    try {
      await fetch("/api/auth/logout", { method: "POST", credentials: "include" });
    } catch {}
    setLocation("/universe");
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#09090f] flex items-center justify-center">
        <motion.div animate={{ rotate: 360 }} transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
          className="w-8 h-8 border-2 border-amber-400/60 border-t-transparent rounded-full" />
      </div>
    );
  }

  if (!session) return null;

  return (
    <div className="min-h-screen bg-[#09090f] relative overflow-hidden" style={{ fontFamily: "Inter, sans-serif" }}>
      {/* Background */}
      <div className="absolute inset-0" style={{ background: "radial-gradient(ellipse at 30% 20%, rgba(184,134,11,0.06) 0%, transparent 60%), radial-gradient(ellipse at 70% 80%, rgba(147,112,219,0.05) 0%, transparent 60%)" }} />
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-px h-32 opacity-30"
        style={{ background: "linear-gradient(to bottom, transparent, rgba(218,165,32,0.6), transparent)" }} />

      {/* Header */}
      <header className="relative z-10 flex items-center gap-4 px-6 pt-6 pb-4">
        <Link href="/universe">
          <button className="flex items-center gap-1.5 text-white/40 hover:text-white/70 transition-colors text-sm">
            <ChevronLeft size={16} /> Back
          </button>
        </Link>
        <div className="flex-1" />
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 rounded-full bg-emerald-400/60" />
          <span className="text-white/30 text-xs">Visitor</span>
        </div>
      </header>

      <div className="relative z-10 max-w-lg mx-auto px-6 pb-20 pt-6">
        {/* Profile Card */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}
          className="rounded-3xl p-8 mb-6"
          style={{ background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.08)", backdropFilter: "blur(20px)" }}>

          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-24 h-px"
            style={{ background: "linear-gradient(to right, transparent, rgba(218,165,32,0.4), transparent)" }} />

          {/* Avatar */}
          <div className="flex justify-center mb-6">
            <div className="w-20 h-20 rounded-2xl flex items-center justify-center relative"
              style={{ background: "linear-gradient(135deg, rgba(218,165,32,0.12), rgba(147,112,219,0.12))", border: "1px solid rgba(218,165,32,0.2)" }}>
              <User size={32} className="text-amber-400/70" />
              <div className="absolute -bottom-1 -right-1 w-5 h-5 rounded-full flex items-center justify-center"
                style={{ background: "rgba(52,199,89,0.2)", border: "1px solid rgba(52,199,89,0.4)" }}>
                <div className="w-2 h-2 rounded-full bg-emerald-400" />
              </div>
            </div>
          </div>

          {/* Title */}
          <div className="text-center mb-8">
            <h1 className="text-2xl font-light text-white mb-1" style={{ fontFamily: "Cormorant Garamond, serif" }}>
              Your Profile
            </h1>
            <p className="text-white/30 text-sm">Member of The Mariam Universe</p>
          </div>

          {/* Fields */}
          <div className="space-y-4">
            {/* Display Name */}
            <div className="rounded-2xl p-4" style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.06)" }}>
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2">
                  <User size={13} className="text-amber-400/60" />
                  <span className="text-white/35 text-xs uppercase tracking-wider">Display Name</span>
                </div>
                {!editingName && (
                  <button onClick={() => { setEditingName(true); setNameInput(session.name ?? ""); }}
                    className="text-amber-400/40 hover:text-amber-400 transition-colors">
                    <Edit size={13} />
                  </button>
                )}
              </div>
              <AnimatePresence mode="wait">
                {editingName ? (
                  <motion.div key="edit" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                    className="flex items-center gap-2">
                    <input
                      value={nameInput}
                      onChange={(e) => setNameInput(e.target.value)}
                      onKeyDown={(e) => { if (e.key === "Enter") handleSaveName(); if (e.key === "Escape") setEditingName(false); }}
                      autoFocus
                      className="flex-1 text-white text-sm px-3 py-2 rounded-xl outline-none"
                      style={inputStyle}
                      maxLength={50}
                    />
                    <button onClick={handleSaveName} disabled={savingName}
                      className="w-8 h-8 rounded-lg flex items-center justify-center text-emerald-400 hover:text-emerald-300 transition-colors disabled:opacity-40"
                      style={{ background: "rgba(52,199,89,0.1)" }}>
                      {savingName ? <Loader2 size={13} className="animate-spin" /> : <Check size={13} />}
                    </button>
                    <button onClick={() => setEditingName(false)} disabled={savingName}
                      className="w-8 h-8 rounded-lg flex items-center justify-center text-white/30 hover:text-white/60 transition-colors"
                      style={{ background: "rgba(255,255,255,0.05)" }}>
                      <X size={13} />
                    </button>
                  </motion.div>
                ) : (
                  <motion.div key="display" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                    <p className="text-white text-sm font-medium">{session.name ?? "—"}</p>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Email (read-only) */}
            <div className="rounded-2xl p-4" style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.06)" }}>
              <div className="flex items-center gap-2 mb-2">
                <Mail size={13} className="text-amber-400/60" />
                <span className="text-white/35 text-xs uppercase tracking-wider">Email</span>
                <span className="ml-auto text-white/15 text-xs">Read-only</span>
              </div>
              <p className="text-white/50 text-sm">{session.email ?? "—"}</p>
            </div>
          </div>
        </motion.div>

        {/* Quick Actions */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, delay: 0.1 }}
          className="space-y-3 mb-6">
          <h2 className="text-white/25 text-xs uppercase tracking-widest px-1">Quick Links</h2>

          <Link href="/guestbook">
            <motion.div whileHover={{ scale: 1.01 }} className="rounded-2xl p-4 flex items-center gap-4 cursor-pointer"
              style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.06)" }}>
              <div className="w-10 h-10 rounded-xl flex items-center justify-center"
                style={{ background: "rgba(218,165,32,0.08)", border: "1px solid rgba(218,165,32,0.15)" }}>
                <BookHeart size={18} className="text-amber-400/70" />
              </div>
              <div>
                <div className="text-white text-sm font-medium">Guestbook</div>
                <div className="text-white/35 text-xs">Leave a message for Mariam</div>
              </div>
              <ChevronLeft size={14} className="ml-auto text-white/20 rotate-180" />
            </motion.div>
          </Link>

          <Link href="/ai">
            <motion.div whileHover={{ scale: 1.01 }} className="rounded-2xl p-4 flex items-center gap-4 cursor-pointer"
              style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.06)" }}>
              <div className="w-10 h-10 rounded-xl flex items-center justify-center"
                style={{ background: "rgba(147,112,219,0.08)", border: "1px solid rgba(147,112,219,0.15)" }}>
                <Sparkles size={18} className="text-purple-400/70" />
              </div>
              <div>
                <div className="text-white text-sm font-medium">AI Assistant</div>
                <div className="text-white/35 text-xs">Chat with Mariam's AI</div>
              </div>
              <ChevronLeft size={14} className="ml-auto text-white/20 rotate-180" />
            </motion.div>
          </Link>
        </motion.div>

        {/* Sign Out */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, delay: 0.2 }}>
          <button
            onClick={handleLogout}
            disabled={loggingOut}
            className="w-full rounded-2xl p-4 flex items-center justify-center gap-3 text-rose-400/60 hover:text-rose-400 transition-all disabled:opacity-40"
            style={{ background: "rgba(239,68,68,0.04)", border: "1px solid rgba(239,68,68,0.1)" }}>
            {loggingOut
              ? <Loader2 size={15} className="animate-spin" />
              : <LogOut size={15} />}
            <span className="text-sm">Sign Out</span>
          </button>
        </motion.div>
      </div>
    </div>
  );
}
