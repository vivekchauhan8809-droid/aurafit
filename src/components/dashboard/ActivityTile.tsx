import React from "react";
import { Card } from "../shared/Card";

interface ActivityTileProps {
  icon: React.ReactNode;
  value: string;
  label: string;
  sub: string;
}

export function ActivityTile({ icon, value, label, sub }: ActivityTileProps) {
  return (
    <Card className="!p-3.5 hover:scale-[1.02]">
      <div className="text-foreground/60 transition-transform duration-300 hover:scale-110 w-fit">{icon}</div>
      <p className="text-base font-bold text-foreground mt-1.5 leading-tight">{value}</p>
      <p className="text-[10px] text-foreground/50 font-semibold mt-0.5 leading-none">
        {label} · {sub}
      </p>
    </Card>
  );
}
