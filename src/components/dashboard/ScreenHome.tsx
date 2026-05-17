import React from "react";
import {
  Dumbbell,
  Apple,
  Flame,
  Droplets,
  Beef,
  Play,
  Scale,
  Utensils,
  Footprints,
  Heart,
  Moon,
  Trophy,
  Award,
  ChevronRight,
  Sparkles,
} from "lucide-react";
import { Card } from "../shared/Card";
import { ScreenHeader } from "../shared/ScreenHeader";
import { ProgressRing } from "../shared/ProgressRing";
import { StatPill } from "../shared/StatPill";
import { Badge } from "../shared/Badge";
import { MiniStat } from "./MiniStat";
import { QuickAction } from "./QuickAction";
import { ActivityTile } from "./ActivityTile";
import { WeekBars } from "./WeekBars";
import { TabId, Meal, Exercise } from "@/types/aurafit";

interface ScreenHomeProps {
  setTab?: (t: TabId) => void;
  profile?: any;
  goals?: any;
  exercises?: Exercise[];
  meals?: Meal[];
  waterLiters?: number;
  workoutHistory?: any[];
}

import { useStreak } from "@/hooks/useStreak";
import { useDailyMotivation } from "@/hooks/useDailyMotivation";

export function ScreenHome({
  setTab,
  profile,
  goals,
  exercises = [],
  meals = [],
  waterLiters = 0,
  workoutHistory = [],
}: ScreenHomeProps) {
  const { streak_count, milestoneMessage, clearMilestone } = useStreak(profile?.id);
  const { motivation } = useDailyMotivation(profile?.id);

  // Dynamic statistics calculations
  const totalKcal = meals.reduce((sum, m) => sum + m.kcal, 0);
  const targetKcal = goals?.target_calories || 2200;
  
  const totalProtein = meals.reduce((sum, m) => sum + m.p, 0);
  const targetProtein = goals?.target_protein || 120;
  
  const totalWater = waterLiters;
  const targetWater = goals?.target_water || 3.0;

  const totalWorkoutCount = exercises.length;
  const completedWorkoutCount = exercises.filter((e) => e.done).length;

  return (
    <div className="flex flex-col gap-4.5">
      {/* Premium Milestone Modal popup */}
      {milestoneMessage && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-5 animate-fade-in">
          <div className="bg-background rounded-3xl border border-ring-soft/30 p-6 max-w-sm text-center shadow-2xl flex flex-col items-center gap-4 animate-scale-in">
            <div className="w-16 h-16 rounded-full bg-orange-500/10 flex items-center justify-center text-orange-500 text-3xl animate-bounce">
              🔥
            </div>
            <h3 className="text-lg font-bold text-foreground">You're on Fire!</h3>
            <p className="text-xs text-foreground/60 leading-relaxed font-semibold">
              {milestoneMessage}
            </p>
            <button
              onClick={clearMilestone}
              className="mt-2 w-full py-3 rounded-2xl bg-foreground text-background font-bold text-xs hover:bg-foreground/90 active:scale-95 transition-all shadow-md"
            >
              Keep Crushing It!
            </button>
          </div>
        </div>
      )}

      <ScreenHeader 
        subtitle={profile?.goal ? `${profile.goal} · ${profile.gym_home_preference} training` : "Sunday · May 17"} 
        title={profile?.display_name ? `Hey, ${profile.display_name.split(" ").slice(-1)[0]}` : "Hey, Arjun 👋"} 
      />

      {/* Hero Calorie Progress Widget */}
      <section className="px-5">
        <Card className="relative overflow-hidden border-0 !p-6">
          <div
            className="absolute inset-0 -z-0"
            style={{ background: "var(--grad-hero)" }}
          />
          <div className="relative z-10 flex items-center gap-6">
            <ProgressRing value={totalKcal} max={targetKcal} label="kcal" />
            <div className="flex-1 flex flex-col gap-3">
              <MiniStat icon={<Beef size={14} />} label="Protein" v={totalProtein.toString()} t={`${targetProtein}g`} />
              <MiniStat icon={<Droplets size={14} />} label="Water" v={totalWater.toFixed(1)} t={`${targetWater}L`} />
              <MiniStat icon={<Flame size={14} />} label="Burned" v={(completedWorkoutCount * 180).toString()} t="kcal" />
            </div>
          </div>
        </Card>
      </section>

      {/* Quick Action Grid */}
      <section className="px-5">
        <div className="grid grid-cols-4 gap-2.5">
          <QuickAction 
            icon={<Utensils size={16} />} 
            label="Log meal" 
            onClick={() => setTab?.("nutrition")}
          />
          <QuickAction 
            icon={<Droplets size={16} />} 
            label="Water" 
            onClick={() => setTab?.("nutrition")}
          />
          <QuickAction 
            icon={<Dumbbell size={16} />} 
            label="Workout" 
            onClick={() => setTab?.("workout")}
          />
          <QuickAction 
            icon={<Scale size={16} />} 
            label="Weigh-in" 
            onClick={() => setTab?.("progress")}
          />
        </div>
      </section>

      {/* Streak / Consistency Pills */}
      <section className="px-5 flex gap-3">
        <StatPill
          icon={<Trophy size={14} />}
          label="Streak"
          value={streak_count.toString()}
          unit="days"
        />
        <StatPill
          icon={<Dumbbell size={14} />}
          label="Workouts"
          value={`${completedWorkoutCount} / ${totalWorkoutCount || 5}`}
          unit="today"
        />
      </section>

      {/* Active Workout Card */}
      <section className="px-5">
        <Card className="hover:scale-[1.01]">
          <div className="flex items-center justify-between mb-3.5">
            <h3 className="text-sm font-bold text-foreground">Today's workout</h3>
            <span className="text-xs text-foreground/50 font-semibold">{profile?.gym_home_preference || "Gym"}</span>
          </div>
          <div className="flex items-center justify-between">
            <div>
              <p className="text-base font-semibold text-foreground">
                {exercises.length > 0 ? "Your Daily Routine" : "Rest & Recover"}
              </p>
              <p className="text-xs text-foreground/50 font-medium mt-0.5">
                {exercises.length > 0 ? `${exercises.length} exercises to crush` : "No scheduled workout today"}
              </p>
            </div>
            {exercises.length > 0 ? (
              <button 
                onClick={() => setTab?.("workout")}
                className="h-11 px-5 rounded-full bg-foreground text-background text-sm font-semibold inline-flex items-center gap-2 active:scale-95 hover:bg-foreground/90 transition-all duration-300 shadow-sm"
              >
                <Play size={14} fill="currentColor" /> Start
              </button>
            ) : (
              <button 
                onClick={() => setTab?.("workout")}
                className="h-11 px-5 rounded-full bg-surface-muted text-foreground text-sm font-semibold inline-flex items-center gap-2 active:scale-95 transition-all duration-300"
              >
                View
              </button>
            )}
          </div>
        </Card>
      </section>

      {/* Wellness & Motivation */}
      <section className="px-5">
        <Card className="bg-surface border-0 shadow-sm relative overflow-hidden transition-all duration-300 hover:shadow-md">
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-2 text-foreground/60">
              <Sparkles size={14} className="text-accent-fit" />
              <span className="text-xs font-bold uppercase tracking-wider">Daily motivation</span>
            </div>
            {motivation?.category && (
              <span className="text-[9px] font-bold uppercase tracking-widest px-2.5 py-0.5 rounded-full bg-accent-fit/10 text-accent-fit">
                {motivation.category}
              </span>
            )}
          </div>
          <p className="text-[14px] leading-relaxed text-foreground/80 font-medium italic animate-fade-in">
            "{motivation?.text || "Small steps every day beat big jumps once a week."}"
          </p>
        </Card>
      </section>

      {/* Dynamic Data Conditional Rendering */}
      {profile?.streak_count > 0 || completedWorkoutCount > 0 ? (
        <>
          {/* Weekly consistency chart */}
          <section className="px-5">
            <Card>
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-sm font-bold text-foreground">Activity Trend</h3>
                <span className="text-xs text-accent-fit-foreground bg-accent-fit/20 px-2.5 py-1 rounded-full font-bold">
                  Active
                </span>
              </div>
              <WeekBars history={workoutHistory} />
            </Card>
          </section>

          {/* Achievements Badges */}
          <section className="px-5">
            <Card>
              <div className="flex items-center justify-between mb-3.5">
                <h3 className="text-sm font-bold text-foreground">Achievements</h3>
                <button 
                  onClick={() => setTab?.("progress")}
                  className="text-xs text-foreground/50 font-semibold inline-flex items-center gap-0.5 hover:text-foreground transition-colors"
                >
                  See all <ChevronRight size={12} />
                </button>
              </div>
              <div className="flex gap-4 overflow-x-auto -mx-5 px-5 pb-1 scrollbar-none">
                <Badge icon={<Trophy size={18} />} title="Started Journey" unlocked />
                {profile?.streak_count >= 3 && <Badge icon={<Flame size={18} />} title="3-Day Streak" unlocked />}
                {profile?.streak_count >= 7 && <Badge icon={<Award size={18} />} title="7-Day Streak" unlocked />}
                {totalKcal > 2000 && <Badge icon={<Heart size={18} />} title="Hit Calories" unlocked />}
              </div>
            </Card>
          </section>
        </>
      ) : (
        /* Empty State / New User Welcoming Section */
        <section className="px-5">
          <Card className="bg-surface border border-dashed border-ring-soft/50 shadow-sm">
            <div className="flex flex-col items-center justify-center py-4 text-center">
              <div className="w-12 h-12 bg-accent-fit/10 rounded-full flex items-center justify-center text-accent-fit mb-3">
                <Footprints size={20} />
              </div>
              <h3 className="text-sm font-bold text-foreground">Ready to begin?</h3>
              <p className="text-xs text-foreground/50 mt-1 max-w-[200px] leading-relaxed">
                Log your first meal or start a workout to build your dashboard.
              </p>
            </div>
          </Card>
        </section>
      )}
    </div>
  );
}
