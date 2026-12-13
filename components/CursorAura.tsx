"use client";

import { useEffect, useRef } from "react";

export default function CursorAura() {
  const auraRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = auraRef.current;
    if (!el) return;

    const handleMove = (e: MouseEvent) => {
      el.style.opacity = "1";
      el.style.transform = `translate3d(${e.clientX - 240}px, ${e.clientY - 240}px, 0)`;
    };

    const handleLeave = () => {
      el.style.opacity = "0";
    };

    window.addEventListener("mousemove", handleMove, { passive: true });
    document.addEventListener("mouseleave", handleLeave);

    return () => {
      window.removeEventListener("mousemove", handleMove);
      document.removeEventListener("mouseleave", handleLeave);
    };
  }, []);

  return (
    <div
      ref={auraRef}
      aria-hidden="true"
      className="hidden md:block fixed top-0 left-0 w-[480px] h-[480px] rounded-full pointer-events-none z-[1] opacity-0 transition-opacity duration-500"
      style={{
        background:
          "radial-gradient(circle, rgba(139, 92, 246, 0.13) 0%, rgba(59, 130, 246, 0.05) 42%, transparent 72%)",
        willChange: "transform",
      }}
    />
  );
}
