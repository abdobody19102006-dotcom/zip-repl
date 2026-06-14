import { useState } from "react";
import { motion } from "framer-motion";
import { Link } from "wouter";
import { ChevronLeft, BookHeart, Heart, Star, Calendar } from "lucide-react";

interface Memory {
  id: number;
  title: string;
  description: string;
  category: string;
  mediaUrl?: string;
  date?: string;
  isFavorite: boolean;
  createdAt: string;
}

const CATEGORY_COLORS: Record<string, string> = {
  memory: "#daa520",
  childhood: "#e91e63",
  friendship: "#4caf50",
  milestone: "#9c27b0",
  travel: "#2196f3",
  celebration: "#ff5722",
};

export default function MemoriesPage() {
  const [memories, setMemories] = useState<Memory[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("all");

  useState(() => {
    fetch("/api/memories?limit=100")
      .then(r => r.json())
      .then(data => {
        const items = Array.isArray(data) ? data : (data?.items ?? []);
        setMemories(items);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  });

  const categories = ["all", ...Array.from(new Set(memories.map(m => m.category)))];
  const filtered = filter === "all" ? memories : memories.filter(m => m.category === filter);

  return (
    <div className="min-h-screen bg-[#09090f] text-white" style={{ fontFamily: "Inter, sans-serif" }}>
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        {Array.from({ length: 50 }).map((_, i) => (
          <motion.div key={i} className="absolute rounded-full bg-white"
            style={{ left: `${(i * 37 + 13) % 100}%`, top: `${(i * 53 + 7) % 100}%`, width: `${(i % 2) + 1}px`, height: `${(i % 2) + 1}px`, opacity: 0.12 }}
            animate={{ opacity: [null, 0.04, null] }} transition={{ duration: 3 + (i % 4), repeat: Infinity, repeatType: "mirror" }} />
        ))}
      </div>

      <div className="relative z-10 max-w-5xl mx-auto px-6 py-8">
        <div className="flex items-center gap-4 mb-10">
          <Link href="/universe">
            <button className="flex items-center gap-2 text-white/50 hover:text-white transition-colors text-sm">
              <ChevronLeft size={16} /> Universe
            </button>
          </Link>
        </div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="mb-10">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ background: "rgba(218,165,32,0.2)" }}>
              <BookHeart size={20} className="text-yellow-400" />
            </div>
            <h1 className="text-4xl font-light" style={{ fontFamily: "Cormorant Garamond, serif" }}>Memories</h1>
          </div>
          <p className="text-white/40 text-sm">Every story, every moment, every chapter of Mariam's life</p>
        </motion.div>

        {categories.length > 1 && (
          <div className="flex flex-wrap gap-2 mb-8">
            {categories.map(c => (
              <button key={c} onClick={() => setFilter(c)}
                className="px-4 py-1.5 rounded-full text-sm transition-all capitalize"
                style={{
                  background: filter === c ? "rgba(218,165,32,0.2)" : "rgba(255,255,255,0.05)",
                  border: filter === c ? "1px solid rgba(218,165,32,0.4)" : "1px solid rgba(255,255,255,0.08)",
                  color: filter === c ? "#fbbf24" : "rgba(255,255,255,0.5)",
                }}>
                {c === "all" ? "All" : c}
              </button>
            ))}
          </div>
        )}

        {loading ? (
          <div className="grid md:grid-cols-2 gap-4">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="h-40 rounded-2xl animate-pulse" style={{ background: "rgba(255,255,255,0.05)" }} />
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-24">
            <div className="w-20 h-20 rounded-2xl flex items-center justify-center mx-auto mb-4" style={{ background: "rgba(218,165,32,0.1)" }}>
              <BookHeart size={32} className="text-yellow-400/50" />
            </div>
            <p className="text-white/30 text-lg">No memories yet</p>
            <p className="text-white/20 text-sm mt-1">Memories are being collected</p>
          </div>
        ) : (
          <div className="grid md:grid-cols-2 gap-4">
            {filtered.map((m, i) => {
              const color = CATEGORY_COLORS[m.category] ?? "#daa520";
              return (
                <motion.div key={m.id} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.06 }}
                  className="rounded-2xl overflow-hidden"
                  style={{ background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.08)" }}>
                  {m.mediaUrl && (
                    <div className="h-40 overflow-hidden">
                      <img src={m.mediaUrl} alt={m.title} className="w-full h-full object-cover" />
                    </div>
                  )}
                  <div className="p-5">
                    <div className="flex items-start justify-between gap-3 mb-2">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <span className="text-xs px-2 py-0.5 rounded-full capitalize"
                            style={{ background: `${color}20`, color, border: `1px solid ${color}40` }}>
                            {m.category}
                          </span>
                          {m.isFavorite && <Star size={12} className="text-yellow-400 fill-yellow-400" />}
                        </div>
                        <h3 className="text-white font-medium leading-tight">{m.title}</h3>
                      </div>
                      {m.isFavorite && <Heart size={16} className="text-pink-400 fill-pink-400 flex-shrink-0 mt-1" />}
                    </div>
                    <p className="text-white/50 text-sm leading-relaxed line-clamp-3">{m.description}</p>
                    {m.date && (
                      <div className="flex items-center gap-1.5 mt-3 text-white/30 text-xs">
                        <Calendar size={11} />
                        {new Date(m.date).toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" })}
                      </div>
                    )}
                  </div>
                </motion.div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
