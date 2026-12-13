"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { X, ImagePlus, Sparkles, Loader2, Send } from "lucide-react";
import { POST_CATEGORIES, SUPPORTED_LANGUAGES } from "@/lib/constants";
import type { CampusSummary, CurrentUser, PostItem } from "@/lib/types";

interface WritePostModalProps {
  currentUser: CurrentUser;
  campuses: CampusSummary[];
  defaultCampusId?: string | null;
  onClose: () => void;
  onPostCreated: (post: PostItem) => void;
}

function compressImageToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const MAX_DIM = 900;
        const scale = Math.min(1, MAX_DIM / Math.max(img.width, img.height));
        const canvas = document.createElement("canvas");
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        const ctx = canvas.getContext("2d");
        if (!ctx) {
          reject(new Error("Canvas unavailable"));
          return;
        }
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL("image/jpeg", 0.78));
      };
      img.onerror = () => reject(new Error("Invalid image"));
      img.src = String(reader.result);
    };
    reader.onerror = () => reject(new Error("Failed to read file"));
    reader.readAsDataURL(file);
  });
}

export default function WritePostModal({
  currentUser,
  campuses,
  defaultCampusId,
  onClose,
  onPostCreated,
}: WritePostModalProps) {
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [category, setCategory] = useState<string>("Campus Life");
  const [originalLang, setOriginalLang] = useState<string>(
    currentUser.nativeLanguage || "English"
  );
  const [campusId, setCampusId] = useState<string>(
    defaultCampusId || currentUser.campusId
  );
  const [imageDataUrl, setImageDataUrl] = useState<string | null>(null);
  const [visionLoading, setVisionLoading] = useState(false);
  const [visionHint, setVisionHint] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [onClose]);

  const handleImagePick = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setError(null);
    try {
      const compressed = await compressImageToDataUrl(file);
      setImageDataUrl(compressed);
      setVisionHint(null);
    } catch {
      setError("Could not process image file.");
    }
  };

  const handleVisionDecode = async () => {
    if (!imageDataUrl) return;
    setVisionLoading(true);
    setError(null);
    try {
      const targetCampus = campuses.find((c) => c.id === campusId);
      const res = await fetch("/api/ai/vision-decode", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          imageDataUrl,
          campusName: targetCampus?.name || currentUser.campus.name,
          authorLanguage: originalLang,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "AI Vision could not read the image.");
        return;
      }
      if (data.suggestedTitle && !title.trim()) setTitle(data.suggestedTitle);
      if (data.suggestedStory) setContent(data.suggestedStory);
      if (data.detectedTextSummary) setVisionHint(data.detectedTextSummary);
    } catch {
      setError("Network error while analyzing photo.");
    } finally {
      setVisionLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    try {
      const res = await fetch("/api/posts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title,
          content,
          category,
          originalLang,
          campusId,
          imageDataUrl,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Failed to publish story.");
        return;
      }
      onPostCreated(data.post);
    } catch {
      setError("Network error while publishing.");
    } finally {
      setSubmitting(false);
    }
  };

  const writableCategories = POST_CATEGORIES.filter((c) => c !== "All");

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 bg-slate-900/40 dark:bg-black/75 backdrop-blur-md flex items-center justify-center p-2.5 sm:p-4"
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.96, y: 12 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.96, y: 12 }}
        className="w-full max-w-lg ios-glass rounded-2xl p-4 sm:p-6 space-y-4 max-h-[94dvh] sm:max-h-[92vh] overflow-y-auto nusa-scroll"
      >
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2 className="text-lg font-bold text-zinc-900 dark:text-white">
              Share a Campus Dispatch
            </h2>
            <p className="text-xs text-zinc-600 dark:text-zinc-400 mt-0.5">
              Write naturally in your own language—peers worldwide can decode
              cultural context with one click.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg bg-zinc-900/5 dark:bg-white/[0.06] hover:bg-zinc-900/10 dark:hover:bg-white/[0.12] text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {error && (
          <div className="p-3 rounded-xl bg-rose-500/15 border border-rose-500/35 text-xs text-rose-700 dark:text-rose-200">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-3.5">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            <div>
              <label className="block text-[11px] text-zinc-600 dark:text-zinc-400 mb-1">
                Campus Pin
              </label>
              <select
                value={campusId}
                onChange={(e) => setCampusId(e.target.value)}
                className="w-full px-2.5 py-2 rounded-xl bg-white dark:bg-zinc-900 border border-zinc-900/12 dark:border-white/12 text-xs text-zinc-900 dark:text-zinc-100"
              >
                {campuses.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.shortName} · {c.countryCode}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-[11px] text-zinc-600 dark:text-zinc-400 mb-1">
                Topic
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full px-2.5 py-2 rounded-xl bg-white dark:bg-zinc-900 border border-zinc-900/12 dark:border-white/12 text-xs text-zinc-900 dark:text-zinc-100"
              >
                {writableCategories.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-[11px] text-zinc-600 dark:text-zinc-400 mb-1">
                Language
              </label>
              <select
                value={originalLang}
                onChange={(e) => setOriginalLang(e.target.value)}
                className="w-full px-2.5 py-2 rounded-xl bg-white dark:bg-zinc-900 border border-zinc-900/12 dark:border-white/12 text-xs text-zinc-900 dark:text-zinc-100"
              >
                {SUPPORTED_LANGUAGES.map((l) => (
                  <option key={l.code} value={l.name}>
                    {l.code} · {l.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <input
            type="text"
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Headline in your language..."
            className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-900/5 dark:bg-white/[0.05] border border-zinc-900/12 dark:border-white/12 text-sm text-zinc-900 dark:text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:border-[#7E0048]"
          />

          <textarea
            rows={5}
            required
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder="Share tips, campus life, tech notes, or local slang for global peers..."
            className="w-full p-3.5 rounded-xl bg-zinc-900/5 dark:bg-white/[0.05] border border-zinc-900/12 dark:border-white/12 text-xs sm:text-sm text-zinc-900 dark:text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:border-[#7E0048] resize-none"
          />

          <div className="p-3 rounded-xl bg-zinc-900/4 dark:bg-white/[0.03] border border-zinc-900/10 dark:border-white/10 space-y-2.5">
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <label className="inline-flex items-center gap-1.5 text-xs font-medium text-zinc-700 dark:text-zinc-300 cursor-pointer hover:text-zinc-900 dark:hover:text-white">
                <ImagePlus className="w-4 h-4 text-sky-600 dark:text-sky-400" />
                <span>
                  {imageDataUrl
                    ? "Change Campus Photo"
                    : "Optional: Attach Campus Sign / Menu Photo"}
                </span>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleImagePick}
                  className="hidden"
                />
              </label>

              {imageDataUrl && (
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={handleVisionDecode}
                    disabled={visionLoading}
                    className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-[#7E0048] hover:bg-[#990057] text-[11px] font-medium text-white cursor-pointer"
                  >
                    {visionLoading ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      <Sparkles className="w-3.5 h-3.5" />
                    )}
                    <span>
                      {visionLoading
                        ? "Reading photo..."
                        : "Draft Story with AI"}
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setImageDataUrl(null);
                      setVisionHint(null);
                    }}
                    className="text-[11px] text-zinc-500 dark:text-zinc-400 hover:text-zinc-800 dark:hover:text-zinc-200 cursor-pointer"
                  >
                    Remove
                  </button>
                </div>
              )}
            </div>

            {imageDataUrl && (
              <div className="space-y-1.5">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={imageDataUrl}
                  alt="Attached campus preview"
                  className="max-h-36 rounded-lg border border-zinc-900/10 dark:border-white/10 object-cover"
                />
                {visionHint && (
                  <p className="text-[11px] text-sky-700 dark:text-sky-300">
                    Vision context: {visionHint}
                  </p>
                )}
              </div>
            )}
          </div>

          <div className="flex justify-end gap-2 pt-1">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl bg-zinc-900/5 dark:bg-white/[0.05] hover:bg-zinc-900/10 dark:hover:bg-white/[0.1] text-xs text-zinc-700 dark:text-zinc-300 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex items-center gap-1.5 px-5 py-2 rounded-xl bg-[#7E0048] hover:bg-[#990057] text-xs font-semibold text-white cursor-pointer disabled:opacity-50"
            >
              {submitting ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <Send className="w-3.5 h-3.5" />
              )}
              <span>{submitting ? "Publishing..." : "Pin Story to Earth"}</span>
            </button>
          </div>
        </form>
      </motion.div>
    </motion.div>
  );
}
