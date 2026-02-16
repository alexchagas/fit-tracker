import { useEffect, useMemo, useState } from "react";
import { addRecord, deleteRecord, getAll, getSettings, putRecord, saveSettings } from "@/shared/api/db";
import { BottomNav } from "@/shared/ui/BottomNav";
import type {
  ActivityEntry,
  ActivityPayload,
  MealEntry,
  MealPayload,
  Settings,
  WeightEntry,
  WeightPayload
} from "@/shared/types";
import { TodayPage } from "@/features/today/ui/TodayPage";
import { GoalsPage } from "@/features/goals/ui/GoalsPage";
import { WeekPage } from "@/features/week/ui/WeekPage";
import { SettingsPage } from "@/features/settings/ui/SettingsPage";
import { WelcomePage } from "@/features/welcome/ui/WelcomePage";
import { Toast } from "@/shared/ui/Toast";
import { importBackup, resetAllData } from "@/shared/api/backup";

const todayIso = () => new Date().toISOString().slice(0, 10);

const DEFAULT_SETTINGS: Settings = {
  dailyCalories: 2000,
  dailyProtein: 150,
  dailyCarbs: 200,
  dailyFat: 60,
  dailyWater: 2500,
  startWeight: 82,
  targetWeight: 75,
  targetDate: "",
  weeklyAdjustmentEnabled: true,
  weeklyExtraCalories: 400,
  weeklyDays: ["sab", "dom"],
  displayName: "João",
  hasOnboarded: false,
  startDate: "",
  heightCm: 0,
  sex: "outro",
  activityLevel: "sedentario",
  activityFrequencyPerWeek: 0,
  activityType: "",
  age: 0
};

type TabKey = "today" | "week" | "goals" | "settings";

const NAV_ITEMS = [
  { key: "today", label: "Hoje", icon: "dashboard" },
  { key: "week", label: "Semana", icon: "leaderboard" },
  { key: "goals", label: "Metas", icon: "track_changes" },
  { key: "settings", label: "Config", icon: "settings" }
] as const;

function safeNumber(value: unknown, fallback = 0) {
  const num = Number(value);
  return Number.isFinite(num) ? num : fallback;
}

function safeString(value: unknown, fallback = "") {
  return typeof value === "string" ? value : fallback;
}

function clampSex(value: unknown, fallback: Settings["sex"]) {
  if (value === "masculino" || value === "feminino" || value === "outro") {
    return value;
  }
  return fallback;
}

function clampActivityLevel(value: unknown, fallback: Settings["activityLevel"]) {
  if (value === "sedentario" || value === "leve" || value === "moderado" || value === "alto") {
    return value;
  }
  return fallback;
}

function parseJson<T>(text: string): { data?: T; error?: string } {
  if (!text.trim()) {
    return { error: "Cole a resposta da IA para importar." };
  }
  try {
    return { data: JSON.parse(text) as T };
  } catch {
    return { error: "Formato inválido. Verifique se está completo e bem formatado." };
  }
}

function validateMeal(data: MealPayload) {
  if (!data?.meal || !Array.isArray(data.items) || !data.totals) {
    return "Formato inválido para refeição.";
  }
  return null;
}

function validateActivity(data: ActivityPayload) {
  if (!data?.activity || !Array.isArray(data.items)) {
    return "Formato inválido para atividade.";
  }
  return null;
}

function validateWeight(data: WeightPayload) {
  if (!data?.date || data.weight_kg === undefined) {
    return "Formato inválido para peso.";
  }
  return null;
}

