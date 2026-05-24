"use client";

import { forwardRef, type InputHTMLAttributes, type ReactNode } from "react";
import clsx from "clsx";

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label: string;
  error?: string;
  helperText?: string;
  leftIcon?: ReactNode;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ label, error, helperText, leftIcon, className, id, ...props }, ref) => {
    const inputId = id ?? props.name ?? label.toLowerCase().replaceAll(" ", "-");

    return (
      <label className="block" htmlFor={inputId}>
        <span className="mb-2 block text-sm font-medium text-slate-700 dark:text-slate-200">{label}</span>
        <span className="relative block">
          {leftIcon ? <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400">{leftIcon}</span> : null}
          <input
            ref={ref}
            id={inputId}
            className={clsx(
              "min-h-12 w-full rounded-xl border bg-white px-4 text-slate-950 outline-none transition placeholder:text-slate-400 focus:border-emerald-400/70 focus:ring-2 focus:ring-emerald-300/15 dark:bg-slate-950/60 dark:text-white dark:placeholder:text-slate-500",
              leftIcon && "pl-10",
              error ? "border-red-400/70" : "border-slate-200 dark:border-white/10",
              className,
            )}
            aria-invalid={Boolean(error)}
            {...props}
          />
        </span>
        {error ? <span className="mt-2 block text-sm text-red-300">{error}</span> : null}
        {!error && helperText ? <span className="mt-2 block text-sm text-slate-500 dark:text-slate-400">{helperText}</span> : null}
      </label>
    );
  },
);

Input.displayName = "Input";
