"use client";

import { Wallet } from "lucide-react";
import { BetAmountStepper } from "@/src/components/game/BetAmountStepper";
import {
  BetBottomSheet,
  BetBottomSheetConfirmButton,
  BetBottomSheetHeader,
  BetBottomSheetHint,
} from "@/src/components/game/BetBottomSheet";
import { formatCurrency } from "@/src/utils/formatCurrency";
import { MIN_BET_AMOUNT } from "@/src/utils/constants";

interface InstantBetModalProps {
  isOpen: boolean;
  title?: string;
  confirmLabel?: string;
  amount: number;
  balance: number;
  isLoading?: boolean;
  quickAmounts?: number[];
  onClose: () => void;
  onAmountChange: (amount: number) => void;
  onConfirm: () => void;
}

export function InstantBetModal({
  isOpen,
  title = "Place bet",
  confirmLabel = "Confirm bet",
  amount,
  balance,
  isLoading = false,
  quickAmounts = [10, 50, 100, 500],
  onClose,
  onAmountChange,
  onConfirm,
}: InstantBetModalProps) {
  return (
    <BetBottomSheet
      isOpen={isOpen}
      onClose={onClose}
      footer={
        <>
          <BetBottomSheetConfirmButton
            isLoading={isLoading}
            disabled={isLoading || amount > balance || amount < MIN_BET_AMOUNT}
            onClick={onConfirm}
          >
            {confirmLabel} · {formatCurrency(amount)}
          </BetBottomSheetConfirmButton>
          <BetBottomSheetHint />
        </>
      }
    >
      <BetBottomSheetHeader
        eyebrow={title}
        title="Choose your stake"
        subtitle={
          <span className="inline-flex items-center gap-1.5">
            <Wallet size={12} className="text-emerald-400" />
            Balance {formatCurrency(balance)}
          </span>
        }
      />

      <BetAmountStepper
        amount={amount}
        balance={balance}
        disabled={isLoading}
        isOpen={isOpen}
        quickAmounts={quickAmounts}
        onChange={onAmountChange}
      />
    </BetBottomSheet>
  );
}
