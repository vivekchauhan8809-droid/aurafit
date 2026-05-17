import React from "react";

interface MacroBarProps {
  label: string;
  value: number;
  max: number;
  color: string;
}

export function MacroBar({ label, value, max, color }: MacroBarProps) {
  const pct = Math.min((value / max) * 100, 100);
  
  return (
    <div className="hover:scale-[1.02] transition-transform duration-300">
      <p className="text-[11px] text-foreground/60 font-semibold">{label}</p>
      <p className="text-sm font-bold text-foreground mt-0.5">
        {value}
        <span className="text-foreground/40 font-medium">/{max}g</span>
      </p>
      <div className="h-1.5 rounded-full bg-ring-soft/50 mt-2 overflow-hidden">
        <div
          className="h-full rounded-full transition-all duration-500"
          style={{ width: `${pct}%`, background: color }}
        />
      </div>
    </div>
  );
}
