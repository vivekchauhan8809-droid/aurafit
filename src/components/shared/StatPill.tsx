import React from "react";
import { Card } from "./Card";

interface StatPillProps {
  icon: React.ReactNode;
  label: string;
  value: string;
  unit?: string;
}

export function StatPill({ icon, label, value, unit }: StatPillProps) {
  return (
    <Card className="flex-1">
      <div className="flex items-center gap-2 text-foreground/60 text-xs font-medium">
        {icon}
        <span>{label}</span>
      </div>
      <div className="mt-2 flex items-baseline gap-1">
        <span className="text-2xl font-semibold text-foreground">{value}</span>
        {unit && <span className="text-xs text-foreground/50">{unit}</span>}
      </div>
    </Card>
  );
}
