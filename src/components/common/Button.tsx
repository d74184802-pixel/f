"use client";

import { forwardRef, type ReactNode } from "react";
import { motion, type HTMLMotionProps } from "framer-motion";
import clsx from "clsx";

interface ButtonProps extends Omit<HTMLMotionProps<"button">, "children"> {
  variant?: "primary" | "secondary" | "danger" | "ghost" | "sky";
  size?: "sm" | "md" | "lg";
  isLoading?: boolean;
  icon?: ReactNode;
  children?: ReactNode;
}

const variantClasses = {
  primary:
    "bg-emerald-500 text-white shadow-[0_0_28px_rgba(16,185,129,0.24)] dark:bg-emerald-400 dark:text-slate-950 dark:shadow-[0_0_28px_rgba(52,211,153,0.28)]",
  sky: "bg-gradient-to-r from-sky-400 to-sky-600 text-white shadow-[0_6px_18px_rgba(14,165,233,0.35)]",
  secondary:
    "border border-slate-200 bg-slate-100 text-slate-950 dark:border-white/10 dark:bg-white/10 dark:text-white",
  danger: "bg-red-500 text-white shadow-[0_0_28px_rgba(239,68,68,0.25)]",
  ghost: "text-slate-700 dark:text-slate-200",
};

const sizeClasses = {
  sm: "min-h-11 px-3 text-sm",
  md: "min-h-11 px-4 text-sm",
  lg: "min-h-12 px-5 text-base",
};

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, children, variant = "primary", size = "md", isLoading, icon, disabled, ...props }, ref) => (
    <motion.button
      ref={ref}
      whileTap={{ scale: 0.96 }}
      className={clsx(
        "inline-flex items-center justify-center gap-2 rounded-lg font-semibold transition focus:outline-none focus:ring-2 focus:ring-emerald-300/70 disabled:cursor-not-allowed disabled:opacity-45",
        variantClasses[variant],
        sizeClasses[size],
        className,
      )}
      disabled={disabled || isLoading}
      {...props}
    >
      {isLoading ? (
        <span className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
      ) : (
        icon
      )}
      {children}
    </motion.button>
  ),
);

Button.displayName = "Button";
