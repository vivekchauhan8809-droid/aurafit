export type TabId = "home" | "workout" | "nutrition" | "progress" | "coach";

export interface Exercise {
  name: string;
  sets: string;
  rest: string;
  done: boolean;
}

export interface Meal {
  id?: string;
  name: string;
  item: string;
  kcal: number;
  p: number;
  c: number;
  f: number;
}

export interface WorkoutProgress {
  doneCount: number;
  totalCount: number;
  pct: number;
}
