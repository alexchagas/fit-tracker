import { useMemo, useState } from "react";
import type { Settings, WeightEntry } from "@/shared/types";
import { Card } from "@/shared/ui/Card";
import { Button } from "@/shared/ui/Button";
import { Input } from "@/shared/ui/Input";
import { ProgressBar } from "@/shared/ui/ProgressBar";
import { cn } from "@/shared/lib/cn";

const WEEK_DAYS = [
  { key: "dom", label: "D" },
  { key: "seg", label: "S" },
  { key: "ter", label: "T" },
  { key: "qua", label: "Q" },
  { key: "qui", label: "Q" },
  { key: "sex", label: "S" },
  { key: "sab", label: "S" }
];

function safeNumber(value: number) {
  return Number.isFinite(value) ? value : 0;
}

function getLatestWeight(weights: WeightEntry[]) {
  const sorted = [...weights].sort((a, b) => (a.date > b.date ? -1 : 1));
  return sorted[0];
}

export function GoalsPage({
  settings,
  weights,
  onSave
}: {
  settings: Settings;
  weights: WeightEntry[];
  onSave: (next: Settings) => void;
}) {
  const [draft, setDraft] = useState<Settings>(settings);

  const latestWeight = useMemo(() => getLatestWeight(weights), [weights]);
  const currentWeight = latestWeight?.weight ?? settings.startWeight;

  const progress = useMemo(() => {
    const total = settings.startWeight - settings.targetWeight;
    if (total <= 0) return 0;
    const delta = settings.startWeight - currentWeight;
    return Math.min(Math.max((delta / total) * 100, 0), 100);
  }, [currentWeight, settings.startWeight, settings.targetWeight]);

  const weeklyAverage = useMemo(() => {
    if (!draft.weeklyAdjustmentEnabled || draft.weeklyDays.length === 0) {
      return draft.dailyCalories;
    }
    const extraTotal = draft.weeklyExtraCalories * draft.weeklyDays.length;
    return Math.round((draft.dailyCalories * 7 + extraTotal) / 7);
  }, [draft.dailyCalories, draft.weeklyAdjustmentEnabled, draft.weeklyDays, draft.weeklyExtraCalories]);

  function toggleDay(key: string) {
    setDraft((prev) => {
      const hasDay = prev.weeklyDays.includes(key);
      const nextDays = hasDay ? prev.weeklyDays.filter((day) => day !== key) : [...prev.weeklyDays, key];
      return { ...prev, weeklyDays: nextDays };
    });
  }

  return (
    <div className="mx-auto max-w-4xl px-4 py-8 lg:py-12">
      <header className="mb-8">
        <div className="mb-2 flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-accent">
          <span className="material-symbols-rounded text-sm">track_changes</span>
          Fit Tracker
        </div>
        <h1 className="text-3xl font-bold text-ink">Defina suas metas</h1>
        <p className="mt-2 max-w-xl text-sm text-muted">
          Configure objetivos diários e semanais para manter o déficit sob controle e ajustar seus finais de semana.
        </p>
      </header>

      <div className="grid gap-6 lg:grid-cols-[2fr_1fr]">
        <div className="space-y-6">
          <Card>
            <div className="mb-6 flex items-center gap-3">
              <div className="rounded-xl bg-blue-100 p-2 text-accent">
                <span className="material-symbols-rounded">restaurant</span>
              </div>
              <h2 className="text-xl font-bold">Metas diárias</h2>
            </div>
            <div className="grid gap-5 sm:grid-cols-2">
              <label className="sm:col-span-2">
                <span className="label">Meta de calorias (kcal)</span>
                <Input
                  type="number"
                  value={draft.dailyCalories}
                  onChange={(event) =>
                    setDraft((prev) => ({ ...prev, dailyCalories: safeNumber(Number(event.target.value)) }))
                  }
                  suffix="kcal"
                  className="text-lg font-semibold"
                />
              </label>
              <label>
                <span className="label">Proteínas (g)</span>
                <Input
                  type="number"
                  value={draft.dailyProtein}
                  onChange={(event) =>
                    setDraft((prev) => ({ ...prev, dailyProtein: safeNumber(Number(event.target.value)) }))
                  }
                  suffix="g"
                />
              </label>
              <label>
                <span className="label">Carboidratos (g)</span>
                <Input
                  type="number"
                  value={draft.dailyCarbs}
                  onChange={(event) =>
                    setDraft((prev) => ({ ...prev, dailyCarbs: safeNumber(Number(event.target.value)) }))
                  }
                  suffix="g"
                />
              </label>
              <label>
                <span className="label">Gorduras (g)</span>
                <Input
                  type="number"
                  value={draft.dailyFat}
                  onChange={(event) =>
                    setDraft((prev) => ({ ...prev, dailyFat: safeNumber(Number(event.target.value)) }))
                  }
                  suffix="g"
                />
              </label>
              <label>
                <span className="label">Meta de água (ml)</span>
                <Input
                  type="number"
                  value={draft.dailyWater}
                  onChange={(event) =>
                    setDraft((prev) => ({ ...prev, dailyWater: safeNumber(Number(event.target.value)) }))
                  }
                  suffix="ml"
                />
              </label>
              <label>
                <span className="label">Altura (cm)</span>
                <Input
                  type="number"
                  value={draft.heightCm}
                  onChange={(event) =>
                    setDraft((prev) => ({ ...prev, heightCm: safeNumber(Number(event.target.value)) }))
                  }
                  suffix="cm"
                />
              </label>
              <label>
                <span className="label">Início da dieta</span>
                <Input
                  type="date"
                  value={draft.startDate}
                  onChange={(event) => setDraft((prev) => ({ ...prev, startDate: event.target.value }))}
                />
              </label>
              <label>
                <span className="label">Sexo</span>
                <select
                  value={draft.sex}
                  onChange={(event) =>
                    setDraft((prev) => ({ ...prev, sex: event.target.value as Settings["sex"] }))
                  }
                  className="mt-2 w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm font-medium text-ink focus:border-accent focus:ring-accent/30"
                >
                  <option value="masculino">Masculino</option>
                  <option value="feminino">Feminino</option>
                  <option value="outro">Outro</option>
                </select>
              </label>
              <label>
                <span className="label">Nível de atividade</span>
                <select
                  value={draft.activityLevel}
                  onChange={(event) =>
                    setDraft((prev) => ({
                      ...prev,
                      activityLevel: event.target.value as Settings["activityLevel"]
                    }))
                  }
                  className="mt-2 w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm font-medium text-ink focus:border-accent focus:ring-accent/30"
                >
                  <option value="sedentario">Sedentário</option>
                  <option value="leve">Leve</option>
                  <option value="moderado">Moderado</option>
                  <option value="alto">Alto</option>
                </select>
              </label>
              <label>
                <span className="label">Exercícios por semana</span>
                <Input
                  type="number"
                  value={draft.activityFrequencyPerWeek}
                  onChange={(event) =>
                    setDraft((prev) => ({
                      ...prev,
                      activityFrequencyPerWeek: safeNumber(Number(event.target.value))
                    }))
                  }
                />
              </label>
              <label>
                <span className="label">Idade</span>
                <Input
                  type="number"
                  value={draft.age}
                  onChange={(event) =>
                    setDraft((prev) => ({
                      ...prev,
                      age: safeNumber(Number(event.target.value))
                    }))
                  }
                />
              </label>
              <label>
                <span className="label">Tipo de exercício</span>
                <Input
                  type="text"
                  value={draft.activityType}
                  onChange={(event) =>
                    setDraft((prev) => ({
                      ...prev,
                      activityType: event.target.value
                    }))
                  }
                  placeholder="Ex: musculação, corrida"
                />
              </label>
            </div>
          </Card>

          <Card>
            <div className="mb-6 flex items-center gap-3">
              <div className="rounded-xl bg-purple-100 p-2 text-purple-600">
                <span className="material-symbols-rounded">calendar_view_week</span>
              </div>
              <h2 className="text-xl font-bold">Estratégia semanal</h2>
            </div>

            <div className="rounded-2xl border border-dashed border-slate-200 bg-slate-50 p-5">
              <div className="mb-4 flex items-start justify-between">
                <div>
                  <h3 className="text-base font-semibold text-ink">Ajuste de final de semana</h3>
                  <p className="mt-1 text-sm text-muted">
                    Aumente as calorias em dias específicos sem comprometer a média semanal.
                  </p>
                </div>
                <label className="relative inline-flex cursor-pointer items-center">
                  <input
                    type="checkbox"
                    className="peer sr-only"
                    checked={draft.weeklyAdjustmentEnabled}
                    onChange={(event) =>
                      setDraft((prev) => ({ ...prev, weeklyAdjustmentEnabled: event.target.checked }))
                    }
                  />
                  <div className="h-6 w-11 rounded-full bg-slate-200 transition peer-checked:bg-accent"></div>
                  <div className="absolute left-0.5 top-0.5 h-5 w-5 rounded-full bg-white transition peer-checked:translate-x-5"></div>
                </label>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <span className="label">Dias aplicáveis</span>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {WEEK_DAYS.map((day) => (
                      <button
                        key={day.key}
                        type="button"
                        onClick={() => toggleDay(day.key)}
                        className={cn(
                          "flex h-8 w-8 items-center justify-center rounded-full border text-xs font-bold",
                          draft.weeklyDays.includes(day.key)
                            ? "border-accent bg-accent text-white shadow-sm"
                            : "border-slate-200 text-slate-700"
                        )}
                      >
                        {day.label}
                      </button>
                    ))}
                  </div>
                </div>
                <div>
                  <span className="label">Calorias extras</span>
                  <Input
                    type="number"
                    value={draft.weeklyExtraCalories}
                    onChange={(event) =>
                      setDraft((prev) => ({ ...prev, weeklyExtraCalories: safeNumber(Number(event.target.value)) }))
                    }
                    suffix="+ kcal"
                    className="mt-2"
                  />
                </div>
              </div>

              <div className="mt-4 rounded-xl border border-blue-100 bg-blue-50 px-4 py-3 text-xs text-blue-700">
                <strong>Dica:</strong> isso gera uma média diária de {weeklyAverage} kcal.
              </div>
            </div>
          </Card>
        </div>

        <div className="space-y-6">
          <Card className="sticky top-6">
            <div className="mb-6 flex items-center gap-3">
              <div className="rounded-xl bg-emerald-100 p-2 text-emerald-600">
                <span className="material-symbols-rounded">monitor_weight</span>
              </div>
              <h2 className="text-xl font-bold">Meta de peso</h2>
            </div>

            <div className="space-y-5">
              <label>
                <span className="label">Peso atual (kg)</span>
                <Input
                  type="number"
                  value={currentWeight}
                  disabled
                  suffix="kg"
                  className="font-semibold"
                />
              </label>

              <label>
                <span className="label">Peso alvo (kg)</span>
                <Input
                  type="number"
                  value={draft.targetWeight}
                  onChange={(event) =>
                    setDraft((prev) => ({ ...prev, targetWeight: safeNumber(Number(event.target.value)) }))
                  }
                  suffix="kg"
                  className="font-semibold"
                />
              </label>

              <div className="border-t border-slate-100 pt-4">
                <div className="mb-2 flex items-center justify-between text-sm">
                  <span className="text-muted">Progresso</span>
                  <span className="font-bold text-emerald-600">
                    Faltam {Math.max(settings.startWeight - currentWeight, 0).toFixed(1)}kg
                  </span>
                </div>
                <ProgressBar value={progress} color="bg-emerald-500" />
              </div>

              <label>
                <span className="label">Data limite</span>
                <Input
                  type="date"
                  value={draft.targetDate}
                  onChange={(event) => setDraft((prev) => ({ ...prev, targetDate: event.target.value }))}
                />
              </label>
            </div>

            <Button className="mt-6 w-full" onClick={() => onSave(draft)}>
              <span className="material-symbols-rounded text-base">save</span>
              Salvar todas as metas
            </Button>

            <p className="mt-4 text-center text-[10px] uppercase tracking-widest text-muted">
              Dados salvos localmente
            </p>
          </Card>
        </div>
      </div>
    </div>
  );
}
