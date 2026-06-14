import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Link } from "wouter";
import { ChevronLeft, Camera, Play, X, Image, Film } from "lucide-react";

interface GalleryItem {
  id: number;
  title: string;
  description?: string;
  mediaUrl: string;
  mediaType: string;
  thumbnailUrl?: string;
  createdAt: string;
}

export default function GalleryPage() {
  const [items, setItems] = useState<GalleryItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<"all" | "image" | "video">("all");
  const [lightbox, setLightbox] = useState<GalleryItem | null>(null);

  useState(() => {
    fetch("/api/gallery")
      .then(r => r.json())
      .then(data => { setItems(Array.isArray(data) ? data : []); setLoading(false); })
      .catch(() => setLoading(false));
  });

  const filtered = filter === "all" ? items : items.filter(i => i.mediaType === filter);

  const cardStyle = {
    background: "rgba(255,255,255,0.04)",
    border: "1px solid rgba(255,255,255,0.08)",
  };

  return (
    <div className="min-h-screen bg-[#09090f] text-white" style={{ fontFamily: "Inter, sans-serif" }}>
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        {Array.from({ length: 50 }).map((_, i) => (
          <motion.div key={i} className="absolute rounded-full bg-white"
            style={{ left: `${(i * 37 + 13) % 100}%`, top: `${(i * 53 + 7) % 100}%`, width: `${(i % 2) + 1}px`, height: `${(i % 2) + 1}px`, opacity: 0.15 + (i % 3) * 0.1 }}
            animate={{ opacity: [null, 0.05, null] }} transition={{ duration: 3 + (i % 3), repeat: Infinity, repeatType: "mirror" }} />
        ))}
      </div>

      <div className="relative z-10 max-w-6xl mx-auto px-6 py-8">
        <div className="flex items-center gap-4 mb-10">
          <Link href="/universe">
            <button className="flex items-center gap-2 text-white/50 hover:text-white transition-colors text-sm">
              <ChevronLeft size={16} /> Universe
            </button>
          </Link>
        </div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="mb-10">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ background: "rgba(65,105,225,0.2)" }}>
              <Camera size={20} className="text-blue-400" />
            </div>
            <h1 className="text-4xl font-light" style={{ fontFamily: "Cormorant Garamond, serif" }}>Gallery</h1>
          </div>
          <p className="text-white/40 text-sm ml-13">A collection of Mariam's most cherished moments</p>
        </motion.div>

        <div className="flex gap-2 mb-8">
          {(["all", "image", "video"] as const).map(f => (
            <button key={f} onClick={() => setFilter(f)}
              className="px-4 py-1.5 rounded-full text-sm transition-all capitalize"
              style={{
                background: filter === f ? "rgba(65,105,225,0.3)" : "rgba(255,255,255,0.05)",
                border: filter === f ? "1px solid rgba(65,105,225,0.5)" : "1px solid rgba(255,255,255,0.08)",
                color: filter === f ? "#93c5fd" : "rgba(255,255,255,0.5)",
              }}>
              {f === "all" ? "All" : f === "image" ? "Photos" : "Videos"}
            </button>
          ))}
        </div>

        {loading ? (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {Array.from({ length: 8 }).map((_, i) => (
              <div key={i} className="aspect-square rounded-2xl animate-pulse" style={{ background: "rgba(255,255,255,0.05)" }} />
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}
            className="text-center py-24">
            <div className="w-20 h-20 rounded-2xl flex items-center justify-center mx-auto mb-4" style={{ background: "rgba(65,105,225,0.1)" }}>
              <Image size={32} className="text-blue-400/50" />
            </div>
            <p className="text-white/30 text-lg">No gallery items yet</p>
            <p className="text-white/20 text-sm mt-1">The gallery is waiting to be filled with memories</p>
          </motion.div>
        ) : (
          <motion.div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4"
            initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
            {filtered.map((item, i) => (
              <motion.div key={item.id} initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: i * 0.05 }}
                className="group relative aspect-square rounded-2xl overflow-hidden cursor-pointer"
                style={cardStyle} onClick={() => setLightbox(item)}>
                {item.mediaType === "video" ? (
                  <>
                    {item.thumbnailUrl
                      ? <img src={item.thumbnailUrl} alt={item.title} className="w-full h-full object-cover" />
                      : <div className="w-full h-full flex items-center justify-center" style={{ background: "rgba(65,105,225,0.1)" }}><Film size={32} className="text-blue-400/50" /></div>
                    }
                    <div className="absolute inset-0 flex items-center justify-center">
                      <div className="w-12 h-12 rounded-full flex items-center justify-center" style={{ background: "rgba(0,0,0,0.6)" }}>
                        <Play size={20} className="text-white ml-1" />
                      </div>
                    </div>
                  </>
                ) : (
                  <img src={item.mediaUrl} alt={item.title} className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105" />
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity">
                  <div className="absolute bottom-3 left-3 right-3">
                    <p className="text-white text-xs font-medium truncate">{item.title}</p>
                  </div>
                </div>
              </motion.div>
            ))}
          </motion.div>
        )}
      </div>

      <AnimatePresence>
        {lightbox && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4"
            style={{ background: "rgba(0,0,0,0.95)" }}
            onClick={() => setLightbox(null)}>
            <button className="absolute top-6 right-6 text-white/60 hover:text-white transition-colors" onClick={() => setLightbox(null)}>
              <X size={28} />
            </button>
            <div onClick={e => e.stopPropagation()} className="max-w-5xl w-full">
              {lightbox.mediaType === "video" ? (
                <video src={lightbox.mediaUrl} controls autoPlay className="w-full max-h-[80vh] rounded-2xl" />
              ) : (
                <img src={lightbox.mediaUrl} alt={lightbox.title} className="w-full max-h-[80vh] object-contain rounded-2xl" />
              )}
              <div className="mt-4 text-center">
                <h3 className="text-white text-lg font-light" style={{ fontFamily: "Cormorant Garamond, serif" }}>{lightbox.title}</h3>
                {lightbox.description && <p className="text-white/50 text-sm mt-1">{lightbox.description}</p>}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
