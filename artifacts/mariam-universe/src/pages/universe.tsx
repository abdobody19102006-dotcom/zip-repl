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
  ChevronRight
} from "lucide-react";
import { formatDistanceToNow } from "date-fns";

const navItems = [
  { title: "Memories", icon: BookHeart, path: "/universe/memories", color: "text-primary" },
  { title: "Gallery", icon: Camera, path: "/universe/gallery", color: "text-secondary" },
  { title: "Timeline", icon: Clock, path: "/universe/timeline", color: "text-chart-3" },
  { title: "Guestbook", icon: BookOpen, path: "/guestbook", color: "text-chart-4" },
  { title: "Achievements", icon: Award, path: "/universe/achievements", color: "text-chart-5" },
  { title: "Events", icon: CalendarDays, path: "/universe/events", color: "text-primary" },
];

export default function UniverseHub() {
  const { data: stats, isLoading: statsLoading } = useGetUniverseStats({
    query: { queryKey: getGetUniverseStatsQueryKey() }
  });

  const { data: countdownEvents } = useListCountdownEvents({
    query: { queryKey: getListCountdownEventsQueryKey() }
  });

  const { data: guestbookEntries } = useListGuestbookEntries({
    query: { queryKey: getListGuestbookEntriesQueryKey() }
  });

  const nextEvent = countdownEvents?.find(e => e.isActive && new Date(e.targetDate) > new Date());
  const recentEntries = guestbookEntries?.slice(0, 3);

  return (
    <div className="min-h-screen bg-background text-foreground font-sans p-6 md:p-12 relative overflow-hidden">
      {/* Background elements */}
      <div className="absolute top-0 left-0 w-full h-96 bg-gradient-to-b from-primary/5 to-transparent pointer-events-none" />
      <div className="absolute -top-40 -right-40 w-96 h-96 bg-primary/10 rounded-full blur-[100px] pointer-events-none" />
      <div className="absolute top-1/3 -left-20 w-72 h-72 bg-secondary/10 rounded-full blur-[80px] pointer-events-none" />

      <div className="max-w-6xl mx-auto relative z-10">
        <header className="mb-16 text-center md:text-left flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div>
            <motion.h1 
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              className="text-4xl md:text-6xl font-serif font-medium text-transparent bg-clip-text bg-gradient-to-r from-primary to-secondary mb-4"
            >
              The Universe Hub
            </motion.h1>
            <motion.p 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.2 }}
              className="text-muted-foreground text-lg font-light tracking-wide"
            >
              Explore the constellation of memories and moments.
            </motion.p>
          </div>
          
          {nextEvent && (
            <motion.div 
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.3 }}
              className="bg-card/50 backdrop-blur-md border border-primary/20 p-6 rounded-2xl shadow-lg inline-block"
            >
              <div className="flex items-center gap-3 text-primary mb-2">
                <Sparkles className="w-5 h-5" />
                <h3 className="font-serif font-medium text-xl">{nextEvent.title}</h3>
              </div>
              <div className="text-2xl font-mono text-foreground">
                {formatDistanceToNow(new Date(nextEvent.targetDate), { addSuffix: true })}
              </div>
            </motion.div>
          )}
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
          <div className="lg:col-span-2 space-y-12">
            <section>
              <h2 className="text-2xl font-serif font-medium mb-6 flex items-center gap-3">
                <Sparkles className="text-secondary w-5 h-5" /> 
                Constellations
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {navItems.map((item, i) => (
                  <motion.div
                    key={item.title}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.1 }}
                  >
                    <Link href={item.path} className="block group">
                      <div className="bg-card hover:bg-card/80 border border-border hover:border-primary/50 p-6 rounded-2xl transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_8px_30px_-12px_rgba(255,215,0,0.2)] flex items-center justify-between">
                        <div className="flex items-center gap-4">
                          <div className={`p-3 rounded-xl bg-background border border-border ${item.color}`}>
                            <item.icon className="w-6 h-6" />
                          </div>
                          <div>
                            <h3 className="font-serif text-xl">{item.title}</h3>
                            <p className="text-sm text-muted-foreground mt-1">
                              {statsLoading ? "..." : (
                                item.title === "Memories" ? `${stats?.memoriesCount || 0} items` :
                                item.title === "Gallery" ? `${stats?.galleryItemsCount || 0} items` :
                                item.title === "Timeline" ? `${stats?.timelineEventsCount || 0} events` :
                                item.title === "Guestbook" ? `${stats?.guestbookEntriesCount || 0} entries` :
                                item.title === "Achievements" ? `${stats?.achievementsCount || 0} unlocked` :
                                "Explore section"
                              )}
                            </p>
                          </div>
                        </div>
                        <ChevronRight className="w-5 h-5 text-muted-foreground group-hover:text-primary transition-colors" />
                      </div>
                    </Link>
                  </motion.div>
                ))}
              </div>
            </section>
          </div>

          <div className="space-y-8">
            <section>
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-2xl font-serif font-medium">Recent Messages</h2>
                <Link href="/guestbook" className="text-sm text-primary hover:underline">View all</Link>
              </div>
              
              <div className="space-y-4">
                {recentEntries?.length ? recentEntries.map((entry, i) => (
                  <motion.div
                    key={entry.id}
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.15 }}
                    className="bg-card/30 border border-border p-5 rounded-2xl backdrop-blur-sm relative overflow-hidden group"
                  >
                    <div className="absolute top-0 left-0 w-1 h-full bg-gradient-to-b from-primary to-secondary opacity-50 group-hover:opacity-100 transition-opacity" />
                    <p className="text-foreground/90 italic mb-4">"{entry.message}"</p>
                    <div className="flex items-center justify-between text-sm">
                      <span className="font-serif text-primary">{entry.authorName}</span>
                      <span className="text-muted-foreground text-xs">
                        {new Date(entry.createdAt).toLocaleDateString()}
                      </span>
                    </div>
                  </motion.div>
                )) : (
                  <div className="text-center p-8 bg-card/10 rounded-2xl border border-dashed border-border text-muted-foreground">
                    No messages yet. Be the first!
                  </div>
                )}
              </div>
            </section>
          </div>
        </div>
      </div>
    </div>
  );
}
