"use client";

import type { ComponentType } from "react";
import { motion } from "framer-motion";
import clsx from "clsx";
import { Monitor, Moon, Sun } from "lucide-react";
import toast from "react-hot-toast";
import { useThemeStore, type ThemePreference } from "@/src/store/useThemeStore";
import { FastwinCard } from "@/src/components/home/fastwin/FastwinCard";

const themeOptions: Array<{
  value: ThemePreference;
  label: string;
  description: string;
  icon: ComponentType<{ size?: number; className?: string }>;
}> = [
  { value: "system", label: "System", description: "Match device", icon: Monitor },
  { value: "light", label: "Light", description: "Clean mode", icon: Sun },
  { value: "dark", label: "Dark", description: "Dark mode", icon: Moon },
];

export function ThemeSwitcher() {
  const theme = useThemeStore((state) => state.theme);
  const setTheme = useThemeStore((state) => state.setTheme);

  return (
    <FastwinCard padding="sm">
      <div className="mb-2">
        <h2 className="text-sm font-black text-slate-900">Theme</h2>
        <p className="mt-0.5 text-xs text-slate-400">Match your device or pick a mode.</p>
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
                  ? "border-sky-400 bg-sky-50 text-slate-900"
                  : "border-slate-200 bg-white text-slate-700",
              )}
              aria-pressed={isSelected}
            >
              <span
                className={clsx(
                  "grid h-7 w-7 place-items-center rounded-lg",
                  isSelected ? "bg-sky-500 text-white" : "bg-slate-100 text-slate-500",
                )}
              >
                <Icon size={14} />
              </span>
              <span className="text-[11px] font-bold leading-none">{option.label}</span>
            </motion.button>
          );
        })}
      </div>
    </FastwinCard>
  );
}
