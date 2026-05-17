import React from "react";
import { Bell, Moon, Crown } from "lucide-react";
import { Logo } from "../shared/Logo";

interface TopBarProps {
  onProfileClick?: () => void;
  onUpgradeClick?: () => void;
  onNotificationClick?: () => void;
  profileName?: string;
  subscription?: { plan: string; isActive: boolean };
  unreadCount?: number;
}

export function TopBar({ 
  onProfileClick, 
  onUpgradeClick, 
  onNotificationClick,
  profileName, 
  subscription,
  unreadCount = 0,
}: TopBarProps) {
  const isPremium = subscription && subscription.plan !== "Free";

  return (
    <header className="sticky top-0 z-20 flex items-center justify-between px-5 py-3.5 bg-background/80 backdrop-blur border-b border-ring-soft/50">
      <div className="flex items-center gap-2">
        <Logo size={28} />
        <div className="flex flex-col">
          <span className="text-sm font-bold text-foreground tracking-tight leading-none">AuraFit</span>
          <span className="text-[7px] font-bold uppercase tracking-widest text-foreground/40 mt-1 leading-none">By Vivek</span>
          {isPremium && (
            <span className="text-[9px] font-black uppercase text-accent-fit tracking-wider leading-none mt-1">
              {subscription.plan}
            </span>
          )}
        </div>
      </div>
      <div className="flex items-center gap-1.5">
        {!isPremium && onUpgradeClick && (
          <button 
            onClick={onUpgradeClick}
            className="h-8 px-3 mr-1 rounded-full bg-accent-fit/10 text-accent-fit hover:bg-accent-fit/20 transition-colors flex items-center gap-1.5 active:scale-95"
          >
            <Crown size={12} fill="currentColor" />
            <span className="text-[11px] font-bold">Upgrade</span>
          </button>
        )}
        <button 
          onClick={onNotificationClick}
          className="w-9 h-9 rounded-full hover:bg-surface-muted flex items-center justify-center text-foreground/70 transition relative active:scale-95"
        >
          <Bell size={16} />
          {unreadCount > 0 && (
            <span className="absolute top-1.5 right-1.5 min-w-[15px] h-[15px] px-1 rounded-full bg-rose-500 text-[8px] font-extrabold text-white flex items-center justify-center animate-pulse border border-background">
              {unreadCount}
            </span>
          )}
        </button>
        <button 
          onClick={onProfileClick}
          className={`ml-1 w-9 h-9 rounded-full border flex items-center justify-center text-xs font-extrabold cursor-pointer transition active:scale-95 shadow-sm ${
            isPremium ? "bg-accent-fit text-accent-fit-foreground border-accent-fit/50" : "bg-surface-muted border-ring-soft/50 text-foreground hover:bg-ring-soft/30"
          }`}
        >
          {profileName ? profileName.charAt(0).toUpperCase() : "U"}
        </button>
      </div>
    </header>
  );
}
