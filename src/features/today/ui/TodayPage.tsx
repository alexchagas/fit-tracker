import { useMemo, useState } from "react";
import type { ActivityEntry, MealEntry, Settings, WeightEntry } from "@/shared/types";
import { Card } from "@/shared/ui/Card";
import { Button } from "@/shared/ui/Button";
import { Badge } from "@/shared/ui/Badge";
import { ProgressBar } from "@/shared/ui/ProgressBar";
import { PromptDrawer } from "@/features/importer/ui/PromptDrawer";
import { cn } from "@/shared/lib/cn";

const MEAL_PROMPT = `Você é um nutricionista e calculador de macros.\n\nVou te passar uma descrição livre do que eu comi hoje.\nQuero que você estime calorias, proteínas, carboidratos e gorduras.\n\nRegras:\n- Se faltar quantidade, faça suposições razoáveis e liste em \"assumptions\".\n- Responda apenas em JSON.\n- Formato fixo:\n{\n  \"meal\": { \"date\": \"YYYY-MM-DD\", \"name\": \"Café da manhã\" },\n  \"items\": [\n    {\n      \"description\": \"Descrição\",\n      \"quantity\": \"Quantidade\",\n      \"calories\": 0,\n      \"protein_g\": 0,\n      \"carbs_g\": 0,\n      \"fat_g\": 0,\n      \"notes\": \"\"\n    }\n  ],\n  \"totals\": { \"calories\": 0, \"protein_g\": 0, \"carbs_g\": 0, \"fat_g\": 0 },\n  \"assumptions\": []\n}\n\nEntrada:\n[COLE AQUI A DESCRIÇÃO DO QUE COMI]`;

const ACTIVITY_PROMPT = `Você é um especialista em gasto calórico.\n\nVou te passar atividades físicas feitas no dia.\nQuero estimar o gasto calórico total.\n\nRegras:\n- Se faltar duração/intensidade, faça suposições razoáveis e liste em \"assumptions\".\n- Responda apenas em JSON.\n- Formato fixo:\n{\n  \"activity\": { \"date\": \"YYYY-MM-DD\", \"name\": \"Treino\" },\n  \"items\": [\n    {\n      \"description\": \"Descrição\",\n      \"duration_min\": 0,\n      \"intensity\": \"leve|moderada|alta\",\n      \"calories\": 0,\n      \"notes\": \"\"\n    }\n  ],\n  \"total_calories\": 0,\n  \"assumptions\": []\n}\n\nEntrada:\n[COLE AQUI AS ATIVIDADES]`;

const WEIGHT_PROMPT = `Quero apenas registrar meu peso do dia.\n\nRegras:\n- Responda apenas em JSON no formato fixo.\n\nFormato:\n{\n  \"date\": \"YYYY-MM-DD\",\n  \"weight_kg\": 0,\n  \"notes\": \"\"\n}\n\nEntrada:\nData: [AAAA-MM-DD]\nPeso: [KG]\nObservações: [opcional]`;

type PromptType = "meal" | "activity" | "weight";

type TodayPageProps = {
  selectedDate: string;
  onDateChange: (date: string) => void;
  settings: Settings;
  meals: MealEntry[];
  activities: ActivityEntry[];
  weights: WeightEntry[];
  onImportMeal: (payload: string) => void;
  onImportActivity: (payload: string) => void;
  onImportWeight: (payload: string) => void;
  onDeleteMeal: (id?: number) => void;
  onDeleteActivity: (id?: number) => void;
  onPromptCopied: () => void;
};

const formatDate = (value: string) => {
  const date = new Date(`${value}T00:00:00`);
  return new Intl.DateTimeFormat("pt-BR", {
    weekday: "long",
    day: "2-digit",
    month: "long",
    year: "numeric"
  }).format(date);
};

