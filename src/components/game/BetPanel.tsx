"use client";

import type { ChangeEvent } from "react";
import { useForm } from "react-hook-form";
import { motion } from "framer-motion";
import { Coins, Send } from "lucide-react";
import { Button } from "@/src/components/common/Button";
import { Input } from "@/src/components/common/Input";
import { QUICK_BET_AMOUNTS } from "@/src/utils/constants";
import { betSchema, type BetFormValues } from "@/src/utils/validators";
import type { ColorChoice, NumberChoice } from "@/src/types/game.types";

interface BetPanelProps {
  selectedColor: ColorChoice | null;
  selectedNumber: NumberChoice | null;
  betAmount: number;
  isLocked: boolean;
  isLoading: boolean;
  onPlaceBet: (amount: number) => Promise<void>;
  onBetAmountChange: (amount: number) => void;
}

export function BetPanel({
  selectedColor,
  selectedNumber,
  betAmount,
  isLocked,
  isLoading,
  onPlaceBet,
  onBetAmountChange,
}: BetPanelProps) {
  const {
    register,
    handleSubmit,
    setError,
    setValue,
    formState: { errors },
  } = useForm<BetFormValues>({
    defaultValues: { amount: betAmount },
  });
  const amountField = register("amount", {
    onChange: (event: ChangeEvent<HTMLInputElement>) => {
      onBetAmountChange(Number(event.target.value));
    },
  });

  const submit = handleSubmit(async (values) => {
    const parsed = betSchema.safeParse(values);
    if (!parsed.success) {
      const issue = parsed.error.issues[0];
      setError("amount", { message: issue?.message ?? "Enter a valid amount" });
      return;
    }

    await onPlaceBet(parsed.data.amount);
  });

  const selectionLabel =
    selectedColor && selectedNumber !== null
      ? `${selectedColor} + ${selectedNumber}`
      : selectedColor
        ? selectedColor
        : selectedNumber !== null
          ? `Number ${selectedNumber}`
          : "Choose color, number, or both";

  return (
    <motion.form
      onSubmit={submit}
      className="glass-card fixed bottom-[calc(4.5rem+env(safe-area-inset-bottom))] left-1/2 z-20 w-full max-w-[420px] -translate-x-1/2 rounded-t-2xl border-b-0 p-3"
      initial={{ y: 90, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      exit={{ y: 90, opacity: 0 }}
      transition={{ type: "spring", stiffness: 260, damping: 28 }}
    >
      <div className="mb-3 flex items-center justify-between gap-3">
        <div>
          <p className="text-sm font-semibold text-slate-800 dark:text-slate-300">Bet Amount</p>
          <p className="text-xs capitalize text-slate-500 dark:text-slate-400">{selectionLabel}</p>
        </div>
        <span className="rounded-full border border-slate-200 bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-700 dark:border-white/10 dark:bg-white/10 dark:text-slate-300">
          {isLocked ? "Locked" : "Live"}
        </span>
      </div>

      <Input
        label="Amount"
        type="number"
        inputMode="numeric"
        min={10}
        leftIcon={<Coins size={16} />}
        error={errors.amount?.message}
        {...amountField}
      />

      <div className="mt-3 flex gap-2 overflow-x-auto pb-1">
        {QUICK_BET_AMOUNTS.map((quickAmount) => (
          <button
            key={quickAmount}
            type="button"
            onClick={() => {
              setValue("amount", quickAmount, { shouldValidate: true });
              onBetAmountChange(quickAmount);
            }}
            className="min-h-9 min-w-16 rounded-full border border-slate-200 bg-white px-3 text-sm font-semibold text-slate-800 shadow-sm transition dark:border-white/10 dark:bg-white/10 dark:text-slate-200"
          >
            ₹{quickAmount}
          </button>
        ))}
      </div>

      <Button
        type="submit"
        size="lg"
        className="mt-3 w-full rounded-xl"
        icon={<Send size={18} />}
        isLoading={isLoading}
        disabled={(!selectedColor && selectedNumber === null) || isLocked}
      >
        Place Bet
      </Button>
    </motion.form>
  );
}
