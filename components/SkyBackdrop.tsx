"use client";

import { useEffect, useRef } from "react";

interface Star {
  angle: number;
  orbitRadius: number;
  orbitSpeed: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  depth: number;
  radius: number;
  alpha: number;
  twinklePhase: number;
  twinkleSpeed: number;
  hue: "white" | "violet" | "blue" | "crimson";
}

interface CloudLobe {
  ox: number;
  oy: number;
  r: number;
}

interface VolumetricCloud {
  homeX: number;
  homeY: number;
  scale: number;
  depth: number;
  speed: number;
  opacity: number;
  lobes: CloudLobe[];
}

interface SkyBackdropProps {
  theme: "dark" | "light";
  intenseRepulsion?: boolean;
}

function easeInOutQuart(t: number): number {
  return t < 0.5 ? 8 * t * t * t * t : 1 - Math.pow(-2 * t + 2, 4) / 2;
}

function lerpChannel(a: number, b: number, t: number): number {
  return Math.round(a + (b - a) * t);
}

function lerpRgb(
  a: [number, number, number],
  b: [number, number, number],
  t: number
): string {
  return `rgb(${lerpChannel(a[0], b[0], t)}, ${lerpChannel(a[1], b[1], t)}, ${lerpChannel(a[2], b[2], t)})`;
}

function buildCloudLobes(variant: number): CloudLobe[] {
  const jitter = ((variant * 37) % 19) - 9;
  return [
    { ox: -54 + jitter * 0.5, oy: 10, r: 28 + (variant % 6) },
    { ox: -24, oy: -4 - (variant % 5), r: 38 + (variant % 7) },
    { ox: 8, oy: -12 + (variant % 4), r: 44 + (variant % 8) },
    { ox: 38, oy: -2 + (variant % 5), r: 36 + (variant % 6) },
    { ox: 64 - jitter * 0.4, oy: 11, r: 26 + (variant % 5) },
    { ox: -6, oy: 14, r: 34 },
    { ox: 26, oy: 14, r: 32 },
  ];
}

/**
 * Panoramic Night-to-Day Sky Canvas:
 * - Night Cosmos: 460+ multi-depth twinkling stars with cursor repulsion & subtle nebula.
 * - Day Sky: Deep azure-blue zenith transitioning to bright horizon haze, soft solar bloom,
 *   and realistic multi-lobe volumetric sunlit cumulus clouds.
 * - Theme transition sweeps stars, twilight glow, and clouds smoothly across the viewport.
 */
