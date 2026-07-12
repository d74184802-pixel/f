"use client";

const REDS = new Set([1, 3, 5, 7, 9, 12, 14, 16, 18, 19, 21, 23, 25, 27, 30, 32, 34, 36]);

const ROWS = [
  [3, 6, 9, 12, 15, 18, 21, 24, 27, 30, 33, 36],
  [2, 5, 8, 11, 14, 17, 20, 23, 26, 29, 32, 35],
  [1, 4, 7, 10, 13, 16, 19, 22, 25, 28, 31, 34],
];

function cellColor(num: number): string {
  return REDS.has(num) ? "#b91c1c" : "#111827";
}

/** Decorative betting-table grid behind the wheel (visual only). */
export function RouletteTableFelt() {
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden opacity-25">
      <div className="absolute left-1/2 top-[56%] w-[94%] max-w-[440px] -translate-x-1/2 -translate-y-1/2">
        <div
          className="grid gap-px rounded border border-white/30 bg-white/15 p-px text-[8px] font-bold text-white"
          style={{ gridTemplateColumns: "26px repeat(12, minmax(0, 1fr))" }}
        >
          <div
            className="row-span-3 grid place-items-center rounded-sm bg-[#0d7a45] text-[10px]"
            style={{ gridRow: "span 3" }}
          >
            0
          </div>
          {ROWS.map((row) =>
            row.map((num) => (
              <div
                key={num}
                className="grid aspect-[1.35/1] place-items-center rounded-[2px] border border-white/20"
                style={{ background: cellColor(num) }}
              >
                {num}
              </div>
            )),
          )}
        </div>
        <div className="mt-1.5 grid grid-cols-3 gap-px text-[7px] font-bold uppercase tracking-wide text-white/85">
          {["1st 12", "2nd 12", "3rd 12"].map((label) => (
            <div key={label} className="rounded-sm border border-white/25 bg-white/8 py-1 text-center">
              {label}
            </div>
          ))}
        </div>
        <div className="mt-1 grid grid-cols-2 gap-px text-[7px] font-bold text-white/85">
          {["1 – 18", "19 – 36"].map((label) => (
            <div key={label} className="rounded-sm border border-white/25 bg-white/8 py-1 text-center">
              {label}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
