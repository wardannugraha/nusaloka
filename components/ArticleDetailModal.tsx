"use client";

import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  X,
  MapPin,
  Heart,
  Languages,
  Sparkles,
  MessageSquare,
  Send,
  Loader2,
  AlertCircle,
  Bot,
  Pencil,
  Trash2,
  Check,
} from "lucide-react";
import {
  POST_CATEGORIES,
  SUPPORTED_LANGUAGES,
  formatRelativeTime,
  getInitials,
  getLanguageCode,
} from "@/lib/constants";
import type {
  CommentItem,
  CurrentUser,
  PostAiInsight,
  PostItem,
} from "@/lib/types";

interface ArticleDetailModalProps {
  post: PostItem;
  currentUser: CurrentUser | null;
  onClose: () => void;
  onToggleLike: (postId: string) => void;
  onInsightSaved: (postId: string, insight: PostAiInsight) => void;
  onPostUpdated: (updatedPost: PostItem) => void;
  onPostDeleted: (postId: string) => void;
  onCommentAdded: (postId: string) => void;
  onCommentDeleted: (postId: string) => void;
  onRequireAuth: () => void;
}

export default function ArticleDetailModal({
  post,
  currentUser,
  onClose,
  onToggleLike,
  onInsightSaved,
  onPostUpdated,
  onPostDeleted,
  onCommentAdded,
  onCommentDeleted,
  onRequireAuth,
}: ArticleDetailModalProps) {
  const [aiPanelOpen, setAiPanelOpen] = useState(false);
  const [commentsList, setCommentsList] = useState<CommentItem[]>(
    post.comments || []
  );

  const defaultTarget =
    post.originalLang.toLowerCase() === "english" ? "Indonesian" : "English";
  const [targetLang, setTargetLang] = useState<string>(
    post.aiCaches[0]?.targetLang || defaultTarget
  );

  const [aiLoading, setAiLoading] = useState(false);
  const [aiStageText, setAiStageText] = useState("Analyzing campus context...");
  const [aiError, setAiError] = useState<string | null>(null);

  // Streaming typewriter progress for authentic AI generation feel
  const [streamStep, setStreamStep] = useState(0);

  const [commentText, setCommentText] = useState("");
  const [commentSubmitting, setCommentSubmitting] = useState(false);
  const [commentError, setCommentError] = useState<string | null>(null);

  // Author controls for Post Edit / Delete
  const isPostOwner = currentUser?.id === post.author.id;
  const [editingPost, setEditingPost] = useState(false);
  const [editPostTitle, setEditPostTitle] = useState(post.title);
  const [editPostContent, setEditPostContent] = useState(post.content);
  const [editPostCategory, setEditPostCategory] = useState(post.category);
  const [postActionLoading, setPostActionLoading] = useState(false);
  const [confirmDeletePost, setConfirmDeletePost] = useState(false);
  const [postActionError, setPostActionError] = useState<string | null>(null);

  // Author controls for Comment Edit / Delete
  const [editingCommentId, setEditingCommentId] = useState<string | null>(null);
  const [editCommentText, setEditCommentText] = useState("");
  const [busyCommentId, setBusyCommentId] = useState<string | null>(null);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      if (editingCommentId) {
        setEditingCommentId(null);
        setEditCommentText("");
        return;
      }
      if (editingPost) {
        setEditingPost(false);
        return;
      }
      onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [editingCommentId, editingPost, onClose]);

  useEffect(() => {
    let active = true;
    fetch(`/api/posts/${post.id}`)
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (active && Array.isArray(data?.post?.comments)) {
          setCommentsList(data.post.comments);
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [post.id]);

  const activeInsight = post.aiCaches.find(
    (c) => c.targetLang.toLowerCase() === targetLang.toLowerCase()
  );

  const totalStreamLen = activeInsight
    ? activeInsight.translatedTitle.length +
      activeInsight.translatedBody.length +
      activeInsight.tldrSummary.length
    : 0;
  const streamDone = Boolean(activeInsight) && streamStep >= totalStreamLen;

  // Progressive token-like streaming whenever AI panel is open & insight is ready
  useEffect(() => {
    if (!aiPanelOpen || aiLoading || !activeInsight) {
      return;
    }

    let current = 0;
    const stepSize = Math.max(4, Math.ceil(totalStreamLen / 55));
    const interval = window.setInterval(() => {
      current += stepSize;
      if (current >= totalStreamLen) {
        setStreamStep(totalStreamLen);
        window.clearInterval(interval);
      } else {
        setStreamStep(current);
      }
    }, 24);

    return () => window.clearInterval(interval);
  }, [aiPanelOpen, aiLoading, activeInsight, totalStreamLen]);

  const runGeminiAgent = async (langToDecode: string, simulateBriefThink = false) => {
    setAiLoading(true);
    setAiError(null);
    setStreamStep(0);
    setAiStageText(`Reading ${post.originalLang} context...`);

    const stageTimer = window.setTimeout(() => {
      setAiStageText(`Translating & decoding cultural notes into ${langToDecode}...`);
    }, 300);

    try {
      if (simulateBriefThink) {
        await new Promise((r) => setTimeout(r, 580));
        return;
      }

      const res = await fetch(`/api/posts/${post.id}/hack-language`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ targetLang: langToDecode }),
      });
      const data = await res.json();
      if (res.status === 401) {
        onRequireAuth();
        return;
      }
      if (!res.ok) {
        setAiError(
          data.error ||
            "AI Agent is temporarily resting. You can still read and join the discussion."
        );
        return;
      }
      if (data.insight) {
        onInsightSaved(post.id, data.insight);
      }
    } catch {
      setAiError("Network error while contacting AI Agent.");
    } finally {
      window.clearTimeout(stageTimer);
      setAiLoading(false);
    }
  };

  const handleOpenGeminiAgent = async () => {
    if (aiPanelOpen) {
      setAiPanelOpen(false);
      return;
    }
    setAiPanelOpen(true);
    await runGeminiAgent(targetLang, Boolean(activeInsight));
  };

  const handleLanguageChange = async (newLang: string) => {
    setTargetLang(newLang);
    setAiError(null);
    const alreadyCached = post.aiCaches.some(
      (c) => c.targetLang.toLowerCase() === newLang.toLowerCase()
    );
    if (aiPanelOpen) {
      await runGeminiAgent(newLang, alreadyCached);
    }
  };

  const handleSubmitComment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!commentText.trim()) return;
    setCommentSubmitting(true);
    setCommentError(null);

    try {
      const res = await fetch(`/api/posts/${post.id}/comments`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content: commentText }),
      });
      const data = await res.json();
      if (res.status === 401) {
        onRequireAuth();
        return;
      }
      if (!res.ok) {
        setCommentError(data.error || "Failed to post comment.");
        return;
      }
      if (data.comment) {
        setCommentsList((prev) => [...prev, data.comment]);
        onCommentAdded(post.id);
        setCommentText("");
      }
    } catch {
      setCommentError("Failed to send comment.");
    } finally {
      setCommentSubmitting(false);
    }
  };

  const handleSavePostEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editPostTitle.trim() || !editPostContent.trim() || postActionLoading) {
      return;
    }
    setPostActionLoading(true);
    setPostActionError(null);
    try {
      const res = await fetch(`/api/posts/${post.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: editPostTitle,
          content: editPostContent,
          category: editPostCategory,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setPostActionError(data.error || "Failed to update story.");
        return;
      }
      if (data.post) {
        onPostUpdated(data.post);
      }
      setEditingPost(false);
    } catch {
      setPostActionError("Network error while saving story.");
    } finally {
      setPostActionLoading(false);
    }
  };

  const handleDeletePost = async () => {
    if (postActionLoading) return;
    setPostActionLoading(true);
    setPostActionError(null);
    try {
      const res = await fetch(`/api/posts/${post.id}`, { method: "DELETE" });
      const data = await res.json();
      if (!res.ok) {
        setPostActionError(data.error || "Failed to delete story.");
        return;
      }
      onPostDeleted(post.id);
    } catch {
      setPostActionError("Network error while deleting story.");
    } finally {
      setPostActionLoading(false);
    }
  };

  const handleSaveCommentEdit = async (commentId: string) => {
    const content = editCommentText.trim();
    if (!content || busyCommentId) return;
    setBusyCommentId(commentId);
    setCommentError(null);
    try {
      const res = await fetch(`/api/posts/${post.id}/comments/${commentId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content }),
      });
      const data = await res.json();
      if (!res.ok) {
        setCommentError(data.error || "Failed to update comment.");
        return;
      }
      if (data.comment) {
        setCommentsList((prev) =>
          prev.map((c) => (c.id === commentId ? data.comment : c))
        );
      }
      setEditingCommentId(null);
      setEditCommentText("");
    } catch {
      setCommentError("Network error while updating comment.");
    } finally {
      setBusyCommentId(null);
    }
  };

  const handleDeleteComment = async (commentId: string) => {
    if (busyCommentId) return;
    setBusyCommentId(commentId);
    setCommentError(null);
    try {
      const res = await fetch(`/api/posts/${post.id}/comments/${commentId}`, {
        method: "DELETE",
      });
      const data = await res.json();
      if (!res.ok) {
        setCommentError(data.error || "Failed to delete comment.");
        return;
      }
      setCommentsList((prev) => prev.filter((c) => c.id !== commentId));
      onCommentDeleted(post.id);
      if (editingCommentId === commentId) {
        setEditingCommentId(null);
        setEditCommentText("");
      }
    } catch {
      setCommentError("Network error while deleting comment.");
    } finally {
      setBusyCommentId(null);
    }
  };

  // Compute streamed slices cleanly
  const titleLen = activeInsight?.translatedTitle.length || 0;
  const bodyLen = activeInsight?.translatedBody.length || 0;
  const visibleTitle = activeInsight
    ? activeInsight.translatedTitle.slice(0, Math.min(streamStep, titleLen))
    : "";
  const visibleBody = activeInsight
    ? activeInsight.translatedBody.slice(
        0,
        Math.max(0, Math.min(streamStep - titleLen, bodyLen))
      )
    : "";
  const visibleTldr = activeInsight
    ? activeInsight.tldrSummary.slice(
        0,
        Math.max(0, streamStep - titleLen - bodyLen)
      )
    : "";

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={onClose}
      className="fixed inset-0 z-40 bg-slate-950/35 dark:bg-black/65 backdrop-blur-sm flex items-center justify-center p-0 sm:p-6 overflow-hidden"
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.97, y: 14 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.97, y: 12 }}
        transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
        onClick={(e) => e.stopPropagation()}
        className={`w-full h-dvh sm:h-auto sm:max-h-[88dvh] ios-glass rounded-none sm:rounded-3xl overflow-hidden flex flex-col transition-[max-width] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] ${
          aiPanelOpen ? "max-w-5xl" : "max-w-2xl"
        }`}
      >
        {/* Clean Window Header (Strictly Author Origin + Close) */}
        <div className="px-4 sm:px-6 py-3 sm:py-3.5 border-b border-zinc-900/10 dark:border-white/10 flex items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-[#7E0048]/15 dark:bg-[#7E0048]/35 border border-[#7E0048]/30 flex items-center justify-center text-xs font-bold text-[#7E0048] dark:text-pink-100 shrink-0">
              {getInitials(post.author.name)}
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-xs sm:text-sm font-semibold text-zinc-900 dark:text-zinc-100 truncate">
                  {post.author.name}
                </span>
                <span className="font-mono text-[10px] px-1.5 py-0.5 rounded bg-zinc-900/8 dark:bg-white/10 text-zinc-700 dark:text-zinc-200">
                  {getLanguageCode(post.originalLang)} · {post.originalLang}
                </span>
              </div>
              <p className="text-[11px] text-zinc-500 dark:text-zinc-400 flex items-center gap-1 truncate">
                <MapPin className="w-3 h-3 text-[#7E0048] dark:text-[#ff85c0] shrink-0" />
                <span className="truncate">
                  {post.campus.name} · {post.campus.city}
                </span>
                <span>·</span>
                <span className="shrink-0">
                  {formatRelativeTime(post.createdAt)}
                </span>
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-xl bg-zinc-900/5 dark:bg-white/[0.06] hover:bg-zinc-900/10 dark:hover:bg-white/[0.12] text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white cursor-pointer shrink-0"
            aria-label="Close article"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body Area: Focused Main Article + Smoothly Sliding AI Sidebar */}
        <div className="flex-1 min-h-0 flex flex-col lg:flex-row overflow-hidden">
          {/* MAIN ARTICLE COLUMN */}
          <div className="flex-1 min-w-0 min-h-0 overflow-y-auto nusa-scroll p-4 sm:p-7 space-y-5 sm:space-y-6">
            <article className="space-y-4">
              {/* Article Action Toolbar: Category + Like + Ask Gemini AI */}
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-[11px] font-medium px-2.5 py-1 rounded-full bg-[#7E0048]/12 dark:bg-[#7E0048]/30 text-[#7E0048] dark:text-pink-200 border border-[#7E0048]/25">
                  {post.category}
                </span>

                <div className="flex flex-wrap items-center gap-2">
                  {isPostOwner && !editingPost && (
                    <>
                      <button
                        type="button"
                        onClick={() => {
                          setEditPostTitle(post.title);
                          setEditPostContent(post.content);
                          setEditPostCategory(post.category);
                          setPostActionError(null);
                          setConfirmDeletePost(false);
                          setEditingPost(true);
                        }}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-xl bg-zinc-900/5 dark:bg-white/[0.05] border border-zinc-900/10 dark:border-white/10 text-xs font-medium text-zinc-700 dark:text-zinc-300 hover:border-zinc-900/25 dark:hover:border-white/25 cursor-pointer"
                      >
                        <Pencil className="w-3 h-3" />
                        <span>Edit</span>
                      </button>

                      {confirmDeletePost ? (
                        <div className="inline-flex items-center gap-1">
                          <button
                            type="button"
                            onClick={handleDeletePost}
                            disabled={postActionLoading}
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-xl bg-rose-600 hover:bg-rose-700 text-xs font-semibold text-white cursor-pointer disabled:opacity-50"
                          >
                            {postActionLoading ? (
                              <Loader2 className="w-3 h-3 animate-spin" />
                            ) : (
                              <Trash2 className="w-3 h-3" />
                            )}
                            <span>Confirm</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmDeletePost(false)}
                            className="px-2 py-1 rounded-xl bg-zinc-900/5 dark:bg-white/[0.06] text-xs text-zinc-600 dark:text-zinc-300 cursor-pointer"
                          >
                            Cancel
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setConfirmDeletePost(true)}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-xl bg-zinc-900/5 dark:bg-white/[0.05] border border-zinc-900/10 dark:border-white/10 text-xs font-medium text-zinc-700 dark:text-zinc-300 hover:text-rose-600 dark:hover:text-rose-300 hover:border-rose-500/35 cursor-pointer"
                        >
                          <Trash2 className="w-3 h-3" />
                          <span>Delete</span>
                        </button>
                      )}
                    </>
                  )}

                  <button
                    type="button"
                    onClick={handleOpenGeminiAgent}
                    className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                      aiPanelOpen
                        ? "bg-[#7E0048] text-white shadow-sm"
                        : "bg-[#7E0048]/12 dark:bg-[#7E0048]/30 hover:bg-[#7E0048]/20 dark:hover:bg-[#7E0048]/45 text-[#7E0048] dark:text-pink-100 border border-[#7E0048]/35 dark:border-[#ff85c0]/40"
                    }`}
                  >
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>
                      {aiPanelOpen ? "Close AI" : "Ask AI"}
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => onToggleLike(post.id)}
                    className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-xl border text-xs font-medium transition-colors cursor-pointer ${
                      post.likedByMe
                        ? "bg-rose-500/15 border-rose-500/40 text-rose-600 dark:text-rose-200"
                        : "bg-zinc-900/5 dark:bg-white/[0.05] border-zinc-900/10 dark:border-white/10 text-zinc-700 dark:text-zinc-300 hover:border-zinc-900/25 dark:hover:border-white/25"
                    }`}
                  >
                    <Heart
                      className={`w-3.5 h-3.5 ${
                        post.likedByMe
                          ? "fill-rose-500 text-rose-500 dark:fill-rose-400 dark:text-rose-400"
                          : ""
                      }`}
                    />
                    <span className="font-mono">{post.likesCount}</span>
                  </button>
                </div>
              </div>

              {postActionError && (
                <p className="text-xs text-rose-600 dark:text-rose-300">
                  {postActionError}
                </p>
              )}

              {editingPost ? (
                <form
                  onSubmit={handleSavePostEdit}
                  className="p-4 rounded-2xl bg-zinc-900/[0.04] dark:bg-white/[0.04] border border-[#7E0048]/30 space-y-3"
                >
                  <div className="flex flex-wrap gap-1.5">
                    {POST_CATEGORIES.filter((c) => c !== "All").map((cat) => (
                      <button
                        key={cat}
                        type="button"
                        onClick={() => setEditPostCategory(cat)}
                        className={`px-2.5 py-1 rounded-full text-[11px] font-medium transition-colors cursor-pointer ${
                          editPostCategory === cat
                            ? "bg-[#7E0048] text-white"
                            : "bg-zinc-900/5 dark:bg-white/[0.06] text-zinc-700 dark:text-zinc-300"
                        }`}
                      >
                        {cat}
                      </button>
                    ))}
                  </div>
                  <input
                    type="text"
                    value={editPostTitle}
                    onChange={(e) => setEditPostTitle(e.target.value)}
                    placeholder="Story title..."
                    className="w-full px-3.5 py-2 rounded-xl bg-white dark:bg-white/[0.05] border border-zinc-900/12 dark:border-white/12 text-sm font-semibold text-zinc-900 dark:text-white focus:outline-none focus:border-[#7E0048]"
                  />
                  <textarea
                    rows={6}
                    value={editPostContent}
                    onChange={(e) => setEditPostContent(e.target.value)}
                    placeholder="Write your story..."
                    className="w-full px-3.5 py-2.5 rounded-xl bg-white dark:bg-white/[0.05] border border-zinc-900/12 dark:border-white/12 text-sm text-zinc-800 dark:text-zinc-100 leading-relaxed focus:outline-none focus:border-[#7E0048] resize-y"
                  />
                  <div className="flex items-center justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setEditingPost(false);
                        setPostActionError(null);
                      }}
                      className="px-3.5 py-1.5 rounded-xl bg-zinc-900/8 dark:bg-white/10 text-xs font-medium text-zinc-700 dark:text-zinc-200 cursor-pointer"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      disabled={
                        postActionLoading ||
                        !editPostTitle.trim() ||
                        !editPostContent.trim()
                      }
                      className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-xl bg-[#7E0048] hover:bg-[#990057] text-xs font-semibold text-white cursor-pointer disabled:opacity-50"
                    >
                      {postActionLoading ? (
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      ) : (
                        <Check className="w-3.5 h-3.5" />
                      )}
                      <span>Save Changes</span>
                    </button>
                  </div>
                </form>
              ) : (
                <>
                  <h1 className="font-display text-2xl sm:text-3xl font-bold text-zinc-900 dark:text-white leading-tight tracking-tight">
                    {post.title}
                  </h1>

                  {post.imageDataUrl && (
                    <div className="rounded-2xl overflow-hidden border border-zinc-900/10 dark:border-white/10 bg-black/5 dark:bg-black/40 max-h-72 flex items-center justify-center">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={post.imageDataUrl}
                        alt={post.title}
                        className="max-h-72 w-auto object-contain"
                      />
                    </div>
                  )}

                  <p className="text-[15px] text-zinc-700 dark:text-zinc-200 leading-[1.75] whitespace-pre-line">
                    {post.content}
                  </p>
                </>
              )}

              {/* Inline Prompt Banner inviting user to invoke Gemini AI when closed */}
              {!aiPanelOpen && (
                <div className="pt-2">
                  <button
                    type="button"
                    onClick={handleOpenGeminiAgent}
                    className="w-full p-3.5 rounded-2xl ios-glass-subtle hover:border-[#7E0048]/45 dark:hover:border-[#ff85c0]/45 flex items-center justify-between gap-3 text-left transition-all cursor-pointer group"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span className="w-8 h-8 rounded-xl bg-[#7E0048]/15 dark:bg-[#7E0048]/35 flex items-center justify-center shrink-0">
                        <Bot className="w-4 h-4 text-[#7E0048] dark:text-[#ff85c0]" />
                      </span>
                      <div className="min-w-0">
                        <p className="text-xs font-semibold text-zinc-900 dark:text-zinc-100">
                          Translate & decode campus slang with AI
                        </p>
                        <p className="text-[11px] text-zinc-500 dark:text-zinc-400 truncate">
                          Open the AI Agent panel for live translation, TL;DR,
                          and cultural context.
                        </p>
                      </div>
                    </div>
                    <span className="shrink-0 text-xs font-semibold text-[#7E0048] dark:text-[#ff85c0] group-hover:translate-x-0.5 transition-transform">
                      Ask AI
                    </span>
                  </button>
                </div>
              )}
            </article>

            {/* Cross-Campus Comments Section */}
            <section className="pt-5 border-t border-zinc-900/10 dark:border-white/10 space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-xs font-mono uppercase tracking-wider text-zinc-600 dark:text-zinc-400 flex items-center gap-1.5">
                  <MessageSquare className="w-3.5 h-3.5 text-[#7E0048] dark:text-[#ff85c0]" />
                  <span>Cross-Campus Discussion ({commentsList.length})</span>
                </h2>
              </div>

              <div className="space-y-2.5">
                {commentsList.length === 0 ? (
                  <p className="text-xs text-zinc-500 dark:text-zinc-400 py-3">
                    No replies yet. Start a cross-campus conversation below.
                  </p>
                ) : (
                  commentsList.map((c) => {
                    const isCommentOwner = currentUser?.id === c.author.id;
                    const isEditingComment = editingCommentId === c.id;
                    const isBusyComment = busyCommentId === c.id;
                    return (
                      <div
                        key={c.id}
                        className="p-3.5 rounded-2xl bg-zinc-900/[0.04] dark:bg-white/[0.04] border border-zinc-900/8 dark:border-white/10 space-y-1.5"
                      >
                        <div className="flex items-center justify-between text-[11px] gap-2">
                          <div className="flex items-center gap-1.5 min-w-0">
                            <span className="font-semibold text-zinc-900 dark:text-zinc-200 truncate">
                              {c.author.name}
                            </span>
                            <span className="font-mono text-[10px] px-1.5 py-0.5 rounded bg-zinc-900/8 dark:bg-white/10 text-zinc-700 dark:text-zinc-300 shrink-0">
                              {c.author.campus.shortName} ·{" "}
                              {c.author.campus.countryCode}
                            </span>
                          </div>
                          <div className="flex items-center gap-1.5 shrink-0">
                            <span className="text-zinc-500">
                              {formatRelativeTime(c.createdAt)}
                            </span>
                            {isCommentOwner && !isEditingComment && (
                              <>
                                <button
                                  type="button"
                                  onClick={() => {
                                    setEditingCommentId(c.id);
                                    setEditCommentText(c.content);
                                  }}
                                  disabled={isBusyComment}
                                  className="p-1 rounded-md text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-white cursor-pointer"
                                  title="Edit comment"
                                  aria-label="Edit comment"
                                >
                                  <Pencil className="w-3 h-3" />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleDeleteComment(c.id)}
                                  disabled={isBusyComment}
                                  className="p-1 rounded-md text-zinc-500 hover:text-rose-500 dark:text-zinc-400 dark:hover:text-rose-400 cursor-pointer"
                                  title="Delete comment"
                                  aria-label="Delete comment"
                                >
                                  {isBusyComment ? (
                                    <Loader2 className="w-3 h-3 animate-spin" />
                                  ) : (
                                    <Trash2 className="w-3 h-3" />
                                  )}
                                </button>
                              </>
                            )}
                          </div>
                        </div>

                        {isEditingComment ? (
                          <div className="space-y-2 pt-1">
                            <textarea
                              rows={2}
                              value={editCommentText}
                              onChange={(e) =>
                                setEditCommentText(e.target.value)
                              }
                              className="w-full p-2.5 rounded-xl bg-white dark:bg-white/[0.06] border border-[#7E0048]/45 text-xs sm:text-[13px] text-zinc-900 dark:text-zinc-100 focus:outline-none resize-none"
                            />
                            <div className="flex justify-end gap-1.5">
                              <button
                                type="button"
                                onClick={() => {
                                  setEditingCommentId(null);
                                  setEditCommentText("");
                                }}
                                className="px-2.5 py-1 rounded-lg bg-zinc-900/8 dark:bg-white/10 text-[11px] text-zinc-700 dark:text-zinc-300 cursor-pointer"
                              >
                                Cancel
                              </button>
                              <button
                                type="button"
                                onClick={() => handleSaveCommentEdit(c.id)}
                                disabled={
                                  isBusyComment || !editCommentText.trim()
                                }
                                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#7E0048] text-[11px] font-semibold text-white cursor-pointer disabled:opacity-50"
                              >
                                {isBusyComment ? (
                                  <Loader2 className="w-3 h-3 animate-spin" />
                                ) : (
                                  <Check className="w-3 h-3" />
                                )}
                                <span>Save</span>
                              </button>
                            </div>
                          </div>
                        ) : (
                          <p className="text-xs sm:text-[13px] text-zinc-700 dark:text-zinc-200 leading-relaxed">
                            {c.content}
                          </p>
                        )}
                      </div>
                    );
                  })
                )}
              </div>

              <form onSubmit={handleSubmitComment} className="space-y-2">
                <textarea
                  rows={3}
                  value={commentText}
                  onChange={(e) => setCommentText(e.target.value)}
                  placeholder="Share your thoughts in any language..."
                  className="w-full p-3.5 rounded-2xl bg-zinc-900/5 dark:bg-white/[0.05] border border-zinc-900/12 dark:border-white/12 text-xs sm:text-sm text-zinc-900 dark:text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:border-[#7E0048] resize-none"
                />
                {commentError && (
                  <p className="text-[11px] text-amber-700 dark:text-amber-300">
                    {commentError}
                  </p>
                )}
                <div className="flex justify-end">
                  <button
                    type="submit"
                    disabled={commentSubmitting || !commentText.trim()}
                    className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-xl bg-[#7E0048] hover:bg-[#990057] text-xs font-semibold text-white transition-colors cursor-pointer disabled:opacity-50"
                  >
                    {commentSubmitting ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      <Send className="w-3.5 h-3.5" />
                    )}
                    <span>Post Reply</span>
                  </button>
                </div>
              </form>
            </section>
          </div>

          {/* RIGHT SIDEBAR: RESPONSIVE ANIMATED AI AGENT PANEL */}
          <AnimatePresence initial={false}>
            {aiPanelOpen && (
              <motion.aside
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
                className="shrink-0 w-full lg:w-[390px] max-h-[46dvh] lg:max-h-full overflow-y-auto nusa-scroll border-t lg:border-t-0 lg:border-l border-zinc-900/10 dark:border-white/10 bg-zinc-900/[0.03] dark:bg-white/[0.02]"
              >
                <div className="p-4 sm:p-5 space-y-4">
                  {/* AI Agent Header */}
                  <div className="flex items-center justify-between gap-2 pb-3 border-b border-zinc-900/10 dark:border-white/10">
                    <div className="flex items-center gap-2">
                      <span className="w-7 h-7 rounded-lg bg-[#7E0048] text-white flex items-center justify-center">
                        <Bot className="w-4 h-4" />
                      </span>
                      <div>
                        <p className="text-xs font-bold text-zinc-900 dark:text-white leading-none">
                          AI Language Agent
                        </p>
                        <p className="mt-0.5 font-mono text-[10px] text-zinc-500 dark:text-zinc-400">
                          {aiLoading
                            ? "Thinking..."
                            : activeInsight && !streamDone
                              ? "Generating output..."
                              : activeInsight
                                ? `Model · ${activeInsight.modelUsed}`
                                : "On-Demand Cultural Decoder"}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5">
                      <select
                        aria-label="Target language"
                        value={targetLang}
                        onChange={(e) => handleLanguageChange(e.target.value)}
                        className="px-2.5 py-1 rounded-lg bg-white dark:bg-zinc-900 border border-zinc-900/15 dark:border-white/15 text-xs text-zinc-900 dark:text-zinc-100 focus:outline-none focus:border-[#7E0048] cursor-pointer"
                      >
                        {SUPPORTED_LANGUAGES.map((l) => (
                          <option key={l.code} value={l.name}>
                            {l.code} · {l.name}
                          </option>
                        ))}
                      </select>
                      <button
                        type="button"
                        onClick={() => setAiPanelOpen(false)}
                        className="lg:hidden p-1.5 rounded-lg bg-zinc-900/5 dark:bg-white/[0.06] text-zinc-500 dark:text-zinc-400 cursor-pointer"
                        aria-label="Close AI panel"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  {aiLoading ? (
                    <div className="py-10 flex flex-col items-center justify-center text-center gap-3">
                      <div className="relative flex items-center justify-center">
                        <span className="absolute w-10 h-10 rounded-full bg-[#7E0048]/25 animate-ping" />
                        <Loader2 className="w-6 h-6 text-[#7E0048] dark:text-[#ff85c0] animate-spin relative" />
                      </div>
                      <div className="space-y-1">
                        <p className="text-xs font-semibold text-zinc-900 dark:text-zinc-100">
                          {aiStageText}
                        </p>
                        <p className="text-[11px] text-zinc-500 dark:text-zinc-400">
                          AI Agent is preparing translation & slang notes
                        </p>
                      </div>
                    </div>
                  ) : aiError ? (
                    <div className="p-3.5 rounded-xl bg-amber-500/10 border border-amber-500/30 flex items-start gap-2.5 text-xs text-amber-800 dark:text-amber-200">
                      <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                      <p>{aiError}</p>
                    </div>
                  ) : activeInsight ? (
                    <div className="space-y-4">
                      {/* AI Attribution Pill */}
                      <div className="flex items-center justify-between px-3 py-1.5 rounded-lg bg-[#7E0048]/10 dark:bg-[#7E0048]/25 border border-[#7E0048]/25 text-[10px] font-mono text-[#7E0048] dark:text-pink-200">
                        <span className="flex items-center gap-1.5">
                          <Languages className="w-3 h-3" />
                          <span>Generated by AI</span>
                        </span>
                        <span>{activeInsight.targetLang}</span>
                      </div>

                      {/* Streamed Natural Translation */}
                      <div className="p-3.5 rounded-2xl bg-white/60 dark:bg-white/[0.04] border border-zinc-900/10 dark:border-white/10 space-y-2">
                        <span className="font-mono text-[10px] uppercase tracking-wider text-sky-700 dark:text-sky-300">
                          AI Translation
                        </span>
                        <h3 className="text-sm font-bold text-zinc-900 dark:text-white leading-snug">
                          {visibleTitle}
                          {!streamDone && streamStep <= titleLen && (
                            <span className="inline-block w-1.5 h-3.5 ml-0.5 bg-[#7E0048] dark:bg-[#ff85c0] animate-pulse align-middle" />
                          )}
                        </h3>
                        {visibleBody && (
                          <p className="text-xs text-zinc-700 dark:text-zinc-200 leading-relaxed">
                            {visibleBody}
                            {!streamDone &&
                              streamStep > titleLen &&
                              streamStep <= titleLen + bodyLen && (
                                <span className="inline-block w-1.5 h-3 ml-0.5 bg-[#7E0048] dark:bg-[#ff85c0] animate-pulse align-middle" />
                              )}
                          </p>
                        )}
                      </div>

                      {/* Streamed TL;DR */}
                      {visibleTldr && (
                        <div className="p-3.5 rounded-2xl bg-white/60 dark:bg-white/[0.04] border border-zinc-900/10 dark:border-white/10 space-y-1.5">
                          <span className="font-mono text-[10px] uppercase tracking-wider text-[#7E0048] dark:text-[#ff85c0]">
                            AI Summary (TL;DR)
                          </span>
                          <p className="text-xs text-zinc-700 dark:text-zinc-300 leading-relaxed">
                            {visibleTldr}
                            {!streamDone && streamStep > titleLen + bodyLen && (
                              <span className="inline-block w-1.5 h-3 ml-0.5 bg-[#7E0048] dark:bg-[#ff85c0] animate-pulse align-middle" />
                            )}
                          </p>
                        </div>
                      )}

                      {/* Cultural Slang Decoder (revealed cleanly once streaming completes) */}
                      {streamDone && activeInsight.culturalNotes.length > 0 && (
                        <motion.div
                          initial={{ opacity: 0, y: 6 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ duration: 0.3 }}
                          className="space-y-2"
                        >
                          <span className="font-mono text-[10px] uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
                            Cultural & Campus Slang Notes
                          </span>
                          <div className="space-y-2">
                            {activeInsight.culturalNotes.map((note, idx) => (
                              <div
                                key={idx}
                                className="p-3 rounded-xl bg-white/60 dark:bg-white/[0.03] border border-zinc-900/10 dark:border-white/10 space-y-0.5"
                              >
                                <p className="text-xs font-semibold text-[#7E0048] dark:text-amber-200">
                                  {note.term}
                                </p>
                                <p className="text-[11px] text-zinc-600 dark:text-zinc-300 leading-relaxed">
                                  {note.meaning}
                                </p>
                              </div>
                            ))}
                          </div>
                        </motion.div>
                      )}

                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => runGeminiAgent(targetLang, false)}
                      className="w-full py-3 rounded-xl bg-[#7E0048] hover:bg-[#990057] text-xs font-semibold text-white cursor-pointer"
                    >
                      Generate with AI
                    </button>
                  )}
                </div>
              </motion.aside>
            )}
          </AnimatePresence>
        </div>
      </motion.div>
    </motion.div>
  );
}
