import { cn } from "@/shared/lib/cn";

export type ToastProps = {
  message: string;
  tone?: "success" | "info" | "error";
};

export function Toast({ message, tone = "info" }: ToastProps) {
  return (
    <div
      className={cn(
        "pointer-events-auto rounded-2xl border px-4 py-3 text-xs font-semibold shadow-lg",
        tone === "success" && "border-emerald-200 bg-emerald-50 text-emerald-800",
        tone === "info" && "border-slate-200 bg-white text-slate-700",
        tone === "error" && "border-red-200 bg-red-50 text-red-700"
      )}
    >
      {message}
    </div>
  );
}
