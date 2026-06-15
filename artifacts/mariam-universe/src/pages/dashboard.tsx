import { useEffect, useState, useRef } from "react";
import { useLocation, Link } from "wouter";
import { motion, AnimatePresence } from "framer-motion";
import { useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import {
  LogOut, Brain, BookHeart, Image as ImageIcon, Trophy,
  Clock, Key, Star, Settings, Plus, Trash2, Check, X,
  Edit, BarChart3, Users, Film, Mic, Calendar, Upload,
  Play, Pause, ChevronLeft, ChevronRight, Timer
} from "lucide-react";

interface Session { authenticated: boolean; role: "admin" | "visitor" | null; name: string | null; }
interface Stats {
  memoriesCount: number; timelineEventsCount: number; galleryItemsCount: number;
  guestbookEntriesCount: number; achievementsCount: number; videosCount: number; voiceNotesCount: number;
}

type ActiveSection =
  | "overview" | "guestbook" | "memories" | "knowledge" | "achievements"
  | "eastereggs" | "timecapsule" | "timeline" | "gallery" | "videos" | "voicenotes" | "countdown";

const api = (path: string, opts?: RequestInit) =>
  fetch(`/api${path}`, { credentials: "include", headers: { "Content-Type": "application/json" }, ...opts });

async function uploadFileToStorage(
  file: File,
  onProgress?: (pct: number) => void,
): Promise<string> {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    const params = new URLSearchParams({ name: file.name, contentType: file.type });
    xhr.open("POST", `/api/storage/upload?${params}`);
    xhr.withCredentials = true;
    xhr.setRequestHeader("Content-Type", file.type);

    xhr.upload.onprogress = (e) => {
      if (e.lengthComputable && onProgress) onProgress(Math.round((e.loaded / e.total) * 100));
    };
    xhr.onload = () => {
      if (xhr.status >= 200 && xhr.status < 300) {
        try {
          const data = JSON.parse(xhr.responseText) as { url: string };
          onProgress?.(100);
          resolve(data.url);
        } catch {
          reject(new Error("Invalid response from server"));
        }
      } else {
        let msg = "Upload failed";
        try { msg = (JSON.parse(xhr.responseText) as { error: string }).error ?? msg; } catch {}
        reject(new Error(msg));
      }
    };
    xhr.onerror = () => reject(new Error("Network error — upload failed"));
    xhr.ontimeout = () => reject(new Error("Upload timed out"));
    xhr.timeout = 120_000;
    xhr.send(file);
  });
}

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

function UploadButton({ accept, label, onUpload, uploading }: {
  accept: string; label: string; onUpload: (url: string, file: File) => void; uploading: boolean;
}) {
  const ref = useRef<HTMLInputElement>(null);
  const [prog, setProg] = useState<number | null>(null); // null = idle, 0-99 = uploading, -1 = error
  const [errMsg, setErrMsg] = useState<string | null>(null);

  const handle = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setErrMsg(null);
    setProg(0);
    try {
      const url = await uploadFileToStorage(file, (pct) => setProg(pct));
      onUpload(url, file);
      setProg(null);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Upload failed";
      setErrMsg(msg);
      setProg(-1);
      setTimeout(() => { setProg(null); setErrMsg(null); }, 4000);
    }
    e.target.value = "";
  };

  const isUploading = prog !== null && prog >= 0;
  const isError = prog === -1;

  return (
    <div className="flex flex-col gap-1.5">
      <div className="flex items-center gap-2">
        <input ref={ref} type="file" accept={accept} className="hidden" onChange={handle} />
        <button type="button" onClick={() => ref.current?.click()} disabled={uploading || isUploading}
          className="flex items-center gap-2 px-3 py-2 rounded-xl text-xs transition-all disabled:opacity-40"
          style={{
            background: isError ? "rgba(239,68,68,0.15)" : "rgba(255,255,255,0.07)",
            border: isError ? "1px solid rgba(239,68,68,0.35)" : "1px solid rgba(255,255,255,0.12)",
            color: isError ? "#f87171" : "rgba(255,255,255,0.7)",
          }}>
          <Upload size={13} />
          {isError ? "Failed — retry" : isUploading ? `Uploading ${prog}%` : label}
        </button>
      </div>
      {isUploading && (
        <div className="w-40 h-1 rounded-full" style={{ background: "rgba(255,255,255,0.08)" }}>
          <div className="h-full rounded-full transition-all duration-200"
            style={{ width: `${prog}%`, background: "linear-gradient(90deg, #b8860b, #daa520)" }} />
        </div>
      )}
      {errMsg && <p className="text-red-400/70 text-xs">{errMsg}</p>}
    </div>
  );
}

