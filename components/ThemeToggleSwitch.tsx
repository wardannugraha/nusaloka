"use client";

import { motion } from "framer-motion";
import { Moon, Sun } from "lucide-react";

interface ThemeToggleSwitchProps {
  uiTheme: "dark" | "light";
  onToggle: () => void;
}

export default function ThemeToggleSwitch({
  uiTheme,
  onToggle,
}: ThemeToggleSwitchProps) {
  const isLight = uiTheme === "light";

  return (
    <button
      type="button"
      onClick={onToggle}
      role="switch"
      aria-checked={isLight}
      aria-label={isLight ? "Switch to Night Cosmos" : "Switch to Day Sky"}
      title={isLight ? "Switch to Night Cosmos" : "Switch to Day Sky"}
      className={`relative inline-flex items-center w-[74px] h-9 p-1 rounded-full ios-glass cursor-pointer transition-colors duration-500 focus:outline-none ${
        isLight
          ? "border-sky-900/15 bg-white/60"
          : "border-white/20 bg-zinc-900/60"
      }`}
    >
      {/* Background track icons */}
      <span className="relative z-0 flex w-full items-center justify-between px-1.5 pointer-events-none">
        <Moon
          className={`w-3.5 h-3.5 transition-opacity duration-300 ${
            isLight ? "opacity-40 text-slate-600" : "opacity-0"
          }`}
        />
        <Sun
          className={`w-3.5 h-3.5 transition-opacity duration-300 ${
            isLight ? "opacity-0" : "opacity-45 text-amber-200"
          }`}
        />
      </span>

      {/* Smooth spring-gliding thumb */}
      <motion.span
        initial={false}
        animate={{ x: isLight ? 36 : 0 }}
        transition={{
          type: "spring",
          stiffness: 380,
          damping: 28,
        }}
        className={`absolute left-1 top-1 w-7 h-7 rounded-full flex items-center justify-center shadow-md ${
          isLight
            ? "bg-gradient-to-br from-amber-300 to-amber-500 text-amber-950 shadow-amber-400/50"
            : "bg-gradient-to-br from-[#9d1761] to-[#7E0048] text-white shadow-[#7E0048]/60"
        }`}
      >
        <motion.span
          key={uiTheme}
          initial={{ scale: 0.65, rotate: -40, opacity: 0 }}
          animate={{ scale: 1, rotate: 0, opacity: 1 }}
          transition={{ duration: 0.28 }}
          className="flex items-center justify-center"
        >
          {isLight ? (
            <Sun className="w-3.5 h-3.5" />
          ) : (
            <Moon className="w-3.5 h-3.5" />
          )}
        </motion.span>
      </motion.span>
    </button>
  );
}
