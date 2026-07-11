"use client";

import type { ReactNode } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { X } from "lucide-react";
import { Button } from "@/src/components/common/Button";
import clsx from "clsx";

interface BetBottomSheetProps {
  isOpen: boolean;
  onClose: () => void;
  children: ReactNode;
  footer?: ReactNode;
  className?: string;
}

export function BetBottomSheet({ isOpen, onClose, children, footer, className }: BetBottomSheetProps) {
  return (
    <AnimatePresence>
      {isOpen ? (
        <motion.div
          className="bet-bottom-sheet-overlay fixed inset-0 z-50 flex items-end justify-center bg-slate-950/80 backdrop-blur-md"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
        >
          <motion.div
            role="dialog"
            aria-modal="true"
            className={clsx(
              "bet-bottom-sheet-panel relative w-full max-w-[420px] overflow-hidden rounded-t-[1.35rem] border border-white/10",
              "bg-gradient-to-b from-[#141c2b] via-[#0f1623] to-[#0a0f18]",
              "px-4 pb-[calc(1.1rem+env(safe-area-inset-bottom))] pt-2 text-white",
              "shadow-[0_-24px_80px_rgba(0,0,0,0.55)]",
              className,
            )}
            initial={{ y: "100%" }}
            animate={{ y: 0 }}
            exit={{ y: "100%" }}
            transition={{ type: "spring", stiffness: 340, damping: 32 }}
            onClick={(event) => event.stopPropagation()}
          >
            <div className="pointer-events-none absolute inset-x-0 top-0 h-24 bg-[radial-gradient(ellipse_at_top,rgba(16,185,129,0.14),transparent_68%)]" />

            <div className="relative flex justify-center pb-3 pt-1">
              <span className="h-1 w-10 rounded-full bg-white/20" />
            </div>

            <button
              type="button"
              onClick={onClose}
              className="absolute right-3 top-3 grid h-8 w-8 place-items-center rounded-full border border-white/10 bg-white/[0.06] text-white/70 transition hover:bg-white/10 hover:text-white"
              aria-label="Close"
            >
              <X size={15} />
            </button>

            <div className="relative">{children}</div>

            {footer ? <div className="relative mt-4 space-y-2">{footer}</div> : null}
          </motion.div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}

interface BetBottomSheetHeaderProps {
  eyebrow: string;
  title: string;
  subtitle?: ReactNode;
  badge?: ReactNode;
}

export function BetBottomSheetHeader({ eyebrow, title, subtitle, badge }: BetBottomSheetHeaderProps) {
  return (
    <div className="mb-4 pr-8">
      <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-emerald-300/70">{eyebrow}</p>
      <div className="mt-2.5 flex items-center gap-3">
        {badge ? <div className="shrink-0">{badge}</div> : null}
        <div className="min-w-0">
          <p className="truncate text-lg font-black tracking-tight text-white">{title}</p>
          {subtitle ? <div className="mt-1 text-xs font-medium text-slate-400">{subtitle}</div> : null}
        </div>
      </div>
    </div>
  );
}

export function BetBottomSheetConfirmButton({
  children,
  disabled,
  isLoading,
  onClick,
}: {
  children: ReactNode;
  disabled?: boolean;
  isLoading?: boolean;
  onClick: () => void;
}) {
  return (
    <Button
      type="button"
      size="lg"
      className="h-12 w-full rounded-xl bg-gradient-to-r from-emerald-500 to-emerald-600 text-base font-bold shadow-[0_10px_30px_rgba(16,185,129,0.35)] hover:from-emerald-400 hover:to-emerald-500 disabled:shadow-none"
      isLoading={isLoading}
      disabled={disabled}
      onClick={onClick}
    >
      {children}
    </Button>
  );
}

export function BetBottomSheetHint() {
  return <p className="text-center text-[10px] font-medium text-slate-500">Swipe down or tap outside to close</p>;
}
