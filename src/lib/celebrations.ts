import confetti from "canvas-confetti";

export type CelebrationEvent = 
  | "streak_milestone" 
  | "daily_login" 
  | "onboarding_completed" 
  | "personal_best_streak";

/**
 * Premium Celebration System triggers amazing confetti & particle effects based on UI achievements.
 */
export function triggerCelebration(eventType: CelebrationEvent) {
  if (typeof window === "undefined") return;

  switch (eventType) {
    case "streak_milestone":
      // Firework burst for achieving a streak milestone!
      const duration = 3 * 1000;
      const animationEnd = Date.now() + duration;
      const defaults = { startVelocity: 30, spread: 360, ticks: 60, zIndex: 1000 };

      const randomInRange = (min: number, max: number) => Math.random() * (max - min) + min;

      const interval: any = setInterval(() => {
        const timeLeft = animationEnd - Date.now();

        if (timeLeft <= 0) {
          return clearInterval(interval);
        }

        const particleCount = 50 * (timeLeft / duration);
        // Fire dynamic bursts left and right
        confetti({ ...defaults, particleCount, origin: { x: randomInRange(0.1, 0.3), y: Math.random() - 0.2 } });
        confetti({ ...defaults, particleCount, origin: { x: randomInRange(0.7, 0.9), y: Math.random() - 0.2 } });
      }, 250);
      break;

    case "personal_best_streak":
      // Huge center shower!
      confetti({
        particleCount: 150,
        spread: 80,
        origin: { y: 0.6 },
        colors: ["#38bdf8", "#0ea5e9", "#0284c7", "#fbbf24", "#f59e0b"],
        zIndex: 1000,
      });
      break;

    case "onboarding_completed":
      // Elegant side cannons!
      confetti({
        particleCount: 80,
        angle: 60,
        spread: 55,
        origin: { x: 0 },
        colors: ["#38bdf8", "#0ea5e9", "#34d399"],
        zIndex: 1000,
      });
      confetti({
        particleCount: 80,
        angle: 120,
        spread: 55,
        origin: { x: 1 },
        colors: ["#38bdf8", "#0ea5e9", "#34d399"],
        zIndex: 1000,
      });
      break;

    case "daily_login":
      // Subtle sparkle burst
      confetti({
        particleCount: 40,
        spread: 60,
        origin: { y: 0.7 },
        colors: ["#38bdf8", "#fbbf24"],
        zIndex: 1000,
      });
      break;
  }
}
