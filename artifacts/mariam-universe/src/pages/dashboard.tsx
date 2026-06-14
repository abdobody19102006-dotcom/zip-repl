import { useEffect, useState } from "react";
import { useLocation, Link } from "wouter";
import { motion, AnimatePresence } from "framer-motion";
import { useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import {
  LogOut, Brain, BookHeart, Image as ImageIcon, Trophy,
  Clock, Key, Star, Settings, Plus, Trash2, Check, X,
  ChevronDown, ChevronUp, Edit, BarChart3, Users, Film, Mic
} from "lucide-react";

interface Session { authenticated: boolean }
interface Stats {
  memoriesCount: number; timelineEventsCount: number; galleryItemsCount: number;
  guestbookEntriesCount: number; achievementsCount: number; videosCount: number; voiceNotesCount: number;
}
interface GuestEntry { id: number; authorName: string; message: string; relationship?: string; isApproved: boolean; createdAt: string }
interface Memory { id: number; title: string; description: string; category: string; isFavorite: boolean; createdAt: string }
interface KnowledgeEntry { id: number; topic: string; content: string; category?: string; tags?: string[] }
interface Achievement { id: number; title: string; description: string; type: string; awardedAt?: string }
interface EasterEgg { id: number; title: string; triggerCode: string; content: string; contentType: string; isActive: boolean }
interface TimeCapsuleItem { id: number; title: string; content: string; contentType: string; unlockDate: string; isUnlocked: boolean; previewHint?: string }

type ActiveSection = "overview" | "guestbook" | "memories" | "knowledge" | "achievements" | "eastereggs" | "timecapsule";

const api = (path: string, opts?: RequestInit) => fetch(`/api${path}`, { headers: { "Content-Type": "application/json" }, ...opts });

function StatCard({ icon: Icon, label, value, color }: { icon: React.ElementType; label: string; value: number; color: string }) {
  return (
    <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}
      className="rounded-2xl p-5 flex items-center gap-4"
      style={{ background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.07)" }}>
      <div className="w-11 h-11 rounded-xl flex items-center justify-center flex-shrink-0"
        style={{ background: `${color}15`, border: `1px solid ${color}30` }}>
        <Icon size={20} style={{ color }} />
      </div>
      <div>
        <div className="text-2xl font-semibold text-white">{value}</div>
        <div className="text-white/40 text-xs">{label}</div>
      </div>
    </motion.div>
  );
}

function SectionBtn({ id, icon: Icon, label, active, onClick }: { id: ActiveSection; icon: React.ElementType; label: string; active: boolean; onClick: () => void }) {
  return (
    <button onClick={onClick}
      className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm w-full text-left transition-all ${active ? "text-white" : "text-white/50 hover:text-white/80"}`}
      style={{ background: active ? "rgba(184,134,11,0.15)" : "transparent", border: active ? "1px solid rgba(184,134,11,0.25)" : "1px solid transparent" }}>
      <Icon size={16} />
      {label}
    </button>
  );
}

export default function AdminDashboard() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [session, setSession] = useState<Session | null>(null);
  const [stats, setStats] = useState<Stats | null>(null);
  const [activeSection, setActiveSection] = useState<ActiveSection>("overview");

  // Section data
  const [guests, setGuests] = useState<GuestEntry[]>([]);
  const [memories, setMemories] = useState<Memory[]>([]);
  const [knowledge, setKnowledge] = useState<KnowledgeEntry[]>([]);
  const [achievements, setAchievements] = useState<Achievement[]>([]);
  const [easterEggs, setEasterEggs] = useState<EasterEgg[]>([]);
  const [timeCapsule, setTimeCapsule] = useState<TimeCapsuleItem[]>([]);

  // Forms
  const [showMemoryForm, setShowMemoryForm] = useState(false);
  const [showKnowledgeForm, setShowKnowledgeForm] = useState(false);
  const [showAchievementForm, setShowAchievementForm] = useState(false);
  const [showEggForm, setShowEggForm] = useState(false);
  const [showCapsuleForm, setShowCapsuleForm] = useState(false);

  const [memForm, setMemForm] = useState({ title: "", description: "", category: "memory", mediaUrl: "", isFavorite: false });
  const [knowledgeForm, setKnowledgeForm] = useState({ topic: "", content: "", category: "", tags: "" });
  const [achForm, setAchForm] = useState({ title: "", description: "", type: "award", awardedAt: "" });
  const [eggForm, setEggForm] = useState({ title: "", triggerCode: "", content: "", contentType: "text" });
  const [capsuleForm, setCapsuleForm] = useState({ title: "", content: "", contentType: "letter", unlockDate: "", previewHint: "" });

  useEffect(() => {
    api("/auth/me").then(r => r.json()).then((s: Session) => {
      if (!s.authenticated) setLocation("/login");
      else { setSession(s); api("/stats").then(r => r.json()).then(setStats); }
    }).catch(() => setLocation("/login"));
  }, []);

  const loadSection = (section: ActiveSection) => {
    setActiveSection(section);
    if (section === "guestbook") api("/guestbook?all=true").then(r => r.json()).then(setGuests);
    if (section === "memories") api("/memories?limit=100").then(r => r.json()).then((d: { items: Memory[] }) => setMemories(d.items ?? []));
    if (section === "knowledge") api("/ai-knowledge").then(r => r.json()).then(setKnowledge);
    if (section === "achievements") api("/achievements").then(r => r.json()).then(setAchievements);
    if (section === "eastereggs") api("/easter-eggs").then(r => r.json()).then(setEasterEggs);
    if (section === "timecapsule") api("/time-capsule").then(r => r.json()).then(setTimeCapsule);
  };

  const handleLogout = async () => {
    await api("/auth/logout", { method: "POST" });
    queryClient.clear();
    setLocation("/login");
  };

  const approveGuest = async (id: number, approve: boolean) => {
    await api(`/guestbook/${id}`, { method: "PATCH", body: JSON.stringify({ isApproved: approve }) });
    setGuests(prev => prev.map(g => g.id === id ? { ...g, isApproved: approve } : g));
    toast({ description: approve ? "Message approved" : "Message hidden" });
  };

  const deleteGuest = async (id: number) => {
    await api(`/guestbook/${id}`, { method: "DELETE" });
    setGuests(prev => prev.filter(g => g.id !== id));
    toast({ description: "Message deleted" });
  };

  const createMemory = async () => {
    const r = await api("/memories", { method: "POST", body: JSON.stringify(memForm) });
    if (r.ok) {
      const m = await r.json();
      setMemories(prev => [m, ...prev]);
      setMemForm({ title: "", description: "", category: "memory", mediaUrl: "", isFavorite: false });
      setShowMemoryForm(false);
      toast({ description: "Memory added" });
    }
  };

  const deleteMemory = async (id: number) => {
    await api(`/memories/${id}`, { method: "DELETE" });
    setMemories(prev => prev.filter(m => m.id !== id));
    toast({ description: "Memory deleted" });
  };

  const createKnowledge = async () => {
    const tags = knowledgeForm.tags.split(",").map(t => t.trim()).filter(Boolean);
    const r = await api("/ai-knowledge", { method: "POST", body: JSON.stringify({ ...knowledgeForm, tags }) });
    if (r.ok) {
      const k = await r.json();
      setKnowledge(prev => [k, ...prev]);
      setKnowledgeForm({ topic: "", content: "", category: "", tags: "" });
      setShowKnowledgeForm(false);
      toast({ description: "Knowledge added — AI updated" });
    }
  };

  const deleteKnowledge = async (id: number) => {
    await api(`/ai-knowledge/${id}`, { method: "DELETE" });
    setKnowledge(prev => prev.filter(k => k.id !== id));
    toast({ description: "Knowledge removed" });
  };

  const createAchievement = async () => {
    const r = await api("/achievements", { method: "POST", body: JSON.stringify(achForm) });
    if (r.ok) {
      const a = await r.json();
      setAchievements(prev => [a, ...prev]);
      setAchForm({ title: "", description: "", type: "award", awardedAt: "" });
      setShowAchievementForm(false);
      toast({ description: "Achievement added" });
    }
  };

  const deleteAchievement = async (id: number) => {
    await api(`/achievements/${id}`, { method: "DELETE" });
    setAchievements(prev => prev.filter(a => a.id !== id));
    toast({ description: "Achievement deleted" });
  };

  const createEgg = async () => {
    const r = await api("/easter-eggs", { method: "POST", body: JSON.stringify({ ...eggForm, isActive: true }) });
    if (r.ok) {
      const e = await r.json();
      setEasterEggs(prev => [e, ...prev]);
      setEggForm({ title: "", triggerCode: "", content: "", contentType: "text" });
      setShowEggForm(false);
      toast({ description: "Easter egg created" });
    }
  };

  const deleteEgg = async (id: number) => {
    await api(`/easter-eggs/${id}`, { method: "DELETE" });
    setEasterEggs(prev => prev.filter(e => e.id !== id));
    toast({ description: "Easter egg removed" });
  };

  const createCapsule = async () => {
    const r = await api("/time-capsule", { method: "POST", body: JSON.stringify(capsuleForm) });
    if (r.ok) {
      const c = await r.json();
      setTimeCapsule(prev => [c, ...prev]);
      setCapsuleForm({ title: "", content: "", contentType: "letter", unlockDate: "", previewHint: "" });
      setShowCapsuleForm(false);
      toast({ description: "Time capsule item created" });
    }
  };

  const deleteCapsule = async (id: number) => {
    await api(`/time-capsule/${id}`, { method: "DELETE" });
    setTimeCapsule(prev => prev.filter(c => c.id !== id));
    toast({ description: "Capsule item deleted" });
  };

  if (!session?.authenticated) {
    return (
      <div className="min-h-screen bg-[#09090f] flex items-center justify-center">
        <div className="w-6 h-6 border-2 border-amber-400 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  const inputCls = "w-full bg-transparent text-white placeholder-white/30 text-sm outline-none px-3 py-2.5 rounded-xl";
  const inputStyle = { background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.1)" };
  const labelCls = "text-white/40 text-xs uppercase tracking-wider mb-1 block";

  const sections: { id: ActiveSection; icon: React.ElementType; label: string }[] = [
    { id: "overview", icon: BarChart3, label: "Overview" },
    { id: "guestbook", icon: BookHeart, label: "Guestbook" },
    { id: "memories", icon: Star, label: "Memories" },
    { id: "knowledge", icon: Brain, label: "AI Knowledge" },
    { id: "achievements", icon: Trophy, label: "Achievements" },
    { id: "eastereggs", icon: Key, label: "Easter Eggs" },
    { id: "timecapsule", icon: Clock, label: "Time Capsule" },
  ];

  return (
    <div className="min-h-screen bg-[#09090f] flex" style={{ fontFamily: "Inter, sans-serif" }}>
      {/* Stars */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        {Array.from({ length: 40 }).map((_, i) => (
          <div key={i} className="absolute rounded-full bg-white"
            style={{ left: `${Math.random() * 100}%`, top: `${Math.random() * 100}%`, width: `${Math.random() * 1.5 + 0.5}px`, height: `${Math.random() * 1.5 + 0.5}px`, opacity: Math.random() * 0.3 + 0.05 }} />
        ))}
      </div>

      {/* Sidebar */}
      <div className="relative z-10 w-56 flex-shrink-0 flex flex-col py-8 px-4"
        style={{ borderRight: "1px solid rgba(255,255,255,0.05)" }}>
        <div className="mb-8 px-2">
          <div className="text-amber-400 text-xs uppercase tracking-widest mb-0.5">Command Center</div>
          <div className="text-white/30 text-xs">Mariam's Universe</div>
        </div>
        <nav className="flex-1 space-y-1">
          {sections.map(s => (
            <SectionBtn key={s.id} id={s.id} icon={s.icon} label={s.label}
              active={activeSection === s.id} onClick={() => loadSection(s.id)} />
          ))}
        </nav>
        <div className="pt-4 border-t border-white/5">
          <Link href="/universe">
            <button className="flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm text-white/40 hover:text-white/70 w-full transition-colors">
              <Settings size={15} /> View Site
            </button>
          </Link>
          <button onClick={handleLogout}
            className="flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm text-rose-400/60 hover:text-rose-400 w-full transition-colors mt-1">
            <LogOut size={15} /> Sign Out
          </button>
        </div>
      </div>

      {/* Main */}
      <div className="flex-1 overflow-y-auto relative z-10">
        <div className="max-w-4xl mx-auto px-8 py-8">

          {/* Overview */}
          {activeSection === "overview" && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
              <h1 className="text-3xl text-white mb-1" style={{ fontFamily: "Cormorant Garamond, serif" }}>Dashboard</h1>
              <p className="text-white/30 text-sm mb-8">Manage every corner of Mariam's universe</p>
              {stats && (
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-8">
                  <StatCard icon={Star} label="Memories" value={stats.memoriesCount} color="#daa520" />
                  <StatCard icon={BookHeart} label="Guest Messages" value={stats.guestbookEntriesCount} color="#c9956a" />
                  <StatCard icon={Trophy} label="Achievements" value={stats.achievementsCount} color="#9370db" />
                  <StatCard icon={ImageIcon} label="Gallery Items" value={stats.galleryItemsCount} color="#4169e1" />
                  <StatCard icon={Film} label="Videos" value={stats.videosCount} color="#e91e8c" />
                  <StatCard icon={Mic} label="Voice Notes" value={stats.voiceNotesCount} color="#00bcd4" />
                  <StatCard icon={Clock} label="Timeline Events" value={stats.timelineEventsCount} color="#4caf50" />
                  <StatCard icon={Brain} label="AI Knowledge" value={0} color="#ff9800" />
                </div>
              )}
              <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                {sections.filter(s => s.id !== "overview").map(s => (
                  <button key={s.id} onClick={() => loadSection(s.id)}
                    className="rounded-2xl p-5 text-left transition-all hover:scale-[1.02]"
                    style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.07)" }}>
                    <s.icon size={20} className="text-amber-400 mb-3" />
                    <div className="text-white text-sm font-medium">{s.label}</div>
                    <div className="text-white/30 text-xs mt-0.5">Manage</div>
                  </button>
                ))}
              </div>
            </motion.div>
          )}

          {/* Guestbook */}
          {activeSection === "guestbook" && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
              <h2 className="text-2xl text-white mb-1" style={{ fontFamily: "Cormorant Garamond, serif" }}>Guestbook</h2>
              <p className="text-white/30 text-sm mb-6">Approve or reject visitor messages</p>
              <div className="space-y-3">
                {guests.length === 0 && <p className="text-white/30 text-sm py-8 text-center">No messages yet</p>}
                {guests.map(g => (
                  <div key={g.id} className="rounded-2xl p-5"
                    style={{ background: "rgba(255,255,255,0.04)", border: `1px solid ${g.isApproved ? "rgba(74,222,128,0.15)" : "rgba(255,255,255,0.07)"}` }}>
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <span className="text-white text-sm font-medium">{g.authorName}</span>
                          {g.relationship && <span className="text-white/30 text-xs">· {g.relationship}</span>}
                          <span className={`text-xs px-2 py-0.5 rounded-full ${g.isApproved ? "text-green-400 bg-green-400/10" : "text-amber-400 bg-amber-400/10"}`}>
                            {g.isApproved ? "Approved" : "Pending"}
                          </span>
                        </div>
                        <p className="text-white/60 text-sm leading-relaxed">{g.message}</p>
                        <p className="text-white/25 text-xs mt-2">{new Date(g.createdAt).toLocaleDateString()}</p>
                      </div>
                      <div className="flex gap-1.5 flex-shrink-0">
                        {!g.isApproved && (
                          <button onClick={() => approveGuest(g.id, true)}
                            className="w-8 h-8 rounded-lg flex items-center justify-center text-green-400 hover:bg-green-400/10 transition-colors">
                            <Check size={15} />
                          </button>
                        )}
                        {g.isApproved && (
                          <button onClick={() => approveGuest(g.id, false)}
                            className="w-8 h-8 rounded-lg flex items-center justify-center text-amber-400 hover:bg-amber-400/10 transition-colors">
                            <X size={15} />
                          </button>
                        )}
                        <button onClick={() => deleteGuest(g.id)}
                          className="w-8 h-8 rounded-lg flex items-center justify-center text-rose-400/60 hover:text-rose-400 hover:bg-rose-400/10 transition-colors">
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </motion.div>
          )}

          {/* Memories */}
          {activeSection === "memories" && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
              <div className="flex items-center justify-between mb-6">
                <div>
                  <h2 className="text-2xl text-white" style={{ fontFamily: "Cormorant Garamond, serif" }}>Memories</h2>
                  <p className="text-white/30 text-sm mt-0.5">Add and manage Mariam's memories</p>
                </div>
                <button onClick={() => setShowMemoryForm(v => !v)}
                  className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm text-white transition-all hover:scale-105"
                  style={{ background: "rgba(184,134,11,0.2)", border: "1px solid rgba(184,134,11,0.3)" }}>
                  <Plus size={15} /> Add Memory
                </button>
              </div>
              <AnimatePresence>
                {showMemoryForm && (
                  <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }}
                    className="rounded-2xl p-6 mb-6 space-y-4"
                    style={{ background: "rgba(184,134,11,0.06)", border: "1px solid rgba(184,134,11,0.15)" }}>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className={labelCls}>Title</label>
                        <input value={memForm.title} onChange={e => setMemForm(f => ({ ...f, title: e.target.value }))} placeholder="Memory title" className={inputCls} style={inputStyle} />
                      </div>
                      <div>
                        <label className={labelCls}>Category</label>
                        <select value={memForm.category} onChange={e => setMemForm(f => ({ ...f, category: e.target.value }))} className={inputCls} style={inputStyle}>
                          {["memory", "story", "funny", "milestone", "achievement", "family", "friendship"].map(c => <option key={c} value={c}>{c}</option>)}
                        </select>
                      </div>
                    </div>
                    <div>
                      <label className={labelCls}>Description</label>
                      <textarea value={memForm.description} onChange={e => setMemForm(f => ({ ...f, description: e.target.value }))} placeholder="Tell the story..." rows={3} className={`${inputCls} resize-none`} style={inputStyle} />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className={labelCls}>Media URL (optional)</label>
                        <input value={memForm.mediaUrl} onChange={e => setMemForm(f => ({ ...f, mediaUrl: e.target.value }))} placeholder="https://..." className={inputCls} style={inputStyle} />
                      </div>
                      <div className="flex items-center gap-3 pt-5">
                        <input type="checkbox" id="fav" checked={memForm.isFavorite} onChange={e => setMemForm(f => ({ ...f, isFavorite: e.target.checked }))} />
                        <label htmlFor="fav" className="text-white/60 text-sm">Mark as favorite</label>
                      </div>
                    </div>
                    <div className="flex gap-3">
                      <button onClick={createMemory} className="px-5 py-2 rounded-xl text-sm text-white" style={{ background: "rgba(184,134,11,0.4)" }}>Save Memory</button>
                      <button onClick={() => setShowMemoryForm(false)} className="px-5 py-2 rounded-xl text-sm text-white/40">Cancel</button>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
              <div className="space-y-3">
                {memories.length === 0 && <p className="text-white/30 text-sm py-8 text-center">No memories yet</p>}
                {memories.map(m => (
                  <div key={m.id} className="rounded-xl p-4 flex items-start justify-between gap-4"
                    style={{ background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.07)" }}>
                    <div>
                      <div className="flex items-center gap-2 mb-0.5">
                        <span className="text-white text-sm font-medium">{m.title}</span>
                        <span className="text-xs px-2 py-0.5 rounded-full text-amber-400/70" style={{ background: "rgba(184,134,11,0.1)" }}>{m.category}</span>
                        {m.isFavorite && <Star size={12} className="text-amber-400" fill="currentColor" />}
                      </div>
                      <p className="text-white/40 text-xs line-clamp-1">{m.description}</p>
                    </div>
                    <button onClick={() => deleteMemory(m.id)} className="text-rose-400/40 hover:text-rose-400 transition-colors flex-shrink-0 mt-1">
                      <Trash2 size={14} />
                    </button>
                  </div>
                ))}
              </div>
            </motion.div>
          )}

          {/* AI Knowledge */}
          {activeSection === "knowledge" && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
              <div className="flex items-center justify-between mb-6">
                <div>
                  <h2 className="text-2xl text-white" style={{ fontFamily: "Cormorant Garamond, serif" }}>AI Knowledge Base</h2>
                  <p className="text-white/30 text-sm mt-0.5">Feed the AI assistant with Mariam's stories</p>
                </div>
                <button onClick={() => setShowKnowledgeForm(v => !v)}
                  className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm text-white"
                  style={{ background: "rgba(147,112,219,0.2)", border: "1px solid rgba(147,112,219,0.3)" }}>
                  <Plus size={15} /> Add Knowledge
                </button>
              </div>
              <AnimatePresence>
                {showKnowledgeForm && (
                  <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }}
                    className="rounded-2xl p-6 mb-6 space-y-4"
                    style={{ background: "rgba(147,112,219,0.06)", border: "1px solid rgba(147,112,219,0.15)" }}>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className={labelCls}>Topic</label>
                        <input value={knowledgeForm.topic} onChange={e => setKnowledgeForm(f => ({ ...f, topic: e.target.value }))} placeholder="e.g. Childhood, Humor, Values" className={inputCls} style={inputStyle} />
                      </div>
                      <div>
                        <label className={labelCls}>Category</label>
                        <select value={knowledgeForm.category} onChange={e => setKnowledgeForm(f => ({ ...f, category: e.target.value }))} className={inputCls} style={inputStyle}>
                          {["", "personality", "memories", "achievements", "facts", "stories", "relationships", "hobbies", "values"].map(c => <option key={c} value={c}>{c || "General"}</option>)}
                        </select>
                      </div>
                    </div>
                    <div>
                      <label className={labelCls}>Knowledge Content</label>
                      <textarea value={knowledgeForm.content} onChange={e => setKnowledgeForm(f => ({ ...f, content: e.target.value }))} placeholder="Write what the AI should know about this topic..." rows={5} className={`${inputCls} resize-none`} style={inputStyle} />
                    </div>
                    <div>
                      <label className={labelCls}>Tags (comma-separated)</label>
                      <input value={knowledgeForm.tags} onChange={e => setKnowledgeForm(f => ({ ...f, tags: e.target.value }))} placeholder="funny, kind, brave" className={inputCls} style={inputStyle} />
                    </div>
                    <div className="flex gap-3">
                      <button onClick={createKnowledge} className="px-5 py-2 rounded-xl text-sm text-white" style={{ background: "rgba(147,112,219,0.4)" }}>Save to AI</button>
                      <button onClick={() => setShowKnowledgeForm(false)} className="px-5 py-2 rounded-xl text-sm text-white/40">Cancel</button>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
              <div className="space-y-3">
                {knowledge.length === 0 && <p className="text-white/30 text-sm py-8 text-center">No knowledge entries yet. Add some so the AI can answer questions about Mariam.</p>}
                {knowledge.map(k => (
                  <div key={k.id} className="rounded-xl p-4"
                    style={{ background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.07)" }}>
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <span className="text-white text-sm font-medium">{k.topic}</span>
                          {k.category && <span className="text-xs px-2 py-0.5 rounded-full text-purple-400/70" style={{ background: "rgba(147,112,219,0.1)" }}>{k.category}</span>}
                        </div>
                        <p className="text-white/40 text-xs line-clamp-2 leading-relaxed">{k.content}</p>
                        {k.tags && k.tags.length > 0 && (
                          <div className="flex gap-1.5 mt-2 flex-wrap">
                            {k.tags.map(t => <span key={t} className="text-white/25 text-xs">#{t}</span>)}
                          </div>
                        )}
                      </div>
                      <button onClick={() => deleteKnowledge(k.id)} className="text-rose-400/40 hover:text-rose-400 transition-colors flex-shrink-0">
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </motion.div>
          )}

          {/* Achievements */}
          {activeSection === "achievements" && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
              <div className="flex items-center justify-between mb-6">
                <div>
                  <h2 className="text-2xl text-white" style={{ fontFamily: "Cormorant Garamond, serif" }}>Achievements</h2>
                  <p className="text-white/30 text-sm mt-0.5">Awards, milestones, and recognitions</p>
                </div>
                <button onClick={() => setShowAchievementForm(v => !v)}
                  className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm text-white"
                  style={{ background: "rgba(255,165,0,0.15)", border: "1px solid rgba(255,165,0,0.25)" }}>
                  <Plus size={15} /> Add Achievement
                </button>
              </div>
              <AnimatePresence>
                {showAchievementForm && (
                  <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }}
                    className="rounded-2xl p-6 mb-6 space-y-4"
                    style={{ background: "rgba(255,165,0,0.05)", border: "1px solid rgba(255,165,0,0.15)" }}>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className={labelCls}>Title</label>
                        <input value={achForm.title} onChange={e => setAchForm(f => ({ ...f, title: e.target.value }))} placeholder="Achievement name" className={inputCls} style={inputStyle} />
                      </div>
                      <div>
                        <label className={labelCls}>Type</label>
                        <select value={achForm.type} onChange={e => setAchForm(f => ({ ...f, type: e.target.value }))} className={inputCls} style={inputStyle}>
                          {["award", "milestone", "recognition", "personal", "academic", "social"].map(t => <option key={t} value={t}>{t}</option>)}
                        </select>
                      </div>
                    </div>
                    <div>
                      <label className={labelCls}>Description</label>
                      <textarea value={achForm.description} onChange={e => setAchForm(f => ({ ...f, description: e.target.value }))} rows={2} className={`${inputCls} resize-none`} style={inputStyle} />
                    </div>
                    <div>
                      <label className={labelCls}>Date Awarded</label>
                      <input type="date" value={achForm.awardedAt} onChange={e => setAchForm(f => ({ ...f, awardedAt: e.target.value }))} className={inputCls} style={inputStyle} />
                    </div>
                    <div className="flex gap-3">
                      <button onClick={createAchievement} className="px-5 py-2 rounded-xl text-sm text-white" style={{ background: "rgba(255,165,0,0.3)" }}>Save</button>
                      <button onClick={() => setShowAchievementForm(false)} className="px-5 py-2 rounded-xl text-sm text-white/40">Cancel</button>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
              <div className="space-y-3">
                {achievements.length === 0 && <p className="text-white/30 text-sm py-8 text-center">No achievements yet</p>}
                {achievements.map(a => (
                  <div key={a.id} className="rounded-xl p-4 flex items-start justify-between gap-4"
                    style={{ background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.07)" }}>
                    <div>
                      <div className="flex items-center gap-2 mb-0.5">
                        <span className="text-white text-sm font-medium">{a.title}</span>
                        <span className="text-xs px-2 py-0.5 rounded-full text-orange-400/70" style={{ background: "rgba(255,165,0,0.1)" }}>{a.type}</span>
                      </div>
                      <p className="text-white/40 text-xs line-clamp-1">{a.description}</p>
                    </div>
                    <button onClick={() => deleteAchievement(a.id)} className="text-rose-400/40 hover:text-rose-400 transition-colors flex-shrink-0 mt-1">
                      <Trash2 size={14} />
                    </button>
                  </div>
                ))}
              </div>
            </motion.div>
          )}

          {/* Easter Eggs */}
          {activeSection === "eastereggs" && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
              <div className="flex items-center justify-between mb-6">
                <div>
                  <h2 className="text-2xl text-white" style={{ fontFamily: "Cormorant Garamond, serif" }}>Easter Eggs</h2>
                  <p className="text-white/30 text-sm mt-0.5">Hidden secrets triggered by secret codes</p>
                </div>
                <button onClick={() => setShowEggForm(v => !v)}
                  className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm text-white"
                  style={{ background: "rgba(138,43,226,0.2)", border: "1px solid rgba(138,43,226,0.3)" }}>
                  <Plus size={15} /> New Secret
                </button>
              </div>
              <AnimatePresence>
                {showEggForm && (
                  <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }}
                    className="rounded-2xl p-6 mb-6 space-y-4"
                    style={{ background: "rgba(138,43,226,0.05)", border: "1px solid rgba(138,43,226,0.2)" }}>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className={labelCls}>Title</label>
                        <input value={eggForm.title} onChange={e => setEggForm(f => ({ ...f, title: e.target.value }))} placeholder="Secret name" className={inputCls} style={inputStyle} />
                      </div>
                      <div>
                        <label className={labelCls}>Secret Code</label>
                        <input value={eggForm.triggerCode} onChange={e => setEggForm(f => ({ ...f, triggerCode: e.target.value }))} placeholder="e.g. mariam2024" className={inputCls} style={inputStyle} />
                      </div>
                    </div>
                    <div>
                      <label className={labelCls}>Content Type</label>
                      <select value={eggForm.contentType} onChange={e => setEggForm(f => ({ ...f, contentType: e.target.value }))} className={inputCls} style={inputStyle}>
                        {["text", "image", "video"].map(t => <option key={t} value={t}>{t}</option>)}
                      </select>
                    </div>
                    <div>
                      <label className={labelCls}>{eggForm.contentType === "text" ? "Message" : "URL"}</label>
                      {eggForm.contentType === "text"
                        ? <textarea value={eggForm.content} onChange={e => setEggForm(f => ({ ...f, content: e.target.value }))} rows={3} placeholder="The secret message..." className={`${inputCls} resize-none`} style={inputStyle} />
                        : <input value={eggForm.content} onChange={e => setEggForm(f => ({ ...f, content: e.target.value }))} placeholder="https://..." className={inputCls} style={inputStyle} />
                      }
                    </div>
                    <div className="flex gap-3">
                      <button onClick={createEgg} className="px-5 py-2 rounded-xl text-sm text-white" style={{ background: "rgba(138,43,226,0.4)" }}>Create Secret</button>
                      <button onClick={() => setShowEggForm(false)} className="px-5 py-2 rounded-xl text-sm text-white/40">Cancel</button>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
              <div className="space-y-3">
                {easterEggs.length === 0 && <p className="text-white/30 text-sm py-8 text-center">No hidden secrets yet</p>}
                {easterEggs.map(e => (
                  <div key={e.id} className="rounded-xl p-4"
                    style={{ background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.07)" }}>
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <span className="text-white text-sm font-medium">{e.title}</span>
                          <code className="text-xs px-2 py-0.5 rounded text-purple-300" style={{ background: "rgba(138,43,226,0.15)" }}>{e.triggerCode}</code>
                          <span className="text-white/30 text-xs">{e.contentType}</span>
                        </div>
                        <p className="text-white/40 text-xs line-clamp-1">{e.content}</p>
                      </div>
                      <button onClick={() => deleteEgg(e.id)} className="text-rose-400/40 hover:text-rose-400 transition-colors flex-shrink-0">
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </motion.div>
          )}

          {/* Time Capsule */}
          {activeSection === "timecapsule" && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
              <div className="flex items-center justify-between mb-6">
                <div>
                  <h2 className="text-2xl text-white" style={{ fontFamily: "Cormorant Garamond, serif" }}>Time Capsule</h2>
                  <p className="text-white/30 text-sm mt-0.5">Seal content to be revealed on specific dates</p>
                </div>
                <button onClick={() => setShowCapsuleForm(v => !v)}
                  className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm text-white"
                  style={{ background: "rgba(75,0,130,0.2)", border: "1px solid rgba(75,0,130,0.3)" }}>
                  <Plus size={15} /> Seal Content
                </button>
              </div>
              <AnimatePresence>
                {showCapsuleForm && (
                  <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }}
                    className="rounded-2xl p-6 mb-6 space-y-4"
                    style={{ background: "rgba(75,0,130,0.05)", border: "1px solid rgba(75,0,130,0.2)" }}>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className={labelCls}>Title</label>
                        <input value={capsuleForm.title} onChange={e => setCapsuleForm(f => ({ ...f, title: e.target.value }))} placeholder="Message title" className={inputCls} style={inputStyle} />
                      </div>
                      <div>
                        <label className={labelCls}>Unlock Date</label>
                        <input type="datetime-local" value={capsuleForm.unlockDate} onChange={e => setCapsuleForm(f => ({ ...f, unlockDate: e.target.value }))} className={inputCls} style={inputStyle} />
                      </div>
                    </div>
                    <div>
                      <label className={labelCls}>Content Type</label>
                      <select value={capsuleForm.contentType} onChange={e => setCapsuleForm(f => ({ ...f, contentType: e.target.value }))} className={inputCls} style={inputStyle}>
                        {["letter", "text", "image", "video"].map(t => <option key={t} value={t}>{t}</option>)}
                      </select>
                    </div>
                    <div>
                      <label className={labelCls}>{["text", "letter"].includes(capsuleForm.contentType) ? "Content" : "URL"}</label>
                      {["text", "letter"].includes(capsuleForm.contentType)
                        ? <textarea value={capsuleForm.content} onChange={e => setCapsuleForm(f => ({ ...f, content: e.target.value }))} rows={4} placeholder="Write the sealed message..." className={`${inputCls} resize-none`} style={inputStyle} />
                        : <input value={capsuleForm.content} onChange={e => setCapsuleForm(f => ({ ...f, content: e.target.value }))} placeholder="https://..." className={inputCls} style={inputStyle} />
                      }
                    </div>
                    <div>
                      <label className={labelCls}>Preview Hint (shown while locked)</label>
                      <input value={capsuleForm.previewHint} onChange={e => setCapsuleForm(f => ({ ...f, previewHint: e.target.value }))} placeholder="A surprise awaits..." className={inputCls} style={inputStyle} />
                    </div>
                    <div className="flex gap-3">
                      <button onClick={createCapsule} className="px-5 py-2 rounded-xl text-sm text-white" style={{ background: "rgba(75,0,130,0.5)" }}>Seal It</button>
                      <button onClick={() => setShowCapsuleForm(false)} className="px-5 py-2 rounded-xl text-sm text-white/40">Cancel</button>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
              <div className="space-y-3">
                {timeCapsule.length === 0 && <p className="text-white/30 text-sm py-8 text-center">No sealed content yet</p>}
                {timeCapsule.map(c => (
                  <div key={c.id} className="rounded-xl p-4"
                    style={{ background: "rgba(255,255,255,0.04)", border: `1px solid ${c.isUnlocked ? "rgba(74,222,128,0.15)" : "rgba(138,43,226,0.15)"}` }}>
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <span className="text-white text-sm font-medium">{c.title}</span>
                          <span className={`text-xs px-2 py-0.5 rounded-full ${c.isUnlocked ? "text-green-400 bg-green-400/10" : "text-purple-400 bg-purple-400/10"}`}>
                            {c.isUnlocked ? "Revealed" : "Sealed"}
                          </span>
                          <span className="text-white/25 text-xs">{c.contentType}</span>
                        </div>
                        <p className="text-white/30 text-xs">
                          {c.isUnlocked ? "Revealed" : "Unlocks"}: {new Date(c.unlockDate).toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" })}
                        </p>
                      </div>
                      <button onClick={() => deleteCapsule(c.id)} className="text-rose-400/40 hover:text-rose-400 transition-colors flex-shrink-0">
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </motion.div>
          )}

        </div>
      </div>
    </div>
  );
}
