import React from "react";

interface QuickActionProps {
  icon: React.ReactNode;
  label: string;
  onClick?: () => void;
}

export function QuickAction({ icon, label, onClick }: QuickActionProps) {
  return (
    <button 
      onClick={onClick}
      className="flex flex-col items-center gap-1.5 py-3 rounded-2xl bg-surface border border-ring-soft/50 hover:bg-surface-muted transition-all duration-300 active:scale-95 hover:shadow-sm"
    >
      <div className="w-9 h-9 rounded-xl bg-surface-muted flex items-center justify-center text-foreground transition-transform duration-300 hover:rotate-6">
        {icon}
      </div>
      <span className="text-[10px] font-semibold text-foreground/70">{label}</span>
    </button>
  );
}
