import React from "react";
import { Home as HomeIcon, Dumbbell, Apple, LineChart, Sparkles } from "lucide-react";
import { TabId } from "@/types/aurafit";

interface BottomNavProps {
  tab: TabId;
  setTab: (t: TabId) => void;
}

export function BottomNav({ tab, setTab }: BottomNavProps) {
  const items: { id: TabId; label: string; icon: React.ReactNode }[] = [
    { id: "home", label: "Home", icon: <HomeIcon size={22} strokeWidth={2.2} /> },
    { id: "workout", label: "Workout", icon: <Dumbbell size={22} strokeWidth={2.2} /> },
    { id: "nutrition", label: "Nutrition", icon: <Apple size={22} strokeWidth={2.2} /> },
    { id: "progress", label: "Progress", icon: <LineChart size={22} strokeWidth={2.2} /> },
    { id: "coach", label: "Coach", icon: <Sparkles size={22} strokeWidth={2.2} /> },
  ];

  return (
    <nav className="absolute bottom-0 left-0 right-0 px-5 pb-6 pt-4 bg-gradient-to-t from-background via-background/95 to-transparent backdrop-blur-sm z-30">
      <div className="flex items-center justify-between rounded-full bg-white/70 shadow-[0_4px_30px_rgba(0,0,0,0.05)] border border-white/50 backdrop-blur-md px-3 py-2">
        {items.map((it) => {
          const active = it.id === tab;
          return (
            <button
              key={it.id}
              onClick={() => setTab(it.id)}
              className={`flex-1 flex flex-col items-center gap-1 py-2 rounded-full transition-all duration-300 active:scale-95 ${
                active ? "text-accent-fit" : "text-foreground/40 hover:text-foreground/70"
              }`}
            >
              <div className={`transition-transform duration-300 ${active ? "scale-110" : ""}`}>
                {it.icon}
              </div>
              <span className={`text-[10px] font-semibold tracking-wide transition-opacity ${active ? "opacity-100" : "opacity-0 h-0 overflow-hidden"}`}>{it.label}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
