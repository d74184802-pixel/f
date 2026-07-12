"use client";

import clsx from "clsx";

export type HistoryGameTab = "color" | "aviator";

interface HistoryGameTabsProps {
  active: HistoryGameTab;
  onChange: (tab: HistoryGameTab) => void;
}

const TABS: { id: HistoryGameTab; label: string }[] = [
  { id: "color", label: "Color" },
  { id: "aviator", label: "Aviator" },
];

export function HistoryGameTabs({ active, onChange }: HistoryGameTabsProps) {
  return (
    <div className="flex rounded-xl border border-slate-200 bg-slate-100 p-1">
      {TABS.map((tab) => (
        <button
          key={tab.id}
          type="button"
          onClick={() => onChange(tab.id)}
          className={clsx(
            "flex-1 rounded-lg py-2.5 text-sm font-bold transition",
            active === tab.id
              ? tab.id === "aviator"
                ? "bg-gradient-to-b from-red-500 to-red-600 text-white shadow-[0_4px_16px_rgba(239,68,68,0.2)]"
                : "bg-gradient-to-b from-sky-400 to-sky-600 text-white shadow-[0_4px_16px_rgba(14,165,233,0.2)]"
              : "text-slate-500 hover:text-slate-800",
          )}
        >
          {tab.label}
        </button>
      ))}
    </div>
  );
}