export function TodayPage({
  selectedDate,
  onDateChange,
  settings,
  meals,
  activities,
  weights,
  onImportMeal,
  onImportActivity,
  onImportWeight,
  onDeleteMeal,
  onDeleteActivity,
  onPromptCopied
}: TodayPageProps) {
  const [importType, setImportType] = useState<PromptType>("meal");
  const [payload, setPayload] = useState("");

  const dayMeals = useMemo(
    () => meals.filter((meal) => meal.date === selectedDate),
    [meals, selectedDate]
  );

  const dayActivities = useMemo(
    () => activities.filter((activity) => activity.date === selectedDate),
    [activities, selectedDate]
  );

  const dayWeight = useMemo(
    () => weights.find((weight) => weight.date === selectedDate),
    [weights, selectedDate]
  );

  const mealTotals = useMemo(() => {
    return dayMeals.reduce(
      (acc, meal) => {
        acc.calories += meal.totals?.calories ?? 0;
        acc.protein += meal.totals?.protein_g ?? 0;
        acc.carbs += meal.totals?.carbs_g ?? 0;
        acc.fat += meal.totals?.fat_g ?? 0;
        return acc;
      },
      { calories: 0, protein: 0, carbs: 0, fat: 0 }
    );
  }, [dayMeals]);

  const activityTotal = useMemo(
    () => dayActivities.reduce((acc, activity) => acc + (activity.totalCalories ?? 0), 0),
    [dayActivities]
  );

  const netCalories = mealTotals.calories - activityTotal;
  const remainingCalories = settings.dailyCalories - netCalories;
  const progressCalories = Math.min((netCalories / settings.dailyCalories) * 100, 100);

  const progressProtein = Math.min((mealTotals.protein / settings.dailyProtein) * 100, 100);
  const progressCarbs = Math.min((mealTotals.carbs / settings.dailyCarbs) * 100, 100);
  const progressFat = Math.min((mealTotals.fat / settings.dailyFat) * 100, 100);

  const entries = useMemo(() => {
    const mealEntries = dayMeals.map((meal) => ({
      type: "meal" as const,
      id: meal.id,
      title: meal.name,
      subtitle: meal.items?.map((item) => item.description).slice(0, 2).join(", ") || "",
      calories: meal.totals?.calories ?? 0
    }));

    const activityEntries = dayActivities.map((activity) => ({
      type: "activity" as const,
      id: activity.id,
      title: activity.name,
      subtitle: activity.items?.[0]?.description || "Atividade registrada",
      calories: activity.totalCalories ?? 0
    }));

    return [...mealEntries, ...activityEntries];
  }, [dayMeals, dayActivities]);

  const prompt =
    importType === "meal" ? MEAL_PROMPT : importType === "activity" ? ACTIVITY_PROMPT : WEIGHT_PROMPT;

  function handleImport() {
    if (importType === "meal") {
      onImportMeal(payload);
    }
    if (importType === "activity") {
      onImportActivity(payload);
    }
    if (importType === "weight") {
      onImportWeight(payload);
    }
    setPayload("");
  }

  return (
    <div className="mx-auto max-w-4xl px-4 pb-12 pt-6">
      <header className="mb-6">
        <div className="flex items-center justify-between">
          <div>
            <div className="mb-1 flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-accent">
              <span className="material-symbols-rounded text-sm">track_changes</span>
              Fit Tracker
            </div>
            <h1 className="text-2xl font-bold text-ink">Resumo do dia</h1>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                const date = new Date(`${selectedDate}T00:00:00`);
                date.setDate(date.getDate() - 1);
                onDateChange(date.toISOString().slice(0, 10));
              }}
              className="flex h-8 w-8 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-600"
              aria-label="Dia anterior"
            >
              <span className="material-symbols-rounded text-[16px]">chevron_left</span>
            </button>
            <input
              type="date"
              value={selectedDate}
              onChange={(event) => onDateChange(event.target.value)}
              className="h-8 rounded-lg border border-slate-200 bg-white px-2 text-xs font-semibold leading-none text-slate-700"
            />
            <button
              type="button"
              onClick={() => {
                const date = new Date(`${selectedDate}T00:00:00`);
                date.setDate(date.getDate() + 1);
                onDateChange(date.toISOString().slice(0, 10));
              }}
              className="flex h-8 w-8 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-600"
              aria-label="Próximo dia"
            >
              <span className="material-symbols-rounded text-[16px]">chevron_right</span>
            </button>
          </div>
        </div>
        <div className="mt-3 flex items-center justify-between gap-3">
          <p className="text-sm text-muted">{formatDate(selectedDate)}</p>
          <div className="text-[10px] font-semibold uppercase tracking-widest text-muted">Navegar</div>
        </div>
      </header>

      <Card className="mb-6">
        <div className="grid gap-6 md:grid-cols-[1fr_1.1fr]">
          <div className="flex flex-col items-center justify-center">
            <div
              className="circular-progress flex h-40 w-40 flex-col items-center justify-center rounded-full"
              style={{
                background: `radial-gradient(closest-side, #ffffff 82%, transparent 0 100%), conic-gradient(#10b981 ${progressCalories}%, #e2e8f0 0)`
              }}
            >
              <span className="text-2xl font-bold text-ink">{Math.abs(remainingCalories).toFixed(0)}</span>
              <span className="text-[10px] font-semibold uppercase tracking-widest text-muted">
                {remainingCalories >= 0 ? "kcal restantes" : "kcal acima"}
              </span>
            </div>
            <div className="mt-5 flex items-center gap-4 text-center text-xs">
              <div>
                <p className="label">Meta</p>
                <p className="font-semibold text-ink">{settings.dailyCalories}</p>
              </div>
              <div className="h-7 w-px bg-slate-200" />
              <div>
                <p className="label">Alimento</p>
                <p className="font-semibold text-ink">{mealTotals.calories.toFixed(0)}</p>
              </div>
              <div className="h-7 w-px bg-slate-200" />
              <div>
                <p className="label">Exercício</p>
                <p className="font-semibold text-primary">{activityTotal.toFixed(0)}</p>
              </div>
            </div>
          </div>

          <div className="space-y-4">
            <h3 className="text-xs font-bold uppercase tracking-widest text-muted">Macronutrientes</h3>
            <div className="space-y-2">
              <div className="flex items-center justify-between text-sm">
                <span className="font-medium">Proteínas</span>
                <span className="text-muted">{mealTotals.protein.toFixed(0)}g / {settings.dailyProtein}g</span>
              </div>
              <ProgressBar value={progressProtein} color="bg-blue-500" />
            </div>
            <div className="space-y-2">
              <div className="flex items-center justify-between text-sm">
                <span className="font-medium">Carboidratos</span>
                <span className="text-muted">{mealTotals.carbs.toFixed(0)}g / {settings.dailyCarbs}g</span>
              </div>
              <ProgressBar value={progressCarbs} color="bg-amber-500" />
            </div>
            <div className="space-y-2">
              <div className="flex items-center justify-between text-sm">
                <span className="font-medium">Gorduras</span>
                <span className="text-muted">{mealTotals.fat.toFixed(0)}g / {settings.dailyFat}g</span>
              </div>
              <ProgressBar value={progressFat} color="bg-rose-500" />
            </div>
            <div className="flex items-center gap-2">
              <Badge tone={remainingCalories >= 0 ? "good" : "warn"}>
                {remainingCalories >= 0 ? "Dentro da meta" : "Acima da meta"}
              </Badge>
              {dayWeight ? (
                <Badge tone="neutral">Peso {dayWeight.weight.toFixed(1)} kg</Badge>
              ) : null}
            </div>
          </div>
        </div>
      </Card>

      <section className="mb-6">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-xl font-bold text-ink">Entradas do dia</h2>
          <button className="text-sm font-semibold text-primary">Ver tudo</button>
        </div>
        <div className="space-y-3">
          {entries.length === 0 ? (
            <Card className="border-dashed text-sm text-muted">Nenhuma entrada registrada.</Card>
          ) : (
            entries.map((entry) => (
              <div
                key={`${entry.type}-${entry.id}`}
                className={cn(
                  "flex items-center gap-4 rounded-2xl border border-slate-100 bg-white p-4 shadow-sm",
                  entry.type === "activity" && "border-l-4 border-l-primary"
                )}
              >
                <div
                  className={cn(
                    "flex h-12 w-12 items-center justify-center rounded-xl",
                    entry.type === "meal" && "bg-amber-100 text-amber-600",
                    entry.type === "activity" && "bg-emerald-100 text-emerald-600"
                  )}
                >
                  <span className="material-symbols-rounded">
                    {entry.type === "meal" ? "restaurant" : "fitness_center"}
                  </span>
                </div>
                <div className="flex-1">
                  <p className="text-sm font-bold text-ink">{entry.title}</p>
                  <p className="text-xs text-muted">{entry.subtitle}</p>
                </div>
                <div className="text-right">
                  <p className={cn("text-sm font-bold", entry.type === "activity" && "text-primary")}>
                    {entry.type === "activity" ? "-" : ""}
                    {entry.calories}
                    <span className="ml-1 text-[10px] font-medium text-muted">kcal</span>
                  </p>
                  <button
                    type="button"
                    onClick={() =>
                      entry.type === "meal" ? onDeleteMeal(entry.id) : onDeleteActivity(entry.id)
                    }
                    className="text-[10px] font-semibold uppercase tracking-widest text-muted"
                  >
                    Excluir
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </section>

      <section className="mb-6 grid grid-cols-2 gap-4">
        <Button onClick={() => setImportType("meal")}>
          <span className="material-symbols-rounded text-2xl">add_circle</span>
          Adicionar refeição
        </Button>
        <Button variant="secondary" onClick={() => setImportType("activity")}>
          <span className="material-symbols-rounded text-2xl">exercise</span>
          Adicionar atividade
        </Button>
      </section>

      <section>
        <Card className="border-dashed">
          <div className="mb-4 flex items-center gap-3">
            <span className="material-symbols-rounded text-primary">auto_awesome</span>
            <h3 className="text-lg font-bold text-ink">Assistente de log</h3>
          </div>
          <p className="text-sm text-muted">
            Gere o prompt no seu assistente de IA, cole a resposta aqui e salve com um toque.
          </p>

          <div className="mt-4 flex flex-wrap gap-2">
            {[
              { key: "meal", label: "Refeição" },
              { key: "activity", label: "Atividade" },
              { key: "weight", label: "Peso" }
            ].map((item) => (
              <button
                key={item.key}
                type="button"
                onClick={() => setImportType(item.key as PromptType)}
                className={cn(
                  "rounded-full border px-4 py-2 text-xs font-bold",
                  importType === item.key
                    ? "border-primary bg-primary text-white"
                    : "border-slate-200 text-slate-700"
                )}
              >
                {item.label}
              </button>
            ))}
          </div>

          <div className="mt-4">
            <textarea
              className="h-36 w-full rounded-2xl border border-slate-200 bg-slate-50 p-4 text-xs font-mono"
              placeholder="Cole aqui a resposta retornada pela IA..."
              value={payload}
              onChange={(event) => setPayload(event.target.value)}
            />
            <div className="mt-3 flex flex-wrap gap-2">
              <PromptDrawer
                title="Prompt de importação"
                prompt={prompt}
                onCopy={onPromptCopied}
              />
              <Button onClick={handleImport}>Salvar entrada</Button>
            </div>
          </div>
        </Card>
      </section>
    </div>
  );
}
