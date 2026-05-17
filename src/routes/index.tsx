import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { TabId } from "@/types/aurafit";
import { TopBar } from "@/components/navigation/TopBar";
import { BottomNav } from "@/components/navigation/BottomNav";
import { ScreenHome } from "@/components/dashboard/ScreenHome";
import { ScreenWorkout } from "@/components/workout/ScreenWorkout";
import { ScreenNutrition } from "@/components/nutrition/ScreenNutrition";
import { ScreenProgress } from "@/components/progress/ScreenProgress";
import { ScreenCoach } from "@/components/coach/ScreenCoach";
import { ScreenAuth } from "@/components/auth/ScreenAuth";
import { ScreenPremiumUpgrade } from "@/components/settings/ScreenPremiumUpgrade";
import { Crown } from "lucide-react";
import { ScreenSettings } from "@/components/settings/ScreenSettings";
import { ScreenOnboarding } from "@/components/onboarding/ScreenOnboarding";
import { useAurafitData } from "@/hooks/useAurafitData";
import { Logo } from "@/components/shared/Logo";

export const Route = createFileRoute("/")({
  component: AuraFitApp,
});

// ─────────────────────────────────────────────────────────────
// AuraFit — scalable and production-ready frontend structure
// ─────────────────────────────────────────────────────────────

import { useNotifications } from "@/hooks/useNotifications";
import { InstallPrompt } from "@/components/shared/InstallPrompt";
import { NotificationDrawer } from "@/components/navigation/NotificationDrawer";

