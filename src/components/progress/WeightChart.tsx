import React from "react";

export function WeightChart({ trend = [] }: { trend?: number[] }) {
  if (trend.length < 2) {
    return (
      <div className="w-full h-24 mt-2.5 flex items-center justify-center border border-dashed border-ring-soft/50 rounded-xl bg-surface/50">
        <p className="text-xs text-foreground/40 font-semibold">Log more weight entries to see your trend</p>
      </div>
    );
  }

  const points = trend;
  const min = Math.min(...points) - 0.5;
  const max = Math.max(...points) + 0.5;
  const w = 320;
  const h = 100;
  const step = w / (points.length - 1);
  
  const path = points
    .map((p, i) => {
      const x = i * step;
      const y = h - ((p - min) / (max - min)) * h;
      return `${i === 0 ? "M" : "L"}${x},${y}`;
    })
    .join(" ");
    
  const area = `${path} L${w},${h} L0,${h} Z`;
  
  return (
    <svg viewBox={`0 0 ${w} ${h}`} className="w-full h-24 mt-2.5">
      <defs>
        <linearGradient id="wt" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="var(--accent-fit)" stopOpacity="0.35" />
          <stop offset="100%" stopColor="var(--accent-fit)" stopOpacity="0" />
        </linearGradient>
      </defs>
      <path d={area} fill="url(#wt)" className="transition-all duration-1000 ease-out" />
      <path 
        d={path} 
        fill="none" 
        stroke="var(--accent-fit)" 
        strokeWidth="2.5" 
        strokeLinecap="round" 
        className="transition-all duration-1000 ease-out"
      />
    </svg>
  );
}
