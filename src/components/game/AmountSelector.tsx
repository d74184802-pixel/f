"use client";

import { Coins } from "lucide-react";
import { Input } from "@/src/components/common/Input";
import { QuickAmountButtons } from "@/src/components/game/QuickAmountButtons";

interface AmountSelectorProps {
  value: number;
  error?: string;
  disabled?: boolean;
  onChange: (amount: number) => void;
  quickAmounts?: number[];
}

export function AmountSelector({ value, error, disabled, onChange, quickAmounts = [10, 50, 100, 500] }: AmountSelectorProps) {
  return (
    <div>
      <Input
        label="Bet Amount"
        type="number"
        inputMode="numeric"
        min={1}
        leftIcon={<Coins size={16} />}
        error={error}
        disabled={disabled}
        value={Number.isFinite(value) ? String(value) : ""}
        onChange={(event) => onChange(Number(event.target.value))}
      />
      <QuickAmountButtons amounts={quickAmounts} value={value} disabled={disabled} onSelect={onChange} />
    </div>
  );
}

