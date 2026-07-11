"use client";

import { useMemo, useRef, useState } from "react";
import clsx from "clsx";
import { betSchema } from "@/src/utils/validators";
import toast from "react-hot-toast";
import { Wallet } from "lucide-react";

import { BetAmountStepper } from "@/src/components/game/BetAmountStepper";
import {
  BetBottomSheet,
  BetBottomSheetConfirmButton,
  BetBottomSheetHeader,
  BetBottomSheetHint,
} from "@/src/components/game/BetBottomSheet";

import { COLOR_META } from "@/src/utils/constants";
import { formatCurrency } from "@/src/utils/formatCurrency";

import type { ActiveBetType } from "@/src/store/useGameStore";
import type { ColorChoice, NumberChoice } from "@/src/types/game.types";

interface BetModalProps {
  isOpen: boolean;
  betType: ActiveBetType;
  selectedColor: ColorChoice | null;
  selectedNumber: NumberChoice | null;
  defaultAmount: number;
  balance: number;
  isLocked: boolean;
  isLoading: boolean;
  onAmountChange: (amount: number) => void;
  onClose: () => void;
  onConfirm: (amount: number) => Promise<void>;
}

function titleFor(betType: Exclude<ActiveBetType, null>): string {
  return betType === "color" ? "Color bet" : "Number bet";
}

const COLOR_QUICK_AMOUNTS = [10, 50, 100, 500, 1000, 5000];

export function BetModal({
  isOpen,
  betType,
  selectedColor,
  selectedNumber,
  defaultAmount,
  balance,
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

    if (betType === "number" && selectedNumber !== null) {
      return `Number ${selectedNumber}`;
    }

    return "—";
  }, [betType, selectedColor, selectedNumber]);

  const selectionColorClass = useMemo(() => {
    if (betType === "color" && selectedColor) {
      return `bg-gradient-to-br ${COLOR_META[selectedColor].className}`;
    }
    return "bg-gradient-to-br from-violet-500 to-violet-700";
  }, [betType, selectedColor]);

  function handleClose(): void {
    setTouched(false);
    onClose();
  }

  const parsedAmount = betSchema.safeParse({ amount: defaultAmount });
  const amountValid = parsedAmount.success;

  const amountError = touched && !amountValid ? "Enter a valid amount" : undefined;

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

    if (parsedAmount.data.amount > balance) {
      toast.error("Insufficient balance");
      return;
    }

    isSubmittingRef.current = true;
    try {
      await onConfirm(parsedAmount.data.amount);
    } finally {
      isSubmittingRef.current = false;
    }
  }

  const heading = betType ? titleFor(betType) : "Place bet";

  return (
    <BetBottomSheet
      isOpen={isOpen}
      onClose={handleClose}
      footer={
        <>
          {amountError ? <p className="text-center text-xs font-medium text-red-300">{amountError}</p> : null}
          <BetBottomSheetConfirmButton
            isLoading={isLoading}
            disabled={!amountValid || isLoading || isLocked || defaultAmount > balance}
            onClick={() => void handleConfirm()}
          >
            Confirm bet · {formatCurrency(defaultAmount)}
          </BetBottomSheetConfirmButton>
          <BetBottomSheetHint />
        </>
      }
    >
      <BetBottomSheetHeader
        eyebrow={heading}
        title={selectionLabel}
        subtitle={
          <span className="inline-flex items-center gap-1.5">
            <Wallet size={12} className="text-emerald-400" />
            Balance {formatCurrency(balance)}
          </span>
        }
        badge={
          <span
            className={clsx(
              "grid h-11 w-11 place-items-center rounded-2xl text-sm font-black text-white shadow-lg ring-2 ring-white/15",
              selectionColorClass,
            )}
          >
            {betType === "number" && selectedNumber !== null
              ? selectedNumber
              : selectedColor?.[0]?.toUpperCase() ?? "?"}
          </span>
        }
      />

      <BetAmountStepper
        amount={defaultAmount}
        balance={balance}
        disabled={isLoading || isLocked}
        isOpen={isOpen}
        quickAmounts={COLOR_QUICK_AMOUNTS}
        onChange={(amount) => {
          setTouched(true);
          onAmountChange(amount);
        }}
      />
    </BetBottomSheet>
  );
}
