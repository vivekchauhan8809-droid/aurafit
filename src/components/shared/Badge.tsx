import React from "react";

interface BadgeProps {
  icon: React.ReactNode;
  title: string;
  unlocked?: boolean;
}

export function Badge({ icon, title, unlocked = false }: BadgeProps) {
  return (
    <div className="shrink-0 w-20 flex flex-col items-center gap-2">
      <div
        className={`w-14 h-14 rounded-2xl flex items-center justify-center transition-all duration-300 ${
          unlocked
            ? "bg-accent-fit text-accent-fit-foreground shadow-sm scale-100 hover:scale-105"
            : "bg-surface-muted text-foreground/30 border border-dashed border-ring-soft opacity-60"
        }`}
      >
        {icon}
      </div>
      <span className="text-[10px] text-center text-foreground/70 leading-tight font-medium">{title}</span>
    </div>
  );
}
