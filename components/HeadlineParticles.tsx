"use client";

import { useEffect, useRef } from "react";
import { motion } from "framer-motion";

interface GlyphParticle {
  homeX: number;
  homeY: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  seedAngle: number;
  seedColor: number;
  seedPhase: number;
  noiseFactor: number;
  scatterMag: number;
  driftFreq: number;
  rotSpeed: number;
  isShard: boolean;
  tone: "nusa" | "loka";
}

interface AmbientMote {
  homeX: number;
  homeY: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  phase: number;
  speed: number;
  driftX: number;
  driftY: number;
  size: number;
  tone: "crimson" | "sky" | "white";
}

interface HeadlineParticlesProps {
  firstPart?: string;
  secondPart?: string;
  theme?: "dark" | "light";
  paused?: boolean;
}

const CANVAS_BLEED = 72;
const SHATTER_PUSH_RADIUS = 104;
const MASK_REACH_RADIUS = 72;

/**
 * High-fidelity cursor-radius fracture & glass-shard physics for the NusaLoka title:
 * - Jagged multi-lobe intersected radial cutout mask (zero text ghosting)
 * - High-density step=2 glyph sampling with rotating angular micro-shards + glowing dust
 * - Cursor velocity swipe transfer + buoyant eddy turbulence + click shockwave ripple
 */
