"use client";

import {
  Search,
  Plus,
  LogIn,
  X,
  Building2,
  Globe,
  MessageCircle,
} from "lucide-react";
import NusaLogo from "@/components/NusaLogo";
import ThemeToggleSwitch from "@/components/ThemeToggleSwitch";
import UserMenuPopover from "@/components/UserMenuPopover";
import type { CurrentUser } from "@/lib/types";

interface FloatingTopBarProps {
  searchQuery: string;
  onSearchChange: (q: string) => void;
  campusCount: number;
  leftSidebarOpen: boolean;
  onToggleLeftSidebar: () => void;
  allStoriesActive: boolean;
  onToggleAllStories: () => void;
  globalChatOpen: boolean;
  onToggleGlobalChat: () => void;
  uiTheme: "dark" | "light";
  onToggleTheme: () => void;
  currentUser: CurrentUser | null;
  onOpenAuth: () => void;
  onLogout: () => void;
  onOpenWrite: () => void;
  onReturnIntro: () => void;
}

export default function FloatingTopBar({
  searchQuery,
  onSearchChange,
  campusCount,
  leftSidebarOpen,
  onToggleLeftSidebar,
  allStoriesActive,
  onToggleAllStories,
  globalChatOpen,
  onToggleGlobalChat,
  uiTheme,
  onToggleTheme,
  currentUser,
  onOpenAuth,
  onLogout,
  onOpenWrite,
  onReturnIntro,
}: FloatingTopBarProps) {
  return (
    <header className="fixed top-2.5 sm:top-3 left-2.5 right-2.5 sm:left-3 sm:right-3 z-30 pointer-events-none">
      <div className="pointer-events-auto mx-auto w-full max-w-[1440px] ios-glass rounded-2xl px-3 sm:px-3.5 py-2 sm:py-2.5 flex flex-wrap md:flex-nowrap items-center justify-between gap-2 md:gap-2.5">
        {/* Mobile Row 1 Left / Desktop Left: Brand Logo + Divider */}
        <div className="order-1 flex items-center gap-2 shrink-0">
          <NusaLogo size="sm" onClick={onReturnIntro} />
          <span className="hidden md:inline-block h-5 w-px bg-zinc-900/10 dark:bg-white/10" />
        </div>

        {/* Navigation Controls (Mobile Row 2 Left / Desktop Left-Center) */}
        <div className="order-3 md:order-2 flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={onToggleLeftSidebar}
            className={`inline-flex items-center gap-1 sm:gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-xl text-xs font-semibold transition-colors cursor-pointer ${
              leftSidebarOpen
                ? "bg-[#7E0048] text-white"
                : "bg-zinc-900/5 dark:bg-white/[0.06] text-zinc-800 dark:text-zinc-200 border border-zinc-900/10 dark:border-white/12 hover:bg-zinc-900/10 dark:hover:bg-white/[0.12]"
            }`}
            title="Toggle campus directory"
            aria-label="Toggle campus directory"
          >
            <Building2 className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Campuses</span>
            <span className="font-mono text-[10px] opacity-80">
              {campusCount}
            </span>
          </button>

          <button
            type="button"
            onClick={onToggleAllStories}
            className={`inline-flex items-center gap-1 sm:gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-xl text-xs font-semibold transition-colors cursor-pointer ${
              allStoriesActive
                ? "bg-[#7E0048] text-white"
                : "bg-zinc-900/5 dark:bg-white/[0.06] text-zinc-800 dark:text-zinc-200 border border-zinc-900/10 dark:border-white/12 hover:bg-zinc-900/10 dark:hover:bg-white/[0.12]"
            }`}
            title="Zoom out globe to default and show all stories"
            aria-label="Show all global stories"
          >
            <Globe className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">All Stories</span>
          </button>

          <button
            type="button"
            onClick={onToggleGlobalChat}
            className={`inline-flex items-center gap-1 sm:gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-xl text-xs font-semibold transition-colors cursor-pointer ${
              globalChatOpen
                ? "bg-[#7E0048] text-white"
                : "bg-zinc-900/5 dark:bg-white/[0.06] text-zinc-800 dark:text-zinc-200 border border-zinc-900/10 dark:border-white/12 hover:bg-zinc-900/10 dark:hover:bg-white/[0.12]"
            }`}
            title="Open global cross-campus student chat"
            aria-label="Open global chat"
          >
            <MessageCircle className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Global Chat</span>
          </button>
        </div>

        {/* Clean row divider on < md viewports so Row 1 and Row 2 never overlap */}
        <div className="order-2 basis-full h-0 md:hidden" aria-hidden="true" />

        {/* Search Bar (Mobile Row 2 Right / Desktop Center) */}
        <div className="order-4 md:order-3 relative flex-1 min-w-[110px] md:max-w-sm">
          <Search className="w-3.5 h-3.5 text-zinc-500 dark:text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search campus or story..."
            className="w-full pl-8.5 pr-8 py-1.5 rounded-xl bg-zinc-900/5 dark:bg-white/[0.06] border border-zinc-900/12 dark:border-white/12 text-xs text-zinc-900 dark:text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:border-[#7E0048]/60 dark:focus:border-[#ff85c0]/50 transition-colors"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => onSearchChange("")}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-zinc-500 hover:text-zinc-800 dark:text-zinc-400 dark:hover:text-zinc-200 cursor-pointer"
              aria-label="Clear search"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        {/* Mobile Row 1 Right / Desktop Right: Sky Switch + Share Story + Sign In */}
        <div className="order-1 md:order-4 ml-auto md:ml-0 flex items-center gap-1.5 sm:gap-2 shrink-0">
          <ThemeToggleSwitch uiTheme={uiTheme} onToggle={onToggleTheme} />

          <button
            type="button"
            onClick={onOpenWrite}
            className="inline-flex items-center gap-1.5 px-2.5 sm:px-3.5 py-1.5 rounded-xl bg-[#7E0048] hover:bg-[#990057] text-xs font-semibold text-white shadow-sm transition-colors cursor-pointer"
            aria-label="Share Story"
          >
            <Plus className="w-3.5 h-3.5" />
            <span className="hidden lg:inline">Share Story</span>
          </button>

          {currentUser ? (
            <UserMenuPopover
              user={currentUser}
              onSwitchAccount={onOpenAuth}
              onLogout={onLogout}
            />
          ) : (
            <button
              type="button"
              onClick={onOpenAuth}
              className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-xl bg-zinc-900/5 dark:bg-white/[0.06] hover:bg-zinc-900/10 dark:hover:bg-white/[0.12] border border-zinc-900/12 dark:border-white/15 text-xs font-medium text-zinc-900 dark:text-zinc-100 transition-colors cursor-pointer"
            >
              <LogIn className="w-3.5 h-3.5 text-zinc-600 dark:text-zinc-300" />
              <span>Sign In</span>
            </button>
          )}
        </div>
      </div>
    </header>
  );
}
