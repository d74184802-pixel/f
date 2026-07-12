import type { ReactNode } from "react";
import clsx from "clsx";

interface FastwinPageHeaderProps {
  eyebrow?: string;
  title: string;
  subtitle?: string;
  rightSlot?: ReactNode;
  className?: string;
}

export function FastwinPageHeader({ eyebrow, title, subtitle, rightSlot, className }: FastwinPageHeaderProps) {
  return (
    <section
      className={clsx(
        "overflow-hidden rounded-2xl bg-gradient-to-br from-[#38bdf8] via-[#0ea5e9] to-[#0284c7] p-4 text-white shadow-[0_10px_28px_rgba(14,165,233,0.35)]",
        className,
      )}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          {eyebrow ? (
            <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-white/75">{eyebrow}</p>
          ) : null}
          <h1 className="mt-0.5 text-2xl font-black tracking-tight">{title}</h1>
          {subtitle ? <p className="mt-2 text-xs leading-5 text-white/85">{subtitle}</p> : null}
        </div>
        {rightSlot ? <div className="shrink-0">{rightSlot}</div> : null}
      </div>
    </section>
  );
}
