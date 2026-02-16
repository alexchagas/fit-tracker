import { type HTMLAttributes } from "react";
import { cn } from "../lib/cn";

type CardProps = HTMLAttributes<HTMLDivElement>;

export function Card({ className, ...props }: CardProps) {
  return (
    <div
      className={cn(
        "rounded-3xl bg-surface p-6 shadow-card border border-slate-100",
        className
      )}
      {...props}
    />
  );
}
