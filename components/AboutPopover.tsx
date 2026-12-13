"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Info, X, ExternalLink, Globe, User } from "lucide-react";

export default function AboutPopover() {
  const [open, setOpen] = useState(false);

  return (
    <div className="fixed bottom-3 right-3 z-35 flex flex-col items-end gap-2">
      <AnimatePresence>
        {open && (
          <motion.div
            data-overlay-surface="true"
            initial={{ opacity: 0, y: 10, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.96 }}
            transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
            className="w-[min(310px,calc(100vw-24px))] sm:w-[340px] ios-glass-popover rounded-2xl p-4 sm:p-4.5 space-y-3 text-left"
          >
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-center gap-2">
                <Globe className="w-4 h-4 text-[#7E0048] dark:text-[#ff85c0]" />
                <span className="font-display font-bold text-sm text-zinc-900 dark:text-white">
                  About NusaLoka
                </span>
              </div>
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="p-1 rounded-lg text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-white cursor-pointer"
                aria-label="Close info"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>

            <p className="text-xs text-zinc-700 dark:text-zinc-300 leading-relaxed">
              NusaLoka is an interactive 3D spatial communication platform
              connecting university students across languages and campus
              cultures. Explore multilingual dispatches anchored to real
              university coordinates, join the live Global Student Lounge, and
              bridge cultural nuance with on-demand AI decoding.
            </p>

            <div className="flex flex-wrap gap-1.5">
              {["3D Earth", "16+ Campuses", "Global Lounge", "AI Decoder"].map(
                (tag) => (
                  <span
                    key={tag}
                    className="font-mono text-[10px] px-2 py-0.5 rounded-md bg-zinc-900/5 dark:bg-white/[0.06] border border-zinc-900/8 dark:border-white/10 text-zinc-600 dark:text-zinc-300"
                  >
                    {tag}
                  </span>
                )
              )}
            </div>

            <div className="p-3 rounded-xl bg-zinc-900/5 dark:bg-white/[0.05] border border-zinc-900/10 dark:border-white/10 space-y-1.5">
              <div className="flex items-center gap-1.5 text-[11px] text-zinc-500 dark:text-zinc-400">
                <User className="w-3 h-3 text-[#7E0048] dark:text-[#ff85c0]" />
                <span>Created by</span>
              </div>
              <p className="text-xs font-semibold text-zinc-900 dark:text-zinc-100">
                Wardan Nugraha Ahmad
              </p>
              <a
                href="https://wardannugraha.web.id"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-[11px] font-medium text-[#7E0048] dark:text-[#ff85c0] hover:underline"
              >
                <span>wardannugraha.web.id</span>
                <ExternalLink className="w-3 h-3" />
              </a>
            </div>

            <p className="text-[10px] font-mono text-zinc-500 dark:text-zinc-400 leading-relaxed">
              Satellite imagery: Esri World Imagery · Geocoding: OpenStreetMap
            </p>
          </motion.div>
        )}
      </AnimatePresence>

      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        className="w-8 h-8 rounded-full ios-glass ios-glass-interactive flex items-center justify-center text-zinc-700 dark:text-zinc-200 hover:text-[#7E0048] dark:hover:text-white cursor-pointer"
        aria-label="About NusaLoka and Creator Credits"
        title="About NusaLoka"
      >
        <Info className="w-4 h-4" />
      </button>
    </div>
  );
}
