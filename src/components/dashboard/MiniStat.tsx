import React from "react";

interface MiniStatProps {
  icon: React.ReactNode;
  label: string;
  v: string;
  t: string;
}

export function MiniStat({ icon, label, v, t }: MiniStatProps) {
  return (
    <div className="transition-all duration-300 hover:translate-x-0.5">
      <div className="flex items-center gap-1.5 text-[11px] text-foreground/60 font-semibold">
        {icon}
        {label}
      </div>
      <div className="flex items-baseline gap-1 mt-0.5">
        <span className="text-base font-bold text-foreground">{v}</span>
        <span className="text-[11px] text-foreground/40 font-medium">/ {t}</span>
      </div>
    </div>
  );
}
