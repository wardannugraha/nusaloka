"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import dynamic from "next/dynamic";
import { AnimatePresence } from "framer-motion";
import SkyBackdrop from "@/components/SkyBackdrop";
import CursorAura from "@/components/CursorAura";
import CustomCursor from "@/components/CustomCursor";
import OrbitalIntro from "@/components/OrbitalIntro";
import FloatingTopBar from "@/components/FloatingTopBar";
import CampusDirectorySidebar from "@/components/CampusDirectorySidebar";
import GlobalChatDrawer from "@/components/GlobalChatDrawer";
import CampusDrawer from "@/components/CampusDrawer";
import ArticleDetailModal from "@/components/ArticleDetailModal";
import AuthModal from "@/components/AuthModal";
import WritePostModal from "@/components/WritePostModal";
import AboutPopover from "@/components/AboutPopover";
import type {
  CampusBriefData,
  CampusSummary,
  CurrentUser,
  PostAiInsight,
  PostCategory,
  PostItem,
} from "@/lib/types";

const GlobeExplorer = dynamic(() => import("@/components/GlobeExplorer"), {
  ssr: false,
});

interface NusaLokaAppProps {
  initialCampuses: CampusSummary[];
  initialPosts: PostItem[];
  initialUser: CurrentUser | null;
}

