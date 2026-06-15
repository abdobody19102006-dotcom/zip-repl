import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Link } from "wouter";
import { ChevronLeft, Send, Sparkles, Star, Clock, Check } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

interface GuestbookEntry {
  id: number;
  authorName: string;
  message: string;
  relationship: string | null;
  status: string;
  createdAt: string;
}

interface Session {
  authenticated: boolean;
  role: "admin" | "visitor" | null;
  name: string | null;
}

function StarParticle({ i }: { i: number }) {
  const size = (i % 3) * 0.7 + 0.6;
  const x = (i * 1.618 * 11.3) % 100;
  const y = (i * 1.618 * 8.1) % 100;
  const dur = (i % 4) + 3;
  const delay = (i % 7) * 0.8;
  return (
    <motion.div
      className="absolute rounded-full bg-white pointer-events-none"
      style={{ width: size, height: size, left: `${x}%`, top: `${y}%` }}
      animate={{ opacity: [0.06, 0.35, 0.06] }}
      transition={{ duration: dur, delay, repeat: Infinity, ease: "easeInOut" }}
    />
  );
}

export default function GuestbookPage() {
  const { toast } = useToast();
  const [session, setSession] = useState<Session | null>(null);
  const [entries, setEntries] = useState<GuestbookEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const [authorName, setAuthorName] = useState("");
  const [relationship, setRelationship] = useState("");
  const [message, setMessage] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    fetch("/api/auth/me", { credentials: "include" })
      .then((r) => r.json())
      .then((s: Session) => {
        setSession(s);
        if (s.authenticated && s.name) setAuthorName(s.name);
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    fetch("/api/guestbook", { credentials: "include" })
      .then((r) => r.json())
      .then((data: GuestbookEntry[]) => setEntries(Array.isArray(data) ? data : []))
      .catch(() => setEntries([]))
      .finally(() => setLoading(false));
  }, []);

  const validate = () => {
    const e: Record<string, string> = {};
    if (!authorName.trim() || authorName.trim().length < 2) e.authorName = "Name must be at least 2 characters";
    if (!message.trim() || message.trim().length < 5) e.message = "Message must be at least 5 characters";
    if (message.trim().length > 1000) e.message = "Message must be under 1000 characters";
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
    setSubmitting(true);
    try {
      const r = await fetch("/api/guestbook", {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          authorName: authorName.trim(),
          message: message.trim(),
          relationship: relationship.trim() || undefined,
        }),
      });
      if (!r.ok) {
        const data = await r.json() as { error?: string };
        toast({ variant: "destructive", title: "Could not send", description: data.error ?? "Please try again." });
        return;
      }
      setSubmitted(true);
      setMessage("");
      setRelationship("");
    } catch {
      toast({ variant: "destructive", title: "Network error", description: "Could not connect. Please try again." });
    } finally {
      setSubmitting(false);
    }
  };

  const inputStyle = {
    background: "rgba(255,255,255,0.04)",
    border: "1px solid rgba(255,255,255,0.1)",
    color: "white",
    outline: "none",
    transition: "border-color 0.2s",
  };

  return (
    <div
      className="min-h-screen relative overflow-hidden"
      style={{ background: "radial-gradient(ellipse at center, #0d0d1a 0%, #09090f 70%)", fontFamily: "Inter, sans-serif" }}
    >
      {/* Stars */}
      <div className="absolute inset-0 pointer-events-none">
        {Array.from({ length: 50 }).map((_, i) => <StarParticle key={i} i={i} />)}
      </div>
      <div className="absolute top-1/4 left-1/5 w-80 h-80 rounded-full blur-[120px] pointer-events-none opacity-30"
        style={{ background: "rgba(184,134,11,0.07)" }} />
      <div className="absolute bottom-1/4 right-1/5 w-64 h-64 rounded-full blur-[100px] pointer-events-none opacity-30"
        style={{ background: "rgba(183,110,121,0.07)" }} />

      <div className="relative z-10 max-w-6xl mx-auto px-6 py-10">
        {/* Back nav */}
        <Link href="/universe">
          <motion.div
            whileHover={{ x: -3 }}
            className="inline-flex items-center gap-1.5 text-sm mb-12 cursor-pointer"
            style={{ color: "rgba(255,255,255,0.35)" }}
          >
            <ChevronLeft size={16} />
            Back to Universe
          </motion.div>
        </Link>

        <div className="grid grid-cols-1 lg:grid-cols-11 gap-14">
          {/* LEFT: Form */}
          <div className="lg:col-span-5 space-y-8">
            <div>
              <div className="flex items-center gap-3 mb-3">
                <h1 className="text-4xl md:text-5xl font-light text-white" style={{ fontFamily: "Cormorant Garamond, serif" }}>
                  Guestbook
                </h1>
                <Star className="w-7 h-7" style={{ color: "#daa520" }} />
              </div>
              <p className="text-base leading-relaxed" style={{ color: "rgba(255,255,255,0.35)" }}>
                Leave a message, a memory, or a wish. Let the universe know you were here.
              </p>
            </div>

            <AnimatePresence mode="wait">
              {submitted ? (
                <motion.div
                  key="success"
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0 }}
                  className="rounded-3xl p-8 text-center"
                  style={{ background: "rgba(255,255,255,0.04)", border: "1px solid rgba(218,165,32,0.2)", backdropFilter: "blur(20px)" }}
                >
                  <div className="w-14 h-14 mx-auto mb-5 rounded-2xl flex items-center justify-center"
                    style={{ background: "rgba(218,165,32,0.1)", border: "1px solid rgba(218,165,32,0.25)" }}>
                    <Check size={24} style={{ color: "#daa520" }} />
                  </div>
                  <h3 className="text-xl font-light text-white mb-2" style={{ fontFamily: "Cormorant Garamond, serif" }}>
                    Message Received
                  </h3>
                  <p className="text-sm leading-relaxed mb-1" style={{ color: "rgba(255,255,255,0.45)" }}>
                    Your message is awaiting admin approval.
                  </p>
                  <p className="text-xs" style={{ color: "rgba(255,255,255,0.25)" }}>
                    Once approved, it will appear in the guestbook for all to see.
                  </p>
                  <div className="flex items-center justify-center gap-2 mt-5 rounded-xl py-2 px-4"
                    style={{ background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.07)" }}>
                    <Clock size={12} style={{ color: "rgba(255,200,0,0.5)" }} />
                    <span className="text-xs" style={{ color: "rgba(255,255,255,0.3)" }}>Pending moderation</span>
                  </div>
                  <button
                    onClick={() => setSubmitted(false)}
                    className="mt-5 text-xs transition-colors"
                    style={{ color: "rgba(218,165,32,0.6)" }}
                  >
                    Send another message
                  </button>
                </motion.div>
              ) : (
                <motion.form
                  key="form"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  onSubmit={handleSubmit}
                  className="rounded-3xl p-7 space-y-5"
                  style={{ background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.08)", backdropFilter: "blur(20px)" }}
                >
                  <div className="absolute top-0 left-1/2 -translate-x-1/2 w-28 h-px"
                    style={{ background: "linear-gradient(to right, transparent, rgba(218,165,32,0.4), transparent)" }} />

                  {/* Name */}
                  <div>
                    <label className="block text-xs uppercase tracking-wider mb-1.5" style={{ color: "rgba(255,255,255,0.35)" }}>
                      Your Name
                    </label>
                    <input
                      type="text"
                      value={authorName}
                      onChange={(e) => setAuthorName(e.target.value)}
                      placeholder="How should we call you?"
                      maxLength={50}
                      className="w-full px-4 py-3 rounded-xl text-sm placeholder-white/20"
                      style={inputStyle}
                      onFocus={(e) => (e.target.style.borderColor = "rgba(218,165,32,0.4)")}
                      onBlur={(e) => (e.target.style.borderColor = "rgba(255,255,255,0.1)")}
                    />
                    {errors.authorName && <p className="text-xs mt-1" style={{ color: "#f87171" }}>{errors.authorName}</p>}
                  </div>

                  {/* Relationship */}
                  <div>
                    <label className="block text-xs uppercase tracking-wider mb-1.5" style={{ color: "rgba(255,255,255,0.35)" }}>
                      Relationship <span style={{ color: "rgba(255,255,255,0.2)", textTransform: "none" }}>(optional)</span>
                    </label>
                    <input
                      type="text"
                      value={relationship}
                      onChange={(e) => setRelationship(e.target.value)}
                      placeholder="Friend, Family, Colleague..."
                      maxLength={50}
                      className="w-full px-4 py-3 rounded-xl text-sm placeholder-white/20"
                      style={inputStyle}
                      onFocus={(e) => (e.target.style.borderColor = "rgba(218,165,32,0.4)")}
                      onBlur={(e) => (e.target.style.borderColor = "rgba(255,255,255,0.1)")}
                    />
                  </div>

                  {/* Message */}
                  <div>
                    <label className="block text-xs uppercase tracking-wider mb-1.5" style={{ color: "rgba(255,255,255,0.35)" }}>
                      Message
                    </label>
                    <textarea
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      placeholder="Write your message here..."
                      maxLength={1000}
                      rows={4}
                      className="w-full px-4 py-3 rounded-xl text-sm placeholder-white/20 resize-none"
                      style={inputStyle}
                      onFocus={(e) => (e.target.style.borderColor = "rgba(218,165,32,0.4)")}
                      onBlur={(e) => (e.target.style.borderColor = "rgba(255,255,255,0.1)")}
                    />
                    <div className="flex items-center justify-between mt-1">
                      {errors.message
                        ? <p className="text-xs" style={{ color: "#f87171" }}>{errors.message}</p>
                        : <span />}
                      <span className="text-xs" style={{ color: "rgba(255,255,255,0.2)" }}>{message.length}/1000</span>
                    </div>
                  </div>

                  {/* Info note */}
                  <div className="flex items-center gap-2 rounded-xl px-3 py-2"
                    style={{ background: "rgba(255,255,255,0.02)", border: "1px solid rgba(255,255,255,0.05)" }}>
                    <Clock size={11} style={{ color: "rgba(255,200,0,0.5)", flexShrink: 0 }} />
                    <span className="text-xs" style={{ color: "rgba(255,255,255,0.25)" }}>
                      Messages are reviewed before appearing publicly
                    </span>
                  </div>

                  <motion.button
                    whileHover={{ scale: 1.01 }}
                    whileTap={{ scale: 0.99 }}
                    type="submit"
                    disabled={submitting}
                    className="w-full h-12 rounded-xl text-sm font-medium flex items-center justify-center gap-2 disabled:opacity-40 transition-opacity"
                    style={{ background: "linear-gradient(135deg, #b8860b, #daa520)", color: "#09090f" }}
                  >
                    {submitting ? (
                      <div className="w-4 h-4 border-2 border-[#09090f] border-t-transparent rounded-full animate-spin" />
                    ) : (
                      <>
                        <Send size={15} />
                        Send into the Universe
                      </>
                    )}
                  </motion.button>
                </motion.form>
              )}
            </AnimatePresence>
          </div>

          {/* RIGHT: Entries */}
          <div className="lg:col-span-6">
            <div className="flex items-center gap-3 mb-8">
              <Sparkles size={18} style={{ color: "#b76e79" }} />
              <h2 className="text-2xl font-light text-white" style={{ fontFamily: "Cormorant Garamond, serif" }}>
                Messages from the Stars
              </h2>
            </div>

            {loading ? (
              <div className="space-y-4">
                {[1, 2, 3].map((i) => (
                  <div key={i} className="rounded-2xl p-6 animate-pulse"
                    style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.06)" }}>
                    <div className="h-4 rounded-lg mb-3" style={{ background: "rgba(255,255,255,0.06)", width: "75%" }} />
                    <div className="h-4 rounded-lg mb-5" style={{ background: "rgba(255,255,255,0.06)", width: "55%" }} />
                    <div className="h-3 rounded-lg" style={{ background: "rgba(255,255,255,0.04)", width: "30%" }} />
                  </div>
                ))}
              </div>
            ) : entries.length === 0 ? (
              <div className="text-center py-20 rounded-3xl"
                style={{ border: "1px dashed rgba(255,255,255,0.1)" }}>
                <Star size={28} className="mx-auto mb-4" style={{ color: "rgba(218,165,32,0.3)" }} />
                <p className="text-lg font-light" style={{ fontFamily: "Cormorant Garamond, serif", color: "rgba(255,255,255,0.4)" }}>
                  The guestbook is empty.
                </p>
                <p className="text-sm mt-1" style={{ color: "rgba(255,255,255,0.2)" }}>
                  Be the first star in this constellation.
                </p>
              </div>
            ) : (
              <div className="space-y-5">
                <AnimatePresence>
                  {entries.map((entry, i) => (
                    <motion.div
                      key={entry.id}
                      initial={{ opacity: 0, y: 16 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: i * 0.07 }}
                      className="group rounded-3xl p-7 relative overflow-hidden"
                      style={{
                        background: "rgba(255,255,255,0.03)",
                        border: "1px solid rgba(255,255,255,0.07)",
                        backdropFilter: "blur(12px)",
                        transition: "border-color 0.2s, background 0.2s",
                      }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.borderColor = "rgba(218,165,32,0.2)";
                        e.currentTarget.style.background = "rgba(255,255,255,0.05)";
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.borderColor = "rgba(255,255,255,0.07)";
                        e.currentTarget.style.background = "rgba(255,255,255,0.03)";
                      }}
                    >
                      <div className="absolute top-0 right-0 w-24 h-24 rounded-full blur-[40px] pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity"
                        style={{ background: "rgba(218,165,32,0.06)", transform: "translate(30%, -30%)" }} />

                      <p className="text-base leading-relaxed mb-5 italic"
                        style={{ color: "rgba(255,255,255,0.8)", fontFamily: "Cormorant Garamond, serif", fontSize: "1.05rem" }}>
                        &ldquo;{entry.message}&rdquo;
                      </p>

                      <div className="flex items-center justify-between border-t pt-4"
                        style={{ borderColor: "rgba(255,255,255,0.07)" }}>
                        <div>
                          <span className="font-medium text-sm" style={{ color: "#daa520" }}>{entry.authorName}</span>
                          {entry.relationship && (
                            <span className="text-xs ml-2" style={{ color: "rgba(255,255,255,0.3)" }}>
                              · {entry.relationship}
                            </span>
                          )}
                        </div>
                        <span className="text-xs uppercase tracking-wider" style={{ color: "rgba(255,255,255,0.2)" }}>
                          {new Date(entry.createdAt).toLocaleDateString(undefined, {
                            year: "numeric", month: "short", day: "numeric",
                          })}
                        </span>
                      </div>
                    </motion.div>
                  ))}
                </AnimatePresence>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
