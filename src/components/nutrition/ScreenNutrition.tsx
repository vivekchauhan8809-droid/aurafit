import React, { useState } from "react";
import { Plus, Droplets, Sparkles, ChefHat, Search, X, Trash2, Utensils } from "lucide-react";
import { Card } from "../shared/Card";
import { ScreenHeader } from "../shared/ScreenHeader";
import { MacroBar } from "./MacroBar";
import { Meal } from "@/types/aurafit";

interface ScreenNutritionProps {
  goals?: any;
  meals?: Meal[];
  waterLiters?: number;
  addMeal?: (meal: Meal) => void;
  deleteMeal?: (mealId: string) => void;
  addWater?: () => void;
  resetWater?: () => void;
}

const FOOD_PRESETS = [
  { item: "Roti (1 piece)", kcal: 85, p: 3, c: 17, f: 0.5 },
  { item: "Rice (1 katori)", kcal: 135, p: 3, c: 29, f: 0.3 },
  { item: "Dal Tadka (1 bowl)", kcal: 180, p: 9, c: 22, f: 6 },
  { item: "Paneer Sabzi (1 bowl)", kcal: 280, p: 12, c: 10, f: 22 },
  { item: "Poha (1 plate)", kcal: 250, p: 5, c: 45, f: 7 },
  { item: "Dosa (Plain, 1 pc)", kcal: 120, p: 3, c: 20, f: 3 },
  { item: "Idli (2 pcs)", kcal: 120, p: 4, c: 25, f: 0 },
  { item: "Eggs (2 Boiled)", kcal: 155, p: 12, c: 1, f: 11 },
  { item: "Oats (1 bowl, milk)", kcal: 220, p: 8, c: 35, f: 5 },
  { item: "Milk (1 glass)", kcal: 150, p: 8, c: 12, f: 8 },
  { item: "Banana (1 medium)", kcal: 105, p: 1, c: 27, f: 0.3 },
  { item: "Chicken Curry (1 bowl)", kcal: 240, p: 25, c: 8, f: 12 },
  { item: "Rajma (1 bowl)", kcal: 210, p: 10, c: 30, f: 5 },
  { item: "Chole (1 bowl)", kcal: 230, p: 11, c: 32, f: 7 },
];

