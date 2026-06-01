"use client";

import type { ComponentType } from "react";
import { motion } from "framer-motion";
import clsx from "clsx";
import { Monitor, Moon, Sun } from "lucide-react";
import toast from "react-hot-toast";
import { useThemeStore, type ThemePreference } from "@/src/store/useThemeStore";

const themeOptions: Array<{
  value: ThemePreference;
  label: string;
  description: string;
  icon: ComponentType<{ size?: number; className?: string }>;
}> = [
  { value: "system", label: "System", description: "Match device", icon: Monitor },
  { value: "light", label: "Light", description: "Clean mode", icon: Sun },
  { value: "dark", label: "Dark", description: "Neon mode", icon: Moon },
];

export function ThemeSwitcher() {
  const theme = useThemeStore((state) => state.theme);
  const setTheme = useThemeStore((state) => state.setTheme);

  return (
    <section className="glass-card rounded-xl p-3">
      <div className="mb-2">
        <h2 className="text-sm font-black text-slate-950 dark:text-white">Theme</h2>
        <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">Match your device or pick a mode.</p>
      </div>
      <div className="grid grid-cols-3 gap-1.5">
        {themeOptions.map((option) => {
          const Icon = option.icon;
          const isSelected = theme === option.value;

          return (
            <motion.button
              key={option.value}
              type="button"
              whileTap={{ scale: 0.98 }}
              onClick={() => {
                setTheme(option.value);
                toast.success(`${option.label} theme applied`);
              }}
              title={option.description}
              className={clsx(
                "flex flex-col items-center gap-1 rounded-xl border px-1.5 py-2 text-center transition-colors",
                isSelected
                  ? "border-emerald-400 bg-emerald-400/10 text-slate-950 dark:text-white"
                  : "border-slate-200 bg-white/70 text-slate-700 dark:border-white/10 dark:bg-white/[0.04] dark:text-slate-300",
              )}
              aria-pressed={isSelected}
            >
              <span
                className={clsx(
                  "grid h-7 w-7 place-items-center rounded-lg",
                  isSelected ? "bg-emerald-400 text-slate-950" : "bg-slate-100 text-slate-500 dark:bg-white/10 dark:text-slate-300",
                )}
              >
                <Icon size={14} />
              </span>
              <span className="text-[11px] font-bold leading-none">{option.label}</span>
            </motion.button>
          );
        })}
      </div>
    </section>
  );
}