function AuraFitApp() {
  const [tab, setTab] = useState<TabId>("home");
  const [showSettings, setShowSettings] = useState(false);
  const [showUpgrade, setShowUpgrade] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);

  const {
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
    isSupabaseActive,
    syncData,
    toggleExercise,
    addMeal,
    deleteMeal,
    addWater,
    resetWater,
    logWeight,
    completeOnboarding,
    saveCompletedWorkout,
    upgradePlan,
    logout,
  } = useAurafitData();

  const userId = profile?.id || "00000000-0000-0000-0000-000000000000";
  const { unreadCount } = useNotifications(userId);

  if (loading) {
    return (
      <div className="min-h-screen w-full bg-[#f8f9fa] flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <Logo size={48} className="animate-bounce" />
          <p className="text-sm font-semibold text-foreground/60 tracking-tight animate-pulse">
            Syncing AuraFit...
          </p>
        </div>
      </div>
    );
  }

  // Authentication Gateway
  if (!isAuthenticated) {
    return (
      <div className="min-h-screen w-full bg-[#f4f5f7] flex justify-center relative overflow-hidden">
        {/* Desktop/Tablet Premium Background Decor */}
        <div className="hidden md:block absolute top-0 left-0 w-full h-full pointer-events-none">
          <div className="absolute top-10 left-1/4 w-[500px] h-[500px] bg-accent-fit/5 rounded-full blur-[100px]" />
          <div className="absolute bottom-10 right-1/4 w-[600px] h-[600px] bg-blue-500/5 rounded-full blur-[120px]" />
        </div>
        <div className="relative w-full max-w-[440px] md:max-w-2xl lg:max-w-5xl min-h-screen bg-background shadow-2xl flex flex-col overflow-y-auto border-x border-ring-soft/20 mx-auto">
          <ScreenAuth onSession={syncData} />
        </div>
      </div>
    );
  }

  // Conditional Rendering of Onboarding Flow if not completed
  const showOnboarding = profile && !profile.has_onboarded;

  if (showOnboarding) {
    return (
      <div className="min-h-screen w-full bg-[#f4f5f7] flex justify-center relative overflow-hidden">
        {/* Desktop/Tablet Premium Background Decor */}
        <div className="hidden md:block absolute top-0 left-0 w-full h-full pointer-events-none">
          <div className="absolute top-10 left-1/4 w-[500px] h-[500px] bg-accent-fit/5 rounded-full blur-[100px]" />
          <div className="absolute bottom-10 right-1/4 w-[600px] h-[600px] bg-blue-500/5 rounded-full blur-[120px]" />
        </div>
        <div className="relative w-full max-w-[440px] md:max-w-2xl lg:max-w-5xl min-h-screen bg-background shadow-2xl flex flex-col overflow-y-auto border-x border-ring-soft/20 mx-auto">


          {error && (
            <div className="bg-rose-50/90 border-b border-rose-200/50 px-5 py-2 text-[11px] font-semibold text-rose-800">
              {error}
            </div>
          )}

          <div className="flex-1 flex flex-col justify-between">
            <ScreenOnboarding onComplete={completeOnboarding} />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen w-full bg-[#f4f5f7] flex justify-center relative overflow-hidden">
      {/* Desktop/Tablet Premium Background Decor */}
      <div className="hidden md:block absolute top-0 left-0 w-full h-full pointer-events-none">
        <div className="absolute top-10 left-1/4 w-[500px] h-[500px] bg-accent-fit/5 rounded-full blur-[100px]" />
        <div className="absolute bottom-10 right-1/4 w-[600px] h-[600px] bg-blue-500/5 rounded-full blur-[120px]" />
      </div>

        <div className="relative w-full max-w-[440px] md:max-w-2xl lg:max-w-5xl min-h-screen bg-background shadow-2xl flex flex-col overflow-hidden border-x border-ring-soft/20 mx-auto">
        <TopBar 
          profileName={profile?.display_name} 
          onProfileClick={() => setShowSettings(true)} 
          onUpgradeClick={() => setShowUpgrade(true)}
          onNotificationClick={() => setShowNotifications(true)}
          subscription={subscription}
          unreadCount={unreadCount}
        />
        


        {error && (
          <div className="bg-rose-50/90 border-b border-rose-200/50 px-5 py-2 text-[11px] font-semibold text-rose-800">
            {error}
          </div>
        )}

        <main className="flex-1 overflow-y-auto pb-32">
          {tab === "home" && (
            <ScreenHome 
              setTab={setTab}
              profile={profile}
              goals={goals}
              exercises={exercises}
              meals={meals}
              waterLiters={waterLiters}
              workoutHistory={workoutHistory}
            />
          )}
          {tab === "workout" && (
            <ScreenWorkout 
              exercises={exercises}
              toggleExercise={toggleExercise}
              saveCompletedWorkout={saveCompletedWorkout}
              workoutHistory={workoutHistory}
              profile={profile}
            />
          )}
          {tab === "nutrition" && (
            <ScreenNutrition 
              goals={goals}
              meals={meals}
              waterLiters={waterLiters}
              addMeal={addMeal}
              deleteMeal={deleteMeal}
              addWater={addWater}
              resetWater={resetWater}
            />
          )}
          {tab === "progress" && (
            <ScreenProgress 
              progress={progress}
              logWeight={logWeight}
            />
          )}
          {tab === "coach" && (
            <ScreenCoach 
              subscription={subscription}
              onUpgradeClick={() => setShowUpgrade(true)}
            />
          )}
        </main>
        <BottomNav tab={tab} setTab={setTab} />
        
        {/* Settings Overlay */}
        {showSettings && (
          <ScreenSettings 
            profile={profile} 
            onClose={() => setShowSettings(false)} 
            onLogout={() => {
              setShowSettings(false);
              logout();
            }} 
          />
        )}

        {/* PWA Install Prompt banner */}
        <InstallPrompt />

        {/* In-app Notification drawer */}
        {showNotifications && (
          <NotificationDrawer 
            userId={userId} 
            onClose={() => setShowNotifications(false)} 
          />
        )}
      </div>
      {showUpgrade && (
        <ScreenPremiumUpgrade 
          currentPlan={subscription?.plan}
          onClose={() => setShowUpgrade(false)} 
          onUpgradeSuccess={async (plan, txId) => {
            return await upgradePlan(plan, txId);
          }}
        />
      )}
    </div>
  );
}
