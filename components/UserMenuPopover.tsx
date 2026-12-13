"use client";

import { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  ChevronDown,
  LogOut,
  MapPin,
  Languages,
  ArrowLeftRight,
} from "lucide-react";
import { getInitials, getLanguageCode } from "@/lib/constants";
import type { CurrentUser } from "@/lib/types";

interface UserMenuPopoverProps {
  user: CurrentUser;
  onSwitchAccount: () => void;
  onLogout: () => void;
  roundedFull?: boolean;
}

export default function UserMenuPopover({
  user,
  onSwitchAccount,
  onLogout,
  roundedFull = false,
}: UserMenuPopoverProps) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const handleOutside = (e: MouseEvent | TouchEvent) => {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    window.addEventListener("mousedown", handleOutside);
    window.addEventListener("touchstart", handleOutside, { passive: true });
    return () => {
      window.removeEventListener("mousedown", handleOutside);
      window.removeEventListener("touchstart", handleOutside);
    };
  }, [open]);

  return (
    <div ref={rootRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        className={`flex items-center gap-2 pl-1.5 pr-2.5 py-1 transition-colors cursor-pointer ${
          roundedFull
            ? "rounded-full ios-glass ios-glass-interactive"
            : "rounded-xl bg-zinc-900/5 dark:bg-white/[0.06] hover:bg-zinc-900/10 dark:hover:bg-white/[0.12] border border-zinc-900/12 dark:border-white/12"
        }`}
        aria-expanded={open}
        aria-haspopup="menu"
      >
        <span
          className={`w-6 h-6 bg-[#7E0048]/15 dark:bg-[#7E0048]/40 border border-[#7E0048]/35 flex items-center justify-center text-[10px] font-bold text-[#7E0048] dark:text-pink-100 ${
            roundedFull ? "rounded-full" : "rounded-lg"
          }`}
        >
          {getInitials(user.name)}
        </span>
        <div className="hidden sm:flex flex-col items-start leading-none text-left">
          <span className="text-[11px] font-semibold text-zinc-900 dark:text-zinc-100 max-w-[115px] truncate">
            {user.name}
          </span>
          <span className="text-[9px] font-mono text-zinc-500 dark:text-zinc-400">
            {user.campus.shortName}
          </span>
        </div>
        <ChevronDown
          className={`w-3.5 h-3.5 text-zinc-500 dark:text-zinc-400 transition-transform duration-200 ${
            open ? "rotate-180" : ""
          }`}
        />
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            data-overlay-surface="true"
            initial={{ opacity: 0, y: 8, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 6, scale: 0.96 }}
            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            className="absolute right-0 mt-2 w-[min(18rem,calc(100vw-24px))] ios-glass-popover rounded-2xl p-4 space-y-3 z-[60] text-left"
          >
            {/* User Header */}
            <div className="flex items-center gap-3 pb-3 border-b border-zinc-900/10 dark:border-white/10">
              <div className="w-10 h-10 rounded-xl bg-[#7E0048] text-white flex items-center justify-center text-xs font-bold shrink-0">
                {getInitials(user.name)}
              </div>
              <div className="min-w-0">
                <p className="text-sm font-bold text-zinc-900 dark:text-white truncate">
                  {user.name}
                </p>
                <p className="text-[11px] text-zinc-500 dark:text-zinc-400 truncate">
                  {user.email}
                </p>
              </div>
            </div>

            {/* Campus & Language Details */}
            <div className="space-y-2 text-xs">
              <div className="flex items-start gap-2 text-zinc-700 dark:text-zinc-300">
                <MapPin className="w-3.5 h-3.5 text-[#7E0048] dark:text-[#ff85c0] mt-0.5 shrink-0" />
                <div className="min-w-0">
                  <p className="font-medium leading-snug truncate">
                    {user.campus.name}
                  </p>
                  <p className="text-[10px] text-zinc-500 dark:text-zinc-400">
                    {user.campus.city}, {user.campus.country}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2 text-zinc-700 dark:text-zinc-300">
                <Languages className="w-3.5 h-3.5 text-sky-600 dark:text-sky-400 shrink-0" />
                <span className="font-mono text-[11px]">
                  {getLanguageCode(user.nativeLanguage)} · {user.nativeLanguage}
                </span>
              </div>
            </div>

            {/* Clean Actions */}
            <div className="pt-2 border-t border-zinc-900/10 dark:border-white/10 space-y-1.5">
              <button
                type="button"
                onClick={() => {
                  setOpen(false);
                  onSwitchAccount();
                }}
                className="w-full flex items-center gap-2 px-3 py-2 rounded-xl bg-zinc-900/5 dark:bg-white/[0.05] hover:bg-zinc-900/10 dark:hover:bg-white/[0.1] text-xs font-medium text-zinc-800 dark:text-zinc-200 transition-colors cursor-pointer"
              >
                <ArrowLeftRight className="w-3.5 h-3.5 text-zinc-500 dark:text-zinc-400" />
                <span>Switch Account</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setOpen(false);
                  onLogout();
                }}
                className="w-full flex items-center gap-2 px-3 py-2 rounded-xl bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/20 text-xs font-semibold text-rose-700 dark:text-rose-300 transition-colors cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>Sign Out</span>
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
