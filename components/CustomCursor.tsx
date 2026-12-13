"use client";

import { useEffect, useRef, useState } from "react";

export default function CustomCursor() {
  const dotRef = useRef<HTMLDivElement>(null);
  const ringRef = useRef<HTMLDivElement>(null);

  const [isHovered, setIsHovered] = useState(false);
  const [isClicked, setIsClicked] = useState(false);
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const finePointerQuery = window.matchMedia(
      "(min-width: 768px) and (pointer: fine)"
    );
    if (!finePointerQuery.matches) return;

    let mouseX = -100;
    let mouseY = -100;
    let dotX = -100;
    let dotY = -100;
    let ringX = -100;
    let ringY = -100;
    let visible = false;

    const handleMouseMove = (e: MouseEvent) => {
      mouseX = e.clientX;
      mouseY = e.clientY;
      if (!visible) {
        dotX = mouseX;
        dotY = mouseY;
        ringX = mouseX;
        ringY = mouseY;
        visible = true;
        setIsVisible(true);
      }
    };

    const handleMouseDown = () => setIsClicked(true);
    const handleMouseUp = () => setIsClicked(false);
    const handleMouseLeave = () => {
      visible = false;
      setIsVisible(false);
    };

    const handleMouseOver = (e: MouseEvent) => {
      const target = e.target as HTMLElement | null;
      if (!target) return;

      const interactive =
        target.tagName === "A" ||
        target.tagName === "BUTTON" ||
        target.tagName === "SELECT" ||
        target.tagName === "INPUT" ||
        target.tagName === "TEXTAREA" ||
        target.closest("a") ||
        target.closest("button") ||
        target.closest("select") ||
        target.closest(".cursor-pointer") ||
        target.closest("[role='button']") ||
        target.closest("[role='switch']");

      setIsHovered(Boolean(interactive));
    };

    window.addEventListener("mousemove", handleMouseMove, { passive: true });
    window.addEventListener("mousedown", handleMouseDown);
    window.addEventListener("mouseup", handleMouseUp);
    window.addEventListener("mouseover", handleMouseOver, { passive: true });
    window.addEventListener("blur", handleMouseLeave);
    document.addEventListener("mouseleave", handleMouseLeave);

    let rafId = 0;
    const tick = () => {
      dotX += (mouseX - dotX) * 0.42;
      dotY += (mouseY - dotY) * 0.42;
      ringX += (mouseX - ringX) * 0.16;
      ringY += (mouseY - ringY) * 0.16;

      if (dotRef.current) {
        dotRef.current.style.transform = `translate3d(${dotX}px, ${dotY}px, 0) translate(-50%, -50%)`;
      }
      if (ringRef.current) {
        ringRef.current.style.transform = `translate3d(${ringX}px, ${ringY}px, 0) translate(-50%, -50%)`;
      }

      rafId = requestAnimationFrame(tick);
    };
    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("mousemove", handleMouseMove);
      window.removeEventListener("mousedown", handleMouseDown);
      window.removeEventListener("mouseup", handleMouseUp);
      window.removeEventListener("mouseover", handleMouseOver);
      window.removeEventListener("blur", handleMouseLeave);
      document.removeEventListener("mouseleave", handleMouseLeave);
    };
  }, []);

  return (
    <div className="hidden md:block pointer-events-none fixed inset-0 z-[999999]">
      {/* Trailing Outer Circle */}
      <div
        ref={ringRef}
        className={`fixed top-0 left-0 rounded-full bg-white mix-blend-difference pointer-events-none will-change-transform transition-[width,height,opacity] duration-250 ease-out ${
          isHovered
            ? "w-13 h-13"
            : isClicked
              ? "w-4 h-4"
              : "w-8 h-8"
        } ${isVisible ? "opacity-100" : "opacity-0"}`}
      />
      {/* Precision Center Dot */}
      <div
        ref={dotRef}
        className={`fixed top-0 left-0 rounded-full bg-white mix-blend-difference pointer-events-none will-change-transform transition-[width,height,opacity] duration-150 ease-out ${
          isHovered
            ? "w-1.5 h-1.5 opacity-60"
            : isClicked
              ? "w-1 h-1"
              : "w-1.5 h-1.5"
        } ${isVisible ? "opacity-100" : "opacity-0"}`}
      />
    </div>
  );
}
