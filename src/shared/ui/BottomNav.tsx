import { cn } from "../lib/cn";

export type NavItem = {
  key: string;
  label: string;
  icon: string;
};

type BottomNavProps = {
  active: string;
  onChange: (value: string) => void;
  items: NavItem[];
};

export function BottomNav({ active, onChange, items }: BottomNavProps) {
  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 border-t border-slate-200 bg-white/80 backdrop-blur-xl">
      <div className="mx-auto flex max-w-md items-center justify-between px-6 py-3">
        {items.map((item) => (
          <button
            key={item.key}
            type="button"
            onClick={() => onChange(item.key)}
            className={cn(
              "flex flex-col items-center gap-1 text-[10px] font-bold uppercase tracking-widest transition",
              active === item.key ? "text-primary" : "text-slate-400"
            )}
          >
            <span className="material-symbols-rounded text-base">{item.icon}</span>
            {item.label}
          </button>
        ))}
      </div>
    </nav>
  );
}
