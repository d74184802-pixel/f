import Link from "next/link";
import clsx from "clsx";
import { routes } from "@/src/config/routes";

type BrandMarkProps = {
  href?: string | null;
  /** Light text for dark/blue headers (auth). */
  tone?: "default" | "onDark";
  size?: "sm" | "md" | "lg";
  className?: string;
};

const SIZE = {
  sm: "text-sm",
  md: "text-base",
  lg: "text-xl",
} as const;

/** Shared FieWin wordmark — yellow W accent, used in navbar and auth. */
export function BrandMark({
  href = routes.home,
  tone = "default",
  size = "md",
  className,
}: BrandMarkProps) {
  const content = (
    <span
      className={clsx(
        "font-black tracking-tight",
        SIZE[size],
        tone === "onDark" ? "text-white" : "text-slate-900 dark:text-white",
        className,
      )}
    >
      Fie
      <span className={tone === "onDark" ? "text-yellow-300" : "text-sky-500 dark:text-yellow-300"}>W</span>
      in
    </span>
  );

  if (href === null) return content;

  return (
    <Link href={href} className="inline-flex items-center" aria-label="FieWin home">
      {content}
    </Link>
  );
}
