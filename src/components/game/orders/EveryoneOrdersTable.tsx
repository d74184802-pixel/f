"use client";

import { Fragment } from "react";
import clsx from "clsx";
import { colorGradientClass } from "@/src/utils/constants";
import { formatCurrency } from "@/src/utils/formatCurrency";
import type {
  GameOrderRow,
  OrderSelectTone,
} from "@/src/types/gameOrders.types";
import type { ColorChoice } from "@/src/types/game.types";

const TONE_CLASS: Record<OrderSelectTone, string> = {
  red: colorGradientClass("red"),
  green: colorGradientClass("green"),
  violet: colorGradientClass("violet"),
  pending:
    "border border-white/10 bg-white/[0.08] text-slate-700 dark:text-slate-200",
  emerald: "bg-gradient-to-br from-emerald-500 to-emerald-700 text-white",
  amber: "bg-gradient-to-br from-amber-500 to-orange-600 text-white",
  sky: "bg-gradient-to-br from-sky-500 to-blue-700 text-white",
  rose: "bg-gradient-to-br from-rose-500 to-red-700 text-white",
};

function SelectBadge({
  label,
  tone,
  compact,
}: {
  label: string;
  tone: OrderSelectTone;
  compact?: boolean;
}) {
  const isColorChoice = tone === "red" || tone === "green" || tone === "violet";

  return (
    <span
      className={clsx(
        "inline-grid place-items-center rounded-full font-bold",
        compact ? "h-5 min-w-5 px-0.5 text-[9px]" : "h-7 min-w-7 px-1 text-xs",
        isColorChoice
          ? clsx("text-white", TONE_CLASS[tone as ColorChoice])
          : TONE_CLASS[tone],
      )}
    >
      {label}
    </span>
  );
}

interface EveryoneOrdersTableProps {
  rows: GameOrderRow[];
  isLoading?: boolean;
  emptyMessage?: string;
  simulatedGroupLabel?: string;
  variant?: "light" | "dark";
  compact?: boolean;
}

export function EveryoneOrdersTable({
  rows,
  simulatedGroupLabel,
  isLoading = false,
  emptyMessage = "No orders yet.",
  variant = "light",
  compact = false,
}: EveryoneOrdersTableProps) {
  const isDark = variant === "dark";

  return (
    <div className="overflow-x-auto">
      <table
        className={clsx(
          "w-full min-w-[280px] text-left",
          compact ? "text-[10px]" : "text-xs",
        )}
      >
        <thead>
          <tr
            className={clsx(
              "border-b font-semibold",
              isDark
                ? "border-white/10 text-white/45"
                : "border-slate-200 text-slate-500 dark:border-white/10 dark:text-slate-400",
            )}
          >
            <th className={compact ? "px-2 py-1" : "px-3 py-2"}>Period</th>
            <th className={compact ? "px-1 py-1" : "px-2 py-2"}>User</th>
            <th
              className={clsx(
                "text-center",
                compact ? "px-1 py-1" : "px-2 py-2",
              )}
            >
              Select
            </th>
            <th
              className={clsx(
                "text-right",
                compact ? "px-2 py-1" : "px-3 py-2",
              )}
            >
              Point
            </th>
          </tr>
        </thead>
        <tbody>
          {isLoading && rows.length === 0 ? (
            <tr>
              <td
                colSpan={4}
                className={clsx(
                  "text-center",
                  compact ? "px-2 py-3" : "px-3 py-6",
                  isDark
                    ? "text-white/40"
                    : "text-slate-500 dark:text-slate-400",
                )}
              >
                Loading orders…
              </td>
            </tr>
          ) : null}

          {!isLoading && rows.length === 0 ? (
            <tr>
              <td
                colSpan={4}
                className={clsx(
                  "text-center",
                  compact ? "px-2 py-3" : "px-3 py-6",
                  isDark
                    ? "text-white/40"
                    : "text-slate-500 dark:text-slate-400",
                )}
              >
                {emptyMessage}
              </td>
            </tr>
          ) : null}

          {rows.map((row, index) => (
            <Fragment key={row.id}>
              {simulatedGroupLabel && row.isBot && !rows[index - 1]?.isBot && (
                <tr>
                  <td
                    colSpan={4}
                    className={clsx(
                      "px-2 py-1 text-xs font-medium",
                      isDark ? "text-white/65" : "text-slate-600",
                    )}
                  >
                    {simulatedGroupLabel}
                  </td>
                </tr>
              )}
              <tr
                className={clsx(
                  "border-b",
                  isDark
                    ? "border-white/[0.06] text-white/85"
                    : "border-slate-100 text-slate-800 dark:border-white/[0.06] dark:text-slate-200",
                  row.isMe &&
                    (isDark
                      ? "bg-emerald-500/[0.08]"
                      : "bg-emerald-500/[0.06]"),
                )}
              >
                <td
                  className={clsx(
                    "font-medium tabular-nums",
                    compact ? "px-2 py-1.5" : "px-3 py-2.5",
                  )}
                >
                  {row.period}
                </td>
                <td
                  className={clsx(
                    "font-medium",
                    compact ? "px-1 py-1.5" : "px-2 py-2.5",
                  )}
                >
                  <span>{row.user}</span>
                  {/* {row.createdAt ? (
                  <span
                    className={clsx(
                      "block font-normal tabular-nums",
                      compact ? "text-[8px]" : "text-[10px]",
                      isDark ? "text-white/40" : "text-slate-400 dark:text-slate-500",
                    )}
                  >
                    {new Date(row.createdAt).toLocaleTimeString([], {
                      hour: "2-digit",
                      minute: "2-digit",
                      second: "2-digit",
                    })}
                  </span>
                ) : null} */}
                </td>
                <td
                  className={clsx(
                    "text-center",
                    compact ? "px-1 py-1.5" : "px-2 py-2.5",
                  )}
                >
                  <SelectBadge
                    label={row.select}
                    tone={row.selectTone}
                    compact={compact}
                  />
                </td>
                <td
                  className={clsx(
                    "text-right font-semibold tabular-nums",
                    compact ? "px-2 py-1.5" : "px-3 py-2.5",
                    isDark
                      ? "text-emerald-300"
                      : "text-emerald-700 dark:text-emerald-300",
                  )}
                >
                  {formatCurrency(row.point)}
                </td>
              </tr>
            </Fragment>
          ))}
        </tbody>
      </table>
    </div>
  );
}
