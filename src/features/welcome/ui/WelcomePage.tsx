import { useMemo, useState } from "react";
import type { Settings } from "@/shared/types";
import { Card } from "@/shared/ui/Card";
import { Button } from "@/shared/ui/Button";
import { PromptDrawer } from "@/features/importer/ui/PromptDrawer";

const basePrompt = () => `Você é um nutricionista.\n\nQuero que você defina metas diárias e semanais de calorias e macros com base nas informações que vou responder. Seja conservador e saudável, evitando déficits agressivos.\n\nPerguntas que você deve me pedir para responder:\n- Sexo (masculino/feminino/outro)\n- Idade (anos)\n- Peso atual (kg)\n- Peso alvo (kg)\n- Data alvo (YYYY-MM-DD)\n- Data de início da dieta (YYYY-MM-DD)\n- Altura (cm)\n- Nível de atividade (sedentário, leve, moderado, alto)\n- Frequência de exercício por semana (número)\n- Tipo de exercício principal (ex: musculação, corrida, funcional)\n\nDepois de eu responder, devolva SOMENTE em JSON no formato fixo abaixo:\n{\n  \"dailyCalories\": 0,\n  \"dailyProtein\": 0,\n  \"dailyCarbs\": 0,\n  \"dailyFat\": 0,\n  \"dailyWater\": 0,\n  \"startWeight\": 0,\n  \"targetWeight\": 0,\n  \"targetDate\": \"YYYY-MM-DD\",\n  \"startDate\": \"YYYY-MM-DD\",\n  \"heightCm\": 0,\n  \"sex\": \"masculino|feminino|outro\",\n  \"age\": 0,\n  \"activityLevel\": \"sedentario|leve|moderado|alto\",\n  \"activityFrequencyPerWeek\": 0,\n  \"activityType\": \"\",\n  \"weeklyAdjustmentEnabled\": true,\n  \"weeklyExtraCalories\": 0,\n  \"weeklyDays\": [\"sab\", \"dom\"]\n}\n\nRegras:\n- Use números inteiros.\n- Mantenha tudo dentro de limites saudáveis.\n- Se a meta for agressiva, alerte que não é saudável e sugira ajustes.\n- Não inclua explicações, apenas JSON.`;

type WelcomePageProps = {
  settings: Settings;
  onStart: () => void;
  onGoToGoals: () => void;
  onCopyPrompt: () => void;
  onApplyGoals: (payload: string) => void;
};

export function WelcomePage({ settings, onStart, onGoToGoals, onCopyPrompt, onApplyGoals }: WelcomePageProps) {
  const [goalPayload, setGoalPayload] = useState("");
  const prompt = useMemo(() => basePrompt(), []);

  return (
    <div className="mx-auto max-w-4xl px-4 pb-12 pt-8">
      <header className="mb-8">
        <div className="mb-2 flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-accent">
          <span className="material-symbols-rounded text-sm">track_changes</span>
          Fit Tracker
        </div>
        <h1 className="text-3xl font-bold text-ink">Bem-vindo ao Fit Tracker</h1>
        <p className="mt-3 max-w-2xl text-sm text-muted">
          Um app simples, local e direto para acompanhar calorias, macros e peso no dia a dia.\n          Tudo fica salvo somente no seu navegador.
        </p>
      </header>

      <div className="grid gap-6 lg:grid-cols-[1.4fr_1fr]">
        <Card>
          <h2 className="text-lg font-bold text-ink">Antes de começar</h2>
          <p className="mt-2 text-sm text-muted">
            Este projeto é experimental e feito para uso pessoal. Não substitui acompanhamento médico ou nutricional.
            Use por sua conta e risco.
          </p>
          <p className="mt-3 text-xs text-muted">
            Importante: este app depende de uma IA externa. Ele apenas armazena e calcula com base no que a IA
            retornar. Se a IA errar, os dados aqui também estarão errados.
          </p>
          <p className="mt-3 text-xs text-muted">
            Open source, criado para "vibe coding" — foco em funcionalidade prática, não em padrões corporativos.
          </p>

          <div className="mt-6 space-y-4">
            <div className="flex flex-wrap gap-2">
              <PromptDrawer title="Prompt de metas" prompt={prompt} onCopy={onCopyPrompt} />
              <Button variant="ghost" onClick={onGoToGoals}>Editar metas manualmente</Button>
            </div>

            <div>
              <p className="label">1) Copie o prompt e responda na IA</p>
              <p className="mt-2 text-xs text-muted">
                Responda com: sexo, idade, peso atual, peso alvo, data alvo, data de início, altura e nível de atividade. A IA deve devolver o JSON.
              </p>
              <p className="label mt-4">2) Cole aqui o JSON da IA</p>
              <textarea
                className="mt-2 h-28 w-full rounded-2xl border border-slate-200 bg-slate-50 p-4 text-xs font-mono"
                placeholder="Cole aqui o JSON de metas retornado pela IA..."
                value={goalPayload}
                onChange={(event) => setGoalPayload(event.target.value)}
              />
              <div className="mt-3 flex flex-wrap gap-2">
                <Button onClick={() => onApplyGoals(goalPayload)}>Aplicar metas</Button>
                <Button variant="ghost" onClick={onStart}>Continuar sem metas</Button>
              </div>
            </div>
          </div>
        </Card>

        <Card className="space-y-4">
          <div>
            <p className="label">O que este app faz</p>
            <ul className="mt-2 space-y-2 text-sm text-muted">
              <li>Salvar refeições, atividades e peso localmente.</li>
              <li>Mostrar saldo diário e resumo semanal.</li>
              <li>Facilitar prompts para IA (sem integração direta).</li>
            </ul>
          </div>
          <div>
            <p className="label">O que este app não faz</p>
            <ul className="mt-2 space-y-2 text-sm text-muted">
              <li>Não oferece aconselhamento médico.</li>
              <li>Não recomenda dietas personalizadas.</li>
              <li>Não sincroniza com a nuvem.</li>
            </ul>
          </div>
        </Card>
      </div>
    </div>
  );
}
