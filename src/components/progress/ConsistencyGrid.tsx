import React from "react";

export function ConsistencyGrid({ grid = [] }: { grid?: number[] }) {
  // If grid is empty or less than 30, fill with 0s for a 30-day view
  const cells = grid.length >= 30 ? grid.slice(-30) : [...Array(30 - grid.length).fill(0), ...grid];
  
  return (
    <div className="grid grid-cols-10 gap-2 mt-2">
      {cells.map((c, i) => (
        <div
          key={i}
          className={`aspect-square rounded-md transition-all duration-500 hover:scale-110 cursor-pointer ${
            c ? "bg-accent-fit shadow-sm" : "bg-ring-soft/50"
          }`}
          style={c ? { opacity: 0.5 + (i % 5) * 0.1 } : undefined}
          title={c ? "Workout completed" : "Rest day"}
        />
      ))}
    </div>
  );
}
