import React from "react";

interface ProgressRingProps {
  value: number;
  max: number;
  label: string;
  size?: number;
}

export function ProgressRing({ value, max, label, size = 140 }: ProgressRingProps) {
  const pct = Math.min(value / max, 1);
  const stroke = 10;
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const offset = c - pct * c;

  return (
    <div className="relative flex items-center justify-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          stroke="var(--ring-soft)"
          strokeWidth={stroke}
          fill="none"
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          stroke="var(--accent-fit)"
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={c}
          strokeDashoffset={offset}
          fill="none"
          className="transition-[stroke-dashoffset] duration-700"
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="text-3xl font-semibold text-foreground">{value}</span>
        <span className="text-[11px] uppercase tracking-wider text-foreground/50 mt-1">
          {label}
        </span>
        <span className="text-[11px] text-foreground/40">of {max}</span>
      </div>
    </div>
  );
}
