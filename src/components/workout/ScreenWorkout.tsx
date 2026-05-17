import React, { useState, useEffect } from "react";
import { 
  Dumbbell, 
  Clock, 
  Timer, 
  Minus, 
  Plus, 
  Play, 
  CalendarX, 
  Check, 
  ChevronDown, 
  ChevronUp, 
  History, 
  Flame, 
  Trophy, 
  Sparkles,
  AlertCircle,
  PlusCircle,
  RefreshCw,
  Award
} from "lucide-react";
import { Card } from "../shared/Card";
import { ScreenHeader } from "../shared/ScreenHeader";
import { Exercise } from "@/types/aurafit";

interface ScreenWorkoutProps {
  exercises?: Exercise[];
  toggleExercise?: (index: number) => void;
  saveCompletedWorkout?: (data: {
    name: string;
    durationMinutes: number;
    difficulty: string;
    exercises: { name: string; setsCount: number; done: boolean }[];
  }) => Promise<void>;
  workoutHistory?: any[];
  profile?: any;
}

interface LoggedSet {
  weight: number;
  reps: number;
  completed: boolean;
}

export function ScreenWorkout({
  exercises = [],
  toggleExercise,
  saveCompletedWorkout,
  workoutHistory = [],
  profile,
}: ScreenWorkoutProps) {
  // Navigation / View Tabs: "active" | "history"
  const [viewTab, setViewTab] = useState<"active" | "history">("active");

  // Timer States
  const [timerVal, setTimerVal] = useState<number>(60); 
  const [timerRunning, setTimerRunning] = useState<boolean>(false);
  const [timerMax, setTimerMax] = useState<number>(60);

  // Accordion Expanded States for Exercise logging
  const [expandedIndex, setExpandedIndex] = useState<number | null>(null);

  // Completion modal state
  const [showCompletionModal, setShowCompletionModal] = useState<boolean>(false);
  const [duration, setDuration] = useState<number>(35); // simulated default workout minutes
  const [saving, setSaving] = useState<boolean>(false);

  // Sets logging tracking state
  const [exerciseLogs, setExerciseLogs] = useState<{ [key: number]: LoggedSet[] }>({});

  // Helper to parse default set count and reps from string
  const parseSetsString = (setsStr: string) => {
    const clean = setsStr.toLowerCase().replace(/×/g, "x");
    const parts = clean.split("x");
    const count = parseInt(parts[0]) || 3;
    let reps = 10;
    let isSeconds = false;
    
    if (parts[1]) {
      if (parts[1].includes("s")) {
        reps = parseInt(parts[1].replace("s", "")) || 40;
        isSeconds = true;
      } else {
        reps = parseInt(parts[1]) || 10;
      }
    }
    
    return { count, reps, isSeconds };
  };

  // Initialize Sets logs if not already set
  useEffect(() => {
    if (exercises.length > 0) {
      const logs: { [key: number]: LoggedSet[] } = {};
      exercises.forEach((ex, idx) => {
        const { count, reps } = parseSetsString(ex.sets);
        logs[idx] = Array.from({ length: count }, () => ({
          weight: ex.name.includes("Squats") || ex.name.includes("Pushups") || ex.name.includes("Plank") ? 0 : 20,
          reps: reps,
          completed: false,
        }));
      });
      setExerciseLogs(logs);
    }
  }, [exercises]);

  // Timer Tick implementation
  useEffect(() => {
    let interval: any = null;
    if (timerRunning && timerVal > 0) {
      interval = setInterval(() => {
        setTimerVal((t) => t - 1);
      }, 1000);
    } else if (timerVal === 0 && timerRunning) {
      setTimerRunning(false);
      // Optional: soft wellness chime triggers here
    }
    return () => clearInterval(interval);
  }, [timerRunning, timerVal]);

  const handleStartTimer = (seconds: number) => {
    setTimerVal(seconds);
    setTimerMax(seconds);
    setTimerRunning(true);
  };

  const handleToggleSet = (exIndex: number, setIndex: number) => {
    if (!exerciseLogs[exIndex]) return;

    const updatedSets = [...exerciseLogs[exIndex]];
    updatedSets[setIndex].completed = !updatedSets[setIndex].completed;
    
    // Update local state
    setExerciseLogs((prev) => ({
      ...prev,
      [exIndex]: updatedSets,
    }));

    // Trigger Rest Timer automatically if set is marked complete
    if (updatedSets[setIndex].completed) {
      const exRest = exercises[exIndex].rest;
      const restSeconds = parseInt(exRest) || 60;
      handleStartTimer(restSeconds);
    }

    // Determine if ALL sets for this exercise are now done
    const allDone = updatedSets.every((s) => s.completed);
    const exerciseIsDone = exercises[exIndex].done;

    if (allDone && !exerciseIsDone) {
      // Automatically check off the exercise
      toggleExercise?.(exIndex);
    } else if (!allDone && exerciseIsDone) {
      // Uncheck exercise
      toggleExercise?.(exIndex);
    }
  };

  const handleUpdateSetWeight = (exIndex: number, setIndex: number, weight: number) => {
    if (!exerciseLogs[exIndex]) return;
    const updatedSets = [...exerciseLogs[exIndex]];
    updatedSets[setIndex].weight = weight;
    setExerciseLogs((prev) => ({ ...prev, [exIndex]: updatedSets }));
  };

  const handleUpdateSetReps = (exIndex: number, setIndex: number, reps: number) => {
    if (!exerciseLogs[exIndex]) return;
    const updatedSets = [...exerciseLogs[exIndex]];
    updatedSets[setIndex].reps = reps;
    setExerciseLogs((prev) => ({ ...prev, [exIndex]: updatedSets }));
  };

  const handleAddSet = (exIndex: number) => {
    if (!exerciseLogs[exIndex]) return;
    const currentSets = exerciseLogs[exIndex];
    const lastSet = currentSets[currentSets.length - 1] || { weight: 20, reps: 10 };
    
    setExerciseLogs((prev) => ({
      ...prev,
      [exIndex]: [
        ...currentSets,
        { weight: lastSet.weight, reps: lastSet.reps, completed: false }
      ],
    }));
  };

  const handleCompleteWorkoutTrigger = async () => {
    setSaving(true);
    try {
      const workoutName = profile?.gym_home_preference === "Home" ? "Home Bodyweight Flow" : "Upper Body Gym Strength";
      const difficulty = profile?.workout_experience || "Intermediate";

      const exerciseResults = exercises.map((ex, idx) => ({
        name: ex.name,
        setsCount: exerciseLogs[idx]?.length || 3,
        done: ex.done,
      }));

      if (saveCompletedWorkout) {
        await saveCompletedWorkout({
          name: workoutName,
          durationMinutes: duration,
          difficulty: difficulty,
          exercises: exerciseResults,
        });
      }
      setShowCompletionModal(false);
      setViewTab("history"); // Immediately reward user by redirecting to their beautiful completed history screen!
    } catch (e) {
      console.error(e);
    } finally {
      setSaving(false);
    }
  };

  const formatTime = (seconds: number) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m.toString().padStart(2, "0")}:${s.toString().padStart(2, "0")}`;
  };

  const doneCount = exercises.filter((e) => e.done).length;
  const pct = exercises.length > 0 ? (doneCount / exercises.length) * 100 : 0;

  return (
    <div className="flex flex-col gap-4.5">
      {/* Header and Toggle Navigation */}
      <div className="flex items-center justify-between pr-5">
        <ScreenHeader 
          subtitle={viewTab === "active" ? "Active Log · 35 min" : "Training History"} 
          title={viewTab === "active" ? (profile?.gym_home_preference === "Home" ? "Home Bodyweight Flow" : "Upper Body Gym Strength") : "My History"} 
        />
        {/* Toggle between Active Session and Completed History */}
        <button 
          onClick={() => setViewTab(viewTab === "active" ? "history" : "active")}
          className="text-xs bg-foreground/5 hover:bg-foreground/10 text-foreground/75 font-semibold px-3 py-1.5 rounded-full transition-all inline-flex items-center gap-1 active:scale-95 cursor-pointer shadow-sm"
        >
          {viewTab === "active" ? (
            <>
              <History size={13} />
              <span>History</span>
            </>
          ) : (
            <>
              <Dumbbell size={13} />
              <span>Active</span>
            </>
          )}
        </button>
      </div>

      {/* ─────────────────────────────────────────────────────────────
          1. ACTIVE SESSION VIEW
         ───────────────────────────────────────────────────────────── */}
      {viewTab === "active" && (
        <>
          {exercises.length === 0 ? (
            /* Immersive Empty State */
            <section className="px-5 py-8 flex flex-col items-center justify-center text-center">
              <div className="w-16 h-16 rounded-full bg-accent-fit/10 flex items-center justify-center text-accent-fit mb-5">
                <CalendarX size={28} />
              </div>
              <h3 className="text-lg font-bold text-foreground mb-1.5">No active plans today</h3>
              <p className="text-sm text-foreground/50 max-w-[280px] leading-relaxed mb-6 font-medium">
                Seeding a personalized 12-week schedule takes just minutes! Open onboarding or add customized logs.
              </p>
            </section>
          ) : (
            <>
              {/* Progress Summary Card */}
              <section className="px-5">
                <Card>
                  <div className="flex items-center justify-between mb-3.5">
                    <div>
                      <p className="text-xs text-foreground/50 font-semibold">Workout progress</p>
                      <p className="text-lg font-bold text-foreground mt-0.5">
                        {doneCount} of {exercises.length} Exercises Done
                      </p>
                    </div>
                    <div className="flex items-center gap-1.5 text-foreground/60 text-sm font-semibold">
                      <Clock size={14} /> Today
                    </div>
                  </div>
                  <div className="h-2 rounded-full bg-ring-soft/50 overflow-hidden">
                    <div
                      className="h-full bg-accent-fit rounded-full transition-all duration-500"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </Card>
              </section>

              {/* Rest Timer Panel (ticks down beautifully!) */}
              <section className="px-5">
                <Card className="flex items-center justify-between transition-all border border-ring-soft/50 shadow-sm relative overflow-hidden">
                  {timerRunning && (
                    <div 
                      className="absolute bottom-0 left-0 h-1 bg-accent-fit/30 transition-all duration-1000"
                      style={{ width: `${(timerVal / timerMax) * 100}%` }}
                    />
                  )}
                  <div className="flex items-center gap-3.5">
                    <div className={`w-11 h-11 rounded-2xl flex items-center justify-center text-foreground transition-all duration-300 ${timerRunning ? "bg-accent-fit/10 text-accent-fit animate-pulse" : "bg-surface-muted"}`}>
                      <Timer size={18} />
                    </div>
                    <div>
                      <p className="text-xs text-foreground/50 font-semibold">Rest timer</p>
                      <p className="text-lg font-bold text-foreground tabular-nums flex items-center gap-1.5">
                        {formatTime(timerVal)}
                        {!timerRunning && timerVal > 0 && (
                          <span className="text-[10px] text-foreground/35 uppercase font-bold tracking-wider">Paused</span>
                        )}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <button 
                      onClick={() => setTimerVal(Math.max(timerVal - 15, 0))}
                      className="w-9 h-9 rounded-full border border-ring-soft/30 flex items-center justify-center text-foreground/60 hover:bg-surface-muted transition-all active:scale-90"
                    >
                      <Minus size={14} />
                    </button>
                    
                    <button 
                      onClick={() => setTimerRunning(!timerRunning)}
                      className={`h-9 px-3.5 rounded-full text-xs font-bold transition-all inline-flex items-center justify-center border active:scale-95 ${
                        timerRunning 
                          ? "bg-foreground text-background border-foreground" 
                          : "bg-accent-fit text-accent-fit-foreground border-accent-fit"
                      }`}
                    >
                      {timerRunning ? "Pause" : "Start"}
                    </button>

                    <button 
                      onClick={() => setTimerVal(timerVal + 15)}
                      className="w-9 h-9 rounded-full border border-ring-soft/30 flex items-center justify-center text-foreground/60 hover:bg-surface-muted transition-all active:scale-90"
                    >
                      <Plus size={14} />
                    </button>
                  </div>
                </Card>
              </section>

              {/* Detailed Sets/Reps Logging Exercise Accordion List */}
              <section className="px-5 flex flex-col gap-3">
                {exercises.map((ex, idx) => {
                  const isExpanded = expandedIndex === idx;
                  const setsList = exerciseLogs[idx] || [];
                  const completedSetsCount = setsList.filter((s) => s.completed).length;

                  return (
                    <div 
                      key={idx}
                      className={`border rounded-3xl transition-all duration-300 overflow-hidden ${
                        ex.done 
                          ? "bg-surface-muted/30 border-transparent opacity-75" 
                          : "bg-surface border-ring-soft/40 shadow-sm"
                      }`}
                    >
                      {/* Exercise Card Header */}
                      <div 
                        onClick={() => setExpandedIndex(isExpanded ? null : idx)}
                        className="flex items-center justify-between p-4.5 cursor-pointer select-none"
                      >
                        <div className="flex items-center gap-3.5">
                          <div
                            className={`w-9 h-9 rounded-xl flex items-center justify-center text-sm font-bold transition-all duration-300 ${
                              ex.done
                                ? "bg-accent-fit text-accent-fit-foreground shadow-sm"
                                : "bg-surface-muted text-foreground/60 border border-ring-soft/20"
                            }`}
                          >
                            {ex.done ? <Check size={16} /> : idx + 1}
                          </div>
                          <div>
                            <p className={`text-[15px] font-bold text-foreground transition-all ${ex.done ? "line-through text-foreground/40 font-semibold" : ""}`}>
                              {ex.name}
                            </p>
                            <p className="text-[11px] text-foreground/45 font-semibold mt-0.5">
                              {setsList.length} sets · rest {ex.rest}
                              {completedSetsCount > 0 && !ex.done && (
                                <span className="text-accent-fit ml-1.5 font-bold">
                                  ({completedSetsCount}/{setsList.length} logged)
                                </span>
                              )}
                            </p>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <Dumbbell size={15} className={ex.done ? "text-accent-fit" : "text-foreground/20"} />
                          {isExpanded ? <ChevronUp size={16} className="text-foreground/40" /> : <ChevronDown size={16} className="text-foreground/40" />}
                        </div>
                      </div>

                      {/* Expanded Sets & Reps Table Panel */}
                      {isExpanded && (
                        <div className="px-4.5 pb-4.5 pt-1.5 border-t border-ring-soft/10 bg-surface-muted/10 animate-slide-down">
                          <div className="flex flex-col gap-2">
                            {/* Table Header */}
                            <div className="grid grid-cols-4 text-[10px] font-bold text-foreground/40 uppercase tracking-wider pl-2 pr-2">
                              <span>Set</span>
                              <span>Target</span>
                              <span>Weight (kg)</span>
                              <span className="text-right">Log</span>
                            </div>

                            {/* Set Input Rows */}
                            {setsList.map((set, sIdx) => (
                              <div 
                                key={sIdx} 
                                className={`grid grid-cols-4 items-center gap-2 py-1.5 px-2 rounded-2xl transition-all ${
                                  set.completed 
                                    ? "bg-accent-fit/5 border border-accent-fit/10" 
                                    : "bg-surface border border-ring-soft/10 shadow-sm"
                                }`}
                              >
                                <span className="text-xs font-bold text-foreground/60 pl-1">
                                  {sIdx + 1}
                                </span>
                                <span className="text-xs font-semibold text-foreground/50">
                                  {parseSetsString(ex.sets).isSeconds ? `${set.reps}s` : `${set.reps} reps`}
                                </span>
                                
                                {/* Weight Input */}
                                <input
                                  type="number"
                                  inputMode="decimal"
                                  value={set.weight === 0 ? "" : set.weight}
                                  placeholder="0"
                                  disabled={set.completed}
                                  onChange={(e) => handleUpdateSetWeight(idx, sIdx, parseFloat(e.target.value) || 0)}
                                  className="w-16 h-8 bg-surface-muted border border-ring-soft/30 rounded-xl text-center text-xs font-bold text-foreground focus:border-accent-fit outline-none"
                                />

                                {/* Complete Checkbox Button */}
                                <div className="flex justify-end">
                                  <button
                                    onClick={() => handleToggleSet(idx, sIdx)}
                                    className={`w-7 h-7 rounded-xl flex items-center justify-center transition-all ${
                                      set.completed 
                                        ? "bg-accent-fit text-accent-fit-foreground shadow-sm" 
                                        : "bg-surface-muted border border-ring-soft/30 text-foreground/40 hover:bg-foreground/5"
                                    }`}
                                  >
                                    <Check size={14} className={set.completed ? "stroke-[3px]" : "stroke-[2px]"} />
                                  </button>
                                </div>
                              </div>
                            ))}

                            {/* Add Set Button */}
                            <button
                              onClick={() => handleAddSet(idx)}
                              className="mt-2 py-2 border border-dashed border-ring-soft/50 rounded-2xl text-[11px] font-bold text-foreground/50 hover:text-foreground/75 hover:bg-surface flex items-center justify-center gap-1 transition-all active:scale-95 cursor-pointer"
                            >
                              <PlusCircle size={13} /> Add Set
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </section>

              {/* Complete Workout Primary Action Button */}
              <div className="px-5 pt-4">
                <button 
                  onClick={() => setShowCompletionModal(true)}
                  className="w-full h-14 rounded-2xl bg-foreground text-background text-base font-bold inline-flex items-center justify-center gap-2 active:scale-[0.98] hover:bg-foreground/90 transition-all duration-300 shadow-md cursor-pointer"
                >
                  <Award size={18} /> Complete Workout
                </button>
              </div>
            </>
          )}
        </>
      )}

      {/* ─────────────────────────────────────────────────────────────
          2. TRAINING HISTORY VIEW
         ───────────────────────────────────────────────────────────── */}
      {viewTab === "history" && (
        <section className="px-5 flex flex-col gap-4">
          <div className="p-4 bg-accent-fit/5 border border-accent-fit/10 rounded-3xl flex items-center gap-3.5 shadow-sm">
            <div className="w-10 h-10 rounded-2xl bg-accent-fit/10 text-accent-fit flex items-center justify-center">
              <Flame size={18} />
            </div>
            <div>
              <p className="text-xs text-foreground/40 font-bold uppercase tracking-wider">Workout streak</p>
              <p className="text-lg font-extrabold text-foreground mt-0.5">
                {(profile?.streak_count || 12)} Days Active
              </p>
            </div>
          </div>

          {workoutHistory.length === 0 ? (
            <div className="text-center py-10">
              <History size={36} className="mx-auto text-foreground/20 mb-3" />
              <p className="text-sm font-semibold text-foreground/60">No completed workouts yet.</p>
              <p className="text-xs text-foreground/40 mt-1">Complete your active session to write records!</p>
            </div>
          ) : (
            <div className="flex flex-col gap-3">
              {workoutHistory.map((item, index) => (
                <Card key={index} className="border border-ring-soft/30">
                  <div className="flex justify-between items-start mb-2.5">
                    <div>
                      <h4 className="text-sm font-bold text-foreground">{item.name}</h4>
                      <p className="text-[11px] text-foreground/40 font-semibold mt-0.5">
                        Logged on {new Date(item.logged_date).toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" })}
                      </p>
                    </div>
                    <span className="text-[10px] bg-accent-fit/10 text-accent-fit-foreground px-2 py-0.5 rounded-full font-bold uppercase">
                      {item.difficulty}
                    </span>
                  </div>

                  <div className="flex items-center gap-3.5 mb-3.5 text-xs font-semibold text-foreground/60">
                    <span className="inline-flex items-center gap-1">
                      <Clock size={13} /> {item.durationMinutes} min
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Dumbbell size={13} /> {item.exercises?.length || 3} exercises
                    </span>
                  </div>

                  <div className="flex flex-wrap gap-1.5 border-t border-ring-soft/10 pt-2.5">
                    {item.exercises?.map((e: any, exIdx: number) => (
                      <span 
                        key={exIdx} 
                        className="text-[10px] bg-surface-muted text-foreground/50 border border-ring-soft/20 px-2 py-1 rounded-xl font-semibold"
                      >
                        {e.name}
                      </span>
                    ))}
                  </div>
                </Card>
              ))}
            </div>
          )}
        </section>
      )}

      {/* ─────────────────────────────────────────────────────────────
          3. BEAUTIFUL WORKOUT COMPLETION CELEBRATION MODAL
         ───────────────────────────────────────────────────────────── */}
      {showCompletionModal && (
        <div className="fixed inset-0 z-50 bg-foreground/20 backdrop-blur-sm flex items-center justify-center p-5">
          <Card className="w-full max-w-[360px] !p-6 flex flex-col items-center text-center shadow-2xl bg-background border border-ring-soft animate-scale-up">
            <div className="w-16 h-16 rounded-full bg-accent-fit/10 text-accent-fit flex items-center justify-center mb-4.5 animate-bounce">
              <Trophy size={32} />
            </div>

            <h3 className="text-xl font-bold tracking-tight text-foreground">Workout Completed!</h3>
            <p className="text-xs font-semibold text-foreground/45 max-w-[240px] mt-1.5">
              Incredible work! You are building habits that protect your energy and longevity.
            </p>

            {/* Simulated Active Duration slider */}
            <div className="w-full mt-5 px-1.5 flex flex-col gap-2">
              <div className="flex justify-between items-center text-[11px] font-bold text-foreground/50">
                <span>Workout Duration</span>
                <span className="text-accent-fit">{duration} minutes</span>
              </div>
              <input
                type="range"
                min="10"
                max="90"
                value={duration}
                onChange={(e) => setDuration(parseInt(e.target.value))}
                className="w-full accent-accent-fit h-1 bg-ring-soft/30 rounded-full outline-none cursor-pointer"
              />
            </div>

            {/* Short Summary Grid */}
            <div className="grid grid-cols-2 gap-2.5 w-full mt-5">
              <div className="p-3 bg-surface-muted rounded-2xl text-center border border-ring-soft/20">
                <span className="text-[10px] font-bold uppercase tracking-wider text-foreground/40">Exercises</span>
                <p className="text-base font-extrabold text-foreground mt-0.5">{exercises.length}</p>
              </div>
              <div className="p-3 bg-surface-muted rounded-2xl text-center border border-ring-soft/20">
                <span className="text-[10px] font-bold uppercase tracking-wider text-foreground/40">New Streak</span>
                <p className="text-base font-extrabold text-foreground mt-0.5">{(profile?.streak_count || 12) + 1} Days</p>
              </div>
            </div>

            {/* Actions */}
            <div className="flex flex-col gap-2.5 w-full mt-6">
              <button
                disabled={saving}
                onClick={handleCompleteWorkoutTrigger}
                className="w-full h-12 bg-foreground text-background rounded-2xl font-bold text-sm inline-flex items-center justify-center gap-1.5 transition-all active:scale-95 disabled:opacity-50 cursor-pointer shadow-md"
              >
                {saving ? (
                  <>
                    <RefreshCw size={14} className="animate-spin" />
                    <span>Saving Habits...</span>
                  </>
                ) : (
                  <>
                    <Sparkles size={14} />
                    <span>Save completed log</span>
                  </>
                )}
              </button>

              <button
                disabled={saving}
                onClick={() => setShowCompletionModal(false)}
                className="w-full h-11 bg-surface-muted text-foreground/70 rounded-2xl font-bold text-xs hover:bg-surface-muted/80 transition-all active:scale-95 cursor-pointer"
              >
                Go back
              </button>
            </div>
          </Card>
        </div>
      )}
    </div>
  );
}
