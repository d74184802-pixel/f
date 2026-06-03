"use client";

import { useMemo } from "react";
import Link from "next/link";
import clsx from "clsx";
import { routes } from "@/src/config/routes";
import { colorGradientClass } from "@/src/utils/constants";
import { getDisplayColorForNumber } from "@/src/utils/payout";
import { getRoundPeriodSuffix } from "@/src/utils/round";
import type { ColorChoice, GameResult, GameRound, NumberChoice } from "@/src/types/game.types";

const MAX_RECORD_ITEMS = 12;

interface ParityRecordStripProps {
  results: GameResult[];
  currentRound: GameRound | null;
}

type RecordCell =
  | { kind: "pending"; key: string; suffix: string }
  | { kind: "result"; key: string; result: GameResult };

function compareResultsNewestFirst(a: GameResult, b: GameResult): number {
  if (a.roundNumber !== undefined && b.roundNumber !== undefined) {
    return b.roundNumber - a.roundNumber;
  }

  const suffixA = Number.parseInt(getRoundPeriodSuffix(a.roundId), 10);
  const suffixB = Number.parseInt(getRoundPeriodSuffix(b.roundId), 10);

  if (!Number.isNaN(suffixA) && !Number.isNaN(suffixB) && suffixA !== suffixB) {
    return suffixB - suffixA;
  }

  return new Date(b.settledAt).getTime() - new Date(a.settledAt).getTime();
}

function RecordItem({ cell }: { cell: RecordCell }) {
  if (cell.kind === "pending") {
    return (
      <div className="flex flex-col items-center justify-start gap-1">
        <span className="grid h-9 w-9 place-items-center rounded-full bg-gradient-to-br from-amber-400 to-orange-500 text-sm font-bold text-white shadow-sm">
          ?
        </span>
        <span className="text-center text-[11px] font-medium leading-none text-slate-500 dark:text-slate-400">
          {cell.suffix}
        </span>
      </div>
    );
  }

  const displayColor = getDisplayColorForNumber(cell.result.number as NumberChoice);

  return (
    <div className="flex flex-col items-center justify-start gap-1">
      <span
        className={clsx(
          "grid h-9 w-9 place-items-center rounded-full text-sm font-bold text-white shadow-sm",
          colorGradientClass(displayColor),
        )}
      >
        {cell.result.number}
      </span>
      <span className="text-center text-[11px] font-medium leading-none text-slate-500 dark:text-slate-400">
        {getRoundPeriodSuffix(cell.result.roundId)}
      </span>
    </div>
  );
}

export function ParityRecordStrip({ results, currentRound }: ParityRecordStripProps) {
  const currentRoundId = currentRound?.id;

  const cells = useMemo(() => {
    const settledNewestFirst = [...results]
      .filter((result) => !currentRoundId || result.roundId !== currentRoundId)
      .sort(compareResultsNewestFirst)
      .slice(0, MAX_RECORD_ITEMS - 1);

    const all: RecordCell[] = [
      {
        kind: "pending",
        key: `pending-${currentRoundId ?? "none"}`,
        suffix: getRoundPeriodSuffix(currentRoundId),
      },
      ...settledNewestFirst.map((result) => ({
        kind: "result" as const,
        key: `${result.roundId}-${result.number}`,
        result,
      })),
    ];

    return all.slice(0, MAX_RECORD_ITEMS);
  }, [results, currentRoundId]);

  return (
    <section className="w-full border-t border-slate-200 dark:border-white/10">
      <div className="border-b border-slate-200 bg-slate-100/80 px-3 py-2 text-center dark:border-white/10 dark:bg-white/[0.04]">
        <h2 className="text-sm font-bold text-slate-900 dark:text-white">Record</h2>
      </div>

      <div className="flex w-full items-center justify-between gap-2 border-b border-slate-200 px-3 py-2 dark:border-white/10">
        <p className="text-xs font-semibold text-slate-700 dark:text-slate-300">Latest Records</p>
        <Link
          href={routes.history}
          className="text-xs font-medium text-slate-500 transition hover:text-emerald-600 dark:text-slate-400 dark:hover:text-emerald-300"
        >
          more &gt;
        </Link>
      </div>

      <div
        className="grid w-full grid-cols-6 grid-rows-2 gap-x-1 gap-y-2 px-2 py-3"
        style={{ minHeight: "5.75rem" }}
      >
        {cells.map((cell) => (
          <div key={cell.key} className="flex min-w-0 items-start justify-center">
            <RecordItem cell={cell} />
          </div>
        ))}
      </div>
    </section>
  );
}
