import { motion } from "framer-motion";
import { Link } from "wouter";
import {
  useGetUniverseStats,
  useListCountdownEvents,
  useListGuestbookEntries,
  getGetUniverseStatsQueryKey,
  getListCountdownEventsQueryKey,
  getListGuestbookEntriesQueryKey
} from "@workspace/api-client-react";
import {
  Camera,
  BookHeart,
  Clock,
  Award,
  BookOpen,
  CalendarDays,
  Sparkles,
  ChevronRight,
  Brain,
  Key,
  Heart,
  Star
} from "lucide-react";
import { formatDistanceToNow } from "date-fns";

const navItems = [
  { title: "Memories", icon: BookHeart, path: "/universe/memories", color: "#daa520", stat: "memoriesCount", unit: "memories" },
  { title: "Guestbook", icon: BookOpen, path: "/guestbook", color: "#c9956a", stat: "guestbookEntriesCount", unit: "messages" },
  { title: "Gallery", icon: Camera, path: "/universe/gallery", color: "#4169e1", stat: "galleryItemsCount", unit: "items" },
  { title: "Timeline", icon: Clock, path: "/universe/timeline", color: "#9370db", stat: "timelineEventsCount", unit: "events" },
  { title: "Achievements", icon: Award, path: "/universe/achievements", color: "#ff9800", stat: "achievementsCount", unit: "awards" },
];

const featureItems = [
  { title: "Mariam Explorer", icon: Brain, path: "/ai", color: "#daa520", desc: "Explore questions & discover Mariam" },
  { title: "Time Capsule", icon: Clock, path: "/time-capsule", color: "#9370db", desc: "Sealed messages over time" },
  { title: "Hidden Secrets", icon: Key, path: "/secrets", color: "#6a0dad", desc: "Discover easter eggs" },
  { title: "The Ending", icon: Heart, path: "/ending", color: "#e91e63", desc: "A final cinematic experience" },
];

