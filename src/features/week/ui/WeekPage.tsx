import { useMemo } from "react";
import type { ActivityEntry, MealEntry, Settings, WeightEntry } from "@/shared/types";
import { Card } from "@/shared/ui/Card";
import { Badge } from "@/shared/ui/Badge";
import { ProgressBar } from "@/shared/ui/ProgressBar";
import { cn } from "@/shared/lib/cn";

const DAY_KEYS = ["dom", "seg", "ter", "qua", "qui", "sex", "sab"] as const;

function startOfWeek(date: Date) {
  const day = date.getDay();
  const diff = (day + 6) % 7;
  const start = new Date(date);
  start.setDate(date.getDate() - diff);
  start.setHours(0, 0, 0, 0);
  return start;
}

function addDays(date: Date, days: number) {
  const next = new Date(date);
  next.setDate(date.getDate() + days);
  return next;
}

function toIso(date: Date) {
  return date.toISOString().slice(0, 10);
}

function formatRange(start: Date, end: Date) {
  const formatter = new Intl.DateTimeFormat("pt-BR", { day: "2-digit", month: "short" });
  return `${formatter.format(start)} – ${formatter.format(end)}`;
}

function formatWeekday(date: Date) {
  return new Intl.DateTimeFormat("pt-BR", { weekday: "short" }).format(date);
}

type WeekPageProps = {
  anchorDate: string;
  onChangeAnchor: (value: string) => void;
  settings: Settings;
  meals: MealEntry[];
  activities: ActivityEntry[];
  weights: WeightEntry[];
};

export function WeekPage({
  anchorDate,
  onChangeAnchor,
  settings,
  meals,
  activities,
  weights
}: WeekPageProps) {
  const anchor = new Date(`${anchorDate}T00:00:00`);
  const weekStart = startOfWeek(anchor);
  const weekDays = Array.from({ length: 7 }, (_, index) => addDays(weekStart, index));

  const weekSummary = useMemo(() => {
    return weekDays.map((date) => {
      const iso = toIso(date);
      const dayMeals = meals.filter((meal) => meal.date === iso);
      const dayActivities = activities.filter((activity) => activity.date === iso);
      const caloriesIn = dayMeals.reduce((acc, meal) => acc + (meal.totals?.calories ?? 0), 0);
      const caloriesOut = dayActivities.reduce((acc, activity) => acc + (activity.totalCalories ?? 0), 0);
      const net = caloriesIn - caloriesOut;
      const dayKey = DAY_KEYS[date.getDay()];
      const extra = settings.weeklyAdjustmentEnabled && settings.weeklyDays.includes(dayKey)
        ? settings.weeklyExtraCalories
        : 0;
      const goal = settings.dailyCalories + extra;
      return {
        iso,
        label: formatWeekday(date),
        caloriesIn,
        caloriesOut,
        net,
        goal
      };
    });
  }, [activities, meals, settings, weekDays]);

  const totals = useMemo(() => {
    return weekSummary.reduce(
      (acc, day) => {
        acc.in += day.caloriesIn;
        acc.out += day.caloriesOut;
        acc.net += day.net;
        acc.goal += day.goal;
        return acc;
      },
      { in: 0, out: 0, net: 0, goal: 0 }
    );
  }, [weekSummary]);

  const weightWeek = useMemo(() => {
    const weekIso = weekDays.map((date) => toIso(date));
    return weights.filter((entry) => weekIso.includes(entry.date));
  }, [weekDays, weights]);

  const sortedWeights = [...weightWeek].sort((a, b) => (a.date > b.date ? -1 : 1));
  const firstWeight = sortedWeights[sortedWeights.length - 1];
  const lastWeight = sortedWeights[0];
  const weightDelta =
    firstWeight && lastWeight ? (lastWeight.weight - firstWeight.weight).toFixed(1) : null;

  return (
    <div className="mx-auto max-w-4xl px-4 pb-12 pt-6">
      <header className="mb-6">
        <div className="flex items-center justify-between">
          <div>
            <div className="mb-1 flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-accent">
              <span className="material-symbols-rounded text-sm">leaderboard</span>
              Fit Tracker
            </div>
            <h1 className="text-2xl font-bold text-ink">Resumo semanal</h1>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => onChangeAnchor(toIso(addDays(weekStart, -7)))}
              className="flex h-8 w-8 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-600"
              aria-label="Semana anterior"
            >
              <span className="material-symbols-rounded text-[16px]">chevron_left</span>
            </button>
            <span className="rounded-full bg-slate-100 px-3 py-1 text-[10px] font-semibold uppercase tracking-widest text-slate-500">
              {formatRange(weekStart, addDays(weekStart, 6))}
            </span>
            <button
              type="button"
              onClick={() => onChangeAnchor(toIso(addDays(weekStart, 7)))}
              className="flex h-8 w-8 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-600"
              aria-label="Próxima semana"
            >
              <span className="material-symbols-rounded text-[16px]">chevron_right</span>
            </button>
          </div>
        </div>
      </header>

      <section className="mb-6 grid gap-4 md:grid-cols-3">
        <Card>
          <p className="label">Média diária</p>
          <p className="mt-2 text-2xl font-bold text-ink">
            {Math.round(totals.net / 7)} kcal
          </p>
          <p className="mt-2 text-xs text-muted">Meta média {Math.round(totals.goal / 7)} kcal</p>
        </Card>
        <Card>
          <p className="label">Entradas</p>
          <p className="mt-2 text-2xl font-bold text-ink">{Math.round(totals.in)} kcal</p>
          <p className="mt-2 text-xs text-muted">Gasto {Math.round(totals.out)} kcal</p>
        </Card>
        <Card>
          <p className="label">Peso na semana</p>
          <p className="mt-2 text-2xl font-bold text-ink">
            {lastWeight ? `${lastWeight.weight.toFixed(1)} kg` : "—"}
          </p>
          <p className="mt-2 text-xs text-muted">
            {weightDelta ? `Δ ${weightDelta} kg` : "Sem registros"}
          </p>
        </Card>
      </section>

      <section className="space-y-3">
        {weekSummary.map((day) => {
          const percent = Math.min((day.net / day.goal) * 100, 120);
          return (
            <Card key={day.iso} className="flex flex-col gap-3">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-bold text-ink">{day.label}</p>
                  <p className="text-xs text-muted">{day.iso}</p>
                </div>
                <Badge tone={day.net <= day.goal ? "good" : "warn"}>
                  {day.net <= day.goal ? "Dentro da meta" : "Acima da meta"}
                </Badge>
              </div>
              <div className="grid gap-2 text-xs text-muted sm:grid-cols-3">
                <div>Consumido: {Math.round(day.caloriesIn)} kcal</div>
                <div>Gasto: {Math.round(day.caloriesOut)} kcal</div>
                <div>Meta: {Math.round(day.goal)} kcal</div>
              </div>
              <div className="flex items-center gap-3">
                <ProgressBar value={percent} color={day.net <= day.goal ? "bg-primary" : "bg-orange-400"} />
                <span className={cn("text-xs font-semibold", day.net <= day.goal ? "text-primary" : "text-orange-600")}>
                  {Math.round(day.net)} kcal
                </span>
              </div>
            </Card>
          );
        })}
      </section>
    </div>
  );
}
