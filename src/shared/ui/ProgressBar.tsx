import { cn } from "../lib/cn";

type ProgressBarProps = {
  value: number;
  color?: string;
};

export function ProgressBar({ value, color = "bg-primary" }: ProgressBarProps) {
  return (
    <div className="h-2 w-full rounded-full bg-slate-100 overflow-hidden">
      <div
        className={cn("h-full rounded-full transition-all", color)}
        style={{ width: `${Math.min(Math.max(value, 0), 100)}%` }}
      />
    </div>
  );
}
