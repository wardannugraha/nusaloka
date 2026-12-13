"use client";

import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import {
  MessageCircle,
  X,
  Send,
  Loader2,
  LogIn,
  Pencil,
  Trash2,
  Check,
} from "lucide-react";
import { formatRelativeTime } from "@/lib/constants";
import type { CurrentUser, GlobalChatMessage } from "@/lib/types";

interface GlobalChatDrawerProps {
  currentUser: CurrentUser | null;
  onSelectCampusById: (campusId: string) => void;
  onClose: () => void;
  onRequireAuth: () => void;
}

export default function GlobalChatDrawer({
  currentUser,
  onSelectCampusById,
  onClose,
  onRequireAuth,
}: GlobalChatDrawerProps) {
  const [messages, setMessages] = useState<GlobalChatMessage[]>([]);
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [draft, setDraft] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editText, setEditText] = useState("");
  const [busyId, setBusyId] = useState<string | null>(null);
  const bottomRef = useRef<HTMLDivElement | null>(null);
  const initialScrollDone = useRef(false);

  useEffect(() => {
    let active = true;

    const loadMessages = async (scrollToBottom: boolean) => {
      try {
        const res = await fetch("/api/chat");
        if (!res.ok || !active) return;
        const data = await res.json();
        if (active && Array.isArray(data.messages)) {
          setMessages(data.messages);
          if (scrollToBottom || !initialScrollDone.current) {
            initialScrollDone.current = true;
            requestAnimationFrame(() => {
              bottomRef.current?.scrollIntoView({ behavior: "smooth" });
            });
          }
        }
      } catch {
        // ignore transient network errors
      } finally {
        if (active) setLoading(false);
      }
    };

    void loadMessages(true);
    const interval = window.setInterval(() => {
      void loadMessages(false);
    }, 5000);
    return () => {
      active = false;
      window.clearInterval(interval);
    };
  }, []);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser) {
      onRequireAuth();
      return;
    }
    const content = draft.trim();
    if (!content || sending) return;

    setSending(true);
    setError(null);
    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content }),
      });
      const data = await res.json();
      if (res.status === 401) {
        onRequireAuth();
        return;
      }
      if (!res.ok) {
        setError(data.error || "Unable to send message.");
        return;
      }
      if (data.message) {
        setMessages((prev) => [...prev, data.message]);
        setDraft("");
        requestAnimationFrame(() => {
          bottomRef.current?.scrollIntoView({ behavior: "smooth" });
        });
      }
    } catch {
      setError("Network error while sending message.");
    } finally {
      setSending(false);
    }
  };

  const handleSaveEdit = async (id: string) => {
    const content = editText.trim();
    if (!content || busyId) return;
    setBusyId(id);
    setError(null);
    try {
      const res = await fetch(`/api/chat/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Unable to edit message.");
        return;
      }
      if (data.message) {
        setMessages((prev) =>
          prev.map((m) => (m.id === id ? data.message : m))
        );
      }
      setEditingId(null);
      setEditText("");
    } catch {
      setError("Network error while updating message.");
    } finally {
      setBusyId(null);
    }
  };

  const handleDeleteMessage = async (id: string) => {
    if (busyId) return;
    setBusyId(id);
    setError(null);
    try {
      const res = await fetch(`/api/chat/${id}`, { method: "DELETE" });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Unable to delete message.");
        return;
      }
      setMessages((prev) => prev.filter((m) => m.id !== id));
      if (editingId === id) {
        setEditingId(null);
        setEditText("");
      }
    } catch {
      setError("Network error while deleting message.");
    } finally {
      setBusyId(null);
    }
  };

  return (
    <motion.aside
      initial={{ x: -28, opacity: 0 }}
      animate={{ x: 0, opacity: 1 }}
      exit={{ x: -28, opacity: 0 }}
      transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
      className="fixed top-[110px] md:top-[74px] bottom-13 sm:bottom-4 left-2.5 right-2.5 sm:left-3 sm:right-auto z-30 sm:w-[370px] ios-glass rounded-2xl flex flex-col overflow-hidden"
    >
      {/* Header */}
      <div className="px-4 py-3 border-b border-zinc-900/10 dark:border-white/10 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2.5 min-w-0">
          <span className="w-8 h-8 rounded-xl bg-[#7E0048]/15 dark:bg-[#7E0048]/35 border border-[#7E0048]/30 flex items-center justify-center shrink-0">
            <MessageCircle className="w-4 h-4 text-[#7E0048] dark:text-[#ff85c0]" />
          </span>
          <div className="min-w-0">
            <h2 className="text-sm font-bold text-zinc-900 dark:text-white leading-tight truncate">
              Global Student Lounge
            </h2>
            <p className="text-[11px] text-zinc-500 dark:text-zinc-400 truncate">
              Live cross-campus chat
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="p-1.5 rounded-lg bg-zinc-900/5 dark:bg-white/[0.06] hover:bg-zinc-900/10 dark:hover:bg-white/[0.12] text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white transition-colors cursor-pointer"
          aria-label="Close global chat"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Messages Feed */}
      <div className="flex-1 overflow-y-auto nusa-scroll px-3.5 py-3 space-y-3">
        {loading ? (
          <div className="py-12 flex items-center justify-center gap-2 text-xs text-zinc-500 dark:text-zinc-400">
            <Loader2 className="w-4 h-4 animate-spin text-[#7E0048] dark:text-[#ff85c0]" />
            <span>Loading global chat...</span>
          </div>
        ) : messages.length === 0 ? (
          <div className="py-12 text-center text-xs text-zinc-500 dark:text-zinc-400">
            No messages yet. Say hello to campuses worldwide!
          </div>
        ) : (
          messages.map((msg) => {
            const isMine = currentUser?.id === msg.author.id;
            const isEditing = editingId === msg.id;
            const isBusy = busyId === msg.id;
            return (
              <div
                key={msg.id}
                className={`group flex flex-col gap-1 ${
                  isMine ? "items-end" : "items-start"
                }`}
              >
                <div className="flex items-center gap-1.5 px-1">
                  <span
                    className="w-1.5 h-1.5 rounded-full shrink-0"
                    style={{ backgroundColor: msg.author.campus.accentColor }}
                  />
                  <span className="text-[11px] font-semibold text-zinc-800 dark:text-zinc-200">
                    {msg.author.name}
                  </span>
                  <button
                    type="button"
                    onClick={() => onSelectCampusById(msg.author.campus.id)}
                    className="font-mono text-[9px] px-1.5 py-0.5 rounded bg-zinc-900/6 dark:bg-white/[0.06] hover:bg-[#7E0048]/15 dark:hover:bg-[#7E0048]/35 text-zinc-600 dark:text-zinc-400 hover:text-[#7E0048] dark:hover:text-[#ff85c0] transition-colors cursor-pointer"
                    title={`Fly to ${msg.author.campus.name}`}
                  >
                    {msg.author.campus.countryCode} ·{" "}
                    {msg.author.campus.shortName}
                  </button>
                  <span className="text-[10px] text-zinc-400 dark:text-zinc-500">
                    {formatRelativeTime(msg.createdAt)}
                  </span>
                  {isMine && !isEditing && (
                    <span className="flex items-center gap-0.5 ml-1 opacity-75 group-hover:opacity-100 transition-opacity">
                      <button
                        type="button"
                        onClick={() => {
                          setEditingId(msg.id);
                          setEditText(msg.content);
                        }}
                        disabled={isBusy}
                        className="p-0.5 rounded text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-white cursor-pointer"
                        title="Edit message"
                        aria-label="Edit message"
                      >
                        <Pencil className="w-2.5 h-2.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteMessage(msg.id)}
                        disabled={isBusy}
                        className="p-0.5 rounded text-zinc-500 hover:text-rose-500 dark:text-zinc-400 dark:hover:text-rose-400 cursor-pointer"
                        title="Delete message"
                        aria-label="Delete message"
                      >
                        {isBusy ? (
                          <Loader2 className="w-2.5 h-2.5 animate-spin" />
                        ) : (
                          <Trash2 className="w-2.5 h-2.5" />
                        )}
                      </button>
                    </span>
                  )}
                </div>

                {isEditing ? (
                  <div className="w-[88%] flex items-center gap-1.5">
                    <input
                      type="text"
                      value={editText}
                      onChange={(e) => setEditText(e.target.value)}
                      maxLength={500}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") {
                          e.preventDefault();
                          handleSaveEdit(msg.id);
                        } else if (e.key === "Escape") {
                          setEditingId(null);
                          setEditText("");
                        }
                      }}
                      className="flex-1 px-2.5 py-1.5 rounded-xl bg-white dark:bg-zinc-900 border border-[#7E0048]/50 text-xs text-zinc-900 dark:text-white focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => handleSaveEdit(msg.id)}
                      disabled={isBusy || !editText.trim()}
                      className="p-1.5 rounded-lg bg-[#7E0048] text-white cursor-pointer disabled:opacity-50"
                      aria-label="Save edited message"
                    >
                      {isBusy ? (
                        <Loader2 className="w-3 h-3 animate-spin" />
                      ) : (
                        <Check className="w-3 h-3" />
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setEditingId(null);
                        setEditText("");
                      }}
                      className="p-1.5 rounded-lg bg-zinc-900/10 dark:bg-white/10 text-zinc-600 dark:text-zinc-300 cursor-pointer"
                      aria-label="Cancel edit"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </div>
                ) : (
                  <div
                    className={`max-w-[88%] px-3 py-2 rounded-2xl text-xs leading-relaxed ${
                      isMine
                        ? "bg-[#7E0048] text-white rounded-tr-sm"
                        : "bg-zinc-900/6 dark:bg-white/[0.07] border border-zinc-900/8 dark:border-white/10 text-zinc-800 dark:text-zinc-100 rounded-tl-sm"
                    }`}
                  >
                    {msg.content}
                  </div>
                )}
              </div>
            );
          })
        )}
        <div ref={bottomRef} />
      </div>

      {/* Composer */}
      <div className="p-3 border-t border-zinc-900/10 dark:border-white/10 space-y-2">
        {error && (
          <p className="text-[11px] text-rose-600 dark:text-rose-300 px-1">
            {error}
          </p>
        )}
        {currentUser ? (
          <form onSubmit={handleSend} className="flex items-center gap-2">
            <input
              type="text"
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              maxLength={500}
              placeholder={`Message as ${currentUser.name}...`}
              className="flex-1 px-3 py-2 rounded-xl bg-zinc-900/5 dark:bg-white/[0.06] border border-zinc-900/12 dark:border-white/12 text-xs text-zinc-900 dark:text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:border-[#7E0048]/60 dark:focus:border-[#ff85c0]/50"
            />
            <button
              type="submit"
              disabled={sending || !draft.trim()}
              className="p-2 rounded-xl bg-[#7E0048] hover:bg-[#990057] text-white transition-colors cursor-pointer disabled:opacity-45"
              aria-label="Send message"
            >
              {sending ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Send className="w-4 h-4" />
              )}
            </button>
          </form>
        ) : (
          <button
            type="button"
            onClick={onRequireAuth}
            className="w-full py-2.5 rounded-xl bg-[#7E0048] hover:bg-[#990057] text-xs font-semibold text-white flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
          >
            <LogIn className="w-3.5 h-3.5" />
            <span>Sign in to join Global Chat</span>
          </button>
        )}
      </div>
    </motion.aside>
  );
}