export default function UniverseHub() {
  const { data: stats, isLoading: statsLoading } = useGetUniverseStats({
    query: { queryKey: getGetUniverseStatsQueryKey() }
  });

  const { data: countdownEvents } = useListCountdownEvents({
    query: { queryKey: getListCountdownEventsQueryKey() }
  });

  const { data: guestbookEntries } = useListGuestbookEntries(undefined, {
    query: { queryKey: getListGuestbookEntriesQueryKey() }
  });

  const nextEvent = countdownEvents?.find(e => e.isActive && new Date(e.targetDate) > new Date());
  const recentEntries = guestbookEntries?.slice(0, 3);

  return (
    <div className="min-h-screen bg-[#09090f] text-white relative overflow-hidden" style={{ fontFamily: "Inter, sans-serif" }}>
      {/* Stars */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        {Array.from({ length: 80 }).map((_, i) => (
          <motion.div key={i} className="absolute rounded-full bg-white"
            style={{ left: `${Math.random() * 100}%`, top: `${Math.random() * 100}%`, width: `${Math.random() * 2 + 0.5}px`, height: `${Math.random() * 2 + 0.5}px`, opacity: Math.random() * 0.4 + 0.05 }}
            animate={{ opacity: [null, Math.random() * 0.5 + 0.1, null] }}
            transition={{ duration: Math.random() * 5 + 2, repeat: Infinity, repeatType: "mirror", delay: Math.random() * 3 }} />
        ))}
      </div>

      {/* Ambient glows */}
      <div className="fixed top-0 right-0 w-[600px] h-[600px] pointer-events-none" style={{ background: "radial-gradient(ellipse, rgba(184,134,11,0.04) 0%, transparent 70%)" }} />
      <div className="fixed bottom-0 left-0 w-[500px] h-[500px] pointer-events-none" style={{ background: "radial-gradient(ellipse, rgba(147,112,219,0.04) 0%, transparent 70%)" }} />

      <div className="relative z-10 max-w-6xl mx-auto px-6 py-10">

        {/* Header */}
        <div className="flex items-start justify-between mb-14 flex-wrap gap-6">
          <motion.div initial={{ opacity: 0, y: -16 }} animate={{ opacity: 1, y: 0 }}>
            <div className="text-amber-400/60 text-xs uppercase tracking-widest mb-2">Welcome to</div>
            <h1 className="text-5xl md:text-6xl font-light text-white" style={{ fontFamily: "Cormorant Garamond, serif", letterSpacing: "-0.02em" }}>
              The Universe Hub
            </h1>
            <p className="text-white/35 text-base mt-2 font-light">
              Explore the constellation of Mariam's memories and moments.
            </p>
          </motion.div>

          {nextEvent && (
            <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.3 }}
              className="rounded-2xl px-6 py-4 flex-shrink-0"
              style={{ background: "rgba(184,134,11,0.07)", border: "1px solid rgba(184,134,11,0.2)" }}>
              <div className="flex items-center gap-2 text-amber-400 mb-1">
                <Sparkles size={14} />
                <span className="text-xs uppercase tracking-widest">Coming up</span>
              </div>
              <div className="text-white font-medium">{nextEvent.title}</div>
              <div className="text-white/40 text-sm mt-0.5">
                {formatDistanceToNow(new Date(nextEvent.targetDate), { addSuffix: true })}
              </div>
            </motion.div>
          )}
        </div>

        {/* Stats bar */}
        {!statsLoading && stats && (
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }}
            className="flex gap-6 mb-12 flex-wrap">
            {[
              { label: "Memories", value: stats.memoriesCount, color: "#daa520" },
              { label: "Gallery Items", value: stats.galleryItemsCount, color: "#4169e1" },
              { label: "Messages", value: stats.guestbookEntriesCount, color: "#c9956a" },
              { label: "Achievements", value: stats.achievementsCount, color: "#ff9800" },
              { label: "Timeline Events", value: stats.timelineEventsCount, color: "#9370db" },
            ].map(s => (
              <div key={s.label} className="flex items-center gap-2">
                <div className="w-1.5 h-1.5 rounded-full" style={{ background: s.color }} />
                <span className="text-white font-semibold text-sm">{s.value}</span>
                <span className="text-white/30 text-sm">{s.label}</span>
              </div>
            ))}
          </motion.div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main nav */}
          <div className="lg:col-span-2 space-y-6">
            <div>
              <h2 className="text-white/30 text-xs uppercase tracking-widest mb-4">Explore</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {navItems.map((item, i) => (
                  <motion.div key={item.title} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.07 }}>
                    <Link href={item.path}>
                      <div className="group rounded-2xl p-5 flex items-center justify-between cursor-pointer transition-all hover:scale-[1.02]"
                        style={{ background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.07)" }}>
                        <div className="flex items-center gap-4">
                          <div className="w-10 h-10 rounded-xl flex items-center justify-center"
                            style={{ background: `${item.color}15`, border: `1px solid ${item.color}30` }}>
                            <item.icon size={18} style={{ color: item.color }} />
                          </div>
                          <div>
                            <div className="text-white text-sm font-medium">{item.title}</div>
                            <div className="text-white/30 text-xs mt-0.5">
                              {statsLoading ? "..." : `${(stats as unknown as Record<string, number>)?.[item.stat] ?? 0} ${item.unit}`}
                            </div>
                          </div>
                        </div>
                        <ChevronRight size={15} className="text-white/20 group-hover:text-white/60 transition-colors" />
                      </div>
                    </Link>
                  </motion.div>
                ))}
              </div>
            </div>

            {/* Feature sections */}
            <div>
              <h2 className="text-white/30 text-xs uppercase tracking-widest mb-4">Special Experiences</h2>
              <div className="grid grid-cols-2 gap-3">
                {featureItems.map((item, i) => (
                  <motion.div key={item.title} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.35 + i * 0.07 }}>
                    <Link href={item.path}>
                      <div className="group rounded-2xl p-5 cursor-pointer transition-all hover:scale-[1.02] h-full"
                        style={{ background: `${item.color}08`, border: `1px solid ${item.color}20` }}>
                        <item.icon size={20} className="mb-3" style={{ color: item.color }} />
                        <div className="text-white text-sm font-medium">{item.title}</div>
                        <div className="text-white/30 text-xs mt-0.5">{item.desc}</div>
                      </div>
                    </Link>
                  </motion.div>
                ))}
              </div>
            </div>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Recent guestbook */}
            <div>
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-white/30 text-xs uppercase tracking-widest">Recent Messages</h2>
                <Link href="/guestbook">
                  <span className="text-amber-400/60 text-xs hover:text-amber-400 transition-colors cursor-pointer">View all</span>
                </Link>
              </div>
              <div className="space-y-3">
                {recentEntries?.length ? recentEntries.map((entry, i) => (
                  <motion.div key={entry.id} initial={{ opacity: 0, x: 12 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.12 }}
                    className="rounded-xl p-4 relative overflow-hidden"
                    style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.07)" }}>
                    <div className="absolute top-0 left-0 w-0.5 h-full" style={{ background: "linear-gradient(to bottom, #b8860b, #c9956a)" }} />
                    <p className="text-white/60 text-xs italic leading-relaxed line-clamp-2 mb-2">"{entry.message}"</p>
                    <div className="flex items-center justify-between">
                      <span className="text-amber-400/70 text-xs">{entry.authorName}</span>
                      <span className="text-white/20 text-xs">{new Date(entry.createdAt).toLocaleDateString()}</span>
                    </div>
                  </motion.div>
                )) : (
                  <div className="text-center py-8 text-white/20 text-sm rounded-xl"
                    style={{ border: "1px dashed rgba(255,255,255,0.07)" }}>
                    No messages yet.<br />Be the first!
                  </div>
                )}

                <Link href="/guestbook">
                  <div className="rounded-xl p-3 text-center text-xs text-white/40 hover:text-white/70 cursor-pointer transition-colors"
                    style={{ border: "1px solid rgba(255,255,255,0.07)" }}>
                    Leave a message
                  </div>
                </Link>
              </div>
            </div>

            {/* Admin link */}
            <div className="rounded-xl p-4"
              style={{ background: "rgba(255,255,255,0.02)", border: "1px solid rgba(255,255,255,0.05)" }}>
              <Star size={14} className="text-amber-400/40 mb-2" />
              <div className="text-white/30 text-xs leading-relaxed">
                Are you Mariam's guardian?
              </div>
              <Link href="/login">
                <span className="text-amber-400/50 text-xs hover:text-amber-400 transition-colors cursor-pointer">
                  Enter the Command Center
                </span>
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
