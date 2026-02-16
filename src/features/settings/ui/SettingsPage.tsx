import { useRef, type ChangeEvent } from "react";
import type { ActivityEntry, MealEntry, Settings, WeightEntry } from "@/shared/types";
import { Card } from "@/shared/ui/Card";
import { Button } from "@/shared/ui/Button";

export type BackupData = {
  version: number;
  exportedAt: string;
  settings: Settings;
  meals: MealEntry[];
  activities: ActivityEntry[];
  weights: WeightEntry[];
};

type SettingsPageProps = {
  settings: Settings;
  meals: MealEntry[];
  activities: ActivityEntry[];
  weights: WeightEntry[];
  onImport: (data: BackupData) => Promise<void>;
  onReset: () => Promise<void>;
  onNotify: (message: string, tone?: "success" | "info" | "error") => void;
};

export function SettingsPage({
  settings,
  meals,
  activities,
  weights,
  onImport,
  onReset,
  onNotify
}: SettingsPageProps) {
  const fileRef = useRef<HTMLInputElement>(null);

  function handleExport() {
    const payload: BackupData = {
      version: 1,
      exportedAt: new Date().toISOString(),
      settings,
      meals,
      activities,
      weights
    };

    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `fit-tracker-backup-${new Date().toISOString().slice(0, 10)}.json`;
    link.click();
    URL.revokeObjectURL(url);
    onNotify("Backup exportado.", "success");
  }

  async function handleImportFile(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;

    try {
      const text = await file.text();
      const data = JSON.parse(text) as BackupData;
      if (!data.settings || !Array.isArray(data.meals) || !Array.isArray(data.activities)) {
        onNotify("Backup inválido.", "error");
        return;
      }
      await onImport(data);
      onNotify("Backup importado com sucesso.", "success");
      event.target.value = "";
    } catch {
      onNotify("Não foi possível importar o arquivo.", "error");
    }
  }

  async function handleReset() {
    const confirmed = window.confirm("Isso vai apagar todos os dados locais. Deseja continuar?");
    if (!confirmed) return;
    await onReset();
    onNotify("Dados locais apagados.", "success");
  }

  return (
    <div className="mx-auto max-w-4xl px-4 pb-12 pt-6">
      <header className="mb-6">
        <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-accent">
          <span className="material-symbols-rounded text-sm">settings</span>
          Fit Tracker
        </div>
        <h1 className="text-2xl font-bold text-ink">Configurações</h1>
      </header>

      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <h2 className="text-lg font-bold text-ink">Backup local</h2>
          <p className="mt-2 text-sm text-muted">
            Exporte seus dados para salvar em outro dispositivo ou restaurar mais tarde.
          </p>
          <Button className="mt-4 w-full" onClick={handleExport}>
            Exportar dados
          </Button>
        </Card>

        <Card>
          <h2 className="text-lg font-bold text-ink">Importar backup</h2>
          <p className="mt-2 text-sm text-muted">
            Importe um arquivo JSON exportado anteriormente.
          </p>
          <input
            ref={fileRef}
            type="file"
            accept="application/json"
            onChange={handleImportFile}
            className="mt-4 block w-full text-xs text-muted file:mr-4 file:rounded-xl file:border-0 file:bg-slate-100 file:px-4 file:py-2 file:text-xs file:font-semibold file:text-slate-700 hover:file:bg-slate-200"
          />
        </Card>

        <Card className="md:col-span-2">
          <h2 className="text-lg font-bold text-ink">Apagar dados locais</h2>
          <p className="mt-2 text-sm text-muted">
            Remove refeições, atividades, metas e pesos salvos no navegador.
          </p>
          <Button variant="secondary" className="mt-4" onClick={handleReset}>
            Resetar dados
          </Button>
        </Card>
      </div>
    </div>
  );
}
