import { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Link } from "wouter";
import { ChevronLeft, Send, Sparkles, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";

interface Message {
  role: "user" | "assistant";
  content: string;
}

const SUGGESTED_QUESTIONS = [
  "Tell me about Mariam",
  "What are her best memories?",
  "What are her greatest achievements?",
  "What makes Mariam special?",
  "Share a funny moment about Mariam",
  "What is Mariam's story?",
];

export default function AiAssistantPage() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [isStreaming, setIsStreaming] = useState(false);
  const [streamingText, setStreamingText] = useState("");
  const bottomRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, streamingText]);

  const sendMessage = async (text: string) => {
    if (!text.trim() || isStreaming) return;
    const userMsg: Message = { role: "user", content: text.trim() };
    setMessages(prev => [...prev, userMsg]);
    setInput("");
    setIsStreaming(true);
    setStreamingText("");

    try {
      const resp = await fetch("/api/ai/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: text.trim(),
          history: messages.slice(-10),
        }),
      });

      if (!resp.ok || !resp.body) throw new Error("Stream failed");

      const reader = resp.body.getReader();
      const decoder = new TextDecoder();
      let full = "";

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        const chunk = decoder.decode(value);
        const lines = chunk.split("\n");
        for (const line of lines) {
          if (!line.startsWith("data: ")) continue;
          try {
            const data = JSON.parse(line.slice(6));
            if (data.content) {
              full += data.content;
              setStreamingText(full);
            }
            if (data.done) {
              setMessages(prev => [...prev, { role: "assistant", content: full }]);
              setStreamingText("");
            }
            if (data.error) {
              setMessages(prev => [...prev, { role: "assistant", content: data.error }]);
              setStreamingText("");
            }
          } catch {}
        }
      }
    } catch {
      setMessages(prev => [...prev, { role: "assistant", content: "I'm having trouble connecting right now. Please try again." }]);
      setStreamingText("");
    } finally {
      setIsStreaming(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendMessage(input);
    }
  };

  const clearConversation = () => {
    setMessages([]);
    setStreamingText("");
  };

  const hasConversation = messages.length > 0 || !!streamingText;

  return (
    <div className="min-h-screen bg-[#09090f] flex flex-col" style={{ fontFamily: "Inter, sans-serif" }}>
      {/* Starfield */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        {Array.from({ length: 60 }).map((_, i) => (
          <motion.div
            key={i}
            className="absolute rounded-full bg-white"
            style={{
              left: `${Math.random() * 100}%`,
              top: `${Math.random() * 100}%`,
              width: `${Math.random() * 2 + 1}px`,
              height: `${Math.random() * 2 + 1}px`,
              opacity: Math.random() * 0.5 + 0.1,
            }}
            animate={{ opacity: [null, Math.random() * 0.6 + 0.1, null] }}
            transition={{ duration: Math.random() * 4 + 2, repeat: Infinity, repeatType: "mirror" }}
          />
        ))}
      </div>

      {/* Header */}
      <div className="relative z-10 px-6 pt-8 pb-4 flex items-center justify-between">
        <Link href="/universe">
          <button className="flex items-center gap-2 text-white/50 hover:text-white transition-colors text-sm">
            <ChevronLeft size={16} />
            Back to Universe
          </button>
        </Link>
        {hasConversation && (
          <button onClick={clearConversation} className="flex items-center gap-1.5 text-white/40 hover:text-white/70 transition-colors text-sm">
            <RotateCcw size={14} />
            Clear
          </button>
        )}
      </div>

      {/* Main */}
      <div className="relative z-10 flex-1 flex flex-col max-w-3xl mx-auto w-full px-4 pb-6">
        {/* Hero */}
        {!hasConversation && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center py-12"
          >
            <motion.div
              animate={{ rotate: [0, 5, -5, 0] }}
              transition={{ duration: 4, repeat: Infinity }}
              className="inline-flex items-center justify-center w-20 h-20 rounded-2xl mb-6"
              style={{ background: "linear-gradient(135deg, #b8860b 0%, #daa520 50%, #c9956a 100%)" }}
            >
              <Sparkles size={36} className="text-white" />
            </motion.div>
            <h1 className="text-4xl md:text-5xl font-light text-white mb-3" style={{ fontFamily: "Cormorant Garamond, serif" }}>
              Ask About Mariam
            </h1>
            <p className="text-white/50 text-base max-w-sm mx-auto leading-relaxed">
              I know Mariam's stories, memories, achievements, and everything in between. Ask me anything.
            </p>
          </motion.div>
        )}

        {/* Messages */}
        {hasConversation && (
          <div className="flex-1 py-6 space-y-4 overflow-y-auto">
            <AnimatePresence initial={false}>
              {messages.map((msg, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}
                >
                  {msg.role === "assistant" && (
                    <div className="w-7 h-7 rounded-lg flex-shrink-0 mr-3 mt-1 flex items-center justify-center"
                      style={{ background: "linear-gradient(135deg, #b8860b, #c9956a)" }}>
                      <Sparkles size={14} className="text-white" />
                    </div>
                  )}
                  <div
                    className={`max-w-[80%] px-4 py-3 rounded-2xl text-sm leading-relaxed whitespace-pre-wrap ${
                      msg.role === "user"
                        ? "text-white rounded-tr-sm"
                        : "text-white/90 rounded-tl-sm"
                    }`}
                    style={{
                      background: msg.role === "user"
                        ? "linear-gradient(135deg, #b8860b 0%, #c9956a 100%)"
                        : "rgba(255,255,255,0.06)",
                      border: msg.role === "assistant" ? "1px solid rgba(255,255,255,0.08)" : "none",
                    }}
                  >
                    {msg.content}
                  </div>
                </motion.div>
              ))}
              {streamingText && (
                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex justify-start">
                  <div className="w-7 h-7 rounded-lg flex-shrink-0 mr-3 mt-1 flex items-center justify-center"
                    style={{ background: "linear-gradient(135deg, #b8860b, #c9956a)" }}>
                    <motion.div animate={{ rotate: 360 }} transition={{ duration: 2, repeat: Infinity, ease: "linear" }}>
                      <Sparkles size={14} className="text-white" />
                    </motion.div>
                  </div>
                  <div className="max-w-[80%] px-4 py-3 rounded-2xl rounded-tl-sm text-sm leading-relaxed text-white/90 whitespace-pre-wrap"
                    style={{ background: "rgba(255,255,255,0.06)", border: "1px solid rgba(255,255,255,0.08)" }}>
                    {streamingText}
                    <motion.span animate={{ opacity: [1, 0] }} transition={{ duration: 0.6, repeat: Infinity }}>|</motion.span>
                  </div>
                </motion.div>
              )}
              {isStreaming && !streamingText && (
                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex justify-start">
                  <div className="w-7 h-7 rounded-lg flex-shrink-0 mr-3 mt-1 flex items-center justify-center"
                    style={{ background: "linear-gradient(135deg, #b8860b, #c9956a)" }}>
                    <Sparkles size={14} className="text-white" />
                  </div>
                  <div className="px-4 py-3 rounded-2xl rounded-tl-sm"
                    style={{ background: "rgba(255,255,255,0.06)", border: "1px solid rgba(255,255,255,0.08)" }}>
                    <div className="flex gap-1">
                      {[0, 1, 2].map(i => (
                        <motion.div key={i} className="w-1.5 h-1.5 rounded-full bg-amber-400"
                          animate={{ y: [0, -6, 0] }} transition={{ duration: 0.8, delay: i * 0.15, repeat: Infinity }} />
                      ))}
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
            <div ref={bottomRef} />
          </div>
        )}

        {/* Suggested questions */}
        {!hasConversation && (
          <div className="mb-6">
            <p className="text-white/30 text-xs uppercase tracking-widest mb-3 text-center">Suggested</p>
            <div className="flex flex-wrap gap-2 justify-center">
              {SUGGESTED_QUESTIONS.map((q, i) => (
                <motion.button
                  key={i}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.07 }}
                  onClick={() => sendMessage(q)}
                  className="px-4 py-2 rounded-full text-sm text-white/70 hover:text-white transition-all hover:scale-105"
                  style={{ background: "rgba(255,255,255,0.06)", border: "1px solid rgba(255,255,255,0.1)" }}
                >
                  {q}
                </motion.button>
              ))}
            </div>
          </div>
        )}

        {/* Input */}
        <div className="relative">
          <div className="flex items-end gap-3 rounded-2xl p-3"
            style={{ background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.12)" }}>
            <textarea
              ref={textareaRef}
              value={input}
              onChange={e => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Ask anything about Mariam..."
              rows={1}
              disabled={isStreaming}
              className="flex-1 bg-transparent text-white placeholder-white/30 text-sm resize-none outline-none leading-relaxed min-h-[24px] max-h-32"
              style={{ scrollbarWidth: "none" }}
            />
            <button
              onClick={() => sendMessage(input)}
              disabled={!input.trim() || isStreaming}
              className="flex-shrink-0 w-9 h-9 rounded-xl flex items-center justify-center transition-all hover:scale-105 disabled:opacity-30 disabled:cursor-not-allowed"
              style={{ background: "linear-gradient(135deg, #b8860b, #daa520)" }}
            >
              <Send size={15} className="text-white" />
            </button>
          </div>
          <p className="text-white/20 text-xs text-center mt-2">Answers based only on Mariam's uploaded knowledge</p>
        </div>
      </div>
    </div>
  );
}
