import React, { useState } from "react";
import { TrendingUp, Trophy, CalendarDays, Plus } from "lucide-react";
import { Card } from "../shared/Card";
import { ScreenHeader } from "../shared/ScreenHeader";
import { StatPill } from "../shared/StatPill";
import { WeightChart } from "./WeightChart";
import { ConsistencyGrid } from "./ConsistencyGrid";

interface ScreenProgressProps {
  progress?: any;
  logWeight?: (weight: number) => void;
}

export function ScreenProgress({
  progress,
  logWeight,
}: ScreenProgressProps) {
  const [weightInput, setWeightInput] = useState<string>("");
  const [showWeightInput, setShowWeightInput] = useState<boolean>(false);

  // Safely extract values with real fallbacks (empty arrays/zero instead of dummy data)
  const weightTrend = progress?.weight_trend || [];
  const currentWeight = weightTrend.length > 0 ? weightTrend[weightTrend.length - 1] : null;
  const initialWeight = weightTrend.length > 0 ? weightTrend[0] : null;
  
  let weightDiff = "0.0";
  let isLoss = true;
  if (currentWeight && initialWeight) {
    const diff = currentWeight - initialWeight;
    isLoss = diff <= 0;
    weightDiff = Math.abs(diff).toFixed(1);
  }

  const totalWorkouts = progress?.total_workouts || 0;
  const avgCalories = progress?.avg_calories || 0;
  const consistencyGrid = progress?.consistency_grid || [];

  const handleLogWeightSubmit = () => {
    const parsed = parseFloat(weightInput);
    if (!isNaN(parsed) && parsed > 0 && logWeight) {
      logWeight(parsed);
      setWeightInput("");
      setShowWeightInput(false);
    }
  };

  const hasData = totalWorkouts > 0 || weightTrend.length > 0;

  return (
    <div className="flex flex-col gap-4.5 pb-10">
      <div className="flex items-center justify-between pr-5">
        <ScreenHeader subtitle="Your fitness journey" title="Progress" />
      </div>

      {!hasData ? (
        /* Empty state for new users */
        <section className="px-5 py-8 flex flex-col items-center justify-center text-center">
          <div className="w-16 h-16 rounded-full bg-accent-fit/10 flex items-center justify-center text-accent-fit mb-5 shadow-inner">
            <Trophy size={28} />
          </div>
          <h3 className="text-lg font-bold text-foreground mb-1.5">Start your first streak</h3>
          <p className="text-sm text-foreground/50 max-w-[280px] leading-relaxed mb-6 font-medium">
            Progress is made day by day. Check off your first active workout today to watch your consistency grow!
          </p>
          <div className="flex flex-col w-full gap-3 mt-4">
            <Card className="bg-surface/50 border border-dashed border-ring-soft/50 shadow-none">
              <div className="flex justify-between items-center w-full">
                <span className="text-sm font-semibold text-foreground/70">First weigh-in?</span>
                <button 
                  onClick={() => setShowWeightInput(true)}
                  className="px-4 py-2 rounded-full bg-foreground text-background text-xs font-bold active:scale-95 transition-all shadow-sm"
                >
                  Log Weight
                </button>
              </div>
              {showWeightInput && (
                 <div className="flex items-center gap-2 mt-4 animate-fade-in">
                   <input 
                     type="number" 
                     value={weightInput}
                     onChange={(e) => setWeightInput(e.target.value)}
                     placeholder="e.g. 75.5"
                     className="flex-1 bg-background border border-ring-soft rounded-xl px-4 py-3 text-sm font-bold text-foreground outline-none focus:ring-2 focus:ring-accent-fit/20"
                   />
                   <button 
                     onClick={handleLogWeightSubmit}
                     className="h-11 px-4 rounded-xl bg-accent-fit text-accent-fit-foreground font-bold active:scale-95"
                   >
                     Save
                   </button>
                 </div>
              )}
            </Card>
          </div>
        </section>
      ) : (
        <>
          {/* Key Stat Pills */}
          <section className="px-5 flex gap-3">
            <StatPill 
              icon={<TrendingUp size={14} className={isLoss ? "text-accent-fit" : "text-rose-400"} />} 
              label="Weight Diff" 
              value={`${isLoss ? "-" : "+"}${weightDiff}`} 
              unit="kg" 
            />
            <StatPill 
              icon={<Trophy size={14} />} 
              label="Total Workouts" 
              value={totalWorkouts.toString()} 
              unit="sessions" 
            />
          </section>

          {/* Weight Trend Chart Card */}
          <section className="px-5">
            <Card>
              <div className="flex items-center justify-between mb-2">
                <div>
                  <p className="text-xs text-foreground/50 font-semibold">Weight trend</p>
                  <p className="text-xl font-bold text-foreground mt-0.5">
                    {currentWeight ? currentWeight : "--"} <span className="text-sm text-foreground/40 font-normal">kg</span>
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  {showWeightInput ? (
                    <div className="flex items-center gap-1.5 bg-surface-muted p-1 rounded-full border border-ring-soft/50 shadow-inner">
                      <input 
                        autoFocus
                        type="number" 
                        value={weightInput}
                        onChange={(e) => setWeightInput(e.target.value)}
                        placeholder="72.0"
                        className="w-14 text-center bg-transparent border-0 outline-none text-xs font-bold text-foreground placeholder:text-foreground/30"
                      />
                      <button 
                        onClick={handleLogWeightSubmit}
                        className="w-7 h-7 rounded-full bg-foreground text-background flex items-center justify-center active:scale-95 transition-all"
                      >
                        <Plus size={14} />
                      </button>
                    </div>
                  ) : (
                    <button 
                      onClick={() => setShowWeightInput(true)}
                      className="text-[10px] bg-foreground/5 hover:bg-foreground/10 text-foreground/50 font-bold px-3 py-1.5 rounded-full transition-all inline-flex items-center gap-1.5"
                    >
                      <Plus size={10} /> Log Weight
                    </button>
                  )}
                </div>
              </div>
              <WeightChart trend={weightTrend} />
            </Card>
          </section>

          {/* Workout consistency grid */}
          <section className="px-5">
            <Card>
              <h3 className="text-sm font-bold text-foreground mb-3">Workout consistency</h3>
              <ConsistencyGrid grid={consistencyGrid} />
              <div className="flex items-center justify-between mt-3 text-[11px] text-foreground/50 font-bold">
                <span>30 days ago</span>
                <span>Today</span>
              </div>
            </Card>
          </section>

          {/* Overall summaries */}
          <section className="px-5 grid grid-cols-2 gap-3.5">
            <Card>
              <p className="text-xs text-foreground/50 font-semibold uppercase tracking-wider">Total workouts</p>
              <p className="text-2xl font-bold text-foreground mt-1">{totalWorkouts}</p>
            </Card>
            <Card>
              <p className="text-xs text-foreground/50 font-semibold uppercase tracking-wider">Avg. calories</p>
              <p className="text-2xl font-bold text-foreground mt-1">{avgCalories}</p>
            </Card>
          </section>
        </>
      )}
    </div>
  );
}
