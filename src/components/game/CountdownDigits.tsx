"use client";

import clsx from "clsx";

interface CountdownDigitsProps {
  secondsLeft: number;
  locked?: boolean;
}

function padTimePart(value: number): [string, string] {
  const text = String(Math.max(0, value)).padStart(2, "0");
  return [text[0] ?? "0", text[1] ?? "0"];
}

function DigitBox({ digit, locked }: { digit: string; locked?: boolean }) {
  return (
    <span
      className={clsx(
        "grid h-9 w-7 place-items-center rounded border text-lg font-bold tabular-nums shadow-sm",
        locked
          ? "border-red-400/40 bg-red-500/10 text-red-600 dark:text-red-300"
          : "border-emerald-400/30 bg-white text-slate-950 dark:border-emerald-400/25 dark:bg-white/[0.08] dark:text-white",
      )}
    >
      {digit}
    </span>
  );
}

export function CountdownDigits({ secondsLeft, locked }: CountdownDigitsProps) {
  const minutes = Math.floor(secondsLeft / 60);
  const seconds = secondsLeft % 60;
  const [m1, m2] = padTimePart(minutes);
  const [s1, s2] = padTimePart(seconds);

  return (
    <div className="flex items-center gap-1">
      <DigitBox digit={m1} locked={locked} />
      <DigitBox digit={m2} locked={locked} />
      <span className="px-0.5 text-lg font-bold text-slate-600 dark:text-slate-300">:</span>
      <DigitBox digit={s1} locked={locked} />
      <DigitBox digit={s2} locked={locked} />
    </div>
  );
}