export function App() {
  const [settings, setSettings] = useState<Settings>(DEFAULT_SETTINGS);
  const [selectedDate, setSelectedDate] = useState(todayIso());
  const [meals, setMeals] = useState<MealEntry[]>([]);
  const [activities, setActivities] = useState<ActivityEntry[]>([]);
  const [weights, setWeights] = useState<WeightEntry[]>([]);
  const [activeTab, setActiveTab] = useState<TabKey>("today");
  const [feedback, setFeedback] = useState<{ message: string; tone?: "success" | "info" | "error" } | null>(null);

  useEffect(() => {
    async function loadAll() {
      const storedSettings = await getSettings<Settings>();
      if (storedSettings) {
        const { id, ...rest } = storedSettings as Settings & { id: string };
        setSettings({ ...DEFAULT_SETTINGS, ...rest });
      }
      const [storedMeals, storedActivities, storedWeights] = await Promise.all([
        getAll<MealEntry>("meals"),
        getAll<ActivityEntry>("activities"),
        getAll<WeightEntry>("weights")
      ]);
      setMeals(storedMeals || []);
      setActivities(storedActivities || []);
      setWeights(storedWeights || []);
    }
    loadAll();
  }, []);

  function setNotice(message: string, tone: "success" | "info" | "error" = "info") {
    setFeedback({ message, tone });
    window.clearTimeout((setNotice as typeof setNotice & { timer?: number }).timer);
    (setNotice as typeof setNotice & { timer?: number }).timer = window.setTimeout(() =>
      setFeedback(null),
    2600);
  }

  async function handleSaveSettings(nextSettings: Settings) {
    const updated = { ...nextSettings, hasOnboarded: true };
    setSettings(updated);
    await saveSettings(updated);
    setNotice("Metas salvas.", "success");
  }

  async function handleMealImport(payload: string) {
    const { data, error } = parseJson<MealPayload>(payload);
    if (error || !data) {
      setNotice(error ?? "Erro ao importar refeição.");
      return;
    }
    const validationError = validateMeal(data);
    if (validationError) {
      setNotice(validationError);
      return;
    }

    const entry: MealEntry = {
      ...data,
      date: data.meal.date || selectedDate,
      name: data.meal.name || "Refeição",
      createdAt: new Date().toISOString()
    };

    const id = await addRecord("meals", entry);
    setMeals((prev) => [...prev, { ...entry, id }]);
    setNotice("Refeição salva.", "success");
  }

  async function handleActivityImport(payload: string) {
    const { data, error } = parseJson<ActivityPayload>(payload);
    if (error || !data) {
      setNotice(error ?? "Erro ao importar atividade.");
      return;
    }
    const validationError = validateActivity(data);
    if (validationError) {
      setNotice(validationError);
      return;
    }

    const entry: ActivityEntry = {
      ...data,
      date: data.activity.date || selectedDate,
      name: data.activity.name || "Atividade",
      totalCalories: safeNumber(data.total_calories),
      createdAt: new Date().toISOString()
    };

    const id = await addRecord("activities", entry);
    setActivities((prev) => [...prev, { ...entry, id }]);
    setNotice("Atividade salva.", "success");
  }

  async function handleWeightImport(payload: string) {
    const { data, error } = parseJson<WeightPayload>(payload);
    if (error || !data) {
      setNotice(error ?? "Erro ao importar peso.");
      return;
    }
    const validationError = validateWeight(data);
    if (validationError) {
      setNotice(validationError);
      return;
    }

    const entry: WeightEntry = {
      date: data.date,
      weight: safeNumber(data.weight_kg),
      notes: data.notes || ""
    };

    await putRecord("weights", entry);
    setWeights((prev) => {
      const filtered = prev.filter((item) => item.date !== entry.date);
      return [...filtered, entry];
    });
    setNotice("Peso salvo.", "success");
  }

  async function handleDeleteMeal(id?: number) {
    if (!id) return;
    await deleteRecord("meals", id);
    setMeals((prev) => prev.filter((meal) => meal.id !== id));
  }

  async function handleDeleteActivity(id?: number) {
    if (!id) return;
    await deleteRecord("activities", id);
    setActivities((prev) => prev.filter((activity) => activity.id !== id));
  }

  const content = useMemo(() => {
    if (!settings.hasOnboarded) {
      return (
        <WelcomePage
          settings={settings}
          onStart={async () => {
            const updated = { ...settings, hasOnboarded: true };
            setSettings(updated);
            await saveSettings(updated);
          }}
          onGoToGoals={async () => {
            const updated = { ...settings, hasOnboarded: true };
            setSettings(updated);
            await saveSettings(updated);
            setActiveTab("goals");
          }}
          onApplyGoals={async (payload) => {
            if (!payload.trim()) {
              setNotice("Cole o JSON de metas para aplicar.", "info");
              return;
            }
            try {
              const data = JSON.parse(payload) as Partial<Settings>;
              const updated: Settings = {
                ...settings,
                dailyCalories: safeNumber(data.dailyCalories, settings.dailyCalories),
                dailyProtein: safeNumber(data.dailyProtein, settings.dailyProtein),
                dailyCarbs: safeNumber(data.dailyCarbs, settings.dailyCarbs),
                dailyFat: safeNumber(data.dailyFat, settings.dailyFat),
                dailyWater: safeNumber(data.dailyWater, settings.dailyWater),
                startWeight: safeNumber(data.startWeight, settings.startWeight),
                startDate: safeString(data.startDate, settings.startDate),
                heightCm: safeNumber(data.heightCm, settings.heightCm),
                sex: clampSex(data.sex, settings.sex),
                activityLevel: clampActivityLevel(data.activityLevel, settings.activityLevel),
                activityFrequencyPerWeek: safeNumber(
                  data.activityFrequencyPerWeek,
                  settings.activityFrequencyPerWeek
                ),
                activityType: safeString(data.activityType, settings.activityType),
                age: safeNumber(data.age, settings.age),
                targetWeight: safeNumber(data.targetWeight, settings.targetWeight),
                targetDate: safeString(data.targetDate, settings.targetDate),
                weeklyAdjustmentEnabled: typeof data.weeklyAdjustmentEnabled === "boolean"
                  ? data.weeklyAdjustmentEnabled
                  : settings.weeklyAdjustmentEnabled,
                weeklyExtraCalories: safeNumber(data.weeklyExtraCalories, settings.weeklyExtraCalories),
                weeklyDays: Array.isArray(data.weeklyDays) ? data.weeklyDays : settings.weeklyDays,
                hasOnboarded: true
              };
              if (updated.startDate && updated.targetDate && updated.startWeight && updated.targetWeight) {
                const start = new Date(`${updated.startDate}T00:00:00`);
                const end = new Date(`${updated.targetDate}T00:00:00`);
                const days = Math.max((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24), 1);
                const weeks = days / 7;
                const loss = updated.startWeight - updated.targetWeight;
                if (loss > 0 && weeks > 0 && loss / weeks > 1) {
                  const confirm = window.confirm(
                    "A perda estimada é acima de 1 kg/semana. Isso pode não ser saudável. Deseja continuar?"
                  );
                  if (!confirm) {
                    setNotice("Ajuste suas metas para algo mais seguro.", "info");
                    return;
                  }
                }
              }
              setSettings(updated);
              await saveSettings(updated);
              setNotice("Metas aplicadas com sucesso.", "success");
              setActiveTab("today");
            } catch {
              setNotice("JSON inválido. Verifique o formato do prompt.", "error");
            }
          }}
          onCopyPrompt={() =>
            setNotice("Prompt copiado para a área de transferência.", "success")
          }
        />
      );
    }
    if (activeTab === "goals") {
      return (
        <GoalsPage
          settings={settings}
          weights={weights}
          onSave={handleSaveSettings}
        />
      );
    }

    if (activeTab === "week") {
      return (
        <WeekPage
          anchorDate={selectedDate}
          onChangeAnchor={setSelectedDate}
          settings={settings}
          meals={meals}
          activities={activities}
          weights={weights}
        />
      );
    }

    if (activeTab === "settings") {
      return (
        <SettingsPage
          settings={settings}
          meals={meals}
          activities={activities}
          weights={weights}
          onImport={async (data) => {
            await importBackup(data);
            setMeals(await getAll<MealEntry>("meals"));
            setActivities(await getAll<ActivityEntry>("activities"));
            setWeights(await getAll<WeightEntry>("weights"));
            const updatedSettings = await getSettings<Settings>();
            if (updatedSettings) {
              const { id, ...rest } = updatedSettings as Settings & { id: string };
              setSettings({ ...DEFAULT_SETTINGS, ...rest });
            }
          }}
          onReset={async () => {
            await resetAllData();
            setMeals([]);
            setActivities([]);
            setWeights([]);
            setSettings(DEFAULT_SETTINGS);
          }}
          onNotify={setNotice}
        />
      );
    }

    return (
      <TodayPage
        selectedDate={selectedDate}
        onDateChange={setSelectedDate}
        settings={settings}
        meals={meals}
        activities={activities}
        weights={weights}
        onDeleteMeal={handleDeleteMeal}
        onDeleteActivity={handleDeleteActivity}
        onImportMeal={handleMealImport}
        onImportActivity={handleActivityImport}
        onImportWeight={handleWeightImport}
        onPromptCopied={() => setNotice("Prompt copiado para a área de transferência.", "success")}
        feedback={feedback?.message ?? null}
      />
    );
  }, [activeTab, activities, meals, selectedDate, settings, weights]);

  return (
    <div className="min-h-screen pb-24">
      {feedback ? (
        <div className="pointer-events-none fixed right-4 top-4 z-50">
          <Toast message={feedback.message} tone={feedback.tone} />
        </div>
      ) : null}
      {content}
      {settings.hasOnboarded ? (
        <BottomNav active={activeTab} onChange={setActiveTab} items={[...NAV_ITEMS]} />
      ) : null}
    </div>
  );
}
