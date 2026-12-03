"use client";

import { forwardRef, useState, type InputHTMLAttributes, type ReactNode } from "react";
import clsx from "clsx";
import { Check, Eye, EyeOff } from "lucide-react";

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  helperText?: string;
  leftIcon?: ReactNode;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ label, error, helperText, leftIcon, className, id, type, ...props }, ref) => {
    const [showPassword, setShowPassword] = useState(false);
    const inputId = id ?? props.name ?? label?.toLowerCase().replaceAll(" ", "-") ?? "input-field";
    const isPasswordField = type === "password";

    return (
      <label className="block" htmlFor={inputId}>
        {label ? <span className="mb-2 block text-sm font-medium text-slate-700 dark:text-slate-200">{label}</span> : null}
        <span className="relative block">
          {leftIcon ? <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400">{leftIcon}</span> : null}
          <input
            ref={ref}
            id={inputId}
            type={isPasswordField && showPassword ? "text" : type}
            className={clsx(
              "min-h-12 w-full rounded-xl border bg-white px-4 text-slate-950 outline-none transition placeholder:text-slate-400 focus:border-emerald-400/70 focus:ring-2 focus:ring-emerald-300/15 dark:bg-slate-950/60 dark:text-white dark:placeholder:text-slate-500",
              leftIcon && "pl-10",
              isPasswordField && "pr-10",
              error ? "border-red-400/70" : "border-slate-200 dark:border-white/10",
              className,
            )}
            aria-invalid={Boolean(error)}
            {...props}
          />
          {isPasswordField ? (
            <button
              type="button"
              tabIndex={-1}
              onClick={() => setShowPassword((value) => !value)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 transition hover:text-slate-600 dark:hover:text-slate-200"
              aria-label={showPassword ? "Hide password" : "Show password"}
            >
              {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
            </button>
          ) : null}
        </span>
        {error ? <span className="mt-2 block text-sm text-red-600 dark:text-red-300">{error}</span> : null}
        {!error && helperText ? <span className="mt-2 block text-sm text-slate-500 dark:text-slate-400">{helperText}</span> : null}
      </label>
    );
  },
);

Input.displayName = "Input";

export function PasswordChecklist({ password, requirements }: {
  password: string;
  requirements: { label: string; test: (value: string) => boolean }[];
}) {
  if (!password) return null;
  return (
    <ul aria-label="Password requirements" className="space-y-1 pl-14 text-xs">
      {requirements.map(({ label, test }) => {
        const met = test(password);
        return (
          <li key={label} className={clsx("flex items-center gap-2", met ? "text-green-700" : "text-slate-500")}>
            {met ? <Check size={14} aria-hidden /> : <span aria-hidden className="w-3.5 text-center">○</span>}
            <span className="sr-only">{met ? "Met" : "Required"} </span>{label}
          </li>
        );
      })}
    </ul>
  );
}