export function ScreenNutrition({
  goals,
  meals = [],
  waterLiters = 0,
  addMeal,
  deleteMeal,
  addWater,
  resetWater,
}: ScreenNutritionProps) {
  const [showAddModal, setShowAddModal] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<"Breakfast" | "Lunch" | "Dinner" | "Snack">("Lunch");
  const [servings, setServings] = useState<number>(1);
  const [selectedFood, setSelectedFood] = useState<typeof FOOD_PRESETS[0] | null>(null);

  const totalCalories = meals.reduce((sum, m) => sum + m.kcal, 0);
  const totalProtein = meals.reduce((sum, m) => sum + m.p, 0);
  const totalCarbs = meals.reduce((sum, m) => sum + m.c, 0);
  const totalFat = meals.reduce((sum, m) => sum + m.f, 0);

  const targetKcal = goals?.target_calories || 2200;
  const targetProtein = goals?.target_protein || 120;
  const targetCarbs = goals?.target_carbs || 280;
  const targetFat = goals?.target_fat || 70;
  const targetWater = goals?.target_water || 3.0;

  const filteredPresets = FOOD_PRESETS.filter(f => 
    f.item.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleLogFood = () => {
    if (!selectedFood || !addMeal) return;
    addMeal({
      name: selectedCategory,
      item: selectedFood.item,
      kcal: Math.round(selectedFood.kcal * servings),
      p: Math.round(selectedFood.p * servings),
      c: Math.round(selectedFood.c * servings),
      f: Math.round(selectedFood.f * servings),
    });
    setShowAddModal(false);
    setSelectedFood(null);
    setSearchQuery("");
    setServings(1);
  };

  return (
    <div className="flex flex-col gap-4.5 relative pb-10">
      <div className="flex items-center justify-between pr-5">
        <ScreenHeader subtitle={`Today · ${totalCalories} kcal`} title="Nutrition" />
        <button 
          onClick={() => setShowAddModal(true)}
          className="h-10 w-10 rounded-full bg-accent-fit text-accent-fit-foreground flex items-center justify-center shadow-lg active:scale-95 transition-all"
        >
          <Plus size={20} />
        </button>
      </div>

      {meals.length === 0 ? (
        <section className="px-5 py-8 flex flex-col items-center justify-center text-center">
          <div className="w-16 h-16 rounded-full bg-accent-fit/10 flex items-center justify-center text-accent-fit mb-5">
            <ChefHat size={28} />
          </div>
          <h3 className="text-lg font-bold text-foreground mb-1.5">Your diary is empty</h3>
          <p className="text-sm text-foreground/50 max-w-[280px] leading-relaxed mb-6 font-medium">
            Search our Indian food database and log your meals to track your daily macros.
          </p>
          <button 
            onClick={() => setShowAddModal(true)}
            className="px-6 h-12 rounded-full bg-foreground text-background text-sm font-semibold inline-flex items-center gap-2 active:scale-95 transition-all shadow-sm"
          >
            <Plus size={16} /> Log First Meal
          </button>
        </section>
      ) : (
        <>
          <section className="px-5">
            <Card>
              <div className="flex items-center justify-between mb-4">
                <div>
                  <p className="text-xs text-foreground/50 font-semibold uppercase tracking-wider">Calories</p>
                  <p className="text-2xl font-bold text-foreground mt-0.5">
                    {totalCalories} <span className="text-sm text-foreground/40 font-normal">/ {targetKcal}</span>
                  </p>
                </div>
              </div>
              <div className="grid grid-cols-3 gap-4.5">
                <MacroBar label="Protein" value={totalProtein} max={targetProtein} color="var(--accent-fit)" />
                <MacroBar label="Carbs" value={totalCarbs} max={targetCarbs} color="oklch(0.78 0.12 80)" />
                <MacroBar label="Fat" value={totalFat} max={targetFat} color="oklch(0.78 0.1 30)" />
              </div>
            </Card>
          </section>

          <section className="px-5 flex flex-col gap-3">
            {meals.map((m, idx) => (
              <Card key={`${m.id || m.name}-${idx}`} className="hover:scale-[1.01] relative group">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex-1">
                    <p className="text-[10px] uppercase tracking-wider text-accent-fit font-bold mb-0.5">
                      {m.name}
                    </p>
                    <p className="text-[15px] font-semibold text-foreground leading-snug pr-6">{m.item}</p>
                    <div className="flex gap-2.5 mt-2.5 text-[11px] text-foreground/60 font-semibold">
                      <span className="bg-surface-muted px-2 py-0.5 rounded">P: {m.p}g</span>
                      <span className="bg-surface-muted px-2 py-0.5 rounded">C: {m.c}g</span>
                      <span className="bg-surface-muted px-2 py-0.5 rounded">F: {m.f}g</span>
                    </div>
                  </div>
                  <div className="text-right flex flex-col items-end">
                    <p className="text-lg font-bold text-foreground">{m.kcal}</p>
                    <p className="text-[10px] text-foreground/40 font-bold uppercase tracking-wider">kcal</p>
                    
                    {deleteMeal && m.id && (
                      <button 
                        onClick={() => deleteMeal(m.id as string)}
                        className="mt-2 text-rose-400 hover:text-rose-600 active:scale-95 transition-all bg-rose-50 p-1.5 rounded-md"
                        title="Delete entry"
                      >
                        <Trash2 size={14} />
                      </button>
                    )}
                  </div>
                </div>
              </Card>
            ))}
          </section>
        </>
      )}

      {/* Water Tracking */}
      <section className="px-5 mt-2">
        <Card>
          <div className="flex items-center justify-between mb-3.5">
            <div className="flex items-center gap-2">
              <Droplets size={16} className="text-blue-500" />
              <h3 className="text-sm font-bold text-foreground">Hydration</h3>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-xs text-foreground/50 font-semibold">{waterLiters.toFixed(2)} / {targetWater} L</span>
              <button onClick={resetWater} className="text-[9px] text-foreground/40 hover:text-foreground/60 font-bold uppercase tracking-wider">
                Reset
              </button>
            </div>
          </div>
          <div className="grid grid-cols-8 gap-1.5">
            {Array.from({ length: 8 }).map((_, i) => {
              const targetGlasses = Math.ceil(targetWater / 0.25);
              if (i >= 8 && i >= targetGlasses) return null;
              const filled = (i + 1) * 0.25 <= waterLiters;
              return (
                <div
                  key={i}
                  className={`h-11 rounded-xl transition-all duration-300 ${
                    filled ? "bg-blue-500 shadow-inner scale-100" : "bg-blue-500/10 scale-[0.98]"
                  }`}
                />
              );
            })}
          </div>
          <button 
            onClick={addWater}
            className="mt-3.5 w-full h-11 rounded-xl bg-blue-50 text-blue-600 text-sm font-bold inline-flex items-center justify-center gap-2 active:scale-[0.98] transition-all"
          >
            <Plus size={16} /> <span>Add Glass (250ml)</span>
          </button>
        </Card>
      </section>

      {/* Add Food Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-foreground/20 backdrop-blur-sm animate-fade-in p-0 md:p-4">
          <div className="bg-background w-full max-w-[480px] rounded-t-[32px] md:rounded-[32px] max-h-[85vh] flex flex-col shadow-2xl animate-slide-up overflow-hidden border border-ring-soft/30">
            
            <div className="flex items-center justify-between p-5 pb-3 border-b border-ring-soft/30">
              <h2 className="text-lg font-bold text-foreground">Log Food</h2>
              <button onClick={() => setShowAddModal(false)} className="h-8 w-8 bg-surface rounded-full flex items-center justify-center text-foreground/60 active:scale-95">
                <X size={16} />
              </button>
            </div>

            <div className="p-4 flex gap-2 overflow-x-auto scrollbar-none border-b border-ring-soft/30">
              {["Breakfast", "Lunch", "Snack", "Dinner"].map((cat) => (
                <button
                  key={cat}
                  onClick={() => setSelectedCategory(cat as any)}
                  className={`px-4 py-2 rounded-full text-xs font-bold transition-all whitespace-nowrap ${
                    selectedCategory === cat ? "bg-foreground text-background" : "bg-surface text-foreground/60 hover:bg-surface-muted"
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>

            <div className="p-4 flex-1 overflow-y-auto">
              {!selectedFood ? (
                <>
                  <div className="relative mb-4">
                    <Search size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-foreground/40" />
                    <input 
                      autoFocus
                      type="text"
                      placeholder="Search foods (e.g. Roti, Poha)..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="w-full bg-surface border-none rounded-2xl pl-11 pr-4 py-3.5 text-sm font-semibold text-foreground outline-none focus:ring-2 focus:ring-accent-fit/20"
                    />
                  </div>
                  
                  <div className="flex flex-col gap-2">
                    {filteredPresets.map((food, idx) => (
                      <div 
                        key={idx}
                        onClick={() => setSelectedFood(food)}
                        className="p-3.5 rounded-2xl hover:bg-surface active:scale-[0.99] cursor-pointer flex justify-between items-center transition-all border border-transparent hover:border-ring-soft/50"
                      >
                        <div>
                          <p className="font-bold text-sm text-foreground mb-0.5">{food.item}</p>
                          <p className="text-[11px] text-foreground/50 font-medium">P:{food.p}g • C:{food.c}g • F:{food.f}g</p>
                        </div>
                        <div className="flex items-center gap-3">
                          <span className="font-bold text-sm text-accent-fit">{food.kcal} kcal</span>
                          <Plus size={16} className="text-foreground/30" />
                        </div>
                      </div>
                    ))}
                    {filteredPresets.length === 0 && (
                      <p className="text-center text-foreground/40 text-sm font-medium py-10">No foods found. Try searching for "Rice" or "Paneer".</p>
                    )}
                  </div>
                </>
              ) : (
                <div className="py-6 flex flex-col items-center text-center animate-fade-in">
                  <div className="w-16 h-16 bg-accent-fit/10 rounded-full flex items-center justify-center text-accent-fit mb-4">
                    <Utensils size={28} />
                  </div>
                  <h3 className="text-xl font-bold text-foreground">{selectedFood.item}</h3>
                  <p className="text-sm font-medium text-foreground/50 mt-1">Adjust your serving size</p>
                  
                  <div className="flex items-center gap-6 mt-8 mb-6">
                    <button 
                      onClick={() => setServings(Math.max(0.5, servings - 0.5))}
                      className="h-12 w-12 rounded-full bg-surface flex items-center justify-center text-foreground hover:bg-surface-muted active:scale-95"
                    >-</button>
                    <span className="text-4xl font-black w-16 text-center tabular-nums">{servings}</span>
                    <button 
                      onClick={() => setServings(servings + 0.5)}
                      className="h-12 w-12 rounded-full bg-surface flex items-center justify-center text-foreground hover:bg-surface-muted active:scale-95"
                    >+</button>
                  </div>

                  <div className="flex gap-4 w-full bg-surface p-4 rounded-2xl justify-between px-6 mb-8">
                    <div className="text-center">
                      <p className="text-[10px] uppercase font-bold text-foreground/40">Calories</p>
                      <p className="font-bold text-accent-fit">{Math.round(selectedFood.kcal * servings)}</p>
                    </div>
                    <div className="text-center">
                      <p className="text-[10px] uppercase font-bold text-foreground/40">Protein</p>
                      <p className="font-bold">{Math.round(selectedFood.p * servings)}g</p>
                    </div>
                    <div className="text-center">
                      <p className="text-[10px] uppercase font-bold text-foreground/40">Carbs</p>
                      <p className="font-bold">{Math.round(selectedFood.c * servings)}g</p>
                    </div>
                    <div className="text-center">
                      <p className="text-[10px] uppercase font-bold text-foreground/40">Fat</p>
                      <p className="font-bold">{Math.round(selectedFood.f * servings)}g</p>
                    </div>
                  </div>

                  <button 
                    onClick={handleLogFood}
                    className="w-full h-14 rounded-2xl bg-foreground text-background font-bold text-sm shadow-xl active:scale-[0.98] transition-all"
                  >
                    Log {selectedCategory}
                  </button>
                  <button 
                    onClick={() => setSelectedFood(null)}
                    className="w-full mt-3 h-12 rounded-2xl font-bold text-sm text-foreground/60 active:scale-95"
                  >
                    Back to Search
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
