import React from "react";

interface LogoProps {
  className?: string;
  size?: number;
  showText?: boolean;
}

export function Logo({ className = "", size = 32, showText = false }: LogoProps) {
  return (
    <div className={`flex items-center gap-2.5 ${className}`}>
      <svg
        width={size}
        height={size}
        viewBox="0 0 120 120"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="shrink-0 drop-shadow-[0_2px_8px_rgba(56,189,248,0.2)] transition-transform duration-300 hover:scale-105"
      >
        <defs>
          <linearGradient id="auraGradient" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#38bdf8" /> {/* Cyan */}
            <stop offset="50%" stopColor="#0ea5e9" /> {/* Sky */}
            <stop offset="100%" stopColor="#0284c7" /> {/* Blue */}
          </linearGradient>
          <filter id="glow" x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation="4" result="blur" />
            <feComposite in="SourceGraphic" in2="blur" operator="over" />
          </filter>
        </defs>

        {/* Circular Outer Loop (Runner Silhouette) */}
        <path
          d="M 50 100 C 22.4 100 0 77.6 0 50 C 0 25.5 17.5 5 41 1 C 55 -2.5 70 2 81 12 C 90.5 20.5 98 33 105 38 C 109 41 113.5 39 116 36.5"
          stroke="url(#auraGradient)"
          strokeWidth="8"
          strokeLinecap="round"
          strokeLinejoin="round"
          transform="translate(10, 10)"
        />

        {/* Dynamic Running Body & Arm Sweep */}
        <path
          d="M 72 23 C 81 29 88.5 27 94 20"
          stroke="url(#auraGradient)"
          strokeWidth="7"
          strokeLinecap="round"
          transform="translate(10, 10)"
        />

        {/* Bottom Left Pointer Arrow */}
        <path
          d="M 33 93 L 20 87 L 29 74"
          stroke="url(#auraGradient)"
          strokeWidth="8"
          strokeLinecap="round"
          strokeLinejoin="round"
          transform="translate(10, 10)"
        />

        {/* ECG Heartbeat Pulse (Horizontally centered) */}
        <path
          d="M -15 50 H 22 L 32 15 L 43 85 L 53 38 L 62 60 H 95"
          stroke="url(#auraGradient)"
          strokeWidth="7.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          transform="translate(10, 10)"
          className="animate-pulse"
        />

        {/* Runner Head Dot */}
        <circle
          cx="88"
          cy="22"
          r="8.5"
          fill="url(#auraGradient)"
          filter="url(#glow)"
        />
      </svg>
      {showText && (
        <span className="font-bold text-foreground text-lg tracking-tight bg-gradient-to-r from-foreground via-foreground to-accent-fit bg-clip-text text-transparent">
          AuraFit
        </span>
      )}
    </div>
  );
}
