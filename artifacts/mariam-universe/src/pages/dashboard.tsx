import { useEffect } from "react";
import { useLocation, Link } from "wouter";
import { motion } from "framer-motion";
import { 
  useGetAdminSession,
  useAdminLogout,
  useGetUniverseStats,
  getGetAdminSessionQueryKey,
  getGetUniverseStatsQueryKey
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { 
  LogOut, 
  Settings, 
  Image as ImageIcon, 
  Film, 
  Mic, 
  Brain, 
  Trophy, 
  Medal, 
  BarChart, 
  Gift,
  BookHeart,
  Clock,
  BookOpen,
  CalendarDays
} from "lucide-react";

export default function AdminDashboard() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: session, isLoading: sessionLoading, error } = useGetAdminSession({
    query: {
      queryKey: getGetAdminSessionQueryKey(),
      retry: false
    }
  });

  const { data: stats, isLoading: statsLoading } = useGetUniverseStats({
    query: {
      queryKey: getGetUniverseStatsQueryKey(),
      enabled: !!session?.authenticated
    }
  });

  const logoutMutation = useAdminLogout();

  useEffect(() => {
    if (!sessionLoading && (!session?.authenticated || error)) {
      setLocation("/login");
    }
  }, [session, sessionLoading, error, setLocation]);

  const handleLogout = async () => {
    await logoutMutation.mutateAsync(undefined, {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getGetAdminSessionQueryKey() });
        toast({ title: "Logged out", description: "Successfully disconnected." });
        setLocation("/login");
      }
    });
  };

  if (sessionLoading || !session?.authenticated) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  const sections = [
    { title: "Memories", icon: BookHeart, count: stats?.memoriesCount, color: "text-primary" },
    { title: "Timeline Events", icon: Clock, count: stats?.timelineEventsCount, color: "text-secondary" },
    { title: "Gallery Items", icon: ImageIcon, count: stats?.galleryItemsCount, color: "text-chart-3" },
    { title: "Videos", icon: Film, count: stats?.videosCount, color: "text-chart-4", placeholder: true },
    { title: "Voice Notes", icon: Mic, count: stats?.voiceNotesCount, color: "text-chart-5", placeholder: true },
    { title: "AI Knowledge", icon: Brain, count: undefined, color: "text-primary", placeholder: true },
    { title: "Guestbook", icon: BookOpen, count: stats?.guestbookEntriesCount, color: "text-secondary" },
    { title: "Achievements", icon: Trophy, count: stats?.achievementsCount, color: "text-chart-3" },
    { title: "Awards", icon: Medal, count: undefined, color: "text-chart-4", placeholder: true },
    { title: "Statistics", icon: BarChart, count: undefined, color: "text-chart-5", placeholder: true },
    { title: "Events", icon: CalendarDays, count: undefined, color: "text-primary", placeholder: true },
    { title: "Easter Eggs", icon: Gift, count: undefined, color: "text-secondary", placeholder: true },
  ];

  return (
    <div className="min-h-screen bg-background text-foreground p-6 md:p-10 font-sans">
      <div className="max-w-7xl mx-auto">
        <header className="flex flex-col md:flex-row justify-between items-start md:items-center mb-12 gap-6 pb-6 border-b border-border">
          <div>
            <h1 className="text-3xl font-serif font-medium flex items-center gap-3">
              <Settings className="w-8 h-8 text-primary" />
              Command Center
            </h1>
            <p className="text-muted-foreground mt-2">Manage the universe contents and configurations.</p>
          </div>
          <div className="flex items-center gap-4">
            <Button variant="outline" asChild className="border-border hover:bg-card">
              <Link href="/universe">View Universe</Link>
            </Button>
            <Button 
              variant="destructive" 
              onClick={handleLogout}
              className="gap-2"
              disabled={logoutMutation.isPending}
            >
              <LogOut className="w-4 h-4" />
              Disconnect
            </Button>
          </div>
        </header>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {sections.map((section, i) => (
            <motion.div
              key={section.title}
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: i * 0.05 }}
              className={`bg-card/40 border border-border p-6 rounded-2xl flex flex-col justify-between ${section.placeholder ? 'opacity-70' : 'hover:border-primary/50'} transition-colors`}
            >
              <div className="flex items-start justify-between mb-6">
                <div className={`p-3 rounded-xl bg-background border border-border ${section.color}`}>
                  <section.icon className="w-6 h-6" />
                </div>
                {section.placeholder ? (
                  <span className="text-xs uppercase tracking-wider font-medium px-3 py-1 bg-muted text-muted-foreground rounded-full">
                    Coming Soon
                  </span>
                ) : (
                  <span className="text-2xl font-serif font-medium text-foreground">
                    {statsLoading ? "..." : (section.count || 0)}
                  </span>
                )}
              </div>
              <div>
                <h3 className="font-serif text-lg font-medium mb-1">{section.title}</h3>
                <p className="text-sm text-muted-foreground">
                  {section.placeholder ? "Module in development" : "Manage active records"}
                </p>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  );
}