export default function NusaLokaApp({
  initialCampuses,
  initialPosts,
  initialUser,
}: NusaLokaAppProps) {
  const [introMode, setIntroMode] = useState(true);
  const [uiTheme, setUiTheme] = useState<"dark" | "light">("dark");
  const [campuses, setCampuses] = useState<CampusSummary[]>(initialCampuses);
  const [posts, setPosts] = useState<PostItem[]>(initialPosts);
  const [currentUser, setCurrentUser] = useState<CurrentUser | null>(
    initialUser
  );

  const [drawerOpen, setDrawerOpen] = useState(false);
  const [leftSidebarOpen, setLeftSidebarOpen] = useState(false);
  const [globalChatOpen, setGlobalChatOpen] = useState(false);
  const [resetSignal, setResetSignal] = useState(0);
  const [selectedCampusId, setSelectedCampusId] = useState<string | null>(null);
  const [selectedCategory, setSelectedCategory] = useState<PostCategory>("All");
  const [searchQuery, setSearchQuery] = useState("");
  const [loadingPosts, setLoadingPosts] = useState(false);

  const [activePostId, setActivePostId] = useState<string | null>(null);
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [showWriteModal, setShowWriteModal] = useState(false);
  const [pendingWriteAfterAuth, setPendingWriteAfterAuth] = useState(false);

  useEffect(() => {
    const root = document.documentElement;
    if (uiTheme === "dark") {
      root.classList.add("dark");
    } else {
      root.classList.remove("dark");
    }
  }, [uiTheme]);

  const toggleTheme = () =>
    setUiTheme((prev) => (prev === "dark" ? "light" : "dark"));

  const activeOriginCampusId = useMemo(() => {
    if (!introMode && currentUser?.campusId) {
      return currentUser.campusId;
    }
    return campuses.find((c) => c.isHost)?.id || campuses[0]?.id || null;
  }, [introMode, currentUser, campuses]);

  const selectedCampus = useMemo(
    () => campuses.find((c) => c.id === selectedCampusId) || null,
    [campuses, selectedCampusId]
  );

  const activePost = useMemo(
    () => posts.find((p) => p.id === activePostId) || null,
    [posts, activePostId]
  );

  const refreshCampuses = useCallback(async () => {
    try {
      const res = await fetch("/api/campuses");
      if (!res.ok) return;
      const data = await res.json();
      if (Array.isArray(data.campuses)) {
        setCampuses(data.campuses);
      }
    } catch {
      // keep existing state
    }
  }, []);

  const refreshPosts = useCallback(async () => {
    setLoadingPosts(true);
    try {
      const params = new URLSearchParams();
      if (selectedCampusId) params.set("campusId", selectedCampusId);
      if (selectedCategory !== "All") params.set("category", selectedCategory);
      if (searchQuery.trim()) params.set("q", searchQuery.trim());

      const res = await fetch(`/api/posts?${params.toString()}`);
      if (!res.ok) return;
      const data = await res.json();
      if (Array.isArray(data.posts)) {
        setPosts(data.posts);
      }
    } catch {
      // ignore transient errors
    } finally {
      setLoadingPosts(false);
    }
  }, [selectedCampusId, selectedCategory, searchQuery]);

  useEffect(() => {
    if (introMode) return;
    const timer = window.setTimeout(() => {
      refreshPosts();
    }, 180);
    return () => window.clearTimeout(timer);
  }, [introMode, selectedCampusId, selectedCategory, searchQuery, refreshPosts]);

  const handleSearchChange = (q: string) => {
    setSearchQuery(q);
    if (q.trim().length > 0 && !drawerOpen) {
      if (window.innerWidth < 768) {
        setLeftSidebarOpen(false);
        setGlobalChatOpen(false);
      }
      setDrawerOpen(true);
    }
  };

  const handleSelectCampus = (campus: CampusSummary) => {
    setIntroMode(false);
    if (selectedCampusId === campus.id && drawerOpen) {
      setSelectedCampusId(null);
      setDrawerOpen(false);
      setResetSignal((n) => n + 1);
    } else {
      if (window.innerWidth < 768) {
        setLeftSidebarOpen(false);
        setGlobalChatOpen(false);
      }
      setSelectedCampusId(campus.id);
      setDrawerOpen(true);
    }
  };

  const handleResetToWideGlobe = () => {
    setSelectedCampusId(null);
    setResetSignal((n) => n + 1);
  };

  const handleToggleGlobalFeed = () => {
    if (drawerOpen && !selectedCampusId) {
      setDrawerOpen(false);
      setResetSignal((n) => n + 1);
    } else {
      if (window.innerWidth < 768) {
        setLeftSidebarOpen(false);
        setGlobalChatOpen(false);
      }
      setSelectedCampusId(null);
      setDrawerOpen(true);
      setResetSignal((n) => n + 1);
    }
  };

  const handleToggleLike = async (postId: string) => {
    if (!currentUser) {
      setShowAuthModal(true);
      return;
    }

    try {
      const res = await fetch(`/api/posts/${postId}/like`, { method: "POST" });
      if (res.status === 401) {
        setShowAuthModal(true);
        return;
      }
      if (!res.ok) return;
      const data = await res.json();
      setPosts((prev) =>
        prev.map((p) =>
          p.id === postId
            ? { ...p, likedByMe: data.likedByMe, likesCount: data.likesCount }
            : p
        )
      );
    } catch {
      // ignore
    }
  };

  const handleInsightSaved = (postId: string, insight: PostAiInsight) => {
    setPosts((prev) =>
      prev.map((p) => {
        if (p.id !== postId) return p;
        const filtered = p.aiCaches.filter(
          (c) => c.targetLang.toLowerCase() !== insight.targetLang.toLowerCase()
        );
        return { ...p, aiCaches: [...filtered, insight] };
      })
    );
  };

  const handleCommentAdded = (postId: string) => {
    setPosts((prev) =>
      prev.map((p) =>
        p.id === postId ? { ...p, commentsCount: p.commentsCount + 1 } : p
      )
    );
  };

  const handleCommentDeleted = (postId: string) => {
    setPosts((prev) =>
      prev.map((p) =>
        p.id === postId
          ? { ...p, commentsCount: Math.max(0, p.commentsCount - 1) }
          : p
      )
    );
  };

  const handlePostUpdated = (updatedPost: PostItem) => {
    setPosts((prev) =>
      prev.map((p) => (p.id === updatedPost.id ? updatedPost : p))
    );
  };

  const handlePostDeleted = (postId: string) => {
    setPosts((prev) => prev.filter((p) => p.id !== postId));
    setActivePostId(null);
    refreshCampuses();
  };

  const handleUpdateCampusBrief = (
    campusId: string,
    brief: CampusBriefData
  ) => {
    setCampuses((prev) =>
      prev.map((c) =>
        c.id === campusId
          ? { ...c, aiBriefJson: brief, aiBriefPostCount: c.postCount }
          : c
      )
    );
  };

  const handleOpenWrite = () => {
    if (!currentUser) {
      setPendingWriteAfterAuth(true);
      setShowAuthModal(true);
      return;
    }
    setShowWriteModal(true);
  };

  const handleLogout = async () => {
    await fetch("/api/auth/me", { method: "DELETE" });
    setCurrentUser(null);
  };

  return (
    <main className="relative w-screen h-dvh overflow-hidden">
      {/* Cosmic Space & Cursor */}
      <SkyBackdrop theme={uiTheme} intenseRepulsion={introMode} />
      {uiTheme === "dark" && <CursorAura />}
      <CustomCursor />

      {/* Persistent Satellite 3D Earth */}
      <GlobeExplorer
        campuses={campuses}
        selectedCampusId={selectedCampusId}
        originCampusId={activeOriginCampusId}
        drawerOpen={drawerOpen}
        leftSidebarOpen={leftSidebarOpen}
        resetSignal={resetSignal}
        uiTheme={uiTheme}
        introMode={introMode}
        onSelectCampus={handleSelectCampus}
      />

      {/* State 1: Clean Orbital Intro */}
      <AnimatePresence>
        {introMode && (
          <OrbitalIntro
            uiTheme={uiTheme}
            onToggleTheme={toggleTheme}
            currentUser={currentUser}
            overlayActive={showAuthModal || showWriteModal}
            onOpenAuth={() => {
              setPendingWriteAfterAuth(false);
              setShowAuthModal(true);
            }}
            onLogout={handleLogout}
            onEnter={() => {
              const isDesktop =
                typeof window !== "undefined" && window.innerWidth >= 1100;
              setSelectedCampusId(null);
              setLeftSidebarOpen(isDesktop);
              setDrawerOpen(isDesktop);
              setIntroMode(false);
            }}
          />
        )}
      </AnimatePresence>

      {/* State 2: Unified Single-Hub Top Control Bar */}
      {!introMode && (
        <>
          <FloatingTopBar
            searchQuery={searchQuery}
            onSearchChange={handleSearchChange}
            campusCount={campuses.length}
            leftSidebarOpen={leftSidebarOpen}
            onToggleLeftSidebar={() => {
              const next = !leftSidebarOpen;
              setLeftSidebarOpen(next);
              if (next) {
                setGlobalChatOpen(false);
                if (window.innerWidth < 768) setDrawerOpen(false);
              }
            }}
            allStoriesActive={drawerOpen && !selectedCampusId}
            onToggleAllStories={handleToggleGlobalFeed}
            globalChatOpen={globalChatOpen}
            onToggleGlobalChat={() => {
              const next = !globalChatOpen;
              setGlobalChatOpen(next);
              if (next) {
                setLeftSidebarOpen(false);
                if (window.innerWidth < 768) setDrawerOpen(false);
              }
            }}
            uiTheme={uiTheme}
            onToggleTheme={toggleTheme}
            currentUser={currentUser}
            onOpenAuth={() => {
              setPendingWriteAfterAuth(false);
              setShowAuthModal(true);
            }}
            onLogout={handleLogout}
            onOpenWrite={handleOpenWrite}
            onReturnIntro={() => {
              setSelectedCampusId(null);
              setDrawerOpen(false);
              setLeftSidebarOpen(false);
              setGlobalChatOpen(false);
              setActivePostId(null);
              setIntroMode(true);
            }}
          />

          {/* Subtle single-line hint when globe is wide open */}
          {!drawerOpen && !leftSidebarOpen && !globalChatOpen && (
            <div className="fixed top-[110px] md:top-[74px] left-1/2 -translate-x-1/2 z-20 pointer-events-none max-w-[calc(100vw-24px)]">
              <div className="px-3.5 sm:px-4 py-1.5 rounded-full ios-glass text-[11px] font-medium text-zinc-700 dark:text-zinc-300 whitespace-nowrap">
                <span className="sm:hidden">Drag Earth · Tap a campus beacon</span>
                <span className="hidden sm:inline">
                  Drag to spin Earth · Click a campus beacon to read &amp; share
                </span>
              </div>
            </div>
          )}

          {/* Collapsible Left Sidebar: Campus Directory + All Universities Reset */}
          <AnimatePresence>
            {leftSidebarOpen && (
              <CampusDirectorySidebar
                campuses={campuses}
                selectedCampusId={selectedCampusId}
                userCampusId={currentUser?.campusId}
                onSelectCampus={(campus) => {
                  handleSelectCampus(campus);
                  if (window.innerWidth < 1024) {
                    setLeftSidebarOpen(false);
                  }
                }}
                onResetGlobe={handleResetToWideGlobe}
                onClose={() => setLeftSidebarOpen(false)}
              />
            )}
          </AnimatePresence>

          {/* Collapsible Left Drawer: Global Student Lounge Chat */}
          <AnimatePresence>
            {globalChatOpen && (
              <GlobalChatDrawer
                currentUser={currentUser}
                onSelectCampusById={(campusId) => {
                  const found = campuses.find((c) => c.id === campusId);
                  if (!found) return;
                  setSelectedCampusId(found.id);
                  setDrawerOpen(true);
                  if (window.innerWidth < 768) {
                    setGlobalChatOpen(false);
                    setLeftSidebarOpen(false);
                  }
                }}
                onClose={() => setGlobalChatOpen(false)}
                onRequireAuth={() => {
                  setPendingWriteAfterAuth(false);
                  setShowAuthModal(true);
                }}
              />
            )}
          </AnimatePresence>

          {/* Slide-In Right Drawer: Campus / Stories Feed */}
          <AnimatePresence>
            {drawerOpen && (
              <CampusDrawer
                campus={selectedCampus}
                posts={posts}
                loading={loadingPosts}
                selectedCategory={selectedCategory}
                onCategoryChange={setSelectedCategory}
                onCloseDrawer={() => {
                  setDrawerOpen(false);
                  setSelectedCampusId(null);
                  setResetSignal((n) => n + 1);
                }}
                onSelectPost={(post) => setActivePostId(post.id)}
                onToggleLike={handleToggleLike}
                onUpdateCampusBrief={handleUpdateCampusBrief}
                onRequireAuth={() => setShowAuthModal(true)}
              />
            )}
          </AnimatePresence>
        </>
      )}

      {/* Clean Article Reader + On-Demand Gemini AI Agent Sidebar */}
      <AnimatePresence>
        {activePost && (
          <ArticleDetailModal
            post={activePost}
            currentUser={currentUser}
            onClose={() => setActivePostId(null)}
            onToggleLike={handleToggleLike}
            onInsightSaved={handleInsightSaved}
            onPostUpdated={handlePostUpdated}
            onPostDeleted={handlePostDeleted}
            onCommentAdded={handleCommentAdded}
            onCommentDeleted={handleCommentDeleted}
            onRequireAuth={() => setShowAuthModal(true)}
          />
        )}
      </AnimatePresence>

      {/* Sign In / Register / Demo Persona Modal */}
      <AnimatePresence>
        {showAuthModal && (
          <AuthModal
            campuses={campuses}
            onClose={() => {
              setShowAuthModal(false);
              setPendingWriteAfterAuth(false);
            }}
            onAuthenticated={(user, addedNewCampus) => {
              setCurrentUser(user);
              setShowAuthModal(false);
              if (addedNewCampus) {
                refreshCampuses();
                setSelectedCampusId(user.campusId);
                setDrawerOpen(true);
              }
              refreshPosts();
              if (pendingWriteAfterAuth) {
                setPendingWriteAfterAuth(false);
                setShowWriteModal(true);
              }
            }}
          />
        )}
      </AnimatePresence>

      {/* Share Story + Gemini Vision Composer */}
      <AnimatePresence>
        {showWriteModal && currentUser && (
          <WritePostModal
            currentUser={currentUser}
            campuses={campuses}
            defaultCampusId={selectedCampusId}
            onClose={() => setShowWriteModal(false)}
            onPostCreated={(newPost) => {
              setShowWriteModal(false);
              setPosts((prev) => [newPost, ...prev]);
              refreshCampuses();
              setSelectedCampusId(newPost.campus.id);
              setDrawerOpen(true);
              setActivePostId(newPost.id);
            }}
          />
        )}
      </AnimatePresence>

      {/* Bottom-Right Info & Creator Credits */}
      <AboutPopover />
    </main>
  );
}
