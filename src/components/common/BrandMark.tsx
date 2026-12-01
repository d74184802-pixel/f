import Link from "next/link";
import Image from "next/image";
import logo from "@/public/images/fastwin-logo.webp";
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
  sm: "h-6",
  md: "h-8",
  lg: "h-10",
} as const;

/** Shared Fastwin logo used in navigation and authentication headers. */
export function BrandMark({
  href = routes.home,
  size = "md",
  className,
}: BrandMarkProps) {
  const content = (
    <Image src={logo} alt="Fastwin" className={clsx("w-auto object-contain", SIZE[size], className)} />
  );

  if (href === null) return content;

  return (
    <Link
      href={href}
      className="inline-flex items-center"
      aria-label="Fastwin home"
    >
      {content}
    </Link>
  );
}
