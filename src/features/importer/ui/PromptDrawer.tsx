import { useState } from "react";
import { Button } from "@/shared/ui/Button";
import { cn } from "@/shared/lib/cn";

type PromptDrawerProps = {
  title: string;
  prompt: string;
  onCopy?: () => void;
};

export function PromptDrawer({ title, prompt, onCopy }: PromptDrawerProps) {
  const [open, setOpen] = useState(false);

  async function handleCopy() {
    await navigator.clipboard.writeText(prompt);
    onCopy?.();
  }

  async function handleOpen() {
    setOpen(true);
    await handleCopy();
  }

  return (
    <>
      <Button variant="ghost" onClick={handleOpen}>
        <span className="material-symbols-rounded text-base">content_copy</span>
        Copiar prompt IA
      </Button>

      <div
        className={cn(
          "fixed inset-0 z-50 bg-black/20 backdrop-blur-sm transition",
          open ? "opacity-100" : "pointer-events-none opacity-0"
        )}
        onClick={() => setOpen(false)}
      />
      <div
        className={cn(
          "fixed bottom-0 left-0 right-0 z-50 rounded-t-3xl bg-white p-6 shadow-2xl transition",
          open ? "translate-y-0" : "translate-y-full"
        )}
      >
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-semibold text-ink">{title}</h3>
          <button
            type="button"
            onClick={() => setOpen(false)}
            className="text-sm text-muted"
          >
            Fechar
          </button>
        </div>
        <p className="mt-2 text-sm text-muted">
          Copie o prompt abaixo e cole no seu assistente de IA.
        </p>
        <textarea
          readOnly
          className="mt-4 h-40 w-full rounded-2xl border border-slate-200 bg-slate-50 p-4 text-xs font-mono text-ink"
          value={prompt}
        />
        <Button className="mt-4 w-full" onClick={handleCopy}>
          Copiar novamente
        </Button>
      </div>
    </>
  );
}
