import React, { useState } from "react";
import { 
  Sparkles, 
  ArrowRight, 
  ArrowLeft, 
  Dumbbell, 
  Flame, 
  Scale, 
  Utensils, 
  Calendar,
  Compass,
  CheckCircle2,
  Loader2
} from "lucide-react";
import { Card } from "../shared/Card";

interface OnboardingData {
  age: string;
  height: string;
  weight: string;
  goal: string;
  diet_preference: string;
  workout_experience: string;
  workout_days: number;
  gym_home_preference: string;
}

interface OnboardingProps {
  onComplete: (data: OnboardingData) => Promise<void>;
}

export function ScreenOnboarding({ onComplete }: OnboardingProps) {
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [validationError, setValidationError] = useState<string | null>(null);

  // Form State
  const [formData, setFormData] = useState<OnboardingData>({
    age: "",
    height: "",
    weight: "",
    goal: "",
    diet_preference: "",
    workout_experience: "",
    workout_days: 3,
    gym_home_preference: "",
  });

  const goals = [
    { name: "Lose Weight", desc: "Burn fat & tone up safely", icon: <Flame size={18} className="text-rose-500" /> },
    { name: "Build Muscle", desc: "Gain clean lean mass & strength", icon: <Dumbbell size={18} className="text-blue-500" /> },
    { name: "Stay Active", desc: "Maintain energy & cardiovascular health", icon: <Sparkles size={18} className="text-amber-500" /> },
    { name: "Improve Health", desc: "Focus on longevity & structural wellness", icon: <Compass size={18} className="text-accent-fit" /> },
  ];

  const diets = [
    { name: "Vegetarian", desc: "Plant-focused meals (curd, lentils, paneer)", icon: "🥦" },
    { name: "Vegan", desc: "100% plant-based inputs", icon: "🌱" },
    { name: "Non-Vegetarian", desc: "Includes egg, chicken, fish & meats", icon: "🍗" },
    { name: "Eggetarian", desc: "Vegetarian inputs plus eggs", icon: "🥚" },
  ];

  const experiences = ["Beginner", "Intermediate", "Advanced"];
  const locations = ["Home", "Gym"];

  const handleNext = () => {
    setValidationError(null);

    // Form validations per step
    if (step === 1) {
      const ageNum = parseInt(formData.age);
      if (!formData.age || isNaN(ageNum) || ageNum < 10 || ageNum > 100) {
        setValidationError("Please enter a valid age between 10 and 100.");
        return;
      }
    }
    
    if (step === 2) {
      const hNum = parseFloat(formData.height);
      const wNum = parseFloat(formData.weight);
      if (!formData.height || isNaN(hNum) || hNum < 80 || hNum > 250) {
        setValidationError("Please enter a valid height between 80 and 250 cm.");
        return;
      }
      if (!formData.weight || isNaN(wNum) || wNum < 30 || wNum > 250) {
        setValidationError("Please enter a valid weight between 30 and 250 kg.");
        return;
      }
    }

    if (step === 3 && !formData.goal) {
      setValidationError("Please select your primary fitness goal.");
      return;
    }

    if (step === 4 && !formData.diet_preference) {
      setValidationError("Please choose your diet style.");
      return;
    }

    if (step === 5) {
      if (!formData.workout_experience) {
        setValidationError("Please select your workout experience.");
        return;
      }
      if (!formData.gym_home_preference) {
        setValidationError("Please specify your workout location preference.");
        return;
      }
    }

    if (step < 5) {
      setStep((s) => s + 1);
    } else {
      handleSubmit();
    }
  };

  const handlePrev = () => {
    if (step > 1) {
      setValidationError(null);
      setStep((s) => s - 1);
    }
  };

  const handleSubmit = async () => {
    setLoading(true);
    try {
      await onComplete(formData);
      setSuccess(true);
      // Give a brief moment to display the beautiful success screen
      setTimeout(() => {
        // Redirection handled by index parent state trigger
      }, 2000);
    } catch (e) {
      setValidationError("An error occurred saving your setup. Let's try again!");
    } finally {
      setLoading(false);
    }
  };

  if (success) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center py-20 px-6 text-center animate-fade-in">
        <div className="w-16 h-16 rounded-full bg-accent-fit/10 text-accent-fit flex items-center justify-center mb-6 animate-bounce">
          <CheckCircle2 size={36} />
        </div>
        <h2 className="text-xl font-bold tracking-tight text-foreground">Welcome to AuraFit!</h2>
        <p className="text-sm font-semibold text-foreground/50 max-w-[280px] leading-relaxed mt-2">
          Your calorie targets, diet priorities, and custom workout schedule have been calibrated perfectly.
        </p>
        <div className="mt-8 flex justify-center">
          <Loader2 size={24} className="animate-spin text-accent-fit" />
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full min-h-[calc(100vh-6rem)] p-6">
      {/* Onboarding Steps Tracker Progress Indicator */}
      <div className="flex justify-between items-center gap-1.5 mb-8">
        {[1, 2, 3, 4, 5].map((i) => (
          <div 
            key={i}
            className={`h-1.5 flex-1 rounded-full transition-all duration-300 ${
              i <= step ? "bg-accent-fit" : "bg-ring-soft/30"
            }`}
          />
        ))}
      </div>

      {/* Screen Headers dynamically based on steps */}
      <div className="mb-6">
        {step === 1 && (
          <>
            <h1 className="text-2xl font-bold tracking-tight text-foreground">Let's meet you!</h1>
            <p className="text-xs font-semibold text-foreground/45 mt-1.5">Age is used to safely compute baseline caloric expenditure models.</p>
          </>
        )}
        {step === 2 && (
          <>
            <h1 className="text-2xl font-bold tracking-tight text-foreground">Scale & Frame</h1>
            <p className="text-xs font-semibold text-foreground/45 mt-1.5">Your height and weight dictate metabolic rate and protein baselines.</p>
          </>
        )}
        {step === 3 && (
          <>
            <h1 className="text-2xl font-bold tracking-tight text-foreground">What's your target?</h1>
            <p className="text-xs font-semibold text-foreground/45 mt-1.5">Select the goal you want to track over the next 12 weeks.</p>
          </>
        )}
        {step === 4 && (
          <>
            <h1 className="text-2xl font-bold tracking-tight text-foreground">Diet preference</h1>
            <p className="text-xs font-semibold text-foreground/45 mt-1.5">This adjusts macro guidelines and healthy food recommendations.</p>
          </>
        )}
        {step === 5 && (
          <>
            <h1 className="text-2xl font-bold tracking-tight text-foreground">Workout preference</h1>
            <p className="text-xs font-semibold text-foreground/45 mt-1.5">We will seed a personalized workout log based on your selection.</p>
          </>
        )}
      </div>

      {/* Step Body Content Inputs */}
      <div className="flex-1 flex flex-col gap-4">
        {/* Validation Errors */}
        {validationError && (
          <div className="p-3 bg-rose-50 border border-rose-100 rounded-2xl text-xs text-rose-700 font-semibold animate-pulse">
            {validationError}
          </div>
        )}

        {/* STEP 1: AGE */}
        {step === 1 && (
          <div className="flex flex-col gap-4 py-4">
            <div className="flex flex-col gap-2">
              <label className="text-xs font-bold uppercase tracking-wider text-foreground/50 pl-1">
                Your Age
              </label>
              <input
                type="number"
                inputMode="numeric"
                pattern="[0-9]*"
                placeholder="e.g. 21"
                value={formData.age}
                onChange={(e) => setFormData({ ...formData, age: e.target.value })}
                className="w-full bg-surface border border-ring-soft/50 rounded-2xl px-5 py-4 text-base font-semibold text-foreground outline-none focus:border-accent-fit shadow-sm"
              />
            </div>
          </div>
        )}

        {/* STEP 2: HEIGHT & WEIGHT */}
        {step === 2 && (
          <div className="flex flex-col gap-5 py-2">
            <div className="flex flex-col gap-2">
              <label className="text-xs font-bold uppercase tracking-wider text-foreground/50 pl-1">
                Height (cm)
              </label>
              <input
                type="number"
                inputMode="decimal"
                placeholder="e.g. 175"
                value={formData.height}
                onChange={(e) => setFormData({ ...formData, height: e.target.value })}
                className="w-full bg-surface border border-ring-soft/50 rounded-2xl px-5 py-4 text-base font-semibold text-foreground outline-none focus:border-accent-fit shadow-sm"
              />
            </div>
            
            <div className="flex flex-col gap-2">
              <label className="text-xs font-bold uppercase tracking-wider text-foreground/50 pl-1">
                Weight (kg)
              </label>
              <input
                type="number"
                inputMode="decimal"
                placeholder="e.g. 70.5"
                value={formData.weight}
                onChange={(e) => setFormData({ ...formData, weight: e.target.value })}
                className="w-full bg-surface border border-ring-soft/50 rounded-2xl px-5 py-4 text-base font-semibold text-foreground outline-none focus:border-accent-fit shadow-sm"
              />
            </div>
          </div>
        )}

        {/* STEP 3: FITNESS GOALS */}
        {step === 3 && (
          <div className="flex flex-col gap-3.5">
            {goals.map((g) => (
              <Card
                key={g.name}
                onClick={() => setFormData({ ...formData, goal: g.name })}
                className={`flex items-center gap-4 p-4 cursor-pointer transition-all border ${
                  formData.goal === g.name 
                    ? "border-accent-fit bg-accent-fit/5 scale-[1.01]" 
                    : "border-ring-soft/50 hover:bg-surface-muted"
                }`}
              >
                <div className="w-10 h-10 rounded-2xl bg-surface border border-ring-soft/30 flex items-center justify-center shadow-sm">
                  {g.icon}
                </div>
                <div className="flex-1 text-left">
                  <p className="text-sm font-bold text-foreground">{g.name}</p>
                  <p className="text-[11px] font-semibold text-foreground/40 mt-0.5">{g.desc}</p>
                </div>
              </Card>
            ))}
          </div>
        )}

        {/* STEP 4: DIET PREFERENCE */}
        {step === 4 && (
          <div className="flex flex-col gap-3.5">
            {diets.map((d) => (
              <Card
                key={d.name}
                onClick={() => setFormData({ ...formData, diet_preference: d.name })}
                className={`flex items-center gap-4 p-4 cursor-pointer transition-all border ${
                  formData.diet_preference === d.name 
                    ? "border-accent-fit bg-accent-fit/5 scale-[1.01]" 
                    : "border-ring-soft/50 hover:bg-surface-muted"
                }`}
              >
                <div className="w-10 h-10 rounded-2xl bg-surface border border-ring-soft/30 flex items-center justify-center text-lg shadow-sm">
                  {d.icon}
                </div>
                <div className="flex-1 text-left">
                  <p className="text-sm font-bold text-foreground">{d.name}</p>
                  <p className="text-[11px] font-semibold text-foreground/40 mt-0.5">{d.desc}</p>
                </div>
              </Card>
            ))}
          </div>
        )}

        {/* STEP 5: WORKOUT DAYS, EXPERIENCE & PREFERENCE */}
        {step === 5 && (
          <div className="flex flex-col gap-5 py-2">
            {/* Experience Selector */}
            <div className="flex flex-col gap-2">
              <label className="text-xs font-bold uppercase tracking-wider text-foreground/50 pl-1">
                Workout Experience
              </label>
              <div className="flex gap-2">
                {experiences.map((exp) => (
                  <button
                    key={exp}
                    onClick={() => setFormData({ ...formData, workout_experience: exp })}
                    className={`flex-1 py-3 rounded-2xl text-xs font-bold border transition-all ${
                      formData.workout_experience === exp
                        ? "bg-foreground text-background border-foreground"
                        : "bg-surface border-ring-soft/50 text-foreground/70 hover:bg-surface-muted"
                    }`}
                  >
                    {exp}
                  </button>
                ))}
              </div>
            </div>

            {/* Location Preference */}
            <div className="flex flex-col gap-2">
              <label className="text-xs font-bold uppercase tracking-wider text-foreground/50 pl-1">
                Gym vs Home Preference
              </label>
              <div className="flex gap-2">
                {locations.map((loc) => (
                  <button
                    key={loc}
                    onClick={() => setFormData({ ...formData, gym_home_preference: loc })}
                    className={`flex-1 py-3 rounded-2xl text-xs font-bold border transition-all ${
                      formData.gym_home_preference === loc
                        ? "bg-foreground text-background border-foreground"
                        : "bg-surface border-ring-soft/50 text-foreground/70 hover:bg-surface-muted"
                    }`}
                  >
                    {loc}
                  </button>
                ))}
              </div>
            </div>

            {/* Workout Days per week */}
            <div className="flex flex-col gap-2">
              <div className="flex justify-between items-center pl-1 pr-1">
                <label className="text-xs font-bold uppercase tracking-wider text-foreground/50">
                  Target Days per Week
                </label>
                <span className="text-sm font-bold text-accent-fit">
                  {formData.workout_days} Days
                </span>
              </div>
              <div className="flex items-center gap-3">
                <input
                  type="range"
                  min="2"
                  max="7"
                  value={formData.workout_days}
                  onChange={(e) => setFormData({ ...formData, workout_days: parseInt(e.target.value) })}
                  className="flex-1 accent-accent-fit h-1.5 bg-ring-soft/30 rounded-full outline-none"
                />
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Navigation button controls */}
      <div className="flex gap-3 mt-auto pt-6">
        {step > 1 && (
          <button
            onClick={handlePrev}
            className="flex items-center justify-center h-12 w-12 rounded-2xl bg-surface border border-ring-soft/50 text-foreground hover:bg-surface-muted transition-all active:scale-95 shrink-0"
          >
            <ArrowLeft size={18} />
          </button>
        )}
        <button
          disabled={loading}
          onClick={handleNext}
          className="flex-1 h-12 rounded-2xl bg-foreground text-background font-bold text-sm flex items-center justify-center gap-2 active:scale-[0.98] hover:bg-foreground/90 transition-all disabled:opacity-50"
        >
          {loading ? (
            <>
              <Loader2 size={16} className="animate-spin" />
              <span>Configuring Journey...</span>
            </>
          ) : (
            <>
              <span>{step === 5 ? "Submit Setup" : "Continue"}</span>
              <ArrowRight size={16} />
            </>
          )}
        </button>
      </div>
    </div>
  );
}
