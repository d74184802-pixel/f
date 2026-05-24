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
    <section className="glass-card rounded-2xl p-4">
      <div className="mb-4">
        <h2 className="text-lg font-black text-slate-950 dark:text-white">Theme</h2>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">Choose how BigWin follows your device.</p>
      </div>
      <div className="flex flex-col gap-3">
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
              className={clsx(
                "flex min-h-14 items-center gap-3 rounded-2xl border p-3 text-left transition-colors",
                isSelected
                  ? "border-emerald-400 bg-emerald-400/10 text-slate-950 dark:text-white"
                  : "border-slate-200 bg-white/70 text-slate-700 dark:border-white/10 dark:bg-white/[0.04] dark:text-slate-300",
              )}
              aria-pressed={isSelected}
            >
              <span
                className={clsx(
                  "grid h-10 w-10 place-items-center rounded-xl",
                  isSelected ? "bg-emerald-400 text-slate-950" : "bg-slate-100 text-slate-500 dark:bg-white/10 dark:text-slate-300",
                )}
              >
                <Icon size={18} />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block font-bold">{option.label}</span>
                <span className="block text-xs text-slate-500 dark:text-slate-400">{option.description}</span>
              </span>
              <span
                className={clsx(
                  "grid h-5 w-5 place-items-center rounded-full border",
                  isSelected ? "border-emerald-400 bg-emerald-400" : "border-slate-300 dark:border-slate-600",
                )}
              >
                {isSelected ? <span className="h-2 w-2 rounded-full bg-slate-950" /> : null}
              </span>
            </motion.button>
          );
        })}
      </div>
    </section>
  );
}
