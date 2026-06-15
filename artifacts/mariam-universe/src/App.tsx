import { Switch, Route, Router as WouterRouter } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/not-found";
import IntroPage from "@/pages/intro";
import UniverseHub from "@/pages/universe";
import GuestbookPage from "@/pages/guestbook";
import AdminLogin from "@/pages/login";
import AdminDashboard from "@/pages/dashboard";
import AccessDenied from "@/pages/access-denied";
import MariamExplorer from "@/pages/mariam-explorer";
import TimeCapsulePage from "@/pages/time-capsule";
import EasterEggPage from "@/pages/easter-eggs";
import EndingPage from "@/pages/ending";
import GalleryPage from "@/pages/gallery";
import MemoriesPage from "@/pages/memories";
import TimelinePage from "@/pages/timeline";
import AchievementsPage from "@/pages/achievements";
import ProfilePage from "@/pages/profile";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 1000 * 60 * 2,
      retry: (failureCount, error: unknown) => {
        const status = (error as { response?: { status?: number } })?.response?.status;
        if (status === 401 || status === 403 || status === 404) return false;
        return failureCount < 2;
      },
    },
  },
});

function Router() {
  return (
    <Switch>
      <Route path="/" component={IntroPage} />
      <Route path="/universe" component={UniverseHub} />
      <Route path="/universe/gallery" component={GalleryPage} />
      <Route path="/universe/memories" component={MemoriesPage} />
      <Route path="/universe/timeline" component={TimelinePage} />
      <Route path="/universe/achievements" component={AchievementsPage} />
      <Route path="/guestbook" component={GuestbookPage} />
      <Route path="/login" component={AdminLogin} />
      <Route path="/dashboard" component={AdminDashboard} />
      <Route path="/access-denied" component={AccessDenied} />
      <Route path="/ai" component={MariamExplorer} />
      <Route path="/time-capsule" component={TimeCapsulePage} />
      <Route path="/secrets" component={EasterEggPage} />
      <Route path="/ending" component={EndingPage} />
      <Route path="/profile" component={ProfilePage} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
          <Router />
        </WouterRouter>
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