export default function SkyBackdrop({
  theme,
  intenseRepulsion = true,
}: SkyBackdropProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const targetProgressRef = useRef(theme === "light" ? 1 : 0);
  const intenseRef = useRef(intenseRepulsion);

  useEffect(() => {
    targetProgressRef.current = theme === "light" ? 1 : 0;
  }, [theme]);

  useEffect(() => {
    intenseRef.current = intenseRepulsion;
  }, [intenseRepulsion]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let width = window.innerWidth;
    let height = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    const stars: Star[] = [];
    const clouds: VolumetricCloud[] = [];

    const populateSky = () => {
      stars.length = 0;
      const orbitCx = width * 0.5;
      const orbitCy = height * 1.18;
      const maxOrbitR = Math.hypot(width, height) * 1.25;
      // Scale star budget to screen area so mobile stays silky 60fps with the same visual density
      const minStars = width < 640 ? 1800 : 3600;
      const starCount = Math.min(
        5200,
        Math.max(minStars, Math.floor((width * height) / 380))
      );
      for (let i = 0; i < starCount; i++) {
        const orbitRadius = Math.sqrt(Math.random()) * maxOrbitR;
        const angle = Math.random() * Math.PI * 2;
        const depth = 0.6 + Math.random() * 0.75;
        const x = orbitCx + Math.cos(angle) * orbitRadius;
        const y = orbitCy + Math.sin(angle) * orbitRadius;
        const pick = Math.random();
        const tier = Math.random();
        stars.push({
          angle,
          orbitRadius,
          orbitSpeed: 0.011 + depth * 0.015,
          x,
          y,
          vx: 0,
          vy: 0,
          depth,
          radius:
            tier > 0.965
              ? 1.9 + Math.random() * 0.75
              : tier > 0.72
                ? 1.1 + Math.random() * 0.55
                : 0.55 + Math.random() * 0.55,
          alpha:
            tier > 0.965
              ? 0.85 + Math.random() * 0.15
              : 0.42 + Math.random() * 0.56,
          twinklePhase: Math.random() * Math.PI * 2,
          twinkleSpeed: 0.7 + Math.random() * 2.2,
          hue:
            pick > 0.88
              ? "crimson"
              : pick > 0.7
                ? "violet"
                : pick > 0.48
                  ? "blue"
                  : "white",
        });
      }

      clouds.length = 0;
      const cloudCount = 16;
      for (let i = 0; i < cloudCount; i++) {
        const layer = i % 3;
        // Spread clouds organically across full vertical sky (0.06..0.92) behind & around Earth
        const verticalRatio = 0.06 + ((i + 0.35) / cloudCount) * 0.86;
        clouds.push({
          homeX: ((i * 197) % (width + 440)) - 200,
          homeY: height * verticalRatio + (Math.random() - 0.5) * 45,
          scale: layer === 0 ? 1.65 : layer === 1 ? 1.2 : 0.88,
          depth: layer === 0 ? 1.1 : layer === 1 ? 0.85 : 0.65,
          speed: 3.8 + layer * 2.8 + Math.random() * 2.2,
          opacity: layer === 0 ? 0.72 : layer === 1 ? 0.58 : 0.42,
          lobes: buildCloudLobes(i),
        });
      }
    };

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      populateSky();
    };

    resize();
    window.addEventListener("resize", resize);

    const mouse = { x: -9999, y: -9999, active: false };
    const onMove = (e: MouseEvent) => {
      mouse.x = e.clientX;
      mouse.y = e.clientY;
      mouse.active = true;
    };
    const onLeave = () => {
      mouse.active = false;
    };

    window.addEventListener("mousemove", onMove, { passive: true });
    window.addEventListener("mouseleave", onLeave);

    let progress = targetProgressRef.current;
    let rafId = 0;
    let lastTime = performance.now();
    const startTime = lastTime;

    const render = (now: number) => {
      const dt = Math.min((now - lastTime) * 0.001, 0.05);
      lastTime = now;
      const t = (now - startTime) * 0.001;

      const target = targetProgressRef.current;
      if (Math.abs(progress - target) > 0.0005) {
        const dir = target > progress ? 1 : -1;
        progress = Math.max(0, Math.min(1, progress + dir * dt * 0.82));
      } else {
        progress = target;
      }

      const eased = easeInOutQuart(progress);
      const twilightBand = Math.sin(eased * Math.PI);

      // 1. Rich Sky Backdrop Gradient (Night Deep Cosmos -> Twilight -> Azure Blue Daylight)
      const skyGrad = ctx.createLinearGradient(0, 0, width * 0.15, height);
      const topCol =
        twilightBand > 0.04
          ? lerpRgb(
              eased < 0.5 ? [3, 4, 8] : [22, 92, 186],
              [34, 24, 72],
              twilightBand * 0.52
            )
          : lerpRgb([3, 4, 8], [22, 92, 186], eased);

      const midCol =
        twilightBand > 0.04
          ? lerpRgb(
              eased < 0.5 ? [10, 14, 30] : [58, 148, 232],
              [138, 34, 94],
              twilightBand * 0.42
            )
          : lerpRgb([10, 14, 30], [58, 148, 232], eased);

      const horizonCol =
        twilightBand > 0.04
          ? lerpRgb(
              eased < 0.5 ? [4, 6, 14] : [164, 216, 252],
              [235, 148, 96],
              twilightBand * 0.36
            )
          : lerpRgb([4, 6, 14], [164, 216, 252], eased);

      skyGrad.addColorStop(0, topCol);
      skyGrad.addColorStop(0.52, midCol);
      skyGrad.addColorStop(1, horizonCol);
      ctx.fillStyle = skyGrad;
      ctx.fillRect(0, 0, width, height);

      // Sweeping golden-crimson twilight beam during transition
      if (twilightBand > 0.02) {
        const beamX = width * (1 - eased);
        const beamGrad = ctx.createLinearGradient(
          beamX - width * 0.35,
          0,
          beamX + width * 0.35,
          0
        );
        beamGrad.addColorStop(0, "rgba(126, 0, 72, 0)");
        beamGrad.addColorStop(
          0.5,
          `rgba(249, 168, 212, ${0.18 * twilightBand})`
        );
        beamGrad.addColorStop(1, "rgba(56, 189, 248, 0)");
        ctx.fillStyle = beamGrad;
        ctx.fillRect(0, 0, width, height);
      }

      // 2. Night Stars & Nebula (sweep left with parallax depth)
      const nightVisibility = Math.max(0, 1 - eased * 1.12);
      if (nightVisibility > 0.01) {
        const nebShift = -eased * width * 0.5;
        const nebGrad = ctx.createRadialGradient(
          width * 0.5 + nebShift,
          height * 0.34,
          20,
          width * 0.5 + nebShift,
          height * 0.44,
          Math.max(width, height) * 0.72
        );
        nebGrad.addColorStop(0, `rgba(126, 0, 72, ${0.15 * nightVisibility})`);
        nebGrad.addColorStop(
          0.45,
          `rgba(59, 130, 246, ${0.1 * nightVisibility})`
        );
        nebGrad.addColorStop(1, "rgba(3, 3, 3, 0)");
        ctx.fillStyle = nebGrad;
        ctx.fillRect(0, 0, width, height);

        const pushRadius = intenseRef.current ? 175 : 110;
        const pushForce = intenseRef.current ? 1.65 : 0.75;
        const orbitCx = width * 0.5;
        const orbitCy = height * 1.18;

        for (let i = 0; i < stars.length; i++) {
          const s = stars[i];
          const shiftX = -eased * width * 0.9 * s.depth;

          // Continuous celestial rotation around cosmic pivot
          s.angle += s.orbitSpeed * dt;
          const targetX = orbitCx + Math.cos(s.angle) * s.orbitRadius;
          const targetY = orbitCy + Math.sin(s.angle) * s.orbitRadius;

          if (mouse.active) {
            const dx = s.x + shiftX - mouse.x;
            const dy = s.y - mouse.y;
            if (Math.abs(dx) < pushRadius && Math.abs(dy) < pushRadius) {
              const distSq = dx * dx + dy * dy;
              if (distSq < pushRadius * pushRadius && distSq > 1) {
                const dist = Math.sqrt(distSq);
                const falloff = 1 - dist / pushRadius;
                const nx = dx / dist;
                const ny = dy / dist;
                s.vx += (nx * pushForce - ny * pushForce * 0.35) * falloff;
                s.vy += (ny * pushForce + nx * pushForce * 0.35) * falloff;
              }
            }
          }

          s.vx += (targetX - s.x) * 0.045;
          s.vy += (targetY - s.y) * 0.045;
          s.vx *= 0.84;
          s.vy *= 0.84;
          s.x += s.vx;
          s.y += s.vy;

          const drawX = s.x + shiftX;
          if (drawX < -16 || drawX > width + 16 || s.y < -16 || s.y > height + 16) continue;

          const twinkle =
            0.64 + 0.36 * Math.sin(t * s.twinkleSpeed + s.twinklePhase);
          const a = s.alpha * twinkle * nightVisibility;
          if (a <= 0.01) continue;

          if (s.hue === "crimson") {
            ctx.fillStyle = `rgba(244, 114, 182, ${a})`;
          } else if (s.hue === "violet") {
            ctx.fillStyle = `rgba(196, 181, 253, ${a})`;
          } else if (s.hue === "blue") {
            ctx.fillStyle = `rgba(147, 197, 253, ${a})`;
          } else {
            ctx.fillStyle = `rgba(250, 250, 255, ${a})`;
          }

          if (s.radius < 1.15) {
            const d = s.radius * 1.65;
            ctx.fillRect(drawX, s.y, d, d);
          } else {
            if (s.radius > 1.85) {
              ctx.save();
              ctx.fillStyle = `rgba(255, 255, 255, ${a * 0.2})`;
              ctx.beginPath();
              ctx.arc(drawX, s.y, s.radius * 2.5, 0, Math.PI * 2);
              ctx.fill();
              ctx.restore();
            }
            ctx.beginPath();
            ctx.arc(drawX, s.y, s.radius, 0, Math.PI * 2);
            ctx.fill();
          }
        }
      }

      // 3. Daylight Solar Halo + Volumetric Cumulus Clouds (glide in from right)
      const dayVisibility = Math.max(0, (eased - 0.1) / 0.9);
      if (dayVisibility > 0.01) {
        const sunShiftX = (1 - eased) * width * 0.65;
        const sunX = width * 0.82 + sunShiftX;
        const sunY = height * 0.16;

        const sunGlow = ctx.createRadialGradient(sunX, sunY, 12, sunX, sunY, 340);
        sunGlow.addColorStop(0, `rgba(255, 253, 235, ${0.75 * dayVisibility})`);
        sunGlow.addColorStop(
          0.22,
          `rgba(254, 240, 199, ${0.32 * dayVisibility})`
        );
        sunGlow.addColorStop(1, "rgba(255, 255, 255, 0)");
        ctx.fillStyle = sunGlow;
        ctx.fillRect(0, 0, width, height);

        for (let i = 0; i < clouds.length; i++) {
          const c = clouds[i];
          const wrapSpan = width + 480;
          const driftX = ((c.homeX + t * c.speed) % wrapSpan) - 220;
          const enterShiftX = (1 - eased) * width * 0.95 * c.depth;
          const cx = driftX + enterShiftX;
          const cy = c.homeY;

          if (cx < -260 || cx > width + 260) continue;

          const alpha = c.opacity * dayVisibility;

          // Subtle soft cloud underside shadow first
          for (let j = 0; j < c.lobes.length; j++) {
            const l = c.lobes[j];
            const lx = cx + l.ox * c.scale;
            const ly = cy + (l.oy + 10) * c.scale;
            const lr = l.r * c.scale;

            const shadowGrad = ctx.createRadialGradient(
              lx,
              ly,
              lr * 0.1,
              lx,
              ly,
              lr * 1.15
            );
            shadowGrad.addColorStop(
              0,
              `rgba(186, 214, 244, ${alpha * 0.58})`
            );
            shadowGrad.addColorStop(1, "rgba(186, 214, 244, 0)");
            ctx.fillStyle = shadowGrad;
            ctx.beginPath();
            ctx.arc(lx, ly, lr * 1.15, 0, Math.PI * 2);
            ctx.fill();
          }

          // Bright sunlit upper puffs
          for (let j = 0; j < c.lobes.length; j++) {
            const l = c.lobes[j];
            const lx = cx + l.ox * c.scale;
            const ly = cy + l.oy * c.scale;
            const lr = l.r * c.scale;

            const puffGrad = ctx.createRadialGradient(
              lx - lr * 0.15,
              ly - lr * 0.2,
              lr * 0.08,
              lx,
              ly,
              lr
            );
            puffGrad.addColorStop(0, `rgba(255, 255, 255, ${alpha * 0.92})`);
            puffGrad.addColorStop(0.55, `rgba(248, 251, 255, ${alpha * 0.56})`);
            puffGrad.addColorStop(1, "rgba(255, 255, 255, 0)");
            ctx.fillStyle = puffGrad;
            ctx.beginPath();
            ctx.arc(lx, ly, lr, 0, Math.PI * 2);
            ctx.fill();
          }
        }
      }

      rafId = requestAnimationFrame(render);
    };

    rafId = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("resize", resize);
      window.removeEventListener("mousemove", onMove);
      window.removeEventListener("mouseleave", onLeave);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="fixed inset-0 pointer-events-none z-0"
      aria-hidden="true"
    />
  );
}
