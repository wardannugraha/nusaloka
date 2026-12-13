"use client";

import { motion } from "framer-motion";
import { ArrowRight, Compass, LogIn } from "lucide-react";
import HeadlineParticles from "@/components/HeadlineParticles";
import ThemeToggleSwitch from "@/components/ThemeToggleSwitch";
import UserMenuPopover from "@/components/UserMenuPopover";
import type { CurrentUser } from "@/lib/types";

interface OrbitalIntroProps {
  uiTheme: "dark" | "light";
  onToggleTheme: () => void;
  currentUser: CurrentUser | null;
  overlayActive?: boolean;
  onOpenAuth: () => void;
  onLogout: () => void;
  onEnter: () => void;
}

export default function OrbitalIntro({
  uiTheme,
  onToggleTheme,
  currentUser,
  overlayActive = false,
  onOpenAuth,
  onLogout,
  onEnter,
}: OrbitalIntroProps) {
  const isDark = uiTheme === "dark";

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, y: -24, filter: "blur(8px)" }}
      transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
      className="fixed inset-0 z-20 flex flex-col items-center justify-start pt-4 sm:pt-9 pb-6 px-4 sm:px-6 pointer-events-none"
    >
      {/* Subtle Night cosmos scrim */}
      <div
        aria-hidden="true"
        className="fixed inset-x-0 top-0 h-[56vh] pointer-events-none transition-opacity duration-700"
        style={{
          opacity: isDark ? 1 : 0,
          background:
            "linear-gradient(180deg, rgba(3,3,6,0.82) 0%, rgba(3,3,6,0.45) 60%, rgba(3,3,6,0) 100%)",
        }}
      />

      {/* Top-Right Controls (z-30 so dropdown popover always stacks cleanly above Hero title!) */}
      <div className="relative z-30 w-full max-w-6xl flex items-center justify-end gap-2.5 pointer-events-auto">
        {currentUser ? (
          <UserMenuPopover
            user={currentUser}
            onSwitchAccount={onOpenAuth}
            onLogout={onLogout}
            roundedFull
          />
        ) : (
          <button
            type="button"
            onClick={onOpenAuth}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full ios-glass ios-glass-interactive text-xs font-semibold text-zinc-900 dark:text-zinc-100 cursor-pointer"
          >
            <LogIn className="w-3.5 h-3.5 text-[#7E0048] dark:text-[#ff85c0]" />
            <span>Sign In</span>
          </button>
        )}

        <ThemeToggleSwitch uiTheme={uiTheme} onToggle={onToggleTheme} />
      </div>

      {/* Inverted-Triangle Composition: Monumental Title -> Narrower Subtitle -> Centered CTA */}
      <div className="relative z-10 flex flex-col items-center text-center max-w-3xl mt-[8vh] sm:mt-[9vh]">
        <div className="pointer-events-auto">
          <HeadlineParticles
            firstPart="Nusa"
            secondPart="Loka"
            theme={uiTheme}
            paused={overlayActive}
          />
        </div>

        <motion.p
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2, duration: 0.6 }}
          className={`mt-2.5 sm:mt-3 text-[13px] sm:text-[15px] font-normal tracking-tight max-w-xs sm:max-w-md leading-relaxed transition-colors duration-500 ${
            isDark
              ? "text-zinc-200 drop-shadow-[0_2px_10px_rgba(0,0,0,0.95)]"
              : "text-slate-900 font-medium drop-shadow-[0_1px_12px_rgba(255,255,255,0.85)]"
          }`}
        >
          Global campus voices on one living Earth. Share stories natively and
          decode campus culture with AI.
        </motion.p>

        {/* Inverted Pyramid Apex: Primary CTA centered near mid-screen */}
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.32, duration: 0.6 }}
          className="mt-5 sm:mt-6 pointer-events-auto"
        >
          <button
            type="button"
            onClick={onEnter}
            className={`group relative inline-flex items-center gap-2.5 sm:gap-3 px-5 py-3 sm:px-7 sm:py-3.5 rounded-2xl ios-glass ios-glass-interactive text-xs sm:text-sm font-semibold cursor-pointer ${
              isDark
                ? "border-[#c9186e]/45 hover:border-[#ff85c0]/70 text-white shadow-[0_0_40px_-8px_rgba(126,0,72,0.75)]"
                : "border-[#7E0048]/30 hover:border-[#7E0048]/60 text-zinc-900 shadow-[0_14px_34px_-8px_rgba(15,23,42,0.22)]"
            }`}
          >
            <Compass
              className={`w-4.5 h-4.5 group-hover:rotate-45 transition-transform duration-300 ${
                isDark ? "text-[#ff85c0]" : "text-[#7E0048]"
              }`}
            />
            <span>Explore Global Campuses</span>
            <ArrowRight className="w-4 h-4 opacity-75 group-hover:translate-x-1 transition-transform" />
          </button>
        </motion.div>
      </div>
    </motion.div>
  );
}
