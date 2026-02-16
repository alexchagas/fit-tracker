import { type ButtonHTMLAttributes } from "react";
import { cn } from "../lib/cn";

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "primary" | "secondary" | "ghost";
};

export function Button({ variant = "primary", className, ...props }: ButtonProps) {
  return (
    <button
      className={cn(
        "inline-flex items-center justify-center gap-2 rounded-2xl px-4 py-3 text-sm font-semibold transition active:scale-[0.98]",
        variant === "primary" && "bg-primary text-white shadow-md shadow-emerald-500/20 hover:bg-emerald-600",
        variant === "secondary" &&
          "bg-slate-900 text-white shadow-md shadow-slate-500/20 hover:bg-slate-950",
        variant === "ghost" &&
          "bg-white text-ink border border-slate-200 hover:border-slate-300 hover:bg-slate-50",
        className
      )}
      {...props}
    />
  );
}
