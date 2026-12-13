"use client";

import { useMemo, useState } from "react";
import { motion } from "framer-motion";
import {
  X,
  Search,
  MapPin,
  Building2,
  ArrowUpRight,
  Globe,
  RotateCcw,
} from "lucide-react";
import type { CampusSummary } from "@/lib/types";

interface CampusDirectorySidebarProps {
  campuses: CampusSummary[];
  selectedCampusId: string | null;
  userCampusId?: string | null;
  onSelectCampus: (campus: CampusSummary) => void;
  onResetGlobe: () => void;
  onClose: () => void;
}

export default function CampusDirectorySidebar({
  campuses,
  selectedCampusId,
  userCampusId,
  onSelectCampus,
  onResetGlobe,
  onClose,
}: CampusDirectorySidebarProps) {
  const [campusQuery, setCampusQuery] = useState("");

  const orderedCampuses = useMemo(() => {
    const q = campusQuery.trim().toLowerCase();
    const list = q
      ? campuses.filter(
          (c) =>
            c.name.toLowerCase().includes(q) ||
            c.shortName.toLowerCase().includes(q) ||
            c.city.toLowerCase().includes(q) ||
            c.country.toLowerCase().includes(q) ||
            c.countryCode.toLowerCase().includes(q)
        )
      : [...campuses];

    // Pin the logged-in user's campus to the very top of the directory
    if (userCampusId) {
      list.sort((a, b) => {
        if (a.id === userCampusId && b.id !== userCampusId) return -1;
        if (b.id === userCampusId && a.id !== userCampusId) return 1;
        return 0;
      });
    }
    return list;
  }, [campuses, campusQuery, userCampusId]);

  return (
    <motion.aside
      initial={{ opacity: 0, x: -36 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -36 }}
      transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
      aria-label="Campus Directory Sidebar"
      className="fixed left-2.5 right-2.5 sm:left-3 sm:right-auto top-[110px] md:top-[74px] bottom-13 sm:bottom-4 z-25 sm:w-[320px] flex flex-col ios-glass rounded-2xl overflow-hidden"
    >
      {/* Header */}
      <div className="px-4 py-3.5 border-b border-zinc-900/10 dark:border-white/10 flex items-center justify-between gap-2 shrink-0">
        <div className="flex items-center gap-2 min-w-0">
          <Building2 className="w-4 h-4 text-[#7E0048] dark:text-[#ff85c0] shrink-0" />
          <div className="min-w-0">
            <h2 className="text-sm font-bold text-zinc-900 dark:text-zinc-100 leading-none">
              Campus Directory
            </h2>
            <p className="mt-1 text-[10px] font-mono text-zinc-500 dark:text-zinc-400">
              {orderedCampuses.length} of {campuses.length} campuses
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="p-1.5 rounded-lg bg-zinc-900/5 dark:bg-white/[0.06] hover:bg-zinc-900/10 dark:hover:bg-white/[0.12] text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white transition-colors cursor-pointer"
          title="Close campus directory"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Fixed Top Controls: Campus Search + Fixed "All Universities · Wide Earth" Button */}
      <div className="p-3 border-b border-zinc-900/10 dark:border-white/10 space-y-2.5 shrink-0">
        <div className="relative">
          <Search className="w-3.5 h-3.5 text-zinc-500 dark:text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={campusQuery}
            onChange={(e) => setCampusQuery(e.target.value)}
            placeholder="Find university, city, or country..."
            className="w-full pl-8.5 pr-7 py-1.5 rounded-xl bg-zinc-900/5 dark:bg-white/[0.06] border border-zinc-900/12 dark:border-white/12 text-xs text-zinc-900 dark:text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:border-[#7E0048]/60 dark:focus:border-[#ff85c0]/50 transition-colors"
          />
          {campusQuery && (
            <button
              type="button"
              onClick={() => setCampusQuery("")}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-zinc-500 hover:text-zinc-800 dark:text-zinc-400 dark:hover:text-zinc-200 cursor-pointer"
              aria-label="Clear campus search"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        {/* Fixed (Non-Scrolling) Reset to Wide Earth Button */}
        <button
          type="button"
          onClick={onResetGlobe}
          className={`w-full text-left px-3 py-2.5 rounded-xl border transition-all cursor-pointer flex items-center justify-between gap-2 ${
            !selectedCampusId
              ? "bg-[#7E0048] text-white border-[#7E0048]"
              : "bg-zinc-900/5 dark:bg-white/[0.05] border-zinc-900/12 dark:border-white/12 text-zinc-800 dark:text-zinc-100 hover:border-[#7E0048]/45"
          }`}
        >
          <span className="flex items-center gap-2 text-xs font-semibold">
            <Globe className="w-3.5 h-3.5" />
            <span>All Universities · Wide Earth</span>
          </span>
          <RotateCcw className="w-3.5 h-3.5 opacity-80" />
        </button>
      </div>

      {/* Independently Scrollable Campus List */}
      <div className="flex-1 overflow-y-auto nusa-scroll p-2.5 space-y-1.5">
        {orderedCampuses.length === 0 ? (
          <div className="py-10 px-3 text-center space-y-1">
            <p className="text-xs font-medium text-zinc-800 dark:text-zinc-200">
              No matching university
            </p>
            <p className="text-[11px] text-zinc-500 dark:text-zinc-400">
              Sign up to pin a new campus onto the 3D Earth.
            </p>
          </div>
        ) : (
          orderedCampuses.map((c) => {
            const active = c.id === selectedCampusId;
            const isUserCampus = c.id === userCampusId;
            return (
              <button
                key={c.id}
                type="button"
                onClick={() => onSelectCampus(c)}
                className={`w-full text-left p-3 rounded-xl border transition-all cursor-pointer flex items-start justify-between gap-2 ${
                  active
                    ? "bg-[#7E0048]/14 dark:bg-[#7E0048]/30 border-[#7E0048]/45 dark:border-[#ff85c0]/45"
                    : isUserCampus
                      ? "bg-[#7E0048]/[0.07] dark:bg-[#7E0048]/15 border-[#7E0048]/30 dark:border-[#ff85c0]/30 hover:border-[#7E0048]/50"
                      : "bg-zinc-900/[0.03] dark:bg-white/[0.03] border-zinc-900/10 dark:border-white/10 hover:bg-zinc-900/[0.07] dark:hover:bg-white/[0.07] hover:border-[#7E0048]/30"
                }`}
              >
                <div className="min-w-0 space-y-1">
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <span className="font-mono text-[10px] px-1.5 py-0.5 rounded bg-zinc-900/8 dark:bg-white/10 text-zinc-700 dark:text-zinc-200">
                      {c.countryCode}
                    </span>
                    <span className="font-mono text-[10px] font-semibold text-zinc-800 dark:text-zinc-200">
                      {c.shortName}
                    </span>
                    {isUserCampus && (
                      <span className="font-mono text-[9px] px-1.5 py-0.5 rounded-full bg-[#7E0048] text-white">
                        Your Campus
                      </span>
                    )}
                    {c.isHost && !isUserCampus && (
                      <span className="font-mono text-[9px] px-1.5 py-0.5 rounded-full bg-zinc-900/10 dark:bg-white/15 text-zinc-700 dark:text-zinc-200">
                        Origin
                      </span>
                    )}
                  </div>
                  <p className="text-xs font-semibold text-zinc-900 dark:text-zinc-100 leading-snug truncate">
                    {c.name}
                  </p>
                  <p className="text-[11px] text-zinc-500 dark:text-zinc-400 flex items-center gap-1 truncate">
                    <MapPin className="w-3 h-3 shrink-0 text-[#7E0048] dark:text-[#ff85c0]" />
                    <span className="truncate">
                      {c.city}, {c.country}
                    </span>
                  </p>
                </div>

                <div className="flex flex-col items-end justify-between shrink-0 gap-2">
                  <ArrowUpRight className="w-3.5 h-3.5 text-zinc-400" />
                  <span className="font-mono text-[10px] text-zinc-500 dark:text-zinc-400">
                    {c.postCount}
                  </span>
                </div>
              </button>
            );
          })
        )}
      </div>
    </motion.aside>
  );
}
