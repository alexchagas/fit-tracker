import { type InputHTMLAttributes } from "react";
import { cn } from "../lib/cn";

type InputProps = InputHTMLAttributes<HTMLInputElement> & {
  suffix?: string;
};

export function Input({ className, suffix, ...props }: InputProps) {
  return (
    <div className="relative">
      <input
        className={cn(
          "w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm font-medium text-ink focus:border-accent focus:ring-accent/30",
          className
        )}
        {...props}
      />
      {suffix ? (
        <span className="absolute right-4 top-1/2 -translate-y-1/2 text-xs text-muted">
          {suffix}
        </span>
      ) : null}
    </div>
  );
}
