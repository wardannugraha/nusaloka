"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import {
  X,
  UserCheck,
  ArrowRight,
  Search,
  MapPin,
  Loader2,
} from "lucide-react";
import { SUPPORTED_LANGUAGES } from "@/lib/constants";
import type { CampusSummary, CurrentUser } from "@/lib/types";

interface AuthModalProps {
  campuses: CampusSummary[];
  onClose: () => void;
  onAuthenticated: (user: CurrentUser, addedNewCampus?: boolean) => void;
}

interface NominatimCandidate {
  name: string;
  displayName: string;
  city: string;
  country: string;
  countryCode: string;
  lat: number;
  lng: number;
}

const DEMO_PERSONAS = [
  {
    email: "amina.isa@nusaloka.edu",
    name: "Amina Al-Farsi",
    campus: "Universitas Nusa Putra",
    code: "ID",
  },
  {
    email: "tokyo@nusaloka.edu",
    name: "Haruto Sato",
    campus: "University of Tokyo",
    code: "JP",
  },
  {
    email: "munich@nusaloka.edu",
    name: "Lukas Weber",
    campus: "TU Munich",
    code: "DE",
  },
] as const;

export default function AuthModal({
  campuses,
  onClose,
  onAuthenticated,
}: AuthModalProps) {
  const [mode, setMode] = useState<"signin" | "register">("signin");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [nativeLanguage, setNativeLanguage] = useState("English");
  const [campusId, setCampusId] = useState(campuses[0]?.id || "");
  const [addingCustomCampus, setAddingCustomCampus] = useState(false);

  const [osmQuery, setOsmQuery] = useState("");
  const [osmLoading, setOsmLoading] = useState(false);
  const [osmResults, setOsmResults] = useState<NominatimCandidate[]>([]);
  const [pickedCampus, setPickedCampus] = useState<NominatimCandidate | null>(
    null
  );

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [onClose]);

  const handleDemoLogin = async (demoEmail: string) => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ demoEmail }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Demo login failed.");
        return;
      }
      onAuthenticated(data.user, false);
    } catch {
      setError("Network error while signing in.");
    } finally {
      setLoading(false);
    }
  };

  const handleSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Invalid credentials.");
        return;
      }
      onAuthenticated(data.user, false);
    } catch {
      setError("Network error while signing in.");
    } finally {
      setLoading(false);
    }
  };

  const handleOsmLookup = async () => {
    if (osmQuery.trim().length < 3) return;
    setOsmLoading(true);
    setError(null);
    try {
      const res = await fetch(
        `/api/campuses/lookup?q=${encodeURIComponent(osmQuery.trim())}`
      );
      const data = await res.json();
      setOsmResults(data.results || []);
    } catch {
      setError("Campus lookup failed.");
    } finally {
      setOsmLoading(false);
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          email,
          password,
          nativeLanguage,
          campusId: addingCustomCampus ? undefined : campusId,
          newCampus: addingCustomCampus ? pickedCampus : undefined,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Registration failed.");
        return;
      }
      onAuthenticated(data.user, addingCustomCampus);
    } catch {
      setError("Network error during registration.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <motion.div
      data-overlay-surface="true"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 bg-slate-900/40 dark:bg-black/75 backdrop-blur-md flex items-center justify-center p-2.5 sm:p-4"
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.96, y: 12 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.96, y: 12 }}
        className="w-full max-w-md ios-glass rounded-2xl p-4 sm:p-6 space-y-4 sm:space-y-5 max-h-[94dvh] sm:max-h-[90vh] overflow-y-auto nusa-scroll"
      >
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2 className="text-lg font-bold text-zinc-900 dark:text-white">
              Join the Global Campus Network
            </h2>
            <p className="text-xs text-zinc-600 dark:text-zinc-400 mt-0.5">
              Sign in to publish stories, comment across borders, or run live
              AI Language Hacks.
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

        <div className="grid grid-cols-2 gap-1 p-1 rounded-xl bg-zinc-900/5 dark:bg-white/[0.04] border border-zinc-900/10 dark:border-white/10">
          <button
            type="button"
            onClick={() => {
              setMode("signin");
              setError(null);
            }}
            className={`py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
              mode === "signin"
                ? "bg-[#7E0048] text-white"
                : "text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-200"
            }`}
          >
            Sign In
          </button>
          <button
            type="button"
            onClick={() => {
              setMode("register");
              setError(null);
            }}
            className={`py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
              mode === "register"
                ? "bg-[#7E0048] text-white"
                : "text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-200"
            }`}
          >
            Create Student Pass
          </button>
        </div>

        {error && (
          <div className="p-3 rounded-xl bg-rose-500/15 border border-rose-500/35 text-xs text-rose-700 dark:text-rose-200">
            {error}
          </div>
        )}

        {mode === "signin" ? (
          <div className="space-y-4">
            <div className="space-y-2">
              <p className="font-mono text-[10px] uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
                Quick Demo Personas (1-Click Switch)
              </p>
              <div className="space-y-1.5">
                {DEMO_PERSONAS.map((persona) => (
                  <button
                    key={persona.email}
                    type="button"
                    disabled={loading}
                    onClick={() => handleDemoLogin(persona.email)}
                    className="w-full flex items-center justify-between gap-2 px-3 py-2.5 rounded-xl bg-zinc-900/5 dark:bg-white/[0.05] hover:bg-[#7E0048]/10 dark:hover:bg-[#7E0048]/25 border border-zinc-900/10 dark:border-white/10 hover:border-[#7E0048]/40 text-left transition-colors cursor-pointer"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <UserCheck className="w-4 h-4 text-[#7E0048] dark:text-[#ff85c0] shrink-0" />
                      <div className="min-w-0">
                        <p className="text-xs font-semibold text-zinc-900 dark:text-zinc-100 truncate">
                          {persona.name}
                        </p>
                        <p className="text-[11px] text-zinc-600 dark:text-zinc-400 truncate">
                          {persona.campus}
                        </p>
                      </div>
                    </div>
                    <span className="flex items-center gap-1.5 font-mono text-[10px] text-zinc-700 dark:text-zinc-300 shrink-0">
                      <span>{persona.code}</span>
                      <ArrowRight className="w-3.5 h-3.5 text-zinc-500 dark:text-zinc-400" />
                    </span>
                  </button>
                ))}
              </div>
            </div>

            <div className="relative flex items-center py-1">
              <div className="flex-grow border-t border-zinc-900/10 dark:border-white/10" />
              <span className="px-3 text-[10px] font-mono uppercase text-zinc-500">
                Or use email
              </span>
              <div className="flex-grow border-t border-zinc-900/10 dark:border-white/10" />
            </div>

            <form onSubmit={handleSignIn} className="space-y-3">
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="University email"
                className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-900/5 dark:bg-white/[0.05] border border-zinc-900/12 dark:border-white/12 text-xs text-zinc-900 dark:text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:border-[#7E0048]"
              />
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Password"
                className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-900/5 dark:bg-white/[0.05] border border-zinc-900/12 dark:border-white/12 text-xs text-zinc-900 dark:text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:border-[#7E0048]"
              />
              <button
                type="submit"
                disabled={loading}
                className="w-full py-2.5 rounded-xl bg-[#7E0048] hover:bg-[#990057] text-xs font-semibold text-white transition-colors cursor-pointer disabled:opacity-50"
              >
                {loading ? "Signing in..." : "Sign In"}
              </button>
            </form>
          </div>
        ) : (
          <form onSubmit={handleRegister} className="space-y-3">
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Full name"
              className="w-full px-3.5 py-2 rounded-xl bg-zinc-900/5 dark:bg-white/[0.05] border border-zinc-900/12 dark:border-white/12 text-xs text-zinc-900 dark:text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:border-[#7E0048]"
            />
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Student email"
              className="w-full px-3.5 py-2 rounded-xl bg-zinc-900/5 dark:bg-white/[0.05] border border-zinc-900/12 dark:border-white/12 text-xs text-zinc-900 dark:text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:border-[#7E0048]"
            />
            <input
              type="password"
              required
              minLength={6}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Password (min 6 characters)"
              className="w-full px-3.5 py-2 rounded-xl bg-zinc-900/5 dark:bg-white/[0.05] border border-zinc-900/12 dark:border-white/12 text-xs text-zinc-900 dark:text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:border-[#7E0048]"
            />

            <div className="space-y-1">
              <label className="text-[11px] text-zinc-600 dark:text-zinc-400">
                Native / Preferred Writing Language
              </label>
              <select
                value={nativeLanguage}
                onChange={(e) => setNativeLanguage(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-white dark:bg-zinc-900 border border-zinc-900/12 dark:border-white/12 text-xs text-zinc-900 dark:text-zinc-100 focus:outline-none focus:border-[#7E0048]"
              >
                {SUPPORTED_LANGUAGES.map((l) => (
                  <option key={l.code} value={l.name}>
                    {l.code} · {l.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-2 pt-1">
              <div className="flex items-center justify-between">
                <label className="text-[11px] text-zinc-600 dark:text-zinc-400">
                  University
                </label>
                <button
                  type="button"
                  onClick={() => setAddingCustomCampus((p) => !p)}
                  className="text-[11px] text-sky-700 dark:text-sky-300 hover:underline cursor-pointer"
                >
                  {addingCustomCampus
                    ? "Pick existing campus"
                    : "+ Pin unlisted university"}
                </button>
              </div>

              {!addingCustomCampus ? (
                <select
                  value={campusId}
                  onChange={(e) => setCampusId(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-white dark:bg-zinc-900 border border-zinc-900/12 dark:border-white/12 text-xs text-zinc-900 dark:text-zinc-100 focus:outline-none focus:border-[#7E0048]"
                >
                  {campuses.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name} ({c.countryCode})
                    </option>
                  ))}
                </select>
              ) : (
                <div className="space-y-2 p-3 rounded-xl bg-zinc-900/4 dark:bg-white/[0.03] border border-zinc-900/10 dark:border-white/10">
                  <div className="flex gap-1.5">
                    <input
                      type="text"
                      value={osmQuery}
                      onChange={(e) => setOsmQuery(e.target.value)}
                      placeholder="Search university name..."
                      className="flex-1 px-3 py-1.5 rounded-lg bg-white dark:bg-white/[0.05] border border-zinc-900/12 dark:border-white/12 text-xs text-zinc-900 dark:text-zinc-100 placeholder:text-zinc-500"
                    />
                    <button
                      type="button"
                      onClick={handleOsmLookup}
                      disabled={osmLoading}
                      className="px-3 py-1.5 rounded-lg bg-sky-600 text-xs text-white cursor-pointer"
                    >
                      {osmLoading ? (
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      ) : (
                        <Search className="w-3.5 h-3.5" />
                      )}
                    </button>
                  </div>

                  {osmResults.length > 0 && (
                    <div className="space-y-1 max-h-32 overflow-y-auto nusa-scroll">
                      {osmResults.map((res, i) => (
                        <button
                          key={i}
                          type="button"
                          onClick={() => setPickedCampus(res)}
                          className={`w-full text-left p-2 rounded-lg text-[11px] border transition-colors cursor-pointer ${
                            pickedCampus?.displayName === res.displayName
                              ? "bg-[#7E0048]/15 border-[#7E0048]/45 text-zinc-900 dark:text-white"
                              : "bg-white/60 dark:bg-white/[0.03] border-zinc-900/10 dark:border-white/10 text-zinc-700 dark:text-zinc-300"
                          }`}
                        >
                          <p className="font-medium truncate">{res.name}</p>
                          <p className="text-[10px] text-zinc-500 dark:text-zinc-400 flex items-center gap-1 truncate">
                            <MapPin className="w-2.5 h-2.5" />
                            <span>
                              {res.city}, {res.country}
                            </span>
                          </p>
                        </button>
                      ))}
                    </div>
                  )}

                  {pickedCampus && (
                    <p className="text-[10px] font-mono text-emerald-700 dark:text-emerald-300">
                      Ready to pin: {pickedCampus.name} (
                      {pickedCampus.lat.toFixed(3)},{" "}
                      {pickedCampus.lng.toFixed(3)})
                    </p>
                  )}
                </div>
              )}
            </div>

            <button
              type="submit"
              disabled={loading || (addingCustomCampus && !pickedCampus)}
              className="w-full py-2.5 rounded-xl bg-[#7E0048] hover:bg-[#990057] text-xs font-semibold text-white transition-colors cursor-pointer disabled:opacity-50"
            >
              {loading ? "Creating pass..." : "Create Account & Pin Campus"}
            </button>
          </form>
        )}
      </motion.div>
    </motion.div>
  );
}
