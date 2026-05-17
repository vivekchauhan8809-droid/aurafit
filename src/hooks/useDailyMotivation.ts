import { useState, useEffect } from "react";
import { supabase, isSupabaseConfigured } from "@/lib/supabase";

export interface Motivation {
  id: string | number;
  text: string;
  category: "fitness" | "discipline" | "mindset" | "health";
}

const PRESET_MOTIVATIONS: Motivation[] = [
  { id: 1, text: "Your aura is defined by your consistency, not your speed.", category: "discipline" },
  { id: 2, text: "Focus on the execution. The results will chase you.", category: "mindset" },
  { id: 3, text: "Your future self is either thanking you or blaming you. Act accordingly.", category: "fitness" },
  { id: 4, text: "Discipline is choosing between what you want now and what you want most.", category: "discipline" },
  { id: 5, text: "Do not wait for motivation. Cultivate habits that perform without it.", category: "mindset" },
  { id: 6, text: "Hydration, deep sleep, and constant activity build an unbreakable foundation.", category: "health" },
];

export function useDailyMotivation(userId?: string) {
  const [motivation, setMotivation] = useState<Motivation | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadDailyMotivation() {
      try {
        const now = new Date();
        const todayStr = now.toISOString().split("T")[0]; // YYYY-MM-DD format

        const savedDate = localStorage.getItem("aurafit_motivation_date");
        const savedText = localStorage.getItem("aurafit_motivation_text");
        const savedCategory = localStorage.getItem("aurafit_motivation_category");

        if (savedDate === todayStr && savedText) {
          // Keep motivation same throughout the day
          setMotivation({
            id: "saved",
            text: savedText,
            category: (savedCategory as any) || "mindset",
          });
          setLoading(false);
          return;
        }

        let selected: Motivation;

        // Try fetching from database if configured
        if (isSupabaseConfigured() && userId && userId !== "00000000-0000-0000-0000-000000000000") {
          const { data, error } = await supabase
            .from("motivations")
            .select("id, text, category");

          if (!error && data && data.length > 0) {
            // Select daily based on hash of the date
            const dayHash = now.getDate() + now.getMonth() + now.getFullYear();
            const index = dayHash % data.length;
            selected = data[index];
          } else {
            // Fallback to presets
            const dayHash = now.getDate() + now.getMonth() + now.getFullYear();
            const index = dayHash % PRESET_MOTIVATIONS.length;
            selected = PRESET_MOTIVATIONS[index];
          }
        } else {
          // Offline preset determination
          const dayHash = now.getDate() + now.getMonth() + now.getFullYear();
          const index = dayHash % PRESET_MOTIVATIONS.length;
          selected = PRESET_MOTIVATIONS[index];
        }

        // Cache locally
        localStorage.setItem("aurafit_motivation_date", todayStr);
        localStorage.setItem("aurafit_motivation_text", selected.text);
        localStorage.setItem("aurafit_motivation_category", selected.category);

        // Also track in DB last_motivation_date if possible
        if (isSupabaseConfigured() && userId && userId !== "00000000-0000-0000-0000-000000000000") {
          await supabase
            .from("profiles")
            .update({ last_motivation_date: todayStr })
            .eq("id", userId);
        }

        setMotivation(selected);
      } catch (err) {
        console.error("Daily motivation selection failed:", err);
        // Resilient default fallback
        setMotivation(PRESET_MOTIVATIONS[0]);
      } finally {
        setLoading(false);
      }
    }

    loadDailyMotivation();
  }, [userId]);

  return {
    motivation,
    loading,
  };
}
