"use client";

import { useMemo, useRef, useState } from "react";
import { betSchema } from "@/src/utils/validators";
import { AnimatePresence, motion } from "framer-motion";
import toast from "react-hot-toast";
import { X } from "lucide-react";

import { Button } from "@/src/components/common/Button";
import { AmountSelector } from "@/src/components/game/AmountSelector";

import { COLOR_META } from "@/src/utils/constants";
import { formatCurrency } from "@/src/utils/formatCurrency";

import type { ActiveBetType } from "@/src/store/useGameStore";
import type {
  ColorChoice,
  NumberChoice,
} from "@/src/types/game.types";

interface BetModalProps {
  isOpen: boolean;
  betType: ActiveBetType;
  selectedColor: ColorChoice | null;
  selectedNumber: NumberChoice | null;
  defaultAmount: number;
  isLocked: boolean;
  isLoading: boolean;
  onAmountChange: (amount: number) => void;
  onClose: () => void;
  onConfirm: (amount: number) => Promise<void>;
}

function titleFor(
  betType: Exclude<ActiveBetType, null>,
): string {
  return betType === "color"
    ? "Confirm Color Bet"
    : "Confirm Number Bet";
}

export function BetModal({
  isOpen,
  betType,
  selectedColor,
  selectedNumber,
  defaultAmount,
  isLocked,
  isLoading,
  onAmountChange,
  onClose,
  onConfirm,
}: BetModalProps) {
  const [touched, setTouched] = useState(false);
  const isSubmittingRef = useRef(false);

  const selectionLabel = useMemo(() => {
    if (betType === "color" && selectedColor) {
      return COLOR_META[selectedColor].label;
    }

    if (
      betType === "number" &&
      selectedNumber !== null
    ) {
      return `No. ${selectedNumber}`;
    }

    return "—";
  }, [betType, selectedColor, selectedNumber]);

  function handleClose(): void {
    setTouched(false);
    onClose();
  }

  const parsedAmount = betSchema.safeParse({ amount: defaultAmount });
  const amountValid = parsedAmount.success;

  const amountError =
    touched && !amountValid
      ? "Enter a valid amount"
      : undefined;

  async function handleConfirm(): Promise<void> {
    if (isSubmittingRef.current || isLoading) {
      return;
    }

    setTouched(true);

    if (!amountValid || !parsedAmount.success) {
      toast.error(parsedAmount.error?.issues[0]?.message ?? "Enter a valid bet amount");
      return;
    }

    if (isLocked) {
      toast.error("Round is locked");
      return;
    }

    isSubmittingRef.current = true;
    try {
      await onConfirm(parsedAmount.data.amount);
    } finally {
      isSubmittingRef.current = false;
    }
  }

  const heading = betType
    ? titleFor(betType)
    : "Confirm Bet";

  return (
    <AnimatePresence>
      {isOpen ? (
        <motion.div
          className="fixed inset-0 z-50 flex items-end justify-center bg-slate-950/75 backdrop-blur-sm"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={handleClose}
        >
          <motion.div
            className="w-full max-w-[380px] rounded-t-xl border border-white/10 bg-slate-950 px-3 pb-[calc(1rem+env(safe-area-inset-bottom))] pt-3 text-white shadow-2xl"
            initial={{ y: 100, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 100, opacity: 0 }}
            transition={{
              type: "spring",
              stiffness: 260,
              damping: 28,
            }}
            onClick={(event) =>
              event.stopPropagation()
            }
          >
            {/* HEADER */}
            <div className="mb-3 flex items-center justify-between">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-slate-400">
                  {heading}
                </p>

                <p className="mt-1 text-base font-black">
                  {selectionLabel}
                </p>
              </div>

              <Button
                variant="ghost"
                size="sm"
                className="h-8 w-8 rounded-lg p-0 text-slate-200"
                onClick={handleClose}
                aria-label="Close bet modal"
              >
                <X size={14} />
              </Button>
            </div>

            {/* STAKE */}
            <div className="rounded-xl border border-white/10 bg-white/[0.04] p-2.5">
              <div className="flex items-center justify-between">
                <p className="text-xs font-semibold text-slate-200">
                  Stake
                </p>

                <p className="text-xs font-black text-emerald-200">
                  {formatCurrency(defaultAmount)}
                </p>
              </div>
            </div>

            {/* AMOUNT */}
            <div className="mt-3">
              <AmountSelector
                value={defaultAmount}
                error={amountError}
                disabled={isLoading}
                onChange={(amount) => {
                  setTouched(true);
                  onAmountChange(amount);
                }}
                quickAmounts={[
                  10,
                  50,
                  100,
                  500,
                  1000,
                  5000,
                ]}
              />
            </div>

            {/* BUTTON */}
            <Button
              type="button"
              size="sm"
              className="mt-3 w-full rounded-lg"
              isLoading={isLoading}
              disabled={
                !amountValid ||
                isLoading ||
                isLocked
              }
              onClick={handleConfirm}
            >
              Confirm Bet
            </Button>

            <p className="mt-2 text-center text-[10px] text-slate-400">
              Tap outside to close
            </p>
          </motion.div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}
