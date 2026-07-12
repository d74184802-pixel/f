import type { ReactNode } from "react";
import clsx from "clsx";

interface FastwinCardProps {
  children: ReactNode;
  className?: string;
  padding?: "none" | "sm" | "md";
}

const paddingClasses = {
  none: "",
  sm: "p-3",
  md: "p-4",
};

export function FastwinCard({ children, className, padding = "md" }: FastwinCardProps) {
  return (
    <section
      className={clsx(
        "overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm",
        paddingClasses[padding],
        className,
      )}
    >
      {children}
    </section>
  );
}
