import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { motion, AnimatePresence } from "framer-motion";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import {
  useAdminLogin,
  useGetAdminSession,
  getGetAdminSessionQueryKey
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Checkbox } from "@/components/ui/checkbox";
import { Sparkles, Loader2, Mail, Lock, Eye, EyeOff, Star } from "lucide-react";

const loginSchema = z.object({
  email: z.string().email("Please enter a valid email address"),
  password: z.string().min(1, "Password is required"),
  rememberMe: z.boolean().default(false),
});

type LoginFormValues = z.infer<typeof loginSchema>;

const StarParticle = ({ index }: { index: number }) => {
  const size = Math.random() * 2 + 1;
  const x = Math.random() * 100;
  const y = Math.random() * 100;
  const duration = Math.random() * 4 + 3;
  const delay = Math.random() * 5;
  return (
    <motion.div
      className="absolute rounded-full bg-white"
      style={{ width: size, height: size, left: `${x}%`, top: `${y}%` }}
      animate={{ opacity: [0.1, 0.6, 0.1], scale: [1, 1.3, 1] }}
      transition={{ duration, delay, repeat: Infinity, ease: "easeInOut" }}
    />
  );
};

export default function AdminLogin() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [loginPhase, setLoginPhase] = useState<"idle" | "welcome">("idle");

  const loginMutation = useAdminLogin();

  const { data: session, isLoading: sessionLoading } = useGetAdminSession({
    query: {
      queryKey: getGetAdminSessionQueryKey(),
      retry: false,
    }
  });

  useEffect(() => {
    if (!sessionLoading && session?.authenticated) {
      setLocation("/dashboard");
    }
  }, [session, sessionLoading, setLocation]);

  const form = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: "",
      password: "",
      rememberMe: false,
    },
  });

  async function onSubmit(values: LoginFormValues) {
    setIsSubmitting(true);
    try {
      await loginMutation.mutateAsync(
        { data: { password: values.password, email: values.email, rememberMe: values.rememberMe } as { password: string } },
        {
          onSuccess: () => {
            setLoginPhase("welcome");
            queryClient.invalidateQueries({ queryKey: getGetAdminSessionQueryKey() });
            setTimeout(() => setLocation("/dashboard"), 1800);
          },
          onError: (error: unknown) => {
            const msg = (error as { response?: { data?: { error?: string } } })?.response?.data?.error
              ?? "Invalid credentials. Please try again.";
            
            if (msg.includes("not the administrator")) {
              setLocation("/access-denied");
              return;
            }

            toast({
              variant: "destructive",
              title: "Access denied",
              description: msg,
            });
            form.setValue("password", "");
          }
        }
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  if (sessionLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
          className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full"
        />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4 relative overflow-hidden">
      {/* Deep space background */}
      <div className="absolute inset-0">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_hsl(231_42%_12%)_0%,_hsl(231_42%_5%)_70%)]" />
        {[...Array(60)].map((_, i) => <StarParticle key={i} index={i} />)}
      </div>

      {/* Ambient glows */}
      <div className="absolute top-1/4 left-1/4 w-[500px] h-[500px] bg-primary/8 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute bottom-1/4 right-1/4 w-[400px] h-[400px] bg-secondary/8 rounded-full blur-[100px] pointer-events-none" />
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-accent/5 rounded-full blur-[150px] pointer-events-none" />

      <AnimatePresence mode="wait">
        {loginPhase === "welcome" ? (
          <motion.div
            key="welcome"
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            className="relative z-10 text-center"
          >
            <motion.div
              animate={{ rotate: [0, 360] }}
              transition={{ duration: 2, ease: "linear", repeat: Infinity }}
              className="w-24 h-24 mx-auto mb-6 rounded-full border-2 border-primary/30 flex items-center justify-center"
            >
              <Star className="w-10 h-10 text-primary" />
            </motion.div>
            <h2 className="text-4xl font-serif text-foreground mb-2">Welcome Back</h2>
            <p className="text-muted-foreground">Entering The Mariam Universe...</p>
          </motion.div>
        ) : (
          <motion.div
            key="form"
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -30 }}
            transition={{ duration: 0.6, ease: "easeOut" }}
            className="w-full max-w-md relative z-10"
          >
            {/* Glassmorphism card */}
            <div
              className="relative rounded-3xl p-8 md:p-10"
              style={{
                background: "rgba(255,255,255,0.04)",
                backdropFilter: "blur(24px)",
                WebkitBackdropFilter: "blur(24px)",
                border: "1px solid rgba(255,255,255,0.08)",
                boxShadow: "0 32px 64px rgba(0,0,0,0.4), inset 0 1px 0 rgba(255,255,255,0.06)",
              }}
            >
              {/* Card top glow line */}
              <div className="absolute top-0 left-1/2 -translate-x-1/2 w-32 h-px bg-gradient-to-r from-transparent via-primary/50 to-transparent" />

              {/* Header */}
              <div className="text-center mb-8">
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ delay: 0.2, type: "spring" }}
                  className="w-16 h-16 mx-auto mb-5 rounded-2xl flex items-center justify-center relative"
                  style={{
                    background: "linear-gradient(135deg, hsl(43 96% 62% / 0.15), hsl(346 32% 57% / 0.15))",
                    border: "1px solid hsl(43 96% 62% / 0.2)",
                  }}
                >
                  <Sparkles className="w-7 h-7 text-primary" />
                  <div className="absolute inset-0 rounded-2xl blur-xl bg-primary/20" />
                </motion.div>
                <h1 className="text-3xl font-serif text-foreground mb-1">Command Center</h1>
                <p className="text-sm text-muted-foreground">The Mariam Universe — Admin Access</p>
              </div>

              {/* Google Button */}
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                type="button"
                onClick={() => toast({ title: "Google sign-in", description: "Configure GOOGLE_CLIENT_ID to enable Google sign-in." })}
                className="w-full flex items-center justify-center gap-3 py-3.5 rounded-xl mb-5 text-sm font-medium transition-all"
                style={{
                  background: "rgba(255,255,255,0.06)",
                  border: "1px solid rgba(255,255,255,0.1)",
                  color: "hsl(var(--foreground))",
                }}
                data-testid="button-google-signin"
              >
                <svg width="18" height="18" viewBox="0 0 18 18" xmlns="http://www.w3.org/2000/svg">
                  <path d="M17.64 9.2c0-.637-.057-1.251-.164-1.84H9v3.481h4.844c-.209 1.125-.843 2.078-1.796 2.717v2.258h2.908c1.702-1.567 2.684-3.874 2.684-6.615z" fill="#4285F4"/>
                  <path d="M9 18c2.43 0 4.467-.806 5.956-2.184l-2.909-2.258c-.806.54-1.837.86-3.047.86-2.344 0-4.328-1.584-5.036-3.711H.957v2.332A8.997 8.997 0 009 18z" fill="#34A853"/>
                  <path d="M3.964 10.707A5.41 5.41 0 013.682 9c0-.593.102-1.17.282-1.707V4.961H.957A8.996 8.996 0 000 9c0 1.452.348 2.827.957 4.039l3.007-2.332z" fill="#FBBC05"/>
                  <path d="M9 3.58c1.321 0 2.508.454 3.44 1.345l2.582-2.58C13.463.891 11.426 0 9 0A8.997 8.997 0 00.957 4.961L3.964 7.293C4.672 5.163 6.656 3.58 9 3.58z" fill="#EA4335"/>
                </svg>
                Continue with Google
              </motion.button>

              {/* Divider */}
              <div className="flex items-center gap-3 mb-5">
                <div className="flex-1 h-px bg-border" />
                <span className="text-xs text-muted-foreground uppercase tracking-wider">or</span>
                <div className="flex-1 h-px bg-border" />
              </div>

              {/* Email/Password Form */}
              <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                  <FormField
                    control={form.control}
                    name="email"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-xs uppercase tracking-wider text-muted-foreground">Email</FormLabel>
                        <FormControl>
                          <div className="relative">
                            <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                            <Input
                              type="email"
                              placeholder="admin@example.com"
                              className="pl-11 h-12 text-sm"
                              style={{ background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.08)" }}
                              data-testid="input-email"
                              {...field}
                            />
                          </div>
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="password"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-xs uppercase tracking-wider text-muted-foreground">Password</FormLabel>
                        <FormControl>
                          <div className="relative">
                            <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                            <Input
                              type={showPassword ? "text" : "password"}
                              placeholder="••••••••"
                              className="pl-11 pr-12 h-12 text-sm"
                              style={{ background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.08)" }}
                              data-testid="input-password"
                              {...field}
                            />
                            <button
                              type="button"
                              onClick={() => setShowPassword(!showPassword)}
                              className="absolute right-4 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
                              data-testid="button-toggle-password"
                            >
                              {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                            </button>
                          </div>
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  {/* Remember me + Forgot password */}
                  <div className="flex items-center justify-between">
                    <FormField
                      control={form.control}
                      name="rememberMe"
                      render={({ field }) => (
                        <FormItem className="flex items-center gap-2">
                          <FormControl>
                            <Checkbox
                              checked={field.value}
                              onCheckedChange={field.onChange}
                              className="border-border data-[state=checked]:bg-primary data-[state=checked]:border-primary"
                              data-testid="checkbox-remember-me"
                            />
                          </FormControl>
                          <FormLabel className="text-sm text-muted-foreground cursor-pointer">Remember me</FormLabel>
                        </FormItem>
                      )}
                    />
                    <button
                      type="button"
                      className="text-sm text-primary/70 hover:text-primary transition-colors"
                      onClick={() => toast({ title: "Password reset", description: "Contact the universe administrator to reset your password." })}
                      data-testid="button-forgot-password"
                    >
                      Forgot password?
                    </button>
                  </div>

                  <motion.div whileHover={{ scale: 1.01 }} whileTap={{ scale: 0.99 }}>
                    <Button
                      type="submit"
                      className="w-full h-12 text-sm font-medium rounded-xl transition-all duration-300"
                      style={{
                        background: "linear-gradient(135deg, hsl(43 96% 62%), hsl(43 96% 52%))",
                        color: "hsl(231 42% 7%)",
                        boxShadow: "0 0 30px hsl(43 96% 62% / 0.3)",
                      }}
                      disabled={isSubmitting}
                      data-testid="button-submit-login"
                    >
                      {isSubmitting ? (
                        <Loader2 className="w-5 h-5 animate-spin" />
                      ) : (
                        "Enter The Universe"
                      )}
                    </Button>
                  </motion.div>
                </form>
              </Form>

              {/* Footer note */}
              <p className="text-center text-xs text-muted-foreground/60 mt-6">
                Authorized personnel only. All access is logged.
              </p>

              {/* Card bottom glow line */}
              <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-24 h-px bg-gradient-to-r from-transparent via-secondary/40 to-transparent" />
            </div>

            {/* Back to universe link */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.5 }}
              className="text-center mt-6"
            >
              <a
                href="/universe"
                className="text-sm text-muted-foreground hover:text-foreground transition-colors"
                data-testid="link-back-to-universe"
              >
                Back to The Mariam Universe
              </a>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