function SectionBtn({ id, icon: Icon, label, active, onClick }: {
  id: ActiveSection; icon: React.ElementType; label: string; active: boolean; onClick: () => void;
}) {
  return (
    <button onClick={onClick}
      className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm w-full text-left transition-all ${active ? "text-white" : "text-white/50 hover:text-white/80"}`}
      style={{ background: active ? "rgba(184,134,11,0.15)" : "transparent", border: active ? "1px solid rgba(184,134,11,0.25)" : "1px solid transparent" }}>
      <Icon size={16} />
      {label}
    </button>
  );
}

const inputCls = "w-full bg-transparent text-white placeholder-white/30 text-sm outline-none px-3 py-2.5 rounded-xl";
const inputStyle = { background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.1)" };
const labelCls = "text-white/40 text-xs uppercase tracking-wider mb-1 block";

export default function AdminDashboard() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [session, setSession] = useState<Session | null>(null);
  const [stats, setStats] = useState<Stats | null>(null);
  const [activeSection, setActiveSection] = useState<ActiveSection>("overview");
  const [uploading, setUploading] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);

  // Section data
  const [guests, setGuests] = useState<any[]>([]);
  const [memories, setMemories] = useState<any[]>([]);
  const [knowledge, setKnowledge] = useState<any[]>([]);
  const [achievements, setAchievements] = useState<any[]>([]);
  const [easterEggs, setEasterEggs] = useState<any[]>([]);
  const [timeCapsule, setTimeCapsule] = useState<any[]>([]);
  const [timeline, setTimeline] = useState<any[]>([]);
  const [gallery, setGallery] = useState<any[]>([]);
  const [videos, setVideos] = useState<any[]>([]);
  const [voiceNotes, setVoiceNotes] = useState<any[]>([]);
  const [countdown, setCountdown] = useState<any[]>([]);

  // Form visibility
  const [showForm, setShowForm] = useState(false);

  // Forms
  const [memForm, setMemForm] = useState({ title: "", description: "", category: "memory", mediaUrl: "", isFavorite: false });
  const [knowledgeForm, setKnowledgeForm] = useState({ topic: "", content: "", category: "", tags: "" });
  const [achForm, setAchForm] = useState({ title: "", description: "", type: "award", awardedAt: "", iconUrl: "" });
  const [eggForm, setEggForm] = useState({ title: "", triggerCode: "", content: "", contentType: "text" });
  const [capsuleForm, setCapsuleForm] = useState({ title: "", content: "", contentType: "letter", unlockDate: "", previewHint: "" });
  const [timelineForm, setTimelineForm] = useState({ title: "", description: "", eventDate: "", category: "", mediaUrl: "" });
  const [galleryForm, setGalleryForm] = useState({ title: "", description: "", mediaUrl: "", mediaType: "image", thumbnailUrl: "" });
  const [videoForm, setVideoForm] = useState({ title: "", description: "", videoUrl: "", thumbnailUrl: "", category: "", durationSeconds: "" });
  const [voiceForm, setVoiceForm] = useState({ title: "", description: "", audioUrl: "", transcription: "", durationSeconds: "" });
  const [countdownForm, setCountdownForm] = useState({ title: "", description: "", targetDate: "" });

  useEffect(() => {
    api("/auth/me").then(r => r.json()).then((s: Session) => {
      if (!s.authenticated) { setLocation("/login"); return; }
      if (s.role !== "admin") { setLocation("/access-denied"); return; }
      setSession(s);
      loadStats();
    }).catch(() => setLocation("/login"));
  }, []);

  const loadStats = () => api("/stats").then(r => r.json()).then(setStats);

  const safeArray = (d: unknown): any[] => (Array.isArray(d) ? d : []);

  const loadSection = (section: ActiveSection) => {
    setActiveSection(section);
    setShowForm(false);
    setEditingId(null);
    if (section === "overview") loadStats();
    if (section === "guestbook") api("/guestbook?all=true").then(r => r.ok ? r.json() : []).then(d => setGuests(safeArray(d))).catch(() => setGuests([]));
    if (section === "memories") api("/memories?limit=200").then(r => r.ok ? r.json() : {}).then((d: any) => setMemories(safeArray(d?.items ?? d))).catch(() => setMemories([]));
    if (section === "knowledge") api("/ai-knowledge").then(r => r.ok ? r.json() : []).then(d => setKnowledge(safeArray(d))).catch(() => setKnowledge([]));
    if (section === "achievements") api("/achievements").then(r => r.ok ? r.json() : []).then(d => setAchievements(safeArray(d))).catch(() => setAchievements([]));
    if (section === "eastereggs") api("/easter-eggs").then(r => r.ok ? r.json() : []).then(d => setEasterEggs(safeArray(d))).catch(() => setEasterEggs([]));
    if (section === "timecapsule") api("/time-capsule").then(r => r.ok ? r.json() : []).then(d => setTimeCapsule(safeArray(d))).catch(() => setTimeCapsule([]));
    if (section === "timeline") api("/timeline").then(r => r.ok ? r.json() : []).then(d => setTimeline(safeArray(d))).catch(() => setTimeline([]));
    if (section === "gallery") api("/gallery").then(r => r.ok ? r.json() : []).then(d => setGallery(safeArray(d))).catch(() => setGallery([]));
    if (section === "videos") api("/videos").then(r => r.ok ? r.json() : []).then(d => setVideos(safeArray(d))).catch(() => setVideos([]));
    if (section === "voicenotes") api("/voice-notes").then(r => r.ok ? r.json() : []).then(d => setVoiceNotes(safeArray(d))).catch(() => setVoiceNotes([]));
    if (section === "countdown") api("/countdown").then(r => r.ok ? r.json() : []).then(d => setCountdown(safeArray(d))).catch(() => setCountdown([]));
  };

  const handleLogout = async () => {
    await api("/auth/logout", { method: "POST" });
    queryClient.clear();
    setLocation("/login");
  };

  // Guestbook
  const approveGuest = async (id: number, status: "approved" | "rejected") => {
    await api(`/guestbook/${id}`, { method: "PATCH", body: JSON.stringify({ status }) });
    setGuests(prev => prev.map(g => g.id === id ? { ...g, status, isApproved: status === "approved" } : g));
    toast({ description: status === "approved" ? "Message approved" : "Message rejected" });
  };
  const deleteGuest = async (id: number) => {
    await api(`/guestbook/${id}`, { method: "DELETE" });
    setGuests(prev => prev.filter(g => g.id !== id));
    toast({ description: "Message deleted" });
  };

  // Memories
  const startEditMemory = (m: any) => {
    setEditingId(m.id);
    setMemForm({ title: m.title, description: m.description, category: m.category, mediaUrl: m.mediaUrl ?? "", isFavorite: m.isFavorite });
    setShowForm(true);
  };
  const saveMemory = async () => {
    if (editingId) {
      const r = await api(`/memories/${editingId}`, { method: "PATCH", body: JSON.stringify(memForm) });
      if (r.ok) {
        const m = await r.json();
        setMemories(prev => prev.map(x => x.id === editingId ? m : x));
        setEditingId(null); setMemForm({ title: "", description: "", category: "memory", mediaUrl: "", isFavorite: false }); setShowForm(false);
        toast({ description: "Memory updated" });
      }
    } else {
      const r = await api("/memories", { method: "POST", body: JSON.stringify(memForm) });
      if (r.ok) {
        const m = await r.json();
        setMemories(prev => [m, ...prev]);
        setMemForm({ title: "", description: "", category: "memory", mediaUrl: "", isFavorite: false }); setShowForm(false);
        toast({ description: "Memory added" }); loadStats();
      }
    }
  };
  const deleteMemory = async (id: number) => {
    await api(`/memories/${id}`, { method: "DELETE" });
    setMemories(prev => prev.filter(m => m.id !== id));
    toast({ description: "Memory deleted" }); loadStats();
  };

  // Knowledge
  const startEditKnowledge = (k: any) => {
    setEditingId(k.id);
    setKnowledgeForm({ topic: k.topic, content: k.content, category: k.category ?? "", tags: (k.tags ?? []).join(", ") });
    setShowForm(true);
  };
  const saveKnowledge = async () => {
    const tags = knowledgeForm.tags.split(",").map(t => t.trim()).filter(Boolean);
    if (editingId) {
      const r = await api(`/ai-knowledge/${editingId}`, { method: "PATCH", body: JSON.stringify({ ...knowledgeForm, tags }) });
      if (r.ok) {
        const k = await r.json();
        setKnowledge(prev => prev.map(x => x.id === editingId ? k : x));
        setEditingId(null); setKnowledgeForm({ topic: "", content: "", category: "", tags: "" }); setShowForm(false);
        toast({ description: "Knowledge updated — AI refreshed" });
      }
    } else {
      const r = await api("/ai-knowledge", { method: "POST", body: JSON.stringify({ ...knowledgeForm, tags }) });
      if (r.ok) {
        const k = await r.json();
        setKnowledge(prev => [k, ...prev]);
        setKnowledgeForm({ topic: "", content: "", category: "", tags: "" }); setShowForm(false);
        toast({ description: "Knowledge added — AI updated" });
      }
    }
  };
  const deleteKnowledge = async (id: number) => {
    await api(`/ai-knowledge/${id}`, { method: "DELETE" });
    setKnowledge(prev => prev.filter(k => k.id !== id));
    toast({ description: "Knowledge removed" });
  };

  // Achievements
  const startEditAchievement = (a: any) => {
    setEditingId(a.id);
    setAchForm({ title: a.title, description: a.description, type: a.type, awardedAt: a.awardedAt?.slice(0, 10) ?? "", iconUrl: a.iconUrl ?? "" });
    setShowForm(true);
  };
  const saveAchievement = async () => {
    if (editingId) {
      const r = await api(`/achievements/${editingId}`, { method: "PATCH", body: JSON.stringify(achForm) });
      if (r.ok) {
        const a = await r.json();
        setAchievements(prev => prev.map(x => x.id === editingId ? a : x));
        setEditingId(null); setAchForm({ title: "", description: "", type: "award", awardedAt: "", iconUrl: "" }); setShowForm(false);
        toast({ description: "Achievement updated" });
      }
    } else {
      const r = await api("/achievements", { method: "POST", body: JSON.stringify(achForm) });
      if (r.ok) {
        const a = await r.json();
        setAchievements(prev => [a, ...prev]);
        setAchForm({ title: "", description: "", type: "award", awardedAt: "", iconUrl: "" }); setShowForm(false);
        toast({ description: "Achievement added" }); loadStats();
      }
    }
  };
  const deleteAchievement = async (id: number) => {
    await api(`/achievements/${id}`, { method: "DELETE" });
    setAchievements(prev => prev.filter(a => a.id !== id));
    toast({ description: "Achievement deleted" }); loadStats();
  };

  // Easter Eggs
  const createEgg = async () => {
    const r = await api("/easter-eggs", { method: "POST", body: JSON.stringify({ ...eggForm, isActive: true }) });
    if (r.ok) {
      const e = await r.json();
      setEasterEggs(prev => [e, ...prev]);
      setEggForm({ title: "", triggerCode: "", content: "", contentType: "text" });
      setShowForm(false);
      toast({ description: "Easter egg created" });
    }
  };
  const deleteEgg = async (id: number) => {
    await api(`/easter-eggs/${id}`, { method: "DELETE" });
    setEasterEggs(prev => prev.filter(e => e.id !== id));
    toast({ description: "Easter egg removed" });
  };

  // Time Capsule
  const createCapsule = async () => {
    const r = await api("/time-capsule", { method: "POST", body: JSON.stringify(capsuleForm) });
    if (r.ok) {
      const c = await r.json();
      setTimeCapsule(prev => [c, ...prev]);
      setCapsuleForm({ title: "", content: "", contentType: "letter", unlockDate: "", previewHint: "" });
      setShowForm(false);
      toast({ description: "Time capsule item created" });
    }
  };
  const deleteCapsule = async (id: number) => {
    await api(`/time-capsule/${id}`, { method: "DELETE" });
    setTimeCapsule(prev => prev.filter(c => c.id !== id));
    toast({ description: "Capsule item deleted" });
  };

  // Timeline
  const startEditTimeline = (t: any) => {
    setEditingId(t.id);
    setTimelineForm({ title: t.title, description: t.description, eventDate: t.eventDate?.slice(0, 10) ?? "", category: t.category ?? "", mediaUrl: t.mediaUrl ?? "" });
    setShowForm(true);
  };
  const saveTimeline = async () => {
    if (editingId) {
      const r = await api(`/timeline/${editingId}`, { method: "PATCH", body: JSON.stringify(timelineForm) });
      if (r.ok) {
        const t = await r.json();
        setTimeline(prev => prev.map(x => x.id === editingId ? t : x));
        setEditingId(null); setTimelineForm({ title: "", description: "", eventDate: "", category: "", mediaUrl: "" }); setShowForm(false);
        toast({ description: "Event updated" });
      }
    } else {
      const r = await api("/timeline", { method: "POST", body: JSON.stringify(timelineForm) });
      if (r.ok) {
        const t = await r.json();
        setTimeline(prev => [t, ...prev]);
        setTimelineForm({ title: "", description: "", eventDate: "", category: "", mediaUrl: "" }); setShowForm(false);
        toast({ description: "Timeline event added" }); loadStats();
      }
    }
  };
  const deleteTimeline = async (id: number) => {
    await api(`/timeline/${id}`, { method: "DELETE" });
    setTimeline(prev => prev.filter(t => t.id !== id));
    toast({ description: "Event deleted" }); loadStats();
  };

  // Gallery
  const startEditGallery = (g: any) => {
    setEditingId(g.id);
    setGalleryForm({ title: g.title, description: g.description ?? "", mediaUrl: g.mediaUrl ?? "", mediaType: g.mediaType, thumbnailUrl: g.thumbnailUrl ?? "" });
    setShowForm(true);
  };
  const saveGallery = async () => {
    if (editingId) {
      const r = await api(`/gallery/${editingId}`, { method: "PATCH", body: JSON.stringify(galleryForm) });
      if (r.ok) {
        const g = await r.json();
        setGallery(prev => prev.map(x => x.id === editingId ? g : x));
        setEditingId(null); setGalleryForm({ title: "", description: "", mediaUrl: "", mediaType: "image", thumbnailUrl: "" }); setShowForm(false);
        toast({ description: "Gallery item updated" });
      }
    } else {
      const r = await api("/gallery", { method: "POST", body: JSON.stringify(galleryForm) });
      if (r.ok) {
        const g = await r.json();
        setGallery(prev => [g, ...prev]);
        setGalleryForm({ title: "", description: "", mediaUrl: "", mediaType: "image", thumbnailUrl: "" }); setShowForm(false);
        toast({ description: "Gallery item added" }); loadStats();
      }
    }
  };
  const deleteGallery = async (id: number) => {
    await api(`/gallery/${id}`, { method: "DELETE" });
    setGallery(prev => prev.filter(g => g.id !== id));
    toast({ description: "Gallery item deleted" }); loadStats();
  };

  // Videos
  const createVideo = async () => {
    const body = { ...videoForm, durationSeconds: videoForm.durationSeconds ? Number(videoForm.durationSeconds) : undefined };
    const r = await api("/videos", { method: "POST", body: JSON.stringify(body) });
    if (r.ok) {
      const v = await r.json();
      setVideos(prev => [v, ...prev]);
      setVideoForm({ title: "", description: "", videoUrl: "", thumbnailUrl: "", category: "", durationSeconds: "" });
      setShowForm(false);
      toast({ description: "Video added" }); loadStats();
    }
  };
  const deleteVideo = async (id: number) => {
    await api(`/videos/${id}`, { method: "DELETE" });
    setVideos(prev => prev.filter(v => v.id !== id));
    toast({ description: "Video deleted" }); loadStats();
  };

  // Voice Notes
  const createVoiceNote = async () => {
    const body = { ...voiceForm, durationSeconds: voiceForm.durationSeconds ? Number(voiceForm.durationSeconds) : undefined };
    const r = await api("/voice-notes", { method: "POST", body: JSON.stringify(body) });
    if (r.ok) {
      const v = await r.json();
      setVoiceNotes(prev => [v, ...prev]);
      setVoiceForm({ title: "", description: "", audioUrl: "", transcription: "", durationSeconds: "" });
      setShowForm(false);
      toast({ description: "Voice note added" }); loadStats();
    }
  };
  const deleteVoiceNote = async (id: number) => {
    await api(`/voice-notes/${id}`, { method: "DELETE" });
    setVoiceNotes(prev => prev.filter(v => v.id !== id));
    toast({ description: "Voice note deleted" }); loadStats();
  };

  // Countdown
  const createCountdown = async () => {
    const r = await api("/countdown", { method: "POST", body: JSON.stringify(countdownForm) });
    if (r.ok) {
      const c = await r.json();
      setCountdown(prev => [c, ...prev]);
      setCountdownForm({ title: "", description: "", targetDate: "" });
      setShowForm(false);
      toast({ description: "Countdown created" });
    }
  };
  const deleteCountdown = async (id: number) => {
    await api(`/countdown/${id}`, { method: "DELETE" });
    setCountdown(prev => prev.filter(c => c.id !== id));
    toast({ description: "Countdown deleted" });
  };

  if (!session?.authenticated) {
    return (
      <div className="min-h-screen bg-[#09090f] flex items-center justify-center">
        <div className="w-6 h-6 border-2 border-amber-400 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  const sections: { id: ActiveSection; icon: React.ElementType; label: string }[] = [
    { id: "overview", icon: BarChart3, label: "Overview" },
    { id: "guestbook", icon: BookHeart, label: "Guestbook" },
    { id: "memories", icon: Star, label: "Memories" },
    { id: "timeline", icon: Calendar, label: "Timeline" },
    { id: "gallery", icon: ImageIcon, label: "Gallery" },
    { id: "videos", icon: Film, label: "Videos" },
    { id: "voicenotes", icon: Mic, label: "Voice Notes" },
    { id: "knowledge", icon: Brain, label: "AI Knowledge" },
    { id: "achievements", icon: Trophy, label: "Achievements" },
    { id: "countdown", icon: Timer, label: "Countdown" },
    { id: "eastereggs", icon: Key, label: "Easter Eggs" },
    { id: "timecapsule", icon: Clock, label: "Time Capsule" },
  ];

  const accentColors: Record<ActiveSection, string> = {
    overview: "#daa520", guestbook: "#c9956a", memories: "#daa520",
    timeline: "#4caf50", gallery: "#4169e1", videos: "#e91e8c",
    voicenotes: "#00bcd4", knowledge: "#9370db", achievements: "#ff9800",
    countdown: "#64b5f6", eastereggs: "#8a2be2", timecapsule: "#4b0082",
  };

  const accent = accentColors[activeSection];

  return (
    <div className="min-h-screen bg-[#09090f] flex" style={{ fontFamily: "Inter, sans-serif" }}>
      {/* Stars */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        {Array.from({ length: 40 }).map((_, i) => (
          <div key={i} className="absolute rounded-full bg-white"
            style={{ left: `${(i * 2.5 + 1) % 100}%`, top: `${(i * 3.7 + 5) % 100}%`, width: `${(i % 3) * 0.5 + 0.5}px`, height: `${(i % 3) * 0.5 + 0.5}px`, opacity: (i % 5) * 0.05 + 0.05 }} />
        ))}
      </div>

      {/* Sidebar */}
      <div className="relative z-10 w-56 flex-shrink-0 flex flex-col py-8 px-4 overflow-y-auto"
        style={{ borderRight: "1px solid rgba(255,255,255,0.05)", minHeight: "100vh" }}>
        <div className="mb-6 px-2">
          <div className="text-amber-400 text-xs uppercase tracking-widest mb-0.5">Command Center</div>
          <div className="text-white/30 text-xs">Mariam's Universe</div>
        </div>
        <nav className="flex-1 space-y-0.5">
          {sections.map(s => (
            <SectionBtn key={s.id} id={s.id} icon={s.icon} label={s.label}
              active={activeSection === s.id} onClick={() => loadSection(s.id)} />
          ))}
        </nav>
        <div className="pt-4 border-t border-white/5 mt-4">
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

          {/* OVERVIEW */}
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
                  <StatCard icon={Calendar} label="Timeline Events" value={stats.timelineEventsCount} color="#4caf50" />
                  <StatCard icon={Brain} label="AI Knowledge" value={knowledge.length} color="#ff9800" />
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

          {/* GUESTBOOK */}
          {activeSection === "guestbook" && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
              <SectionHeader title="Guestbook Moderation" subtitle="Review and moderate visitor messages" accent={accent} />
              {/* Status summary */}
              {guests.length > 0 && (() => {
                const pending = guests.filter(g => (g.status ?? (g.isApproved ? "approved" : "pending")) === "pending").length;
                const approved = guests.filter(g => (g.status ?? (g.isApproved ? "approved" : "pending")) === "approved").length;
                const rejected = guests.filter(g => (g.status ?? (g.isApproved ? "approved" : "pending")) === "rejected").length;
                return (
                  <div className="flex gap-3 mb-5">
                    {pending > 0 && (
                      <div className="flex items-center gap-2 rounded-xl px-3 py-2 text-xs"
                        style={{ background: "rgba(251,191,36,0.08)", border: "1px solid rgba(251,191,36,0.2)", color: "#fbbf24" }}>
                        <div className="w-1.5 h-1.5 rounded-full bg-amber-400 animate-pulse" />
                        {pending} pending
                      </div>
                    )}
                    <div className="flex items-center gap-2 rounded-xl px-3 py-2 text-xs"
                      style={{ background: "rgba(74,222,128,0.06)", border: "1px solid rgba(74,222,128,0.15)", color: "#4ade80" }}>
                      {approved} approved
                    </div>
                    {rejected > 0 && (
                      <div className="flex items-center gap-2 rounded-xl px-3 py-2 text-xs"
                        style={{ background: "rgba(248,113,113,0.06)", border: "1px solid rgba(248,113,113,0.15)", color: "#f87171" }}>
                        {rejected} rejected
                      </div>
                    )}
                  </div>
                );
              })()}
              <div className="space-y-3">
                {guests.length === 0 && <Empty text="No messages yet" />}
                {guests.map(g => {
                  const status: string = g.status ?? (g.isApproved ? "approved" : "pending");
                  const statusColor = status === "approved" ? "rgba(74,222,128,0.2)" : status === "rejected" ? "rgba(248,113,113,0.15)" : "rgba(251,191,36,0.15)";
                  const borderColor = status === "approved" ? "rgba(74,222,128,0.2)" : status === "rejected" ? "rgba(248,113,113,0.15)" : "rgba(255,255,255,0.08)";
                  return (
                    <div key={g.id} className="rounded-2xl p-5"
                      style={{ background: "rgba(255,255,255,0.04)", border: `1px solid ${borderColor}` }}>
                      <div className="flex items-start justify-between gap-4">
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 mb-1 flex-wrap">
                            <span className="text-white text-sm font-medium">{g.authorName}</span>
                            {g.relationship && <span className="text-white/30 text-xs">· {g.relationship}</span>}
                            <span className="text-xs px-2 py-0.5 rounded-full"
                              style={{
                                background: statusColor,
                                color: status === "approved" ? "#4ade80" : status === "rejected" ? "#f87171" : "#fbbf24",
                              }}>
                              {status === "approved" ? "Approved" : status === "rejected" ? "Rejected" : "Pending"}
                            </span>
                          </div>
                          <p className="text-white/60 text-sm leading-relaxed">{g.message}</p>
                          <p className="text-white/25 text-xs mt-2">{new Date(g.createdAt).toLocaleDateString()}</p>
                        </div>
                        <div className="flex gap-1.5 flex-shrink-0">
                          {status !== "approved" && (
                            <button onClick={() => approveGuest(g.id, "approved")}
                              title="Approve"
                              className="w-8 h-8 rounded-lg flex items-center justify-center text-green-400 hover:bg-green-400/10 transition-colors">
                              <Check size={15} />
                            </button>
                          )}
                          {status !== "rejected" && (
                            <button onClick={() => approveGuest(g.id, "rejected")}
                              title="Reject"
                              className="w-8 h-8 rounded-lg flex items-center justify-center text-rose-400 hover:bg-rose-400/10 transition-colors">
                              <X size={15} />
                            </button>
                          )}
                          <button onClick={() => deleteGuest(g.id)}
                            title="Delete permanently"
                            className="w-8 h-8 rounded-lg flex items-center justify-center text-white/25 hover:text-rose-400 transition-colors">
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </motion.div>
          )}

          {/* MEMORIES */}
          {activeSection === "memories" && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
              <SectionHeader title="Memories" subtitle="Add and manage Mariam's memories" accent={accent}
                onAdd={() => { setEditingId(null); setMemForm({ title: "", description: "", category: "memory", mediaUrl: "", isFavorite: false }); setShowForm(v => !v); }} addLabel={editingId ? "Add New" : "Add Memory"} />
              <AnimatePresence>
                {showForm && (
                  <FormCard accent={accent}>
                    <FormRow>
                      <FormField label="Title">
                        <input value={memForm.title} onChange={e => setMemForm(f => ({ ...f, title: e.target.value }))} placeholder="Memory title" className={inputCls} style={inputStyle} />
                      </FormField>
                      <FormField label="Category">
                        <select value={memForm.category} onChange={e => setMemForm(f => ({ ...f, category: e.target.value }))} className={inputCls} style={inputStyle}>
                          {["memory", "story", "funny", "milestone", "achievement", "family", "friendship"].map(c => <option key={c} value={c}>{c}</option>)}
                        </select>
                      </FormField>
                    </FormRow>
                    <FormField label="Description">
                      <textarea value={memForm.description} onChange={e => setMemForm(f => ({ ...f, description: e.target.value }))} placeholder="Tell the story..." rows={3} className={`${inputCls} resize-none`} style={inputStyle} />
                    </FormField>
                    <FormRow>
                      <FormField label="Media (upload or URL)">
                        <div className="flex gap-2">
                          <input value={memForm.mediaUrl} onChange={e => setMemForm(f => ({ ...f, mediaUrl: e.target.value }))} placeholder="https://... or upload" className={inputCls} style={inputStyle} />
                          <UploadButton accept="image/*,video/*" label="Upload" uploading={uploading}
                            onUpload={(url) => setMemForm(f => ({ ...f, mediaUrl: url }))} />
                        </div>
                      </FormField>
                      <div className="flex items-center gap-3 pt-6">
                        <input type="checkbox" id="fav" checked={memForm.isFavorite} onChange={e => setMemForm(f => ({ ...f, isFavorite: e.target.checked }))} />
                        <label htmlFor="fav" className="text-white/60 text-sm">Mark as favorite</label>
                      </div>
                    </FormRow>
                    <FormActions onSave={saveMemory} onCancel={() => { setShowForm(false); setEditingId(null); }} accent={accent} saveLabel={editingId ? "Update Memory" : "Save Memory"} />
                  </FormCard>
                )}
              </AnimatePresence>
              <div className="space-y-3">
                {memories.length === 0 && <Empty text="No memories yet" />}
                {memories.map(m => (
                  <ItemRow key={m.id} onDelete={() => deleteMemory(m.id)} onEdit={() => startEditMemory(m)}>
                    <div className="flex items-center gap-2 mb-0.5">
                      <span className="text-white text-sm font-medium">{m.title}</span>
                      <Tag color="#daa520">{m.category}</Tag>
                      {m.isFavorite && <Star size={12} className="text-amber-400" fill="currentColor" />}
                    </div>
                    <p className="text-white/40 text-xs line-clamp-1">{m.description}</p>
                    {m.mediaUrl && <a href={m.mediaUrl} target="_blank" rel="noreferrer" className="text-amber-400/60 text-xs hover:text-amber-400 mt-1 inline-block">View media</a>}
                  </ItemRow>
                ))}
              </div>
            </motion.div>
          )}

          {/* TIMELINE */}
          {activeSection === "timeline" && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
              <SectionHeader title="Timeline" subtitle="Mariam's life events in chronological order" accent={accent}
                onAdd={() => { setEditingId(null); setTimelineForm({ title: "", description: "", eventDate: "", category: "", mediaUrl: "" }); setShowForm(v => !v); }} addLabel={editingId ? "Add New" : "Add Event"} />
              <AnimatePresence>
                {showForm && (
                  <FormCard accent={accent}>
                    <FormRow>
                      <FormField label="Title">
                        <input value={timelineForm.title} onChange={e => setTimelineForm(f => ({ ...f, title: e.target.value }))} placeholder="Event title" className={inputCls} style={inputStyle} />
                      </FormField>
                      <FormField label="Date">
                        <input type="date" value={timelineForm.eventDate} onChange={e => setTimelineForm(f => ({ ...f, eventDate: e.target.value }))} className={inputCls} style={inputStyle} />
                      </FormField>
                    </FormRow>
                    <FormField label="Description">
                      <textarea value={timelineForm.description} onChange={e => setTimelineForm(f => ({ ...f, description: e.target.value }))} rows={3} className={`${inputCls} resize-none`} style={inputStyle} />
                    </FormField>
                    <FormRow>
                      <FormField label="Category">
                        <select value={timelineForm.category} onChange={e => setTimelineForm(f => ({ ...f, category: e.target.value }))} className={inputCls} style={inputStyle}>
                          {["", "milestone", "memory", "achievement", "family", "school", "travel", "funny"].map(c => <option key={c} value={c}>{c || "General"}</option>)}
                        </select>
                      </FormField>
                      <FormField label="Media (upload or URL)">
                        <div className="flex gap-2">
                          <input value={timelineForm.mediaUrl} onChange={e => setTimelineForm(f => ({ ...f, mediaUrl: e.target.value }))} placeholder="https://... or upload" className={inputCls} style={inputStyle} />
                          <UploadButton accept="image/*,video/*,audio/*" label="Upload" uploading={uploading}
                            onUpload={(url) => setTimelineForm(f => ({ ...f, mediaUrl: url }))} />
                        </div>
                      </FormField>
                    </FormRow>
                    <FormActions onSave={saveTimeline} onCancel={() => { setShowForm(false); setEditingId(null); }} accent={accent} saveLabel={editingId ? "Update Event" : "Save Event"} />
                  </FormCard>
                )}
              </AnimatePresence>
              <div className="space-y-3">
                {timeline.length === 0 && <Empty text="No timeline events yet" />}
                {timeline.map(t => (
                  <ItemRow key={t.id} onDelete={() => deleteTimeline(t.id)} onEdit={() => startEditTimeline(t)}>
                    <div className="flex items-center gap-2 mb-0.5">
                      <span className="text-white text-sm font-medium">{t.title}</span>
                      {t.category && <Tag color="#4caf50">{t.category}</Tag>}
                      <span className="text-white/30 text-xs">{t.eventDate}</span>
                    </div>
                    <p className="text-white/40 text-xs line-clamp-1">{t.description}</p>
                    {t.mediaUrl && <a href={t.mediaUrl} target="_blank" rel="noreferrer" className="text-green-400/60 text-xs hover:text-green-400 mt-1 inline-block">View media</a>}
                  </ItemRow>
                ))}
              </div>
            </motion.div>
          )}

          {/* GALLERY */}
          {activeSection === "gallery" && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
              <SectionHeader title="Gallery" subtitle="Photos and videos in Mariam's gallery" accent={accent}
                onAdd={() => { setEditingId(null); setGalleryForm({ title: "", description: "", mediaUrl: "", mediaType: "image", thumbnailUrl: "" }); setShowForm(v => !v); }} addLabel={editingId ? "Add New" : "Add Item"} />
              <AnimatePresence>
                {showForm && (
                  <FormCard accent={accent}>
                    <FormRow>
                      <FormField label="Title">
                        <input value={galleryForm.title} onChange={e => setGalleryForm(f => ({ ...f, title: e.target.value }))} placeholder="Title" className={inputCls} style={inputStyle} />
                      </FormField>
                      <FormField label="Type">
                        <select value={galleryForm.mediaType} onChange={e => setGalleryForm(f => ({ ...f, mediaType: e.target.value }))} className={inputCls} style={inputStyle}>
                          <option value="image">Image</option>
                          <option value="video">Video</option>
                        </select>
                      </FormField>
                    </FormRow>
                    <FormField label="Description">
                      <input value={galleryForm.description} onChange={e => setGalleryForm(f => ({ ...f, description: e.target.value }))} placeholder="Caption..." className={inputCls} style={inputStyle} />
                    </FormField>
                    <FormField label="File (upload or URL)">
                      <div className="flex gap-2">
                        <input value={galleryForm.mediaUrl} onChange={e => setGalleryForm(f => ({ ...f, mediaUrl: e.target.value }))} placeholder="https://... or upload" className={inputCls} style={inputStyle} />
                        <UploadButton accept="image/*,video/*" label="Upload" uploading={uploading}
                          onUpload={(url, file) => setGalleryForm(f => ({ ...f, mediaUrl: url, mediaType: file.type.startsWith("video") ? "video" : "image" }))} />
                      </div>
                    </FormField>
                    <FormField label="Thumbnail URL (optional, for videos)">
                      <input value={galleryForm.thumbnailUrl} onChange={e => setGalleryForm(f => ({ ...f, thumbnailUrl: e.target.value }))} placeholder="https://..." className={inputCls} style={inputStyle} />
                    </FormField>
                    <FormActions onSave={saveGallery} onCancel={() => { setShowForm(false); setEditingId(null); }} accent={accent} saveLabel={editingId ? "Update Item" : "Save Item"} />
                  </FormCard>
                )}
              </AnimatePresence>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                {gallery.length === 0 && <div className="col-span-3"><Empty text="No gallery items yet" /></div>}
                {gallery.map(g => (
                  <div key={g.id} className="rounded-xl overflow-hidden relative group"
                    style={{ border: "1px solid rgba(255,255,255,0.08)" }}>
                    {g.mediaUrl && (
                      g.mediaType === "video"
                        ? <div className="aspect-video bg-black/40 flex items-center justify-center">
                          <Film size={32} className="text-white/30" />
                        </div>
                        : <img src={g.mediaUrl} alt={g.title} className="w-full aspect-video object-cover" />
                    )}
                    {!g.mediaUrl && <div className="aspect-video bg-white/5 flex items-center justify-center"><ImageIcon size={24} className="text-white/20" /></div>}
                    <div className="p-3">
                      <div className="text-white text-xs font-medium line-clamp-1">{g.title}</div>
                      {g.description && <div className="text-white/40 text-xs line-clamp-1 mt-0.5">{g.description}</div>}
                    </div>
                    <div className="absolute top-2 right-2 flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                      <button onClick={() => startEditGallery(g)}
                        className="w-7 h-7 rounded-lg flex items-center justify-center text-amber-400"
                        style={{ background: "rgba(0,0,0,0.7)" }}>
                        <Edit size={13} />
                      </button>
                      <button onClick={() => deleteGallery(g.id)}
                        className="w-7 h-7 rounded-lg flex items-center justify-center text-rose-400"
                        style={{ background: "rgba(0,0,0,0.7)" }}>
                        <Trash2 size={13} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </motion.div>
          )}

          {/* VIDEOS */}
          {activeSection === "videos" && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
              <SectionHeader title="Video Center" subtitle="Manage Mariam's video collection" accent={accent}
                onAdd={() => setShowForm(v => !v)} addLabel="Add Video" />
              <AnimatePresence>
                {showForm && (
                  <FormCard accent={accent}>
                    <FormRow>
                      <FormField label="Title">
                        <input value={videoForm.title} onChange={e => setVideoForm(f => ({ ...f, title: e.target.value }))} placeholder="Video title" className={inputCls} style={inputStyle} />
                      </FormField>
                      <FormField label="Category">
                        <select value={videoForm.category} onChange={e => setVideoForm(f => ({ ...f, category: e.target.value }))} className={inputCls} style={inputStyle}>
                          {["", "memories", "milestones", "celebrations", "funny", "travel", "family"].map(c => <option key={c} value={c}>{c || "General"}</option>)}
                        </select>
                      </FormField>
                    </FormRow>
                    <FormField label="Description">
                      <input value={videoForm.description} onChange={e => setVideoForm(f => ({ ...f, description: e.target.value }))} placeholder="Description" className={inputCls} style={inputStyle} />
                    </FormField>
                    <FormField label="Video File (upload or URL)">
                      <div className="flex gap-2">
                        <input value={videoForm.videoUrl} onChange={e => setVideoForm(f => ({ ...f, videoUrl: e.target.value }))} placeholder="https://... or upload" className={inputCls} style={inputStyle} />
                        <UploadButton accept="video/*" label="Upload Video" uploading={uploading}
                          onUpload={(url) => setVideoForm(f => ({ ...f, videoUrl: url }))} />
                      </div>
                    </FormField>
                    <FormRow>
                      <FormField label="Thumbnail (upload or URL)">
                        <div className="flex gap-2">
                          <input value={videoForm.thumbnailUrl} onChange={e => setVideoForm(f => ({ ...f, thumbnailUrl: e.target.value }))} placeholder="https://..." className={inputCls} style={inputStyle} />
                          <UploadButton accept="image/*" label="Upload" uploading={uploading}
                            onUpload={(url) => setVideoForm(f => ({ ...f, thumbnailUrl: url }))} />
                        </div>
                      </FormField>
                      <FormField label="Duration (seconds)">
                        <input type="number" value={videoForm.durationSeconds} onChange={e => setVideoForm(f => ({ ...f, durationSeconds: e.target.value }))} placeholder="e.g. 120" className={inputCls} style={inputStyle} />
                      </FormField>
                    </FormRow>
                    <FormActions onSave={createVideo} onCancel={() => setShowForm(false)} accent={accent} />
                  </FormCard>
                )}
              </AnimatePresence>
              <div className="space-y-3">
                {videos.length === 0 && <Empty text="No videos yet" />}
                {videos.map(v => (
                  <ItemRow key={v.id} onDelete={() => deleteVideo(v.id)}>
                    <div className="flex items-center gap-3">
                      {v.thumbnailUrl
                        ? <img src={v.thumbnailUrl} alt="" className="w-14 h-10 rounded-lg object-cover flex-shrink-0" />
                        : <div className="w-14 h-10 rounded-lg flex-shrink-0 flex items-center justify-center" style={{ background: "rgba(255,255,255,0.05)" }}><Film size={16} className="text-white/30" /></div>
                      }
                      <div>
                        <div className="flex items-center gap-2 mb-0.5">
                          <span className="text-white text-sm font-medium">{v.title}</span>
                          {v.category && <Tag color="#e91e8c">{v.category}</Tag>}
                        </div>
                        {v.description && <p className="text-white/40 text-xs line-clamp-1">{v.description}</p>}
                        {v.videoUrl && <a href={v.videoUrl} target="_blank" rel="noreferrer" className="text-pink-400/60 text-xs hover:text-pink-400 mt-1 inline-block">View video</a>}
                      </div>
                    </div>
                  </ItemRow>
                ))}
              </div>
            </motion.div>
          )}

          {/* VOICE NOTES */}
          {activeSection === "voicenotes" && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
              <SectionHeader title="Voice Library" subtitle="Audio recordings and voice notes" accent={accent}
                onAdd={() => setShowForm(v => !v)} addLabel="Add Voice Note" />
              <AnimatePresence>
                {showForm && (
                  <FormCard accent={accent}>
                    <FormRow>
                      <FormField label="Title">
                        <input value={voiceForm.title} onChange={e => setVoiceForm(f => ({ ...f, title: e.target.value }))} placeholder="Voice note title" className={inputCls} style={inputStyle} />
                      </FormField>
                      <FormField label="Duration (seconds)">
                        <input type="number" value={voiceForm.durationSeconds} onChange={e => setVoiceForm(f => ({ ...f, durationSeconds: e.target.value }))} placeholder="e.g. 45" className={inputCls} style={inputStyle} />
                      </FormField>
                    </FormRow>
                    <FormField label="Description">
                      <input value={voiceForm.description} onChange={e => setVoiceForm(f => ({ ...f, description: e.target.value }))} placeholder="What is this recording about?" className={inputCls} style={inputStyle} />
                    </FormField>
                    <FormField label="Audio File (upload or URL)">
                      <div className="flex gap-2">
                        <input value={voiceForm.audioUrl} onChange={e => setVoiceForm(f => ({ ...f, audioUrl: e.target.value }))} placeholder="https://... or upload" className={inputCls} style={inputStyle} />
                        <UploadButton accept="audio/*" label="Upload Audio" uploading={uploading}
                          onUpload={(url) => setVoiceForm(f => ({ ...f, audioUrl: url }))} />
                      </div>
                    </FormField>
                    <FormField label="Transcription (optional)">
                      <textarea value={voiceForm.transcription} onChange={e => setVoiceForm(f => ({ ...f, transcription: e.target.value }))} rows={2} placeholder="What is said in the recording..." className={`${inputCls} resize-none`} style={inputStyle} />
                    </FormField>
                    <FormActions onSave={createVoiceNote} onCancel={() => setShowForm(false)} accent={accent} />
                  </FormCard>
                )}
              </AnimatePresence>
              <div className="space-y-3">
                {voiceNotes.length === 0 && <Empty text="No voice notes yet" />}
                {voiceNotes.map(v => (
                  <ItemRow key={v.id} onDelete={() => deleteVoiceNote(v.id)}>
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl flex-shrink-0 flex items-center justify-center"
                        style={{ background: "rgba(0,188,212,0.1)", border: "1px solid rgba(0,188,212,0.2)" }}>
                        <Mic size={16} style={{ color: "#00bcd4" }} />
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-0.5">
                          <span className="text-white text-sm font-medium">{v.title}</span>
                          {v.durationSeconds && <span className="text-white/30 text-xs">{Math.floor(v.durationSeconds / 60)}:{String(v.durationSeconds % 60).padStart(2, "0")}</span>}
                        </div>
                        {v.description && <p className="text-white/40 text-xs">{v.description}</p>}
                        {v.audioUrl && (
                          <audio controls src={v.audioUrl} className="mt-2 h-8 w-full max-w-xs" style={{ filter: "invert(1) hue-rotate(180deg)" }} />
                        )}
                      </div>
                    </div>
                  </ItemRow>
                ))}
              </div>
            </motion.div>
          )}

          {/* AI KNOWLEDGE */}
          {activeSection === "knowledge" && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
              <SectionHeader title="AI Knowledge Base" subtitle="Feed the AI assistant with Mariam's stories" accent={accent}
                onAdd={() => { setEditingId(null); setKnowledgeForm({ topic: "", content: "", category: "", tags: "" }); setShowForm(v => !v); }} addLabel={editingId ? "Add New" : "Add Knowledge"} />
              <AnimatePresence>
                {showForm && (
                  <FormCard accent={accent}>
                    <FormRow>
                      <FormField label="Topic">
                        <input value={knowledgeForm.topic} onChange={e => setKnowledgeForm(f => ({ ...f, topic: e.target.value }))} placeholder="e.g. Childhood, Humor, Values" className={inputCls} style={inputStyle} />
                      </FormField>
                      <FormField label="Category">
                        <select value={knowledgeForm.category} onChange={e => setKnowledgeForm(f => ({ ...f, category: e.target.value }))} className={inputCls} style={inputStyle}>
                          {["", "personality", "memories", "achievements", "facts", "stories", "relationships", "hobbies", "values"].map(c => <option key={c} value={c}>{c || "General"}</option>)}
                        </select>
                      </FormField>
                    </FormRow>
                    <FormField label="Knowledge Content">
                      <textarea value={knowledgeForm.content} onChange={e => setKnowledgeForm(f => ({ ...f, content: e.target.value }))} placeholder="Write what the AI should know about this topic..." rows={5} className={`${inputCls} resize-none`} style={inputStyle} />
                    </FormField>
                    <FormField label="Tags (comma-separated)">
                      <input value={knowledgeForm.tags} onChange={e => setKnowledgeForm(f => ({ ...f, tags: e.target.value }))} placeholder="funny, kind, brave" className={inputCls} style={inputStyle} />
                    </FormField>
                    <FormActions onSave={saveKnowledge} onCancel={() => { setShowForm(false); setEditingId(null); }} accent={accent} saveLabel={editingId ? "Update in AI" : "Save to AI"} />
                  </FormCard>
                )}
              </AnimatePresence>
              <div className="space-y-3">
                {knowledge.length === 0 && <Empty text="No knowledge entries yet. Add some so the AI can answer questions about Mariam." />}
                {knowledge.map(k => (
                  <ItemRow key={k.id} onDelete={() => deleteKnowledge(k.id)} onEdit={() => startEditKnowledge(k)}>
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-white text-sm font-medium">{k.topic}</span>
                      {k.category && <Tag color="#9370db">{k.category}</Tag>}
                    </div>
                    <p className="text-white/40 text-xs line-clamp-2 leading-relaxed">{k.content}</p>
                    {k.tags && k.tags.length > 0 && (
                      <div className="flex gap-1.5 mt-2 flex-wrap">
                        {k.tags.map((t: string) => <span key={t} className="text-white/25 text-xs">#{t}</span>)}
                      </div>
                    )}
                  </ItemRow>
                ))}
              </div>
            </motion.div>
          )}

          {/* ACHIEVEMENTS */}
          {activeSection === "achievements" && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
              <SectionHeader title="Achievements" subtitle="Awards, milestones, and recognitions" accent={accent}
                onAdd={() => { setEditingId(null); setAchForm({ title: "", description: "", type: "award", awardedAt: "", iconUrl: "" }); setShowForm(v => !v); }} addLabel={editingId ? "Add New" : "Add Achievement"} />
              <AnimatePresence>
                {showForm && (
                  <FormCard accent={accent}>
                    <FormRow>
                      <FormField label="Title">
                        <input value={achForm.title} onChange={e => setAchForm(f => ({ ...f, title: e.target.value }))} placeholder="Achievement name" className={inputCls} style={inputStyle} />
                      </FormField>
                      <FormField label="Type">
                        <select value={achForm.type} onChange={e => setAchForm(f => ({ ...f, type: e.target.value }))} className={inputCls} style={inputStyle}>
                          {["award", "milestone", "recognition", "personal", "academic", "social"].map(t => <option key={t} value={t}>{t}</option>)}
                        </select>
                      </FormField>
                    </FormRow>
                    <FormField label="Description">
                      <textarea value={achForm.description} onChange={e => setAchForm(f => ({ ...f, description: e.target.value }))} rows={2} className={`${inputCls} resize-none`} style={inputStyle} />
                    </FormField>
                    <FormRow>
                      <FormField label="Date Awarded">
                        <input type="date" value={achForm.awardedAt} onChange={e => setAchForm(f => ({ ...f, awardedAt: e.target.value }))} className={inputCls} style={inputStyle} />
                      </FormField>
                      <FormField label="Badge/Trophy Image">
                        <div className="flex gap-2">
                          <input value={achForm.iconUrl} onChange={e => setAchForm(f => ({ ...f, iconUrl: e.target.value }))} placeholder="https://... or upload" className={inputCls} style={inputStyle} />
                          <UploadButton accept="image/*" label="Upload" uploading={uploading}
                            onUpload={(url) => setAchForm(f => ({ ...f, iconUrl: url }))} />
                        </div>
                      </FormField>
                    </FormRow>
                    <FormActions onSave={saveAchievement} onCancel={() => { setShowForm(false); setEditingId(null); }} accent={accent} saveLabel={editingId ? "Update Achievement" : "Save Achievement"} />
                  </FormCard>
                )}
              </AnimatePresence>
              <div className="space-y-3">
                {achievements.length === 0 && <Empty text="No achievements yet" />}
                {achievements.map(a => (
                  <ItemRow key={a.id} onDelete={() => deleteAchievement(a.id)} onEdit={() => startEditAchievement(a)}>
                    <div className="flex items-center gap-3">
                      {a.iconUrl
                        ? <img src={a.iconUrl} alt="" className="w-10 h-10 rounded-lg object-cover flex-shrink-0" />
                        : <div className="w-10 h-10 rounded-xl flex-shrink-0 flex items-center justify-center" style={{ background: "rgba(255,165,0,0.1)" }}><Trophy size={16} className="text-orange-400" /></div>
                      }
                      <div>
                        <div className="flex items-center gap-2 mb-0.5">
                          <span className="text-white text-sm font-medium">{a.title}</span>
                          <Tag color="#ff9800">{a.type}</Tag>
                        </div>
                        <p className="text-white/40 text-xs line-clamp-1">{a.description}</p>
                      </div>
                    </div>
                  </ItemRow>
                ))}
              </div>
            </motion.div>
          )}

          {/* COUNTDOWN */}
          {activeSection === "countdown" && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
              <SectionHeader title="Countdown Events" subtitle="Upcoming dates and celebrations" accent={accent}
                onAdd={() => setShowForm(v => !v)} addLabel="Add Countdown" />
              <AnimatePresence>
                {showForm && (
                  <FormCard accent={accent}>
                    <FormRow>
                      <FormField label="Title">
                        <input value={countdownForm.title} onChange={e => setCountdownForm(f => ({ ...f, title: e.target.value }))} placeholder="Event name" className={inputCls} style={inputStyle} />
                      </FormField>
                      <FormField label="Target Date">
                        <input type="datetime-local" value={countdownForm.targetDate} onChange={e => setCountdownForm(f => ({ ...f, targetDate: e.target.value }))} className={inputCls} style={inputStyle} />
                      </FormField>
                    </FormRow>
                    <FormField label="Description">
                      <input value={countdownForm.description} onChange={e => setCountdownForm(f => ({ ...f, description: e.target.value }))} placeholder="What are we counting down to?" className={inputCls} style={inputStyle} />
                    </FormField>
                    <FormActions onSave={createCountdown} onCancel={() => setShowForm(false)} accent={accent} />
                  </FormCard>
                )}
              </AnimatePresence>
              <div className="space-y-3">
                {countdown.length === 0 && <Empty text="No countdown events yet" />}
                {countdown.map(c => {
                  const diff = new Date(c.targetDate).getTime() - Date.now();
                  const days = Math.max(0, Math.floor(diff / 86400000));
                  return (
                    <ItemRow key={c.id} onDelete={() => deleteCountdown(c.id)}>
                      <div className="flex items-center gap-4">
                        <div className="text-center flex-shrink-0">
                          <div className="text-2xl font-bold text-amber-400">{days}</div>
                          <div className="text-white/30 text-xs">days</div>
                        </div>
                        <div>
                          <span className="text-white text-sm font-medium">{c.title}</span>
                          {c.description && <p className="text-white/40 text-xs mt-0.5">{c.description}</p>}
                          <p className="text-white/25 text-xs mt-0.5">{new Date(c.targetDate).toLocaleDateString("en-US", { weekday: "long", year: "numeric", month: "long", day: "numeric" })}</p>
                        </div>
                      </div>
                    </ItemRow>
                  );
                })}
              </div>
            </motion.div>
          )}

          {/* EASTER EGGS */}
          {activeSection === "eastereggs" && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
              <SectionHeader title="Easter Eggs" subtitle="Hidden secrets triggered by secret codes" accent={accent}
                onAdd={() => setShowForm(v => !v)} addLabel="New Secret" />
              <AnimatePresence>
                {showForm && (
                  <FormCard accent={accent}>
                    <FormRow>
                      <FormField label="Title">
                        <input value={eggForm.title} onChange={e => setEggForm(f => ({ ...f, title: e.target.value }))} placeholder="Secret name" className={inputCls} style={inputStyle} />
                      </FormField>
                      <FormField label="Secret Code">
                        <input value={eggForm.triggerCode} onChange={e => setEggForm(f => ({ ...f, triggerCode: e.target.value }))} placeholder="e.g. mariam2024" className={inputCls} style={inputStyle} />
                      </FormField>
                    </FormRow>
                    <FormField label="Content Type">
                      <select value={eggForm.contentType} onChange={e => setEggForm(f => ({ ...f, contentType: e.target.value }))} className={inputCls} style={inputStyle}>
                        {["text", "image", "video"].map(t => <option key={t} value={t}>{t}</option>)}
                      </select>
                    </FormField>
                    <FormField label={eggForm.contentType === "text" ? "Message" : "URL or Upload"}>
                      {eggForm.contentType === "text"
                        ? <textarea value={eggForm.content} onChange={e => setEggForm(f => ({ ...f, content: e.target.value }))} rows={3} placeholder="The secret message..." className={`${inputCls} resize-none`} style={inputStyle} />
                        : <div className="flex gap-2">
                          <input value={eggForm.content} onChange={e => setEggForm(f => ({ ...f, content: e.target.value }))} placeholder="https://... or upload" className={inputCls} style={inputStyle} />
                          <UploadButton accept={eggForm.contentType === "image" ? "image/*" : "video/*"} label="Upload" uploading={uploading}
                            onUpload={(url) => setEggForm(f => ({ ...f, content: url }))} />
                        </div>
                      }
                    </FormField>
                    <FormActions onSave={createEgg} onCancel={() => setShowForm(false)} accent={accent} saveLabel="Create Secret" />
                  </FormCard>
                )}
              </AnimatePresence>
              <div className="space-y-3">
                {easterEggs.length === 0 && <Empty text="No hidden secrets yet" />}
                {easterEggs.map(e => (
                  <ItemRow key={e.id} onDelete={() => deleteEgg(e.id)}>
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-white text-sm font-medium">{e.title}</span>
                      <code className="text-xs px-2 py-0.5 rounded text-purple-300" style={{ background: "rgba(138,43,226,0.15)" }}>{e.triggerCode}</code>
                      <span className="text-white/30 text-xs">{e.contentType}</span>
                    </div>
                    <p className="text-white/40 text-xs line-clamp-1">{e.content}</p>
                  </ItemRow>
                ))}
              </div>
            </motion.div>
          )}

          {/* TIME CAPSULE */}
          {activeSection === "timecapsule" && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
              <SectionHeader title="Time Capsule" subtitle="Seal content to be revealed on specific dates" accent={accent}
                onAdd={() => setShowForm(v => !v)} addLabel="Seal Content" />
              <AnimatePresence>
                {showForm && (
                  <FormCard accent={accent}>
                    <FormRow>
                      <FormField label="Title">
                        <input value={capsuleForm.title} onChange={e => setCapsuleForm(f => ({ ...f, title: e.target.value }))} placeholder="Message title" className={inputCls} style={inputStyle} />
                      </FormField>
                      <FormField label="Unlock Date">
                        <input type="datetime-local" value={capsuleForm.unlockDate} onChange={e => setCapsuleForm(f => ({ ...f, unlockDate: e.target.value }))} className={inputCls} style={inputStyle} />
                      </FormField>
                    </FormRow>
                    <FormField label="Content Type">
                      <select value={capsuleForm.contentType} onChange={e => setCapsuleForm(f => ({ ...f, contentType: e.target.value }))} className={inputCls} style={inputStyle}>
                        {["letter", "text", "image", "video"].map(t => <option key={t} value={t}>{t}</option>)}
                      </select>
                    </FormField>
                    <FormField label={["text", "letter"].includes(capsuleForm.contentType) ? "Content" : "URL or Upload"}>
                      {["text", "letter"].includes(capsuleForm.contentType)
                        ? <textarea value={capsuleForm.content} onChange={e => setCapsuleForm(f => ({ ...f, content: e.target.value }))} rows={4} placeholder="Write the sealed message..." className={`${inputCls} resize-none`} style={inputStyle} />
                        : <div className="flex gap-2">
                          <input value={capsuleForm.content} onChange={e => setCapsuleForm(f => ({ ...f, content: e.target.value }))} placeholder="https://... or upload" className={inputCls} style={inputStyle} />
                          <UploadButton accept="image/*,video/*,audio/*" label="Upload" uploading={uploading}
                            onUpload={(url) => setCapsuleForm(f => ({ ...f, content: url }))} />
                        </div>
                      }
                    </FormField>
                    <FormField label="Preview Hint (shown while locked)">
                      <input value={capsuleForm.previewHint} onChange={e => setCapsuleForm(f => ({ ...f, previewHint: e.target.value }))} placeholder="A surprise awaits..." className={inputCls} style={inputStyle} />
                    </FormField>
                    <FormActions onSave={createCapsule} onCancel={() => setShowForm(false)} accent={accent} saveLabel="Seal It" />
                  </FormCard>
                )}
              </AnimatePresence>
              <div className="space-y-3">
                {timeCapsule.length === 0 && <Empty text="No sealed content yet" />}
                {timeCapsule.map(c => (
                  <ItemRow key={c.id} onDelete={() => deleteCapsule(c.id)}>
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
                  </ItemRow>
                ))}
              </div>
            </motion.div>
          )}

        </div>
      </div>
    </div>
  );
}

function SectionHeader({ title, subtitle, accent, onAdd, addLabel }: {
  title: string; subtitle: string; accent: string; onAdd?: () => void; addLabel?: string;
}) {
  return (
    <div className="flex items-center justify-between mb-6">
      <div>
        <h2 className="text-2xl text-white" style={{ fontFamily: "Cormorant Garamond, serif" }}>{title}</h2>
        <p className="text-white/30 text-sm mt-0.5">{subtitle}</p>
      </div>
      {onAdd && (
        <button onClick={onAdd}
          className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm text-white transition-all hover:scale-105"
          style={{ background: `${accent}25`, border: `1px solid ${accent}40` }}>
          <Plus size={15} /> {addLabel}
        </button>
      )}
    </div>
  );
}

function FormCard({ children, accent }: { children: React.ReactNode; accent: string }) {
  return (
    <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }}
      className="rounded-2xl p-6 mb-6 space-y-4 overflow-hidden"
      style={{ background: `${accent}08`, border: `1px solid ${accent}20` }}>
      {children}
    </motion.div>
  );
}

function FormRow({ children }: { children: React.ReactNode }) {
  return <div className="grid grid-cols-2 gap-4">{children}</div>;
}

function FormField({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <label className={labelCls}>{label}</label>
      {children}
    </div>
  );
}

function FormActions({ onSave, onCancel, accent, saveLabel = "Save" }: {
  onSave: () => void; onCancel: () => void; accent: string; saveLabel?: string;
}) {
  return (
    <div className="flex gap-3">
      <button onClick={onSave} className="px-5 py-2 rounded-xl text-sm text-white" style={{ background: `${accent}50` }}>{saveLabel}</button>
      <button onClick={onCancel} className="px-5 py-2 rounded-xl text-sm text-white/40">Cancel</button>
    </div>
  );
}

function ItemRow({ children, onDelete, onEdit }: { children: React.ReactNode; onDelete: () => void; onEdit?: () => void }) {
  return (
    <div className="rounded-xl p-4 flex items-start justify-between gap-4"
      style={{ background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.07)" }}>
      <div className="flex-1 min-w-0">{children}</div>
      <div className="flex items-center gap-1.5 flex-shrink-0 mt-1">
        {onEdit && (
          <button onClick={onEdit} className="text-amber-400/40 hover:text-amber-400 transition-colors" title="Edit">
            <Edit size={14} />
          </button>
        )}
        <button onClick={onDelete} className="text-rose-400/40 hover:text-rose-400 transition-colors" title="Delete">
          <Trash2 size={14} />
        </button>
      </div>
    </div>
  );
}

function Tag({ children, color }: { children: React.ReactNode; color: string }) {
  return (
    <span className="text-xs px-2 py-0.5 rounded-full" style={{ color, background: `${color}15` }}>{children}</span>
  );
}

function Empty({ text }: { text: string }) {
  return <p className="text-white/30 text-sm py-8 text-center">{text}</p>;
}
