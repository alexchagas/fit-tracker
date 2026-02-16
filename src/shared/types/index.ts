export type MacroTotals = {
  calories: number;
  protein_g: number;
  carbs_g: number;
  fat_g: number;
};

export type MealItem = {
  description: string;
  quantity: string;
  calories: number;
  protein_g: number;
  carbs_g: number;
  fat_g: number;
  notes?: string;
};

export type MealPayload = {
  meal: {
    date: string;
    name: string;
  };
  items: MealItem[];
  totals: MacroTotals;
  assumptions?: string[];
};

export type MealEntry = MealPayload & {
  id?: number;
  date: string;
  name: string;
  createdAt: string;
};

export type ActivityItem = {
  description: string;
  duration_min: number;
  intensity: "leve" | "moderada" | "alta" | string;
  calories: number;
  notes?: string;
};

export type ActivityPayload = {
  activity: {
    date: string;
    name: string;
  };
  items: ActivityItem[];
  total_calories: number;
  assumptions?: string[];
};

export type ActivityEntry = ActivityPayload & {
  id?: number;
  date: string;
  name: string;
  totalCalories: number;
  createdAt: string;
};

export type WeightPayload = {
  date: string;
  weight_kg: number;
  notes?: string;
};

export type WeightEntry = {
  date: string;
  weight: number;
  notes?: string;
};

export type Settings = {
  dailyCalories: number;
  dailyProtein: number;
  dailyCarbs: number;
  dailyFat: number;
  dailyWater: number;
  startWeight: number;
  targetWeight: number;
  targetDate: string;
  weeklyAdjustmentEnabled: boolean;
  weeklyExtraCalories: number;
  weeklyDays: string[];
  displayName: string;
  hasOnboarded: boolean;
  startDate: string;
  heightCm: number;
  sex: "masculino" | "feminino" | "outro";
  activityLevel: "sedentario" | "leve" | "moderado" | "alto";
  activityFrequencyPerWeek: number;
  activityType: string;
  age: number;
};
