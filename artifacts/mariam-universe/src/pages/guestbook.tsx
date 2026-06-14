import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { 
  useListGuestbookEntries, 
  useCreateGuestbookEntry,
  getListGuestbookEntriesQueryKey
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { ChevronLeft, Send, Sparkles, Star } from "lucide-react";

const entrySchema = z.object({
  authorName: z.string().min(2, "Name must be at least 2 characters").max(50),
  relationship: z.string().max(50).optional(),
  message: z.string().min(5, "Message must be at least 5 characters").max(1000),
});

export default function GuestbookPage() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [isSubmitting, setIsSubmitting] = useState(false);

  const { data: entries, isLoading } = useListGuestbookEntries(undefined, {
    query: { queryKey: getListGuestbookEntriesQueryKey() }
  });

  const createMutation = useCreateGuestbookEntry();

  const form = useForm<z.infer<typeof entrySchema>>({
    resolver: zodResolver(entrySchema),
    defaultValues: {
      authorName: "",
      relationship: "",
      message: "",
    },
  });

  async function onSubmit(values: z.infer<typeof entrySchema>) {
    setIsSubmitting(true);
    try {
      await createMutation.mutateAsync(
        { data: values },
        {
          onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: getListGuestbookEntriesQueryKey() });
            toast({
              title: "Message added",
              description: "Your message has been added to the universe.",
            });
            form.reset();
          },
          onError: () => {
            toast({
              variant: "destructive",
              title: "Failed to post",
              description: "There was an error adding your message. Please try again.",
            });
          }
        }
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  const approvedEntries = entries?.filter(e => e.isApproved !== false) || [];

  return (
    <div className="min-h-screen bg-background text-foreground font-sans p-6 md:p-12 relative">
      {/* Cosmic background touches */}
      <div className="fixed inset-0 pointer-events-none opacity-20">
        <div className="absolute top-1/4 left-1/4 w-2 h-2 bg-primary rounded-full shadow-[0_0_10px_#ffd700]" />
        <div className="absolute top-3/4 right-1/4 w-1.5 h-1.5 bg-secondary rounded-full shadow-[0_0_10px_#b76e79]" />
        <div className="absolute top-1/2 right-1/3 w-2.5 h-2.5 bg-white rounded-full shadow-[0_0_15px_#fff]" />
      </div>

      <div className="max-w-5xl mx-auto relative z-10">
        <Link href="/universe" className="inline-flex items-center text-muted-foreground hover:text-primary mb-12 transition-colors">
          <ChevronLeft className="w-5 h-5 mr-1" />
          Back to Hub
        </Link>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-16">
          <div className="lg:col-span-5 space-y-10">
            <div>
              <h1 className="text-4xl md:text-5xl font-serif font-medium text-transparent bg-clip-text bg-gradient-to-r from-primary to-secondary mb-4 flex items-center gap-3">
                Guestbook
                <Star className="w-8 h-8 text-primary" />
              </h1>
              <p className="text-muted-foreground text-lg font-light leading-relaxed">
                Leave a message, a memory, or a wish. Let the universe know you were here.
              </p>
            </div>

            <div className="bg-card/30 border border-primary/20 backdrop-blur-md p-8 rounded-3xl shadow-xl">
              <h2 className="text-2xl font-serif font-medium mb-6">Leave a Message</h2>
              <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-5">
                  <FormField
                    control={form.control}
                    name="authorName"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Your Name</FormLabel>
                        <FormControl>
                          <Input className="bg-background/50 border-border" placeholder="How should we call you?" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="relationship"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Relationship <span className="text-muted-foreground font-normal">(Optional)</span></FormLabel>
                        <FormControl>
                          <Input className="bg-background/50 border-border" placeholder="Friend, Family, Colleague..." {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="message"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Message</FormLabel>
                        <FormControl>
                          <Textarea 
                            className="bg-background/50 border-border resize-none h-32" 
                            placeholder="Write your message here..." 
                            {...field} 
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <Button 
                    type="submit" 
                    className="w-full h-12 bg-primary hover:bg-primary/90 text-primary-foreground font-medium rounded-xl gap-2 mt-4 transition-all"
                    disabled={isSubmitting}
                  >
                    {isSubmitting ? (
                      <div className="w-5 h-5 border-2 border-primary-foreground border-t-transparent rounded-full animate-spin" />
                    ) : (
                      <>
                        <Send className="w-4 h-4" />
                        Send into the Universe
                      </>
                    )}
                  </Button>
                </form>
              </Form>
            </div>
          </div>

          <div className="lg:col-span-7">
            <h2 className="text-2xl font-serif font-medium mb-8 flex items-center gap-3">
              <Sparkles className="w-6 h-6 text-secondary" />
              Messages from the Stars
            </h2>
            
            {isLoading ? (
              <div className="space-y-6">
                {[1, 2, 3].map(i => (
                  <div key={i} className="bg-card/20 border border-border p-6 rounded-2xl animate-pulse">
                    <div className="h-4 bg-muted rounded w-3/4 mb-4" />
                    <div className="h-4 bg-muted rounded w-1/2 mb-6" />
                    <div className="flex justify-between">
                      <div className="h-3 bg-muted rounded w-1/4" />
                      <div className="h-3 bg-muted rounded w-1/5" />
                    </div>
                  </div>
                ))}
              </div>
            ) : approvedEntries.length > 0 ? (
              <div className="space-y-6">
                <AnimatePresence>
                  {approvedEntries.map((entry, i) => (
                    <motion.div
                      key={entry.id}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: i * 0.1 }}
                      className="bg-card/10 hover:bg-card/20 border border-border hover:border-primary/30 p-8 rounded-3xl backdrop-blur-sm transition-all duration-300 relative group"
                    >
                      <div className="absolute top-0 left-0 w-full h-full bg-gradient-to-br from-primary/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity rounded-3xl pointer-events-none" />
                      <p className="text-lg text-foreground/90 font-light leading-relaxed mb-6 italic">
                        "{entry.message}"
                      </p>
                      <div className="flex items-center justify-between border-t border-border pt-4">
                        <div>
                          <span className="font-serif text-lg text-primary">{entry.authorName}</span>
                          {entry.relationship && (
                            <span className="text-sm text-muted-foreground ml-2">
                              • {entry.relationship}
                            </span>
                          )}
                        </div>
                        <span className="text-xs text-muted-foreground tracking-wider uppercase">
                          {new Date(entry.createdAt).toLocaleDateString(undefined, { 
                            year: 'numeric', 
                            month: 'short', 
                            day: 'numeric' 
                          })}
                        </span>
                      </div>
                    </motion.div>
                  ))}
                </AnimatePresence>
              </div>
            ) : (
              <div className="text-center py-20 bg-card/10 border border-dashed border-border rounded-3xl">
                <p className="text-muted-foreground font-serif text-xl">The guestbook is currently empty.</p>
                <p className="text-muted-foreground/70 mt-2">Be the first star in this constellation.</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
