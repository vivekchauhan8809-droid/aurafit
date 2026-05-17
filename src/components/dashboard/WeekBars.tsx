import React from "react";

export function WeekBars({ history = [] }: { history?: any[] }) {
  // Generate the last 7 days
  const today = new Date();
  const days = Array.from({ length: 7 }).map((_, i) => {
    const d = new Date(today);
    d.setDate(d.getDate() - (6 - i));
    const dayStr = d.toISOString().split("T")[0];
    
    // Check if there was a completed workout on this date in history
    const hasWorkout = history.some((w: any) => w.logged_date === dayStr && w.completed !== false);
    
    // For visual consistency, 1 means done, 0 means not done. 
    // We'll give it a baseline of 0.1 so the bar is slightly visible even when 0.
    const v = hasWorkout ? 1.0 : 0.1;
    
    // Label format: "M", "T", "W"
    const label = d.toLocaleDateString("en-US", { weekday: "narrow" });
    
    return { d: label, v };
  });
  
  return (
    <div className="flex items-end justify-between gap-2.5 h-28 px-1">
      {days.map((day, i) => (
        <div key={i} className="flex-1 flex flex-col items-center gap-2">
          <div className="w-full rounded-md bg-ring-soft/30 overflow-hidden flex items-end h-full">
            <div
              className={`w-full rounded-md transition-all duration-700 ease-out hover:brightness-95 cursor-pointer ${day.v > 0.1 ? 'bg-accent-fit' : 'bg-foreground/10'}`}
              style={{ height: `${day.v * 100}%` }}
              title={day.v > 0.1 ? "Workout completed" : "Rest day"}
            />
          </div>
          <span className="text-[10px] text-foreground/50 font-semibold">{day.d}</span>
        </div>
      ))}
    </div>
  );
}
