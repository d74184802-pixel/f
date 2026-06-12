"use client";

import { Coins } from "lucide-react";
import { Input } from "@/src/components/common/Input";
import { QuickAmountButtons } from "@/src/components/game/QuickAmountButtons";

interface AmountSelectorProps {
  value: number;
  error?: string;
  disabled?: boolean;
  compact?: boolean;
  onChange: (amount: number) => void;
  quickAmounts?: number[];
}

export function AmountSelector({
  value,
  error,
  disabled,
  compact,
  onChange,
  quickAmounts = [10, 50, 100, 500],
}: AmountSelectorProps) {
  return (
    <div>
      <Input
        label={compact ? undefined : "Bet Amount"}
        aria-label="Bet amount"
        type="number"
        inputMode="numeric"
        min={1}
        leftIcon={<Coins size={compact ? 14 : 16} />}
        error={error}
        disabled={disabled}
        value={Number.isFinite(value) ? String(value) : ""}
        onChange={(event) => onChange(Number(event.target.value))}
        className={compact ? "[&_input]:min-h-9 [&_input]:py-1.5 [&_input]:text-sm" : undefined}
      />
      <QuickAmountButtons amounts={quickAmounts} value={value} disabled={disabled} compact={compact} onSelect={onChange} />
    </div>
  );
}

