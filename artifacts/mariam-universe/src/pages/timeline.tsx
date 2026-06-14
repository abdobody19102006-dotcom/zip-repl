import { useState } from "react";
import { motion } from "framer-motion";
import { Link } from "wouter";
import { ChevronLeft, Clock, Calendar } from "lucide-react";

interface TimelineEvent {
  id: number;
  title: string;
  description: string;
  eventDate: string;
  category?: string;
  mediaUrl?: string;
  createdAt: string;
}

const CATEGORY_COLORS: Record<string, string> = {
  birthday: "#e91e63",
  milestone: "#9c27b0",
  achievement: "#ff9800",
  travel: "#2196f3",
  friendship: "#4caf50",
  celebration: "#ff5722",
  education: "#00bcd4",
};

export default function TimelinePage() {
  const [events, setEvents] = useState<TimelineEvent[]>([]);
  const [loading, setLoading] = useState(true);

  useState(() => {
    fetch("/api/timeline")
      .then(r => r.json())
      .then(data => { setEvents(Array.isArray(data) ? data : []); setLoading(false); })
      .catch(() => setLoading(false));
  });

  const grouped = events.reduce<Record<string, TimelineEvent[]>>((acc, e) => {
    const year = new Date(e.eventDate).getFullYear().toString();
    if (!acc[year]) acc[year] = [];
    acc[year].push(e);
    return acc;
  }, {});

  const years = Object.keys(grouped).sort((a, b) => Number(b) - Number(a));

  return (
    <div className="min-h-screen bg-[#09090f] text-white" style={{ fontFamily: "Inter, sans-serif" }}>
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        {Array.from({ length: 50 }).map((_, i) => (
          <motion.div key={i} className="absolute rounded-full bg-white"
            style={{ left: `${(i * 37 + 13) % 100}%`, top: `${(i * 53 + 7) % 100}%`, width: `${(i % 2) + 1}px`, height: `${(i % 2) + 1}px`, opacity: 0.12 }}
            animate={{ opacity: [null, 0.04, null] }} transition={{ duration: 3 + (i % 4), repeat: Infinity, repeatType: "mirror" }} />
        ))}
      </div>

      <div className="relative z-10 max-w-3xl mx-auto px-6 py-8">
        <div className="flex items-center gap-4 mb-10">
          <Link href="/universe">
            <button className="flex items-center gap-2 text-white/50 hover:text-white transition-colors text-sm">
              <ChevronLeft size={16} /> Universe
            </button>
          </Link>
        </div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="mb-12">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ background: "rgba(147,112,219,0.2)" }}>
              <Clock size={20} className="text-purple-400" />
            </div>
            <h1 className="text-4xl font-light" style={{ fontFamily: "Cormorant Garamond, serif" }}>Timeline</h1>
          </div>
          <p className="text-white/40 text-sm">The story of Mariam, told through time</p>
        </motion.div>

        {loading ? (
          <div className="space-y-6">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="h-24 rounded-2xl animate-pulse" style={{ background: "rgba(255,255,255,0.05)" }} />
            ))}
          </div>
        ) : events.length === 0 ? (
          <div className="text-center py-24">
            <div className="w-20 h-20 rounded-2xl flex items-center justify-center mx-auto mb-4" style={{ background: "rgba(147,112,219,0.1)" }}>
              <Clock size={32} className="text-purple-400/50" />
            </div>
            <p className="text-white/30 text-lg">No timeline events yet</p>
            <p className="text-white/20 text-sm mt-1">The story is still being written</p>
          </div>
        ) : (
          <div className="relative">
            <div className="absolute left-[7px] top-2 bottom-2 w-px" style={{ background: "rgba(255,255,255,0.08)" }} />
            <div className="space-y-1">
              {years.map(year => (
                <div key={year} className="mb-6">
                  <div className="flex items-center gap-4 mb-4">
                    <div className="w-4 h-4 rounded-full flex-shrink-0 relative z-10" style={{ background: "rgba(147,112,219,0.6)", border: "2px solid rgba(147,112,219,0.9)", boxShadow: "0 0 12px rgba(147,112,219,0.4)" }} />
                    <span className="text-purple-300 text-sm font-medium tracking-wide">{year}</span>
                  </div>
                  <div className="ml-8 space-y-3">
                    {grouped[year].map((event, i) => {
                      const color = CATEGORY_COLORS[event.category ?? ""] ?? "#9370db";
                      return (
                        <motion.div key={event.id} initial={{ opacity: 0, x: -12 }} animate={{ opacity: 1, x: 0 }}
                          transition={{ delay: i * 0.08 }}
                          className="rounded-2xl p-4"
                          style={{ background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.07)" }}>
                          <div className="flex items-start gap-3">
                            {event.mediaUrl && (
                              <img src={event.mediaUrl} alt={event.title} className="w-16 h-16 rounded-xl object-cover flex-shrink-0" />
                            )}
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center gap-2 mb-1.5 flex-wrap">
                                {event.category && (
                                  <span className="text-xs px-2 py-0.5 rounded-full capitalize"
                                    style={{ background: `${color}20`, color, border: `1px solid ${color}40` }}>
                                    {event.category}
                                  </span>
                                )}
                                <span className="flex items-center gap-1 text-white/30 text-xs">
                                  <Calendar size={10} />
                                  {new Date(event.eventDate).toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" })}
                                </span>
                              </div>
                              <h3 className="text-white font-medium text-sm leading-tight mb-1">{event.title}</h3>
                              <p className="text-white/45 text-xs leading-relaxed line-clamp-2">{event.description}</p>
                            </div>
                          </div>
                        </motion.div>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
