"use client";

import { useState } from "react";
import clsx from "clsx";
import { useRoundOrders } from "@/src/hooks/useRoundOrders";
import { colorGradientClass } from "@/src/utils/constants";
import { formatCurrency } from "@/src/utils/formatCurrency";
import type { ColorChoice } from "@/src/types/game.types";

interface GameOrdersPanelProps {
  roundId: string;
}

function SelectBadge({ label, color }: { label: string; color: ColorChoice | "pending" }) {
  return (
    <span
      className={clsx(
        "inline-grid h-7 w-7 place-items-center rounded-full text-xs font-bold",
        color === "pending"
          ? "border border-white/10 bg-white/[0.08] text-slate-700 dark:text-slate-200"
          : clsx("text-white", colorGradientClass(color)),
      )}
    >
      {label}
    </span>
  );
}

export function GameOrdersPanel({ roundId }: GameOrdersPanelProps) {
  const [activeTab, setActiveTab] = useState<"everyone" | "mine">("everyone");
  const { myRows, everyoneRows, isLoading } = useRoundOrders(roundId);

  const rows = activeTab === "everyone" ? everyoneRows : myRows;

  return (
    <section className="border-t border-slate-200 dark:border-white/10">
      <div className="flex border-b border-slate-200 dark:border-white/10">
        <button
          type="button"
          onClick={() => setActiveTab("everyone")}
          className={clsx(
            "flex-1 py-2.5 text-center text-sm font-semibold transition",
            activeTab === "everyone"
              ? "border-b-2 border-emerald-500 text-emerald-700 dark:border-emerald-400 dark:text-emerald-300"
              : "text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200",
          )}
        >
          Everyone&apos;s Order
        </button>
        <button
          type="button"
          onClick={() => setActiveTab("mine")}
          className={clsx(
            "flex-1 py-2.5 text-center text-sm font-semibold transition",
            activeTab === "mine"
              ? "border-b-2 border-emerald-500 text-emerald-700 dark:border-emerald-400 dark:text-emerald-300"
              : "text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200",
          )}
        >
          My Order
        </button>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full min-w-[320px] text-left text-xs">
          <thead>
            <tr className="border-b border-slate-200 text-slate-500 dark:border-white/10 dark:text-slate-400">
              <th className="px-3 py-2 font-semibold">Period</th>
              <th className="px-2 py-2 font-semibold">User</th>
              <th className="px-2 py-2 text-center font-semibold">Select</th>
              <th className="px-3 py-2 text-right font-semibold">Point</th>
            </tr>
          </thead>
          <tbody>
            {isLoading && rows.length === 0 ? (
              <tr>
                <td colSpan={4} className="px-3 py-6 text-center text-slate-500 dark:text-slate-400">
                  Loading orders…
                </td>
              </tr>
            ) : null}

            {!isLoading && rows.length === 0 ? (
              <tr>
                <td colSpan={4} className="px-3 py-6 text-center text-slate-500 dark:text-slate-400">
                  {activeTab === "mine"
                    ? "You have not placed a bet this round yet."
                    : "No orders for this round yet."}
                </td>
              </tr>
            ) : null}

            {rows.map((row) => (
              <tr
                key={row.id}
                className={clsx(
                  "border-b border-slate-100 text-slate-800 dark:border-white/[0.06] dark:text-slate-200",
                  row.isMe && activeTab === "everyone" && "bg-emerald-500/[0.06]",
                )}
              >
                <td className="px-3 py-2.5 font-medium tabular-nums">{row.period}</td>
                <td className="px-2 py-2.5 font-medium">{row.user}</td>
                <td className="px-2 py-2.5 text-center">
                  <SelectBadge label={row.select} color={row.selectColor} />
                </td>
                <td className="px-3 py-2.5 text-right font-semibold tabular-nums text-emerald-700 dark:text-emerald-300">
                  {formatCurrency(row.point)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
