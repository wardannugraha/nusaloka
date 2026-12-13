"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  X,
  MapPin,
  Heart,
  MessageSquare,
  Sparkles,
  ChevronRight,
  Loader2,
  Globe,
} from "lucide-react";
import {
  POST_CATEGORIES,
  formatCoordinates,
  formatRelativeTime,
  getLanguageCode,
} from "@/lib/constants";
import type {
  CampusBriefData,
  CampusSummary,
  PostCategory,
  PostItem,
} from "@/lib/types";

interface CampusDrawerProps {
  campus: CampusSummary | null;
  posts: PostItem[];
  loading: boolean;
  selectedCategory: PostCategory;
  onCategoryChange: (cat: PostCategory) => void;
  onCloseDrawer: () => void;
  onSelectPost: (post: PostItem) => void;
  onToggleLike: (postId: string) => void;
  onUpdateCampusBrief: (campusId: string, brief: CampusBriefData) => void;
  onRequireAuth: () => void;
}

export default function CampusDrawer({
  campus,
  posts,
  loading,
  selectedCategory,
  onCategoryChange,
  onCloseDrawer,
  onSelectPost,
  onToggleLike,
  onUpdateCampusBrief,
  onRequireAuth,
}: CampusDrawerProps) {
  const [briefLoading, setBriefLoading] = useState(false);
  const [briefError, setBriefError] = useState<string | null>(null);
  // Keyed by campus ID so switching universities always starts collapsed cleanly
  const [briefOpenForCampusId, setBriefOpenForCampusId] = useState<
    string | null
  >(null);

  const showBrief = Boolean(campus && briefOpenForCampusId === campus.id);

  const handleFetchBrief = async () => {
    if (!campus) return;

    if (showBrief) {
      setBriefOpenForCampusId(null);
      return;
    }

    setBriefOpenForCampusId(campus.id);
    setBriefError(null);

    if (
      campus.aiBriefJson &&
      campus.aiBriefPostCount === campus.postCount
    ) {
      setBriefLoading(true);
      await new Promise((r) => setTimeout(r, 480));
      setBriefLoading(false);
      return;
    }

    setBriefLoading(true);
    try {
      const res = await fetch(`/api/campuses/${campus.id}/brief`, {
        method: "POST",
      });
      const data = await res.json();
      if (res.status === 401) {
        onRequireAuth();
        setBriefOpenForCampusId(null);
        return;
      }
      if (!res.ok) {
        setBriefError(data.error || "Unable to synthesize campus brief.");
        return;
      }
      if (data.brief) {
        onUpdateCampusBrief(campus.id, data.brief);
      }
    } catch {
      setBriefError("Network error while loading campus brief.");
    } finally {
      setBriefLoading(false);
    }
  };

  return (
    <motion.aside
      initial={{ opacity: 0, x: 36 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: 36 }}
      transition={{ duration: 0.32, ease: [0.16, 1, 0.3, 1] }}
      aria-label="Campus Stories Drawer"
      className="fixed inset-x-2.5 bottom-13 h-[56dvh] sm:inset-x-auto sm:right-3 sm:top-[110px] md:top-[74px] sm:bottom-14 sm:h-auto z-25 sm:w-[400px] md:w-[420px] flex flex-col ios-glass rounded-2xl overflow-hidden"
    >
      {/* Header */}
      <div className="px-4 py-3.5 border-b border-zinc-900/10 dark:border-white/10 flex items-start justify-between gap-3 shrink-0">
        {campus ? (
          <div className="min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="font-mono text-[10px] px-1.5 py-0.5 rounded bg-zinc-900/8 dark:bg-white/10 text-zinc-700 dark:text-zinc-200 border border-zinc-900/10 dark:border-white/10">
                {campus.countryCode}
              </span>
              {campus.isHost && (
                <span className="font-mono text-[10px] px-2 py-0.5 rounded-full bg-[#7E0048]/15 dark:bg-[#7E0048]/35 text-[#7E0048] dark:text-pink-200 border border-[#7E0048]/30 dark:border-[#ff85c0]/35">
                  Host Campus
                </span>
              )}
              <span className="font-mono text-[10px] text-zinc-500 dark:text-zinc-400">
                {posts.length} {posts.length === 1 ? "story" : "stories"}
              </span>
            </div>
            <h2 className="mt-1.5 text-base font-bold text-zinc-900 dark:text-zinc-100 leading-snug truncate">
              {campus.name}
            </h2>
            <div className="mt-1 flex items-center gap-1.5 text-[11px] text-zinc-600 dark:text-zinc-400">
              <MapPin className="w-3 h-3 text-[#7E0048] dark:text-[#ff85c0] shrink-0" />
              <span className="truncate">
                {campus.city}, {campus.country}
              </span>
              <span className="text-zinc-400 dark:text-zinc-600">|</span>
              <span className="font-mono text-[10px] text-zinc-500 shrink-0">
                {formatCoordinates(campus.lat, campus.lng)}
              </span>
            </div>
          </div>
        ) : (
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <Globe className="w-3.5 h-3.5 text-[#7E0048] dark:text-[#ff85c0]" />
              <span className="font-mono text-[10px] uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
                Global Dispatch Feed
              </span>
            </div>
            <h2 className="mt-1 text-base font-bold text-zinc-900 dark:text-zinc-100">
              All Connected Campuses
            </h2>
            <p className="mt-0.5 text-[11px] text-zinc-600 dark:text-zinc-400">
              Browse student voices across campuses worldwide.
            </p>
          </div>
        )}

        <button
          type="button"
          onClick={onCloseDrawer}
          className="p-1.5 rounded-lg bg-zinc-900/5 dark:bg-white/[0.06] hover:bg-zinc-900/10 dark:hover:bg-white/[0.12] text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white transition-colors shrink-0 cursor-pointer"
          title="Close panel and return to globe"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Category Filter Pills */}
      <div className="px-4 py-2 border-b border-zinc-900/10 dark:border-white/10 flex items-center gap-1 overflow-x-auto nusa-scroll shrink-0">
        {POST_CATEGORIES.map((cat) => {
          const active = selectedCategory === cat;
          return (
            <button
              key={cat}
              type="button"
              onClick={() => onCategoryChange(cat)}
              className={`px-2.5 py-1 rounded-lg text-[11px] font-medium whitespace-nowrap transition-colors cursor-pointer ${
                active
                  ? "bg-[#7E0048] text-white"
                  : "text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-200 hover:bg-zinc-900/5 dark:hover:bg-white/[0.05]"
              }`}
            >
              {cat}
            </button>
          );
        })}
      </div>

      {/* Scrollable Body: Campus Brief + Stories Feed scroll smoothly together! */}
      <div className="flex-1 overflow-y-auto nusa-scroll p-3.5 space-y-3">
        {campus && (
          <div className="rounded-xl bg-zinc-900/[0.03] dark:bg-white/[0.03] border border-zinc-900/10 dark:border-white/10 p-2.5">
            <button
              type="button"
              onClick={handleFetchBrief}
              disabled={briefLoading}
              className="w-full flex items-center justify-between gap-2 px-3 py-2 rounded-lg ios-glass-subtle hover:border-[#7E0048]/40 dark:hover:border-[#ff85c0]/40 text-xs font-medium text-zinc-800 dark:text-zinc-200 transition-colors cursor-pointer"
            >
              <span className="flex items-center gap-2">
                {briefLoading ? (
                  <Loader2 className="w-3.5 h-3.5 text-[#7E0048] dark:text-[#ff85c0] animate-spin" />
                ) : (
                  <Sparkles className="w-3.5 h-3.5 text-[#7E0048] dark:text-[#ff85c0]" />
                )}
                <span>
                  {briefLoading
                    ? "Generating brief..."
                    : "Campus Cultural Brief"}
                </span>
              </span>
              <ChevronRight
                className={`w-3.5 h-3.5 text-zinc-500 dark:text-zinc-400 transition-transform ${
                  showBrief ? "rotate-90" : ""
                }`}
              />
            </button>

            <AnimatePresence>
              {showBrief && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  exit={{ opacity: 0, height: 0 }}
                  className="overflow-hidden"
                >
                  <div className="mt-2.5 p-3 rounded-xl bg-zinc-900/5 dark:bg-white/[0.04] border border-zinc-900/10 dark:border-white/10 text-xs space-y-2">
                    {briefLoading ? (
                      <p className="text-zinc-500 dark:text-zinc-400 text-[11px]">
                        Reading student dispatches from {campus.shortName}...
                      </p>
                    ) : briefError ? (
                      <p className="text-amber-700 dark:text-amber-300/90 text-[11px]">
                        {briefError}
                      </p>
                    ) : campus.aiBriefJson ? (
                      <>
                        <p className="font-semibold text-[#7E0048] dark:text-pink-200 leading-snug">
                          {campus.aiBriefJson.vibeHeadline}
                        </p>
                        <p className="text-zinc-700 dark:text-zinc-300 text-[11px] leading-relaxed">
                          {campus.aiBriefJson.summary}
                        </p>
                        {campus.aiBriefJson.exchangeTips?.length > 0 && (
                          <ul className="space-y-1 pt-1 border-t border-zinc-900/10 dark:border-white/10">
                            {campus.aiBriefJson.exchangeTips.map((tip, i) => (
                              <li
                                key={i}
                                className="text-[11px] text-zinc-600 dark:text-zinc-400 flex items-start gap-1.5"
                              >
                                <span className="font-mono text-[#7E0048] dark:text-[#ff85c0]">
                                  0{i + 1}
                                </span>
                                <span>{tip}</span>
                              </li>
                            ))}
                          </ul>
                        )}
                      </>
                    ) : null}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        )}

        {loading ? (
          <div className="space-y-3">
            {[1, 2, 3].map((n) => (
              <div
                key={n}
                className="h-28 rounded-xl bg-zinc-900/5 dark:bg-white/[0.04] border border-zinc-900/10 dark:border-white/10 animate-pulse"
              />
            ))}
          </div>
        ) : posts.length === 0 ? (
          <div className="py-12 px-4 text-center space-y-2">
            <p className="text-sm font-medium text-zinc-800 dark:text-zinc-200">
              No stories match this filter yet
            </p>
            <p className="text-xs text-zinc-500 dark:text-zinc-400">
              Try switching categories or publish the first dispatch from this
              campus.
            </p>
          </div>
        ) : (
          posts.map((post) => {
            const hasCache = post.aiCaches && post.aiCaches.length > 0;
            return (
              <div
                key={post.id}
                onClick={() => onSelectPost(post)}
                className="group p-3.5 rounded-xl ios-glass-subtle ios-glass-interactive hover:border-[#7E0048]/40 dark:hover:border-[#ff85c0]/40 cursor-pointer space-y-2.5"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5 min-w-0">
                    <span className="font-mono text-[10px] px-1.5 py-0.5 rounded bg-zinc-900/8 dark:bg-white/10 text-zinc-700 dark:text-zinc-200">
                      {getLanguageCode(post.originalLang)} · {post.originalLang}
                    </span>
                    <span className="text-[10px] px-2 py-0.5 rounded-full bg-[#7E0048]/10 dark:bg-[#7E0048]/25 text-[#7E0048] dark:text-pink-200 border border-[#7E0048]/20 dark:border-[#ff85c0]/25">
                      {post.category}
                    </span>
                  </div>
                  {hasCache && (
                    <span
                      className="inline-flex items-center gap-1 text-[10px] font-mono text-sky-700 dark:text-sky-300"
                      title="Language Hack ready"
                    >
                      <Sparkles className="w-3 h-3" />
                      <span>AI Ready</span>
                    </span>
                  )}
                </div>

                <div>
                  <h3 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100 group-hover:text-black dark:group-hover:text-white leading-snug line-clamp-2">
                    {post.title}
                  </h3>
                  <p className="mt-1 text-xs text-zinc-600 dark:text-zinc-400 line-clamp-2 leading-relaxed">
                    {post.content}
                  </p>
                </div>

                <div className="pt-1 flex items-center justify-between text-[11px] text-zinc-500 dark:text-zinc-400">
                  <div className="flex items-center gap-1.5 truncate">
                    <span className="font-medium text-zinc-700 dark:text-zinc-300 truncate">
                      {post.author.name}
                    </span>
                    {!campus && (
                      <>
                        <span className="text-zinc-400 dark:text-zinc-600">
                          ·
                        </span>
                        <span className="font-mono text-[10px] text-zinc-500 dark:text-zinc-400">
                          {post.campus.shortName}
                        </span>
                      </>
                    )}
                    <span className="text-zinc-400 dark:text-zinc-600">·</span>
                    <span>{formatRelativeTime(post.createdAt)}</span>
                  </div>

                  <div className="flex items-center gap-3 shrink-0">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onToggleLike(post.id);
                      }}
                      className={`inline-flex items-center gap-1 transition-colors cursor-pointer ${
                        post.likedByMe
                          ? "text-rose-500 dark:text-rose-400"
                          : "text-zinc-500 dark:text-zinc-400 hover:text-zinc-800 dark:hover:text-zinc-200"
                      }`}
                    >
                      <Heart
                        className={`w-3.5 h-3.5 ${
                          post.likedByMe
                            ? "fill-rose-500 dark:fill-rose-400"
                            : ""
                        }`}
                      />
                      <span className="font-mono text-[11px]">
                        {post.likesCount}
                      </span>
                    </button>
                    <span className="inline-flex items-center gap-1 text-zinc-500 dark:text-zinc-400">
                      <MessageSquare className="w-3.5 h-3.5" />
                      <span className="font-mono text-[11px]">
                        {post.commentsCount}
                      </span>
                    </span>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>
    </motion.aside>
  );
}