export default function HeadlineParticles({
  firstPart = "Nusa",
  secondPart = "Loka",
  theme = "dark",
  paused = false,
}: HeadlineParticlesProps) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const textRef = useRef<HTMLHeadingElement>(null);
  const part1Ref = useRef<HTMLSpanElement>(null);
  const part2Ref = useRef<HTMLSpanElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const themeRef = useRef(theme);
  const pausedRef = useRef(paused);

  useEffect(() => {
    themeRef.current = theme;
  }, [theme]);

  useEffect(() => {
    pausedRef.current = paused;
  }, [paused]);

  useEffect(() => {
    const wrapEl = wrapRef.current;
    const h1El = textRef.current;
    const part1El = part1Ref.current;
    const part2El = part2Ref.current;
    const canvas = canvasRef.current;
    if (!wrapEl || !h1El || !part1El || !part2El || !canvas) return;

    if (window.matchMedia("(pointer: coarse)").matches) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let dpr = Math.min(window.devicePixelRatio || 1, 2);
    let wrapW = 0;
    let wrapH = 0;
    let particles: GlyphParticle[] = [];
    const motes: AmbientMote[] = [];
    let cancelled = false;

    let pointerNear = false;
    let mouseX = -9999;
    let mouseY = -9999;
    let lastMouseX = -9999;
    let lastMouseY = -9999;
    let mouseVx = 0;
    let mouseVy = 0;
    let clickX = -9999;
    let clickY = -9999;
    let clickAge = -1;

    const createParticle = (
      hx: number,
      hy: number,
      tone: "nusa" | "loka"
    ): GlyphParticle => ({
      homeX: hx,
      homeY: hy,
      x: hx,
      y: hy,
      vx: 0,
      vy: 0,
      size: 1.0 + Math.random() * 1.1,
      seedAngle: Math.random() * Math.PI * 2,
      seedColor: Math.random(),
      seedPhase: Math.random() * Math.PI * 2,
      noiseFactor: 0.78 + Math.random() * 0.68,
      scatterMag: Math.random(),
      driftFreq: 1.9 + Math.random() * 2.8,
      rotSpeed: (Math.random() - 0.5) * 4.8,
      isShard: Math.random() < 0.28,
      tone,
    });

    const sampleSpan = (
      span: HTMLElement,
      fontStr: string,
      letterSpacing: string,
      wrapRect: DOMRect,
      tone: "nusa" | "loka"
    ): GlyphParticle[] => {
      const rect = span.getBoundingClientRect();
      const text = span.textContent || "";
      if (!text || rect.width === 0 || rect.height === 0) return [];

      const w = Math.max(Math.ceil(rect.width) + 8, 8);
      const h = Math.max(Math.ceil(rect.height) + 8, 8);
      const off = document.createElement("canvas");
      off.width = w;
      off.height = h;
      const octx = off.getContext("2d", { willReadFrequently: true });
      if (!octx) return [];

      octx.clearRect(0, 0, w, h);
      octx.font = fontStr;
      (octx as CanvasRenderingContext2D & { letterSpacing?: string }).letterSpacing =
        letterSpacing;
      octx.fillStyle = "#ffffff";
      octx.textAlign = "left";
      octx.textBaseline = "middle";
      octx.fillText(text, 0, rect.height * 0.52);

      const data = octx.getImageData(0, 0, w, h).data;
      const step = window.innerWidth < 640 ? 3 : 2;
      const relLeft = rect.left - wrapRect.left;
      const relTop = rect.top - wrapRect.top;
      const pts: GlyphParticle[] = [];

      for (let py = 0; py < h; py += step) {
        for (let px = 0; px < w; px += step) {
          const alpha = data[(py * w + px) * 4 + 3];
          if (alpha > 105) {
            pts.push(createParticle(px + relLeft, py + relTop, tone));
          }
        }
      }
      return pts;
    };

    const sampleAll = async () => {
      if ("fonts" in document) {
        await document.fonts.ready;
      }
      if (cancelled) return;

      const wrapRect = wrapEl.getBoundingClientRect();
      wrapW = Math.max(wrapRect.width, 1);
      wrapH = Math.max(wrapRect.height, 1);
      dpr = Math.min(window.devicePixelRatio || 1, 2);

      canvas.width = Math.round((wrapW + CANVAS_BLEED * 2) * dpr);
      canvas.height = Math.round((wrapH + CANVAS_BLEED * 2) * dpr);
      canvas.style.width = `${wrapW + CANVAS_BLEED * 2}px`;
      canvas.style.height = `${wrapH + CANVAS_BLEED * 2}px`;

      const h1Style = window.getComputedStyle(h1El);
      const fontStr = `${h1Style.fontWeight} ${h1Style.fontSize} ${h1Style.fontFamily}`;
      const letterSpacing = h1Style.letterSpacing;

      const p1 = sampleSpan(part1El, fontStr, letterSpacing, wrapRect, "nusa");
      const p2 = sampleSpan(part2El, fontStr, letterSpacing, wrapRect, "loka");
      particles = [...p1, ...p2];

      motes.length = 0;
      const moteCount = 30;
      for (let i = 0; i < moteCount; i++) {
        const mx = Math.random() * wrapW;
        const my = Math.random() * wrapH;
        const tonePick = Math.random();
        motes.push({
          homeX: mx,
          homeY: my,
          x: mx,
          y: my,
          vx: 0,
          vy: 0,
          phase: Math.random() * Math.PI * 2,
          speed: 0.7 + Math.random() * 1.1,
          driftX: 10 + Math.random() * 18,
          driftY: 8 + Math.random() * 14,
          size: 1.0 + Math.random() * 1.4,
          tone:
            tonePick > 0.55
              ? "crimson"
              : tonePick > 0.25
                ? "sky"
                : "white",
        });
      }
    };

    const initTimer = window.setTimeout(() => {
      void sampleAll();
    }, 90);

    const handleResize = () => {
      void sampleAll();
    };
    window.addEventListener("resize", handleResize);

    const applyMask = (active: boolean, nowSec: number) => {
      const extStyle = h1El.style as CSSStyleDeclaration & {
        webkitMaskComposite?: string;
      };
      if (!active) {
        h1El.style.webkitMaskImage = "";
        h1El.style.maskImage = "";
        extStyle.webkitMaskComposite = "";
        h1El.style.maskComposite = "";
        return;
      }

      // Asymmetric jagged multi-lobe cutout (prevents robotic circular hole)
      const wobbleX = Math.sin(nowSec * 2.1) * 6;
      const wobbleY = Math.cos(nowSec * 1.7) * 4.5;
      const lobe1X = mouseX + 18 + wobbleX;
      const lobe1Y = mouseY - 12 + wobbleY;
      const lobe2X = mouseX - 20 - wobbleY * 0.8;
      const lobe2Y = mouseY + 14 + wobbleX * 0.7;

      const mask = [
        `radial-gradient(52px 42px at ${mouseX.toFixed(1)}px ${mouseY.toFixed(1)}px, transparent 0px, transparent 38px, black 66px)`,
        `radial-gradient(46px 34px at ${lobe1X.toFixed(1)}px ${lobe1Y.toFixed(1)}px, transparent 0px, transparent 24px, black 54px)`,
        `radial-gradient(42px 48px at ${lobe2X.toFixed(1)}px ${lobe2Y.toFixed(1)}px, transparent 0px, transparent 24px, black 52px)`,
      ].join(", ");

      h1El.style.webkitMaskImage = mask;
      extStyle.webkitMaskComposite = "source-in";
      h1El.style.maskImage = mask;
      h1El.style.maskComposite = "intersect";
    };

    const getParticleFill = (p: GlyphParticle, energy: number, twinkle: number) => {
      const alphaMod = (1 - energy * 0.14) * twinkle;
      const isDark = themeRef.current === "dark";

      if (p.tone === "nusa") {
        if (isDark) {
          if (p.seedColor > 0.65)
            return `rgba(255, 133, 192, ${(0.95 * alphaMod).toFixed(3)})`;
          if (p.seedColor > 0.25)
            return `rgba(201, 24, 110, ${(0.95 * alphaMod).toFixed(3)})`;
          return `rgba(126, 0, 72, ${(0.96 * alphaMod).toFixed(3)})`;
        }
        return p.seedColor > 0.5
          ? `rgba(163, 0, 92, ${(0.92 * alphaMod).toFixed(3)})`
          : `rgba(126, 0, 72, ${(0.94 * alphaMod).toFixed(3)})`;
      }

      if (isDark) {
        if (p.seedColor > 0.78)
          return `rgba(255, 255, 255, ${(0.96 * alphaMod).toFixed(3)})`;
        if (p.seedColor > 0.55)
          return `rgba(212, 212, 216, ${(0.92 * alphaMod).toFixed(3)})`;
        return `rgba(244, 244, 245, ${(0.95 * alphaMod).toFixed(3)})`;
      }

      return p.seedColor > 0.5
        ? `rgba(24, 24, 27, ${(0.92 * alphaMod).toFixed(3)})`
        : `rgba(63, 63, 70, ${(0.9 * alphaMod).toFixed(3)})`;
    };

    const handleMove = (e: MouseEvent) => {
      if (
        pausedRef.current ||
        (e.target instanceof Element &&
          e.target.closest("[data-overlay-surface]"))
      ) {
        pointerNear = false;
        mouseX = -9999;
        mouseY = -9999;
        return;
      }

      const wrapRect = wrapEl.getBoundingClientRect();
      const lx = e.clientX - wrapRect.left;
      const ly = e.clientY - wrapRect.top;

      if (lastMouseX > -9000) {
        mouseVx = Math.max(-24, Math.min(24, (lx - lastMouseX) * 0.65));
        mouseVy = Math.max(-24, Math.min(24, (ly - lastMouseY) * 0.65));
      }
      lastMouseX = lx;
      lastMouseY = ly;
      mouseX = lx;
      mouseY = ly;

      pointerNear =
        lx >= -SHATTER_PUSH_RADIUS &&
        lx <= wrapRect.width + SHATTER_PUSH_RADIUS &&
        ly >= -SHATTER_PUSH_RADIUS &&
        ly <= wrapRect.height + SHATTER_PUSH_RADIUS;
    };

    const handleClick = (e: MouseEvent) => {
      if (
        pausedRef.current ||
        (e.target instanceof Element &&
          e.target.closest("[data-overlay-surface]"))
      ) {
        return;
      }
      const wrapRect = wrapEl.getBoundingClientRect();
      clickX = e.clientX - wrapRect.left;
      clickY = e.clientY - wrapRect.top;
      clickAge = 0;
    };

    const handleLeave = () => {
      pointerNear = false;
      mouseX = -9999;
      mouseY = -9999;
    };

    window.addEventListener("mousemove", handleMove, { passive: true });
    window.addEventListener("mousedown", handleClick);
    document.addEventListener("mouseleave", handleLeave);

    let rafId = 0;
    let lastTickMs = performance.now();

    const animate = (nowMs: number) => {
      const dt = Math.min((nowMs - lastTickMs) * 0.001, 0.05);
      lastTickMs = nowMs;
      const dtScale = Math.max(dt * 60, 0.4);
      const nowSec = nowMs * 0.001;

      mouseVx *= 0.88;
      mouseVy *= 0.88;
      if (clickAge >= 0) {
        clickAge += dt;
        if (clickAge > 0.9) clickAge = -1;
      }

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, wrapW + CANVAS_BLEED * 2, wrapH + CANVAS_BLEED * 2);

      const isDark = themeRef.current === "dark";

      // 1. Living ambient orbital dust around title
      for (let i = 0; i < motes.length; i++) {
        const m = motes[i];
        const targetX = m.homeX + Math.cos(nowSec * m.speed + m.phase) * m.driftX;
        const targetY = m.homeY + Math.sin(nowSec * m.speed * 1.2 + m.phase) * m.driftY;

        if (pointerNear) {
          const dx = m.x - mouseX;
          const dy = m.y - mouseY;
          const distSq = dx * dx + dy * dy;
          if (distSq < SHATTER_PUSH_RADIUS * SHATTER_PUSH_RADIUS && distSq > 1) {
            const dist = Math.sqrt(distSq);
            const force = (1 - dist / SHATTER_PUSH_RADIUS) * 2.8;
            m.vx += (dx / dist) * force;
            m.vy += (dy / dist) * force;
          }
        }

        m.vx += (targetX - m.x) * 0.06;
        m.vy += (targetY - m.y) * 0.06;
        m.vx *= 0.85;
        m.vy *= 0.85;
        m.x += m.vx;
        m.y += m.vy;

        const twinkle = 0.24 + 0.52 * (0.5 + 0.5 * Math.sin(nowSec * 2 + m.phase));
        if (m.tone === "crimson") {
          ctx.fillStyle = isDark
            ? `rgba(255, 133, 192, ${twinkle})`
            : `rgba(126, 0, 72, ${twinkle * 0.65})`;
        } else if (m.tone === "sky") {
          ctx.fillStyle = isDark
            ? `rgba(125, 211, 252, ${twinkle})`
            : `rgba(14, 116, 144, ${twinkle * 0.55})`;
        } else {
          ctx.fillStyle = `rgba(255, 255, 255, ${isDark ? twinkle : twinkle * 0.8})`;
        }
        ctx.beginPath();
        ctx.arc(m.x + CANVAS_BLEED, m.y + CANVAS_BLEED, m.size, 0, Math.PI * 2);
        ctx.fill();
      }

      // 2. Realistic glyph shatter physics
      const shockActive = clickAge >= 0 && clickAge < 0.85;
      const waveFront = clickAge * 440;
      const waveDecay = shockActive ? 1 - clickAge / 0.85 : 0;

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        const dx = p.homeX - mouseX;
        const dy = p.homeY - mouseY;
        const dist = Math.hypot(dx, dy);
        const effectiveRadius = SHATTER_PUSH_RADIUS * p.noiseFactor;

        if (pointerNear && dist < effectiveRadius) {
          const rawFalloff = 1 - dist / effectiveRadius;
          const force = Math.max(
            Math.pow(rawFalloff, 1.25),
            dist < MASK_REACH_RADIUS ? 0.36 : 0
          );
          const normX = dist > 0.01 ? dx / dist : Math.cos(p.seedAngle);
          const normY = dist > 0.01 ? dy / dist : Math.sin(p.seedAngle);
          const swirlX = -normY;
          const swirlY = normX;

          const eddyX =
            Math.sin(nowSec * p.driftFreq + p.seedPhase) *
            (10 + p.scatterMag * 12) *
            force;
          const eddyY =
            Math.cos(nowSec * p.driftFreq * 0.84 + p.seedAngle) *
            (10 + p.scatterMag * 12) *
            force;

          const scatterX =
            (normX * (26 + p.scatterMag * 30) +
              swirlX * (16 + p.scatterMag * 20) +
              Math.cos(p.seedAngle) * 34) *
              force +
            mouseVx * 1.7 * force +
            eddyX;
          const scatterY =
            (normY * (26 + p.scatterMag * 30) +
              swirlY * (16 + p.scatterMag * 20) +
              Math.sin(p.seedAngle) * 34) *
              force +
            mouseVy * 1.7 * force +
            eddyY;

          p.vx += (p.homeX + scatterX - p.x) * 0.16 * dtScale;
          p.vy += (p.homeY + scatterY - p.y) * 0.16 * dtScale;
        } else {
          p.vx += (p.homeX - p.x) * 0.13 * dtScale;
          p.vy += (p.homeY - p.y) * 0.13 * dtScale;
        }

        if (shockActive) {
          const cdx = p.homeX - clickX;
          const cdy = p.homeY - clickY;
          const cdist = Math.hypot(cdx, cdy);
          const bandDelta = (cdist - waveFront) / 42;
          const ringBand = Math.exp(-(bandDelta * bandDelta)) * waveDecay;
          if (ringBand > 0.04) {
            const cNormX = cdist > 0.01 ? cdx / cdist : Math.cos(p.seedAngle);
            const cNormY = cdist > 0.01 ? cdy / cdist : Math.sin(p.seedAngle);
            p.vx += (cNormX * 6.5 - cNormY * 3.5) * ringBand * dtScale;
            p.vy += (cNormY * 6.5 + cNormX * 3.5) * ringBand * dtScale;
          }
        }

        const damping = Math.pow(0.77, dtScale);
        p.vx *= damping;
        p.vy *= damping;
        p.x += p.vx;
        p.y += p.vy;

        const disp = Math.hypot(p.x - p.homeX, p.y - p.homeY);
        const insideFractureZone = pointerNear && dist < MASK_REACH_RADIUS;

        if (disp > 0.35 || insideFractureZone) {
          const drawX = p.x + CANVAS_BLEED;
          const drawY = p.y + CANVAS_BLEED;
          const energy = Math.min(disp / 52, 1);
          const twinkle =
            energy > 0.08
              ? 0.78 + 0.22 * Math.sin(nowSec * 5.2 + p.seedPhase * 6.0)
              : 1;

          ctx.fillStyle = getParticleFill(p, energy, twinkle);
          if (p.isShard && energy > 0.08) {
            const s = p.size * (1.28 + energy * 0.7);
            ctx.save();
            ctx.translate(drawX, drawY);
            ctx.rotate(p.seedAngle + nowSec * p.rotSpeed);
            ctx.beginPath();
            ctx.moveTo(0, -s);
            ctx.lineTo(s * 0.85, s * 0.2);
            ctx.lineTo(-s * 0.45, s * 0.95);
            ctx.closePath();
            ctx.fill();
            ctx.restore();
          } else {
            ctx.beginPath();
            ctx.arc(drawX, drawY, p.size * (0.9 + energy * 0.35), 0, Math.PI * 2);
            ctx.fill();
          }
        }
      }

      if (pausedRef.current) {
        pointerNear = false;
      }
      applyMask(pointerNear, nowSec);
      rafId = requestAnimationFrame(animate);
    };

    rafId = requestAnimationFrame(animate);

    return () => {
      cancelled = true;
      clearTimeout(initTimer);
      cancelAnimationFrame(rafId);
      window.removeEventListener("resize", handleResize);
      window.removeEventListener("mousemove", handleMove);
      window.removeEventListener("mousedown", handleClick);
      document.removeEventListener("mouseleave", handleLeave);
    };
  }, [firstPart, secondPart]);

  return (
    <motion.div
      ref={wrapRef}
      initial={{ opacity: 0, scale: 0.94, filter: "blur(10px)" }}
      animate={{ opacity: 1, scale: 1, filter: "blur(0px)" }}
      transition={{ duration: 0.85, ease: [0.16, 1, 0.3, 1] }}
      className="relative inline-block select-none px-2 sm:px-6 py-2 sm:py-3"
    >
      {/* Breathing Nusa Putra crimson ambient glow behind the wordmark */}
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute inset-x-4 inset-y-2 rounded-full blur-2xl animate-aura-breathe transition-opacity duration-500 ${
          theme === "dark" ? "opacity-55" : "opacity-25"
        }`}
        style={{
          background:
            "radial-gradient(circle, rgba(126, 0, 72, 0.65) 0%, transparent 72%)",
        }}
      />
      <h1
        ref={textRef}
        className={`relative font-display text-[3.5rem] sm:text-8xl md:text-[7.25rem] lg:text-[8.25rem] font-extrabold tracking-[-0.03em] leading-none transition-all duration-500 ${
          theme === "dark"
            ? "drop-shadow-[0_4px_24px_rgba(0,0,0,0.9)]"
            : "drop-shadow-[0_4px_18px_rgba(255,255,255,0.65)]"
        }`}
      >
        <span ref={part1Ref} className="gradient-text-nusaputra">
          {firstPart}
        </span>
        <span ref={part2Ref} className="gradient-text-loka">
          {secondPart}
        </span>
      </h1>
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="pointer-events-none absolute -top-[72px] -left-[72px] z-10"
      />
    </motion.div>
  );
}
