import React, { useState } from "react";
import { X, Bell, Check, Sparkles, Flame, Trophy } from "lucide-react";
import { Card } from "../shared/Card";
import { useNotifications, NotificationItem } from "@/hooks/useNotifications";

interface NotificationDrawerProps {
  userId: string;
  onClose: () => void;
}

export function NotificationDrawer({ userId, onClose }: NotificationDrawerProps) {
  const { notifications, loading, markAsRead, markAllAsRead } = useNotifications(userId);
  const [filter, setFilter] = useState<"all" | "motivation" | "streak" | "achievement">("all");

  const filtered = notifications.filter((n) => filter === "all" || n.type === filter);

  const getIcon = (type: string) => {
    switch (type) {
      case "motivation":
        return <Sparkles size={16} className="text-amber-500" />;
      case "streak":
        return <Flame size={16} className="text-rose-500 animate-pulse" />;
      default:
        return <Trophy size={16} className="text-accent-fit" />;
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-sm flex justify-center items-end md:items-center p-4">
      {/* Drawer content */}
      <div 
        className="w-full max-w-md bg-background/95 backdrop-blur-md rounded-3xl border border-ring-soft/30 shadow-2xl flex flex-col max-h-[80vh] overflow-hidden animate-fade-in-up"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-5 py-4 border-b border-ring-soft/20 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-full bg-accent-fit/10 flex items-center justify-center text-accent-fit">
              <Bell size={16} />
            </div>
            <h3 className="text-sm font-bold text-foreground">Notifications</h3>
          </div>

          <div className="flex items-center gap-3">
            {notifications.some((n) => !n.read) && (
              <button
                onClick={markAllAsRead}
                className="text-[11px] font-bold text-accent-fit hover:underline flex items-center gap-1"
              >
                <Check size={12} />
                Mark all read
              </button>
            )}
            <button
              onClick={onClose}
              className="w-8 h-8 rounded-full hover:bg-surface-muted flex items-center justify-center text-foreground/50 transition-colors"
            >
              <X size={18} />
            </button>
          </div>
        </div>

        {/* Filter Tabs */}
        <div className="px-5 py-2.5 bg-surface-muted/50 border-b border-ring-soft/10 flex gap-2 overflow-x-auto scrollbar-none">
          {(["all", "achievement", "streak", "motivation"] as const).map((tab) => (
            <button
              key={tab}
              onClick={() => setFilter(tab)}
              className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider transition-all duration-300 ${
                filter === tab
                  ? "bg-accent-fit text-accent-fit-foreground shadow-sm"
                  : "bg-surface text-foreground/50 hover:text-foreground"
              }`}
            >
              {tab}
            </button>
          ))}
        </div>

        {/* List */}
        <div className="flex-1 overflow-y-auto p-4 flex flex-col gap-3 min-h-[250px]">
          {loading ? (
            <div className="flex-1 flex flex-col items-center justify-center py-10 text-foreground/40 gap-2">
              <div className="w-6 h-6 border-2 border-accent-fit border-t-transparent rounded-full animate-spin" />
              <span className="text-xs font-semibold">Loading...</span>
            </div>
          ) : filtered.length === 0 ? (
            <div className="flex-1 flex flex-col items-center justify-center py-10 text-foreground/35 text-center px-6">
              <div className="w-12 h-12 rounded-full bg-surface-muted flex items-center justify-center mb-3">
                <Bell size={20} />
              </div>
              <p className="text-xs font-bold">All clear!</p>
              <p className="text-[11px] mt-1 max-w-[200px] leading-relaxed">No new alerts found in this section.</p>
            </div>
          ) : (
            filtered.map((item) => (
              <Card 
                key={item.id} 
                className={`p-3.5 border-none transition-all duration-300 relative flex items-start gap-3.5 cursor-pointer ${
                  item.read ? "bg-surface-muted/30" : "bg-gradient-to-r from-accent-fit/5 to-transparent border-l-2 border-accent-fit"
                }`}
                onClick={() => markAsRead(item.id)}
              >
                <div className={`p-2 rounded-xl ${item.read ? "bg-foreground/5 text-foreground/45" : "bg-accent-fit/10"}`}>
                  {getIcon(item.type)}
                </div>

                <div className="flex-1">
                  <p className={`text-xs leading-relaxed ${item.read ? "text-foreground/55 font-medium" : "text-foreground font-semibold"}`}>
                    {item.message}
                  </p>
                  <span className="text-[9px] text-foreground/40 mt-1.5 block font-bold">
                    {new Date(item.created_at).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                  </span>
                </div>

                {!item.read && (
                  <span className="w-1.5 h-1.5 rounded-full bg-accent-fit absolute top-4 right-4" />
                )}
              </Card>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
