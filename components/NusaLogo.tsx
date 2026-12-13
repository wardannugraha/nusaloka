"use client";

interface NusaLogoProps {
  size?: "sm" | "md";
  onClick?: () => void;
}

export default function NusaLogo({ size = "md", onClick }: NusaLogoProps) {
  const iconDim = size === "sm" ? "w-7 h-7" : "w-8 h-8";
  const textSize = size === "sm" ? "text-base" : "text-lg";

  return (
    <button
      type="button"
      onClick={onClick}
      className="group flex items-center gap-2.5 text-left focus:outline-none cursor-pointer"
      title="Return to Orbital Intro"
    >
      <span
        className={`relative flex items-center justify-center ${iconDim} rounded-xl ios-glass-subtle border border-zinc-900/15 dark:border-white/20 group-hover:border-[#7E0048]/60 dark:group-hover:border-[#ff85c0]/50 transition-colors`}
      >
        <svg
          viewBox="0 0 32 32"
          fill="none"
          className="w-4.5 h-4.5"
          aria-hidden="true"
        >
          <circle
            cx="16"
            cy="16"
            r="11.5"
            stroke="url(#nusaOrbitGrad)"
            strokeWidth="1.6"
            strokeDasharray="3 2"
          />
          <ellipse
            cx="16"
            cy="16"
            rx="5.5"
            ry="11.5"
            stroke="currentColor"
            strokeOpacity="0.38"
            strokeWidth="1.15"
            transform="rotate(-22 16 16)"
            className="text-zinc-700 dark:text-zinc-200"
          />
          <path
            d="M5.5 16h21"
            stroke="currentColor"
            strokeOpacity="0.28"
            strokeWidth="1"
            className="text-zinc-700 dark:text-zinc-200"
          />
          <circle cx="19.5" cy="18.5" r="2.7" fill="#c9186e" />
          <circle
            cx="19.5"
            cy="18.5"
            r="4.6"
            stroke="#7E0048"
            strokeOpacity="0.55"
            strokeWidth="1.1"
          />
          <defs>
            <linearGradient
              id="nusaOrbitGrad"
              x1="4"
              y1="4"
              x2="28"
              y2="28"
              gradientUnits="userSpaceOnUse"
            >
              <stop stopColor="#c9186e" />
              <stop offset="1" stopColor="#38bdf8" />
            </linearGradient>
          </defs>
        </svg>
      </span>
      <span className="flex flex-col leading-none">
        <span
          className={`${textSize} font-display font-extrabold tracking-tight text-zinc-900 dark:text-zinc-100 transition-colors`}
        >
          <span className="text-[#7E0048] dark:text-[#ff85c0]">Nusa</span>Loka
        </span>
        <span className="text-[9px] font-mono uppercase tracking-[0.2em] text-zinc-500 dark:text-zinc-400">
          Global Campus
        </span>
      </span>
    </button>
  );
}
