import { useState, useEffect } from "react";
import { aurafitService } from "@/lib/supabase-service";
import { Exercise, Meal } from "@/types/aurafit";
import { isSupabaseConfigured, supabase } from "@/lib/supabase";

// Standard mock UUID for local sandbox testing
const MOCK_USER_ID = "00000000-0000-0000-0000-000000000000";

export function useAurafitData() {
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  // States
  const [profile, setProfile] = useState<any>(null);
  const [goals, setGoals] = useState<any>(null);
  const [exercises, setExercises] = useState<Exercise[]>([]);
  const [meals, setMeals] = useState<Meal[]>([]);
  const [waterLiters, setWaterLiters] = useState<number>(0);
  const [progress, setProgress] = useState<any>(null);
  const [workoutHistory, setWorkoutHistory] = useState<any[]>([]);
  const [subscription, setSubscription] = useState<{ plan: string; isActive: boolean }>({ plan: "Free", isActive: true });
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(() => {
    // Check if explicitly logged in locally to prevent flicker
    return localStorage.getItem("aurafit_is_logged_in") === "true";
  });

  // Robust session verification
  const getActiveUserId = async (): Promise<string> => {
    const localName = localStorage.getItem("aurafit_username");
    const isLocalLoggedIn = localStorage.getItem("aurafit_is_logged_in") === "true";
    
    if (!isSupabaseConfigured()) {
      setIsAuthenticated(isLocalLoggedIn);
      return MOCK_USER_ID;
    }
    try {
      const { data } = await supabase.auth.getSession();
      if (data?.session?.user) {
        setIsAuthenticated(true);
        localStorage.setItem("aurafit_is_logged_in", "true");
        if (!localName && data.session.user.user_metadata?.display_name) {
          localStorage.setItem("aurafit_username", data.session.user.user_metadata.display_name);
        }
        return data.session.user.id;
      }
      
      // Automatic fallback: If they have a local name and explicitly logged in, keep them logged in locally
      if (localName && isLocalLoggedIn) {
        setIsAuthenticated(true);
        // Force offline mode so service layer uses local fallback seamlessly
        sessionStorage.setItem("aurafit_force_offline", "true");
        return MOCK_USER_ID;
      }

      setIsAuthenticated(false);
      localStorage.removeItem("aurafit_is_logged_in");
      return MOCK_USER_ID;
    } catch {
      // Fallback on network error
      if (localName && isLocalLoggedIn) {
        setIsAuthenticated(true);
        sessionStorage.setItem("aurafit_force_offline", "true");
        return MOCK_USER_ID;
      }
      setIsAuthenticated(false);
      localStorage.removeItem("aurafit_is_logged_in");
      return MOCK_USER_ID;
    }
  };

  const loadAllData = async () => {
    try {
      setLoading(true);
      setError(null);

      const userId = await getActiveUserId();

      // If not authenticated, do not try to fetch data
      if (userId === MOCK_USER_ID && !localStorage.getItem("aurafit_is_logged_in")) {
        return;
      }

      const [
        profileData, 
        goalsData, 
        workoutsData, 
        nutritionData, 
        progressData,
        historyData,
        subData
      ] = await Promise.all([
        aurafitService.getProfile(userId),
        aurafitService.getGoals(userId),
        aurafitService.getTodaysWorkout(userId),
        aurafitService.getTodaysNutrition(userId),
        aurafitService.getProgressLogs(userId),
        aurafitService.getWorkoutHistory(userId),
        aurafitService.getSubscriptionStatus(userId),
      ]);

      setProfile(profileData);
      setGoals(goalsData);
      setExercises(workoutsData);
      setMeals(nutritionData.meals);
      setWaterLiters(nutritionData.waterLiters);
      setProgress(progressData);
      setWorkoutHistory(historyData);
      setSubscription(subData);
    } catch (e: any) {
      console.error("Error loading AuraFit data:", e);
      setError("Failed to sync with Supabase. Loaded offline fallback data.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAllData();
  }, []);

  const handleToggleExercise = async (index: number) => {
    const updated = [...exercises];
    updated[index].done = !updated[index].done;
    setExercises(updated);

    // Persist to database if configured
    await aurafitService.toggleExerciseDone(index.toString(), updated[index].done);
  };

  const handleAddMeal = async (newMeal: Meal) => {
    const userId = await getActiveUserId();
    const tempId = Math.random().toString(36).substring(7);
    const mealWithId = { ...newMeal, id: tempId };
    setMeals((prev) => [...prev, mealWithId]);
    const success = await aurafitService.addMealLog(userId, mealWithId);
    if (!success) {
      setMeals((prev) => prev.filter(m => m.id !== tempId));
    } else {
      loadAllData(); // Reload to get real IDs and exact values
    }
  };

  const handleDeleteMeal = async (mealId: string) => {
    const userId = await getActiveUserId();
    setMeals((prev) => prev.filter((m: any) => m.id !== mealId));
    await aurafitService.deleteMealLog(userId, mealId);
  };

  const handleAddWater = async () => {
    const userId = await getActiveUserId();
    const nextWater = waterLiters + 0.25;
    setWaterLiters(nextWater);
    await aurafitService.logWater(userId, 0.25);
  };

  const handleResetWater = async () => {
    setWaterLiters(0);
    // Real persistence would trigger clear on database
  };

  const handleLogWeight = async (weight: number) => {
    const userId = await getActiveUserId();
    if (progress) {
      setProgress({
        ...progress,
        weight_trend: [...progress.weight_trend, weight],
      });
    }
    await aurafitService.logWeight(userId, weight);
  };

  const handleCompleteOnboarding = async (onboardingData: any) => {
    try {
      setLoading(true);
      setError(null);
      const userId = await getActiveUserId();
      const res = await aurafitService.saveOnboardingData(userId, onboardingData);
      if (res.success) {
        await loadAllData();
      } else {
        setError("Could not complete onboarding. Please try again.");
      }
    } catch (e: any) {
      console.error("Failed to complete onboarding:", e);
      setError("Failed to complete onboarding setup.");
    } finally {
      setLoading(false);
    }
  };

  const handleSaveCompletedWorkout = async (data: {
    name: string;
    durationMinutes: number;
    difficulty: string;
    exercises: { name: string; setsCount: number; done: boolean }[];
  }) => {
    try {
      setLoading(true);
      setError(null);
      const userId = await getActiveUserId();
      const res = await aurafitService.saveCompletedWorkout(userId, data);
      if (res.success) {
        // Increment streak count on the local profile state directly for immediate visual feedback
        setProfile((prev: any) => prev ? { ...prev, streak_count: res.newStreak } : prev);
        await loadAllData();
      } else {
        setError("Could not save workout details.");
      }
    } catch (e: any) {
      console.error("Failed to complete workout:", e);
      setError("Failed to complete workout session.");
    } finally {
      setLoading(false);
    }
  };

  const handleUpgradePlan = async (plan: string, transactionId: string) => {
    const userId = await getActiveUserId();
    const success = await aurafitService.updateSubscription(userId, plan, transactionId);
    if (success) {
      setSubscription({ plan, isActive: true });
    }
    return success;
  };

  const handleLogout = async () => {
    try {
      setLoading(true);
      if (isSupabaseConfigured()) {
        await supabase.auth.signOut();
      }
      localStorage.removeItem("aurafit_is_logged_in");
      setIsAuthenticated(false);
    } catch (e) {
      console.error("Logout failed:", e);
    } finally {
      setLoading(false);
    }
  };

  return {
    loading,
    error,
    isAuthenticated,
    profile,
    goals,
    exercises,
    meals,
    waterLiters,
    progress,
    workoutHistory,
    subscription,
    isSupabaseActive: isSupabaseConfigured(),
    syncData: loadAllData,
    toggleExercise: handleToggleExercise,
    addMeal: handleAddMeal,
    deleteMeal: handleDeleteMeal,
    addWater: handleAddWater,
    resetWater: handleResetWater,
    logWeight: handleLogWeight,
    completeOnboarding: handleCompleteOnboarding,
    saveCompletedWorkout: handleSaveCompletedWorkout,
    upgradePlan: handleUpgradePlan,
    logout: handleLogout,
  };
}
