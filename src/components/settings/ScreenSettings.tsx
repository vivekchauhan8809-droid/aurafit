import React, { useState } from "react";
import { X, User, Target, Bell, Moon, Crown, LogOut, ChevronRight, Activity, Smartphone } from "lucide-react";
import { Card } from "../shared/Card";

interface ScreenSettingsProps {
  profile: any;
  onClose: () => void;
  onLogout: () => void;
}

export function ScreenSettings({ profile, onClose, onLogout }: ScreenSettingsProps) {
  const [editing, setEditing] = useState(false);
  const [goal, setGoal] = useState(profile?.goal || "Stay Fit");

  return (
    <div className="absolute inset-0 z-50 bg-background flex flex-col animate-fade-in pb-10 overflow-y-auto scrollbar-none">
      <div className="sticky top-0 z-10 flex items-center justify-between px-5 py-4 bg-background/80 backdrop-blur border-b border-ring-soft/50">
        <h2 className="text-xl font-extrabold text-foreground tracking-tight">Settings</h2>
        <button 
          onClick={onClose}
          className="w-8 h-8 rounded-full bg-surface-muted flex items-center justify-center text-foreground hover:bg-ring-soft/50 transition-colors"
        >
          <X size={18} />
        </button>
      </div>

      <div className="px-5 py-6 flex flex-col gap-6">
        {/* Profile Card */}
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 rounded-3xl bg-foreground text-background flex items-center justify-center font-bold text-xl shadow-lg">
            {profile?.display_name?.charAt(0) || "U"}
          </div>
          <div>
            <h3 className="text-xl font-bold text-foreground">{profile?.display_name || "User"}</h3>
            <p className="text-sm font-semibold text-foreground/50">{profile?.goal || "Stay Fit"}</p>
          </div>
        </div>

        {/* Premium Banner (Phase 10) */}
        <div className="w-full bg-gradient-to-br from-amber-200 to-amber-500 rounded-3xl p-5 shadow-lg relative overflow-hidden text-amber-950">
          <div className="absolute top-0 right-0 w-32 h-32 bg-white/20 rounded-full blur-2xl -translate-y-1/2 translate-x-1/3" />
          <div className="flex items-center gap-2 mb-2 relative z-10">
            <Crown size={20} className="fill-amber-950" />
            <h4 className="font-extrabold tracking-tight">AuraFit Pro</h4>
          </div>
          <p className="text-xs font-semibold opacity-90 max-w-[200px] mb-4 relative z-10">
            Unlock advanced analytics, personalized meal plans, and unlimited AI coaching.
          </p>
          <button className="bg-amber-950 text-amber-100 px-4 py-2 rounded-xl text-xs font-bold shadow-sm active:scale-95 transition-all relative z-10">
            Upgrade Now
          </button>
        </div>

        {/* Account Details */}
        <section className="flex flex-col gap-2">
          <h4 className="text-xs uppercase tracking-wider font-bold text-foreground/40 ml-1">Account & Profile</h4>
          <Card className="flex flex-col gap-1 p-2 border border-ring-soft/30">
            <button className="w-full flex items-center justify-between p-3 rounded-2xl hover:bg-surface-muted transition-colors active:scale-[0.98]">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-full bg-surface-muted flex items-center justify-center text-foreground/70"><User size={16} /></div>
                <span className="text-sm font-bold text-foreground">Edit Profile</span>
              </div>
              <ChevronRight size={16} className="text-foreground/30" />
            </button>
            <button className="w-full flex items-center justify-between p-3 rounded-2xl hover:bg-surface-muted transition-colors active:scale-[0.98]">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-full bg-surface-muted flex items-center justify-center text-foreground/70"><Target size={16} /></div>
                <span className="text-sm font-bold text-foreground">Fitness Goals</span>
              </div>
              <span className="text-xs font-bold text-accent-fit mr-1">{goal}</span>
            </button>
            <button className="w-full flex items-center justify-between p-3 rounded-2xl hover:bg-surface-muted transition-colors active:scale-[0.98]">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-full bg-surface-muted flex items-center justify-center text-foreground/70"><Activity size={16} /></div>
                <span className="text-sm font-bold text-foreground">Update Weight</span>
              </div>
              <span className="text-xs font-bold text-foreground/50 mr-1">{profile?.weight} kg</span>
            </button>
          </Card>
        </section>

        {/* Preferences */}
        <section className="flex flex-col gap-2">
          <h4 className="text-xs uppercase tracking-wider font-bold text-foreground/40 ml-1">Preferences</h4>
          <Card className="flex flex-col gap-1 p-2 border border-ring-soft/30">
            <button className="w-full flex items-center justify-between p-3 rounded-2xl hover:bg-surface-muted transition-colors active:scale-[0.98]">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-full bg-surface-muted flex items-center justify-center text-foreground/70"><Bell size={16} /></div>
                <span className="text-sm font-bold text-foreground">Notifications</span>
              </div>
              <div className="w-10 h-6 bg-accent-fit rounded-full relative shadow-inner">
                <div className="w-5 h-5 bg-white rounded-full absolute top-0.5 right-0.5 shadow-sm" />
              </div>
            </button>
            <button className="w-full flex items-center justify-between p-3 rounded-2xl hover:bg-surface-muted transition-colors active:scale-[0.98]">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-full bg-surface-muted flex items-center justify-center text-foreground/70"><Moon size={16} /></div>
                <span className="text-sm font-bold text-foreground">Dark Mode</span>
              </div>
              <span className="text-xs font-bold text-foreground/50 mr-1">System</span>
            </button>
            <button className="w-full flex items-center justify-between p-3 rounded-2xl hover:bg-surface-muted transition-colors active:scale-[0.98]">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-full bg-surface-muted flex items-center justify-center text-foreground/70"><Smartphone size={16} /></div>
                <span className="text-sm font-bold text-foreground">App Icon</span>
              </div>
              <ChevronRight size={16} className="text-foreground/30" />
            </button>
          </Card>
        </section>

        {/* Action */}
        <section className="mt-4">
          <button 
            onClick={onLogout}
            className="w-full h-14 rounded-2xl border-2 border-rose-100 bg-rose-50 text-rose-600 font-bold text-sm flex items-center justify-center gap-2 active:scale-[0.98] transition-transform"
          >
            <LogOut size={16} /> Sign Out
          </button>
          <p className="text-center text-[10px] font-bold text-foreground/30 mt-4 uppercase tracking-widest">
            AuraFit v2.0.1
          </p>
        </section>
      </div>
    </div>
  );
}
