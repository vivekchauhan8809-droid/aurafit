import { supabase, isSupabaseConfigured } from "./supabase";
import { Exercise, Meal } from "@/types/aurafit";

// Default Fallback Empty Profile (for completely new users)
const MOCK_PROFILE = {
  username: "",
  display_name: "New User",
  streak_count: 0,
  age: 0,
  height: 0,
  weight: 0,
  goal: "",
  diet_preference: "",
  workout_experience: "",
  workout_days: 0,
  gym_home_preference: "",
  has_onboarded: false, 
};

const MOCK_GOALS = {
  target_calories: 2200,
  target_protein: 120,
  target_carbs: 280,
  target_fat: 70,
  target_water: 3.0,
};

const MOCK_WORKOUTS: any[] = [];

const MOCK_MEALS: Meal[] = [];

const MOCK_PROGRESS = {
  weight_trend: [],
  consistency_grid: Array(30).fill(0),
  total_workouts: 0,
  avg_calories: 0,
};

const MOCK_CHAT: any[] = [];

const MOCK_USER_ID = "00000000-0000-0000-0000-000000000000";

export const aurafitService = {
  // 1. User Profiles & Goals
  async getProfile(userId: string) {
    // Persistent Local Storage Check
    const saved = localStorage.getItem(`aurafit_profile_${userId}`);
    if (saved) return JSON.parse(saved);

    const fallbackName = localStorage.getItem("aurafit_username") || "AuraFit User";

    if (!isSupabaseConfigured()) {
      return { ...MOCK_PROFILE, display_name: fallbackName };
    }

    try {
      const { data: sessionData } = await supabase.auth.getSession();
      const activeId = sessionData?.session?.user?.id || userId;

      const { data, error } = await supabase
        .from("profiles")
        .select("*")
        .eq("id", activeId)
        .single();

      if (error) throw error;
      return data;
    } catch (e) {
      console.warn("Failed fetching Supabase profile, using fallback:", e);
      return { ...MOCK_PROFILE };
    }
  },

  async getGoals(userId: string) {
    const saved = localStorage.getItem(`aurafit_goals_${userId}`);
    if (saved) return JSON.parse(saved);

    if (!isSupabaseConfigured()) {
      return MOCK_GOALS;
    }

    try {
      const { data: sessionData } = await supabase.auth.getSession();
      const activeId = sessionData?.session?.user?.id || userId;

      const { data, error } = await supabase
        .from("goals")
        .select("*")
        .eq("user_id", activeId)
        .single();

      if (error) throw error;
      return data;
    } catch (e) {
      console.warn("Failed fetching Supabase goals, using fallback:", e);
      return MOCK_GOALS;
    }
  },

  async updateGoals(userId: string, goals: Partial<typeof MOCK_GOALS>) {
    const saved = localStorage.getItem(`aurafit_goals_${userId}`);
    const current = saved ? JSON.parse(saved) : MOCK_GOALS;
    const updated = { ...current, ...goals };
    localStorage.setItem(`aurafit_goals_${userId}`, JSON.stringify(updated));

    if (!isSupabaseConfigured()) return true;

    try {
      const { data: sessionData } = await supabase.auth.getSession();
      const activeId = sessionData?.session?.user?.id || userId;

      const { error } = await supabase
        .from("goals")
        .update(goals)
        .eq("user_id", activeId);

      if (error) throw error;
      return true;
    } catch (e) {
      console.error("Failed to update goals in Supabase:", e);
      return false;
    }
  },

  // Premium Subscription Management
  async getSubscriptionStatus(userId: string) {
    const saved = localStorage.getItem(`aurafit_subscription_${userId}`);
    if (saved) return JSON.parse(saved);

    if (!isSupabaseConfigured()) {
      return { plan: "Free", isActive: true };
    }

    try {
      const { data: sessionData } = await supabase.auth.getSession();
      const activeId = sessionData?.session?.user?.id || userId;

      const { data, error } = await supabase
        .from("subscriptions")
        .select("*")
        .eq("user_id", activeId)
        .single();

      if (error && error.code !== 'PGRST116') throw error; // Ignore not found
      return data || { plan: "Free", isActive: true };
    } catch (e) {
      console.warn("Failed fetching subscription:", e);
      return { plan: "Free", isActive: true };
    }
  },

  async updateSubscription(userId: string, plan: string, transactionId: string) {
    const subData = {
      plan,
      isActive: true,
      transactionId,
      updatedAt: new Date().toISOString()
    };
    localStorage.setItem(`aurafit_subscription_${userId}`, JSON.stringify(subData));

    if (!isSupabaseConfigured()) return true;

    try {
      const { data: sessionData } = await supabase.auth.getSession();
      const activeId = sessionData?.session?.user?.id || userId;

      const { error } = await supabase
        .from("subscriptions")
        .upsert({
          user_id: activeId,
          plan,
          status: "active",
          transaction_id: transactionId,
          created_at: new Date().toISOString()
        });

      if (error) throw error;
      return true;
    } catch (e) {
      console.error("Failed updating subscription:", e);
      return false;
    }
  },

  // 2. Onboarding Save & Personalization Flow (Highly robust fallback implementation)
  async saveOnboardingData(userId: string, data: {
    age: number;
    height: number;
    weight: number;
    goal: string;
    diet_preference: string;
    workout_experience: string;
    workout_days: number;
    gym_home_preference: string;
  }) {
    // 1. Calculations for customized daily targets based on onboarding data
    const weight = data.weight;
    let target_calories = 2000;
    let target_protein = 120;
    let target_carbs = 240;
    let target_fat = 65;

    if (data.goal === "Lose Weight") {
      target_calories = Math.round(weight * 24);
      target_protein = Math.round(weight * 1.6);
      target_carbs = Math.round(weight * 2.5);
      target_fat = Math.round(weight * 0.8);
    } else if (data.goal === "Build Muscle") {
      target_calories = Math.round(weight * 32);
      target_protein = Math.round(weight * 2.0);
      target_carbs = Math.round(weight * 3.8);
      target_fat = Math.round(weight * 1.0);
    } else { // Stay Fit / Improve Health
      target_calories = Math.round(weight * 28);
      target_protein = Math.round(weight * 1.5);
      target_carbs = Math.round(weight * 3.0);
      target_fat = Math.round(weight * 0.9);
    }

    const target_water = Math.round((weight * 0.04) * 10) / 10; // 40ml per kg weight

    const targetGoals = {
      target_calories,
      target_protein,
      target_carbs,
      target_fat,
      target_water,
    };

    // 2. Personalize default workout recommendations based on gym/home preference
    let workoutsList = [];
    if (data.gym_home_preference === "Home") {
      workoutsList = [
        { name: "Bodyweight Squats", sets: "4 × 15", rest: "60s", done: false },
        { name: "Pushups (Knee/Regular)", sets: "3 × 10", rest: "60s", done: false },
        { name: "Plank Hold", sets: "3 × 40s", rest: "45s", done: false },
        { name: "Glute Bridges", sets: "3 × 15", rest: "60s", done: false },
        { name: "Bird-Dogs", sets: "3 × 12", rest: "45s", done: false },
      ];
    } else {
      workoutsList = [
        { name: "Barbell Squats", sets: "4 × 8", rest: "90s", done: false },
        { name: "Dumbbell Chest Press", sets: "4 × 10", rest: "75s", done: false },
        { name: "Lat Pulldown", sets: "3 × 10", rest: "75s", done: false },
        { name: "Dumbbell Shoulder Press", sets: "3 × 12", rest: "60s", done: false },
        { name: "Plank", sets: "3 × 60s", rest: "45s", done: false },
      ];
    }

    // Secure local storage save helper
    const saveToLocalStorage = () => {
      const profile = {
        ...MOCK_PROFILE,
        ...data,
        has_onboarded: true,
        display_name: localStorage.getItem("aurafit_username") || "AuraFit User",
      };
      localStorage.setItem(`aurafit_profile_${userId}`, JSON.stringify(profile));
      localStorage.setItem(`aurafit_goals_${userId}`, JSON.stringify(targetGoals));
      localStorage.setItem(`aurafit_workouts_${userId}`, JSON.stringify(workoutsList));
    };

    if (!isSupabaseConfigured()) {
      saveToLocalStorage();
      return { success: true };
    }

    try {
      // Check authenticated user
      const { data: sessionData } = await supabase.auth.getSession();
      const currentUserId = sessionData?.session?.user?.id;

      // If user isn't authenticated yet (Sandbox/dev), gracefully save to localStorage and succeed!
      if (!currentUserId || userId === MOCK_USER_ID) {
        console.warn("No active Supabase user session found. Saving to persistent LocalStorage Sandbox.");
        saveToLocalStorage();
        return { success: true };
      }

      // 1. Update Profile table
      const { error: profileError } = await supabase
        .from("profiles")
        .update({
          ...data,
          has_onboarded: true,
        })
        .eq("id", currentUserId);

      if (profileError) throw profileError;

      // 2. Update Goals table
      const { error: goalsError } = await supabase
        .from("goals")
        .upsert({
          user_id: currentUserId,
          ...targetGoals,
        });

      if (goalsError) throw goalsError;

      // 3. Populate customized Workouts table
      const todayStr = new Date().toISOString().split("T")[0];
      const category = data.gym_home_preference === "Home" ? "Home Workout" : "Gym Workout";
      const { data: wData, error: wError } = await supabase
        .from("workouts")
        .insert({
          user_id: currentUserId,
          name: `${category} (Day 1)`,
          category,
          duration_minutes: 35,
          difficulty: data.workout_experience,
          scheduled_date: todayStr,
          completed: false,
        })
        .select()
        .single();

      if (wError) throw wError;

      const exerciseRows = workoutsList.map((e, index) => ({
        workout_id: wData.id,
        name: e.name,
        sets: e.sets,
        rest: e.rest,
        sort_order: index + 1,
        done: false,
      }));

      const { error: exError } = await supabase
        .from("workout_exercises")
        .insert(exerciseRows);

      if (exError) throw exError;

      saveToLocalStorage(); // Synchronize local cache
      return { success: true };
    } catch (e) {
      console.error("Supabase onboarding insert failed. Falling back to persistent LocalStorage sandbox:", e);
      saveToLocalStorage();
      return { success: true }; // Guarantee 100% flow success
    }
  },

  // 3. Active Workout Tracking
  async getTodaysWorkout(userId: string) {
    const saved = localStorage.getItem(`aurafit_workouts_${userId}`);
    if (saved) return JSON.parse(saved);

    if (!isSupabaseConfigured()) {
      return MOCK_WORKOUTS;
    }

    try {
      const { data: sessionData } = await supabase.auth.getSession();
      const activeId = sessionData?.session?.user?.id || userId;

      const { data, error } = await supabase
        .from("workouts")
        .select(`
          id,
          name,
          completed,
          workout_exercises (*)
        `)
        .eq("user_id", activeId)
        .eq("scheduled_date", new Date().toISOString().split("T")[0])
        .single();

      if (error) throw error;
      
      if (data && data.workout_exercises) {
        return (data.workout_exercises as any[])
          .sort((a, b) => a.sort_order - b.sort_order)
          .map((e) => ({
            name: e.name,
            sets: e.sets,
            rest: e.rest,
            done: e.done,
          }));
      }
      
      return MOCK_WORKOUTS;
    } catch (e) {
      console.warn("Failed fetching Supabase workout, using fallback:", e);
      return MOCK_WORKOUTS;
    }
  },

  async toggleExerciseDone(exerciseId: string, done: boolean) {
    if (!isSupabaseConfigured()) return true;

    try {
      const { error } = await supabase
        .from("workout_exercises")
        .update({ done })
        .eq("id", exerciseId);

      if (error) throw error;
      return true;
    } catch (e) {
      console.error("Failed toggling exercise done:", e);
      return false;
    }
  },

  // 4. Workout Completion & History System
  async saveCompletedWorkout(userId: string, data: {
    name: string;
    durationMinutes: number;
    difficulty: string;
    exercises: { name: string; setsCount: number; done: boolean }[];
  }) {
    const todayStr = new Date().toISOString().split("T")[0];

    const saveLocally = () => {
      // 1. Increment streak in profile
      const savedProfile = localStorage.getItem(`aurafit_profile_${userId}`);
      const profile = savedProfile ? JSON.parse(savedProfile) : { ...MOCK_PROFILE };
      const updatedProfile = {
        ...profile,
        streak_count: (profile.streak_count || 0) + 1,
      };
      localStorage.setItem(`aurafit_profile_${userId}`, JSON.stringify(updatedProfile));

      // 2. Save completed workout inside persistent history logs
      const savedHistory = localStorage.getItem(`aurafit_workout_history_${userId}`);
      const history = savedHistory ? JSON.parse(savedHistory) : [];
      const newHistoryItem = {
        ...data,
        id: Math.random().toString(36).substring(2, 9),
        logged_date: todayStr,
        created_at: new Date().toISOString(),
      };
      localStorage.setItem(`aurafit_workout_history_${userId}`, JSON.stringify([newHistoryItem, ...history]));

      return { success: true, newStreak: updatedProfile.streak_count };
    };

    if (!isSupabaseConfigured()) {
      return saveLocally();
    }

    try {
      const { data: sessionData } = await supabase.auth.getSession();
      const currentUserId = sessionData?.session?.user?.id;

      if (!currentUserId || userId === MOCK_USER_ID) {
        return saveLocally();
      }

      // 1. Update streak count
      const { data: pData } = await supabase
        .from("profiles")
        .select("streak_count")
        .eq("id", currentUserId)
        .single();
      
      const nextStreak = (pData?.streak_count || 0) + 1;
      await supabase
        .from("profiles")
        .update({ streak_count: nextStreak })
        .eq("id", currentUserId);

      // 2. Create Completed Workout Entry
      const { data: wData, error: wError } = await supabase
        .from("workouts")
        .insert({
          user_id: currentUserId,
          name: data.name,
          category: data.name.includes("Home") ? "Home Workout" : "Gym Workout",
          duration_minutes: data.durationMinutes,
          difficulty: data.difficulty,
          scheduled_date: todayStr,
          completed: true,
        })
        .select()
        .single();

      if (wError) throw wError;

      // 3. Save Workout Exercises
      const exerciseRows = data.exercises.map((e, idx) => ({
        workout_id: wData.id,
        name: e.name,
        sets: `${e.setsCount} sets`,
        rest: "60s",
        sort_order: idx + 1,
        done: e.done,
      }));

      const { error: exError } = await supabase
        .from("workout_exercises")
        .insert(exerciseRows);

      if (exError) throw exError;

      saveLocally();
      return { success: true, newStreak: nextStreak };
    } catch (e) {
      console.error("Failed saving completed workout in Supabase, using fallback:", e);
      return saveLocally();
    }
  },

  async getWorkoutHistory(userId: string) {
    const saveLocallyGet = () => {
      const savedHistory = localStorage.getItem(`aurafit_workout_history_${userId}`);
      if (savedHistory) return JSON.parse(savedHistory);
      return [];
    };

    if (!isSupabaseConfigured()) {
      return saveLocallyGet();
    }

    try {
      const { data: sessionData } = await supabase.auth.getSession();
      const currentUserId = sessionData?.session?.user?.id;

      if (!currentUserId || userId === MOCK_USER_ID) {
        return saveLocallyGet();
      }

      const { data, error } = await supabase
        .from("workouts")
        .select(`
          id,
          name,
          duration_minutes,
          difficulty,
          scheduled_date,
          completed,
          workout_exercises (*)
        `)
        .eq("user_id", currentUserId)
        .eq("completed", true)
        .order("scheduled_date", { ascending: false });

      if (error) throw error;

      if (data && data.length > 0) {
        return data.map((w) => ({
          name: w.name,
          durationMinutes: w.duration_minutes,
          difficulty: w.difficulty,
          logged_date: w.scheduled_date,
          exercises: (w.workout_exercises || []).map((e: any) => ({
            name: e.name,
            setsCount: 3,
            done: e.done,
          })),
        }));
      }

      return saveLocallyGet();
    } catch (e) {
      console.warn("Failed fetching workout history from Supabase, using local fallback:", e);
      return saveLocallyGet();
    }
  },

  // 5. Nutrition Persistence
  async getTodaysNutrition(userId: string) {
    const today = new Date().toISOString().split("T")[0];
    const saveLocallyGet = () => {
      const savedMeals = localStorage.getItem(`aurafit_meals_${userId}_${today}`);
      const savedWater = localStorage.getItem(`aurafit_water_${userId}_${today}`);
      return {
        meals: savedMeals ? JSON.parse(savedMeals) : [],
        waterLiters: savedWater ? parseFloat(savedWater) : 0,
      };
    };

    if (!isSupabaseConfigured()) return saveLocallyGet();

    try {
      const { data: sessionData } = await supabase.auth.getSession();
      const activeId = sessionData?.session?.user?.id || userId;
      
      const mealsPromise = supabase
        .from("nutrition_logs")
        .select("*")
        .eq("user_id", activeId)
        .eq("logged_date", today);
        
      const waterPromise = supabase
        .from("water_logs")
        .select("amount_liters")
        .eq("user_id", activeId)
        .eq("logged_date", today);

      const [mealsRes, waterRes] = await Promise.all([mealsPromise, waterPromise]);

      if (mealsRes.error) throw mealsRes.error;
      if (waterRes.error) throw waterRes.error;

      const meals = (mealsRes.data || []).map((m) => ({
        id: m.id,
        name: m.meal_type,
        item: m.food_item,
        kcal: m.calories,
        p: m.protein,
        c: m.carbs,
        f: m.fat,
      }));

      const waterLiters = (waterRes.data || []).reduce((sum, w) => sum + w.amount_liters, 0);

      return {
        meals,
        waterLiters,
      };
    } catch (e) {
      console.warn("Failed fetching nutrition from Supabase, using fallback:", e);
      return saveLocallyGet();
    }
  },

  async addMealLog(userId: string, meal: Meal) {
    const today = new Date().toISOString().split("T")[0];
    const saveLocally = () => {
      const savedMeals = localStorage.getItem(`aurafit_meals_${userId}_${today}`);
      const currentMeals = savedMeals ? JSON.parse(savedMeals) : [];
      const newMealWithId = { ...meal, id: Math.random().toString(36).substring(7) };
      localStorage.setItem(`aurafit_meals_${userId}_${today}`, JSON.stringify([...currentMeals, newMealWithId]));
      return true;
    };

    if (!isSupabaseConfigured()) return saveLocally();

    try {
      const { data: sessionData } = await supabase.auth.getSession();
      const activeId = sessionData?.session?.user?.id || userId;

      const { error } = await supabase.from("nutrition_logs").insert({
        user_id: activeId,
        meal_type: meal.name,
        food_item: meal.item,
        calories: meal.kcal,
        protein: meal.p,
        carbs: meal.c,
        fat: meal.f,
      });

      if (error) throw error;
      return true;
    } catch (e) {
      console.error("Failed saving meal to Supabase:", e);
      return saveLocally();
    }
  },

  async deleteMealLog(userId: string, mealId: string) {
    const today = new Date().toISOString().split("T")[0];
    const saveLocally = () => {
      const savedMeals = localStorage.getItem(`aurafit_meals_${userId}_${today}`);
      if (savedMeals) {
        const currentMeals = JSON.parse(savedMeals);
        const filtered = currentMeals.filter((m: any) => m.id !== mealId);
        localStorage.setItem(`aurafit_meals_${userId}_${today}`, JSON.stringify(filtered));
      }
      return true;
    };

    if (!isSupabaseConfigured() || !mealId) return saveLocally();

    try {
      const { error } = await supabase.from("nutrition_logs").delete().eq("id", mealId);
      if (error) throw error;
      return true;
    } catch (e) {
      console.error("Failed deleting meal from Supabase:", e);
      return saveLocally();
    }
  },

  async logWater(userId: string, amountLiters: number) {
    const today = new Date().toISOString().split("T")[0];
    const saveLocally = () => {
      const savedWater = localStorage.getItem(`aurafit_water_${userId}_${today}`);
      const currentWater = savedWater ? parseFloat(savedWater) : 0;
      localStorage.setItem(`aurafit_water_${userId}_${today}`, (currentWater + amountLiters).toString());
      return true;
    };

    if (!isSupabaseConfigured()) return saveLocally();

    try {
      const { data: sessionData } = await supabase.auth.getSession();
      const activeId = sessionData?.session?.user?.id || userId;

      const { error } = await supabase.from("water_logs").insert({
        user_id: activeId,
        amount_liters: amountLiters,
      });

      if (error) throw error;
      return true;
    } catch (e) {
      console.error("Failed saving water to Supabase:", e);
      return saveLocally();
    }
  },

  async resetWaterLogs(userId: string) {
    const today = new Date().toISOString().split("T")[0];
    localStorage.setItem(`aurafit_water_${userId}_${today}`, "0");
    if (!isSupabaseConfigured()) return true;

    try {
      const { data: sessionData } = await supabase.auth.getSession();
      const activeId = sessionData?.session?.user?.id || userId;
      
      const { error } = await supabase.from("water_logs")
        .delete()
        .eq("user_id", activeId)
        .eq("logged_date", today);
        
      if (error) throw error;
      return true;
    } catch (e) {
      return false;
    }
  },

  // 6. Progress Logs Persistence
  async getProgressLogs(userId: string) {
    if (!isSupabaseConfigured()) return MOCK_PROGRESS;

    try {
      const { data: sessionData } = await supabase.auth.getSession();
      const activeId = sessionData?.session?.user?.id || userId;

      const { data, error } = await supabase
        .from("progress_logs")
        .select("*")
        .eq("user_id", activeId)
        .order("logged_date", { ascending: true })
        .limit(10);

      if (error) throw error;

      if (data && data.length > 0) {
        return {
          weight_trend: data.map((d) => d.weight_kg),
          consistency_grid: MOCK_PROGRESS.consistency_grid,
          total_workouts: MOCK_PROGRESS.total_workouts,
          avg_calories: MOCK_PROGRESS.avg_calories,
        };
      }
      return MOCK_PROGRESS;
    } catch (e) {
      console.warn("Failed progress fetch from Supabase, using fallback:", e);
      return MOCK_PROGRESS;
    }
  },

  async logWeight(userId: string, weightKg: number) {
    if (!isSupabaseConfigured()) return true;

    try {
      const { data: sessionData } = await supabase.auth.getSession();
      const activeId = sessionData?.session?.user?.id || userId;

      const { error } = await supabase.from("progress_logs").insert({
        user_id: activeId,
        weight_kg: weightKg,
      });

      if (error) throw error;
      return true;
    } catch (e) {
      console.error("Failed saving weight to Supabase:", e);
      return false;
    }
  },

  // 7. AI Coach History
  async getChatHistory(userId: string) {
    if (!isSupabaseConfigured()) return MOCK_CHAT;

    try {
      const { data: sessionData } = await supabase.auth.getSession();
      const activeId = sessionData?.session?.user?.id || userId;

      const { data, error } = await supabase
        .from("chat_history")
        .select("*")
        .eq("user_id", activeId)
        .order("created_at", { ascending: true });

      if (error) throw error;

      if (data && data.length > 0) {
        return data.map((m) => ({
          who: m.sender as "bot" | "user",
          text: m.message,
        }));
      }
      return MOCK_CHAT;
    } catch (e) {
      console.warn("Failed fetching chat logs from Supabase, using fallback:", e);
      return MOCK_CHAT;
    }
  },

  async saveChatMessage(userId: string, sender: "bot" | "user", message: string) {
    if (!isSupabaseConfigured()) return true;

    try {
      const { data: sessionData } = await supabase.auth.getSession();
      const activeId = sessionData?.session?.user?.id || userId;

      const { error } = await supabase.from("chat_history").insert({
        user_id: activeId,
        sender,
        message,
      });

      if (error) throw error;
      return true;
    } catch (e) {
      console.error("Failed saving chat message to Supabase:", e);
      return false;
    }
  },
};
