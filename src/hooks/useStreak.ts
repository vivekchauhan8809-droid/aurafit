import { useState, useEffect } from "react";
import { supabase, isSupabaseConfigured } from "@/lib/supabase";
import { triggerCelebration } from "@/lib/celebrations";

export interface StreakState {
  streak_count: number;
  last_active_date: string | null;
  longest_streak: number;
}

export function useStreak(userId?: string) {
  const [streak, setStreak] = useState<StreakState>({
    streak_count: 0,
    last_active_date: null,
    longest_streak: 0,
  });
  const [loading, setLoading] = useState(true);
  const [milestoneMessage, setMilestoneMessage] = useState<string | null>(null);

  useEffect(() => {
    if (!userId) {
      setLoading(false);
      return;
    }

    async function loadAndSyncStreak() {
      try {
        let currentStreak = 0;
        let lastActive: string | null = null;
        let maxStreak = 0;

        if (isSupabaseConfigured() && userId !== "00000000-0000-0000-0000-000000000000") {
          const { data, error } = await supabase
            .from("profiles")
            .select("streak_count, last_active_date, longest_streak")
            .eq("id", userId)
            .single();

          if (!error && data) {
            currentStreak = data.streak_count || 0;
            lastActive = data.last_active_date;
            maxStreak = data.longest_streak || 0;
          }
        } else {
          // Local fallback
          currentStreak = Number(localStorage.getItem("aurafit_streak_count") || "0");
          lastActive = localStorage.getItem("aurafit_last_active_date");
          maxStreak = Number(localStorage.getItem("aurafit_longest_streak") || "0");
        }

        const now = new Date();
        const todayStr = now.toISOString().split("T")[0]; // Timezone safe comparison YYYY-MM-DD

        let updatedStreak = currentStreak;
        let updatedLongest = maxStreak;
        let triggeredPB = false;
        let triggeredMilestone = false;

        if (!lastActive) {
          // First active login
          updatedStreak = 1;
          updatedLongest = Math.max(updatedLongest, 1);
          triggerCelebration("daily_login");
        } else {
          const lastDate = new Date(lastActive);
          const diffTime = Math.abs(now.getTime() - lastDate.getTime());
          const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

          if (lastActive === todayStr) {
            // Already logged in today - do nothing to prevent multiple increments
          } else if (diffDays <= 1) {
            // Consecutive day login -> Increment streak
            updatedStreak += 1;
            if (updatedStreak > updatedLongest) {
              updatedLongest = updatedStreak;
              triggeredPB = true;
            }
            
            // Milestone checks
            const milestones = [3, 7, 14, 30, 60];
            if (milestones.includes(updatedStreak)) {
              triggeredMilestone = true;
              setMilestoneMessage(`Incredible! You reached a ${updatedStreak}-day streak milestone! 🔥`);
            } else {
              triggerCelebration("daily_login");
            }
          } else {
            // Skipped a day -> Reset streak
            updatedStreak = 1;
          }
        }

        // Save back
        const updatePayload = {
          streak_count: updatedStreak,
          last_active_date: todayStr,
          longest_streak: updatedLongest,
        };

        if (isSupabaseConfigured() && userId !== "00000000-0000-0000-0000-000000000000") {
          await supabase.from("profiles").update(updatePayload).eq("id", userId);
        }

        // Always save to localStorage for robust offline caches
        localStorage.setItem("aurafit_streak_count", String(updatedStreak));
        localStorage.setItem("aurafit_last_active_date", todayStr);
        localStorage.setItem("aurafit_longest_streak", String(updatedLongest));

        setStreak(updatePayload);

        // Triggers
        if (triggeredPB) {
          triggerCelebration("personal_best_streak");
        } else if (triggeredMilestone) {
          triggerCelebration("streak_milestone");
        }

      } catch (err) {
        console.error("Error updating streak system:", err);
      } finally {
        setLoading(false);
      }
    }

    loadAndSyncStreak();
  }, [userId]);

  return {
    ...streak,
    loading,
    milestoneMessage,
    clearMilestone: () => setMilestoneMessage(null),
  };
}
