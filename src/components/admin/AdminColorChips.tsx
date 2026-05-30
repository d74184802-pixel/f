"use client";

import { ColorSwatchRow } from "@/src/components/admin/ColorSwatch";

interface AdminColorChipsProps {
  colors: string[];
  className?: string;
  size?: "xs" | "sm" | "md" | "lg";
}

/** Visual color dots for admin UI (no text labels). */
export function AdminColorChips({ colors, className, size = "sm" }: AdminColorChipsProps) {
  return <ColorSwatchRow colors={colors} size={size} className={className} />;
}
