import { useState } from "react";
import { motion } from "framer-motion";
import { Link } from "wouter";
import { ChevronLeft, Award, Trophy, Star, Calendar } from "lucide-react";

interface Achievement {
  id: number;
  title: string;
  description: string;
  type: string;
  iconUrl?: string;
  awardedAt?: string;
  createdAt: string;
}

const TYPE_CONFIG: Record<string, { color: string; icon: typeof Trophy }> = {
  achievement: { color: "#9c27b0", icon: Star },
  award: { color: "#ff9800", icon: Trophy },
  milestone: { color: "#2196f3", icon: Award },
};

export default function AchievementsPage() {
  const [achievements, setAchievements] = useState<Achievement[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("all");

  useState(() => {
    fetch("/api/achievements")
      .then(r => r.json())
      .then(data => { setAchievements(Array.isArray(data) ? data : []); setLoading(false); })
      .catch(() => setLoading(false));
  });

  const types = ["all", ...Array.from(new Set(achievements.map(a => a.type)))];
  const filtered = filter === "all" ? achievements : achievements.filter(a => a.type === filter);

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
            <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ background: "rgba(255,152,0,0.2)" }}>
              <Trophy size={20} className="text-orange-400" />
            </div>
            <h1 className="text-4xl font-light" style={{ fontFamily: "Cormorant Garamond, serif" }}>Achievements</h1>
          </div>
          <p className="text-white/40 text-sm">Celebrating Mariam's milestones, awards, and accomplishments</p>
        </motion.div>

        {types.length > 1 && (
          <div className="flex flex-wrap gap-2 mb-8">
            {types.map(t => (
              <button key={t} onClick={() => setFilter(t)}
                className="px-4 py-1.5 rounded-full text-sm transition-all capitalize"
                style={{
                  background: filter === t ? "rgba(255,152,0,0.2)" : "rgba(255,255,255,0.05)",
                  border: filter === t ? "1px solid rgba(255,152,0,0.4)" : "1px solid rgba(255,255,255,0.08)",
                  color: filter === t ? "#fb923c" : "rgba(255,255,255,0.5)",
                }}>
                {t === "all" ? "All" : t}
              </button>
            ))}
          </div>
        )}

        {loading ? (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="h-36 rounded-2xl animate-pulse" style={{ background: "rgba(255,255,255,0.05)" }} />
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-24">
            <div className="w-20 h-20 rounded-2xl flex items-center justify-center mx-auto mb-4" style={{ background: "rgba(255,152,0,0.1)" }}>
              <Trophy size={32} className="text-orange-400/50" />
            </div>
            <p className="text-white/30 text-lg">No achievements yet</p>
            <p className="text-white/20 text-sm mt-1">Great things are coming</p>
          </div>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filtered.map((ach, i) => {
              const cfg = TYPE_CONFIG[ach.type] ?? TYPE_CONFIG.achievement;
              const Icon = cfg.icon;
              return (
                <motion.div key={ach.id} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.06 }}
                  className="rounded-2xl p-5"
                  style={{ background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.08)" }}>
                  <div className="flex items-start gap-4">
                    {ach.iconUrl ? (
                      <img src={ach.iconUrl} alt="" className="w-14 h-14 rounded-xl object-cover flex-shrink-0" />
                    ) : (
                      <div className="w-14 h-14 rounded-xl flex items-center justify-center flex-shrink-0"
                        style={{ background: `${cfg.color}15`, border: `1px solid ${cfg.color}30` }}>
                        <Icon size={24} style={{ color: cfg.color }} />
                      </div>
                    )}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="text-xs px-2 py-0.5 rounded-full capitalize"
                          style={{ background: `${cfg.color}20`, color: cfg.color, border: `1px solid ${cfg.color}40` }}>
                          {ach.type}
                        </span>
                      </div>
                      <h3 className="text-white font-medium leading-tight mb-1">{ach.title}</h3>
                      <p className="text-white/45 text-xs leading-relaxed line-clamp-2">{ach.description}</p>
                      {ach.awardedAt && (
                        <div className="flex items-center gap-1.5 mt-2 text-white/30 text-xs">
                          <Calendar size={10} />
                          {new Date(ach.awardedAt).toLocaleDateString("en-US", { year: "numeric", month: "long" })}
                        </div>
                      )}
                    </div>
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
