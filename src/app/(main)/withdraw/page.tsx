"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import toast from "react-hot-toast";
import { Building2, IndianRupee, Landmark, Lock, Smartphone, UserRound } from "lucide-react";
import { AppShell } from "@/src/components/layout/AppShell";
import { Button } from "@/src/components/common/Button";
import { Input } from "@/src/components/common/Input";
import { Loader } from "@/src/components/common/Loader";
import { WalletOtpDialog } from "@/src/components/auth/WalletOtpDialog";
import { WithdrawAgentPanel } from "@/src/components/wallet/WithdrawAgentPanel";
import { routes } from "@/src/config/routes";
import { useRequireAuth, useRequireWithdrawAgent } from "@/src/hooks/useAuth";
import { loadBankDetailsFromSession } from "@/src/lib/security/bankStorage";
import { getSafeApiErrorMessage } from "@/src/lib/security/safeError";
import { useAuthStore } from "@/src/store/useAuthStore";
import { useWalletStore } from "@/src/store/useWalletStore";
import type { CreateWithdrawalPayload } from "@/src/types/wallet.types";
import {
  MIN_WITHDRAWAL_AMOUNT,
  withdrawRequestSchema,
  type WithdrawRequestFormValues,
} from "@/src/utils/validators";
import { formatCurrency } from "@/src/utils/formatCurrency";

function toWithdrawalPayload(
  values: WithdrawRequestFormValues,
  otpActionToken: string,
): CreateWithdrawalPayload {
  const accountHolderName = values.accountHolderName.trim();
  const accountNumber = values.accountNumber.trim();
  const ifscCode = values.ifscCode.trim();
  const bankName = values.bankName.trim();

  return {
    withdrawalAgentId: values.withdrawalAgentId,
    amount: values.amount,
    upiId: values.upiId,
    otpActionToken,
    ...(accountHolderName ? { accountHolderName } : {}),
    ...(accountNumber ? { accountNumber } : {}),
    ...(ifscCode ? { ifscCode } : {}),
    ...(bankName ? { bankName } : {}),
  };
}

function WithdrawUserForm() {
  const router = useRouter();
  const balance = useAuthStore((state) => state.user?.balance ?? 0);
  const withdrawAgents = useWalletStore((state) => state.withdrawAgents);
  const withdrawalRequirements = useWalletStore((state) => state.withdrawalRequirements);
  const isLoadingAgents = useWalletStore((state) => state.isLoadingAgents);
  const isLoading = useWalletStore((state) => state.isLoading);
  const fetchWithdrawAgents = useWalletStore((state) => state.fetchWithdrawAgents);
  const createWithdrawal = useWalletStore((state) => state.createWithdrawal);
  const [otpOpen, setOtpOpen] = useState(false);
  const [pendingWithdrawal, setPendingWithdrawal] = useState<WithdrawRequestFormValues | null>(null);

  const savedBank = loadBankDetailsFromSession();

  const {
    register,
    handleSubmit,
    watch,
    setError,
    formState: { errors },
  } = useForm<WithdrawRequestFormValues>({
    defaultValues: {
      amount: MIN_WITHDRAWAL_AMOUNT,
      withdrawalAgentId: "",
      upiId: savedBank.upiId ?? "",
      accountHolderName: "",
      accountNumber: savedBank.accountNumber ?? "",
      ifscCode: savedBank.ifsc ?? "",
      bankName: "",
    },
  });

  const watchedValues = watch();

  useEffect(() => {
    void fetchWithdrawAgents().catch((error: unknown) => {
      toast.error(getSafeApiErrorMessage(error));
    });
  }, [fetchWithdrawAgents]);

  const canWithdraw = withdrawalRequirements?.isEligible ?? false;

  const isFormValid = useMemo(() => {
    if (!canWithdraw) {
      return false;
    }

    const parsed = withdrawRequestSchema.safeParse(watchedValues);

    if (!parsed.success) {
      return false;
    }

    return parsed.data.amount <= balance;
  }, [balance, canWithdraw, watchedValues]);

  const submit = handleSubmit(async (values) => {
    if (isLoading) {
      return;
    }

    const parsed = withdrawRequestSchema.safeParse(values);

    if (!parsed.success) {
      parsed.error.issues.forEach((issue) => {
        const field = issue.path[0];
        if (typeof field === "string" && field in values) {
          setError(field as keyof WithdrawRequestFormValues, { message: issue.message });
        }
      });
      return;
    }

    if (!canWithdraw) {
      toast.error(
        `You must play at least ${formatCurrency(withdrawalRequirements?.minPlayAmount ?? 100)} before withdrawing.`,
      );
      return;
    }

    if (parsed.data.amount > balance) {
      setError("amount", { message: "Amount exceeds wallet balance" });
      return;
    }

    setPendingWithdrawal(parsed.data);
    setOtpOpen(true);
  });

  return (
    <div className="space-y-5">
      <WalletOtpDialog
        open={otpOpen}
        title="Verify withdrawal"
        onClose={() => {
          setOtpOpen(false);
          setPendingWithdrawal(null);
        }}
        onVerified={async (otpActionToken) => {
          if (!pendingWithdrawal) {
            return;
          }

          try {
            await createWithdrawal(toWithdrawalPayload(pendingWithdrawal, otpActionToken));
            toast.success("Withdrawal requested");
            setOtpOpen(false);
            setPendingWithdrawal(null);
            router.push(routes.wallet);
          } catch (error) {
            toast.error(getSafeApiErrorMessage(error));
            throw error;
          }
        }}
      />
      <div>
        <h1 className="text-3xl font-black text-slate-950 dark:text-white">Withdraw</h1>
        <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
          Enter your UPI ID to request a withdrawal. Bank details are optional.
        </p>
      </div>
      <form onSubmit={submit} className="glass-card space-y-5 rounded-2xl p-4">
        <div className="rounded-2xl border border-emerald-300/30 bg-emerald-50 p-4 dark:border-emerald-300/20 dark:bg-emerald-300/10">
          <p className="text-sm text-slate-600 dark:text-slate-300">Available balance</p>
          <p className="mt-1 text-2xl font-black text-slate-950 dark:text-white">₹{balance.toLocaleString("en-IN")}</p>
        </div>

        {withdrawalRequirements && !withdrawalRequirements.isEligible ? (
          <div className="rounded-2xl border border-amber-400/30 bg-amber-50 p-4 dark:border-amber-400/25 dark:bg-amber-400/10">
            <div className="flex items-start gap-2">
              <Lock className="mt-0.5 shrink-0 text-amber-600 dark:text-amber-500" size={18} />
              <div>
                <p className="font-semibold text-amber-900 dark:text-amber-100">Withdrawal locked</p>
                <p className="mt-1 text-sm leading-6 text-amber-800 dark:text-amber-100/80">
                  Play at least {formatCurrency(withdrawalRequirements.minPlayAmount)} before withdrawing. You have played{" "}
                  {formatCurrency(withdrawalRequirements.totalPlayed)} so far.
                </p>
                <div className="mt-3 h-2 overflow-hidden rounded-full bg-amber-200 dark:bg-amber-950/40">
                  <div
                    className="h-full rounded-full bg-amber-400 transition-all"
                    style={{
                      width: `${Math.min(100, (withdrawalRequirements.totalPlayed / withdrawalRequirements.minPlayAmount) * 100)}%`,
                    }}
                  />
                </div>
              </div>
            </div>
          </div>
        ) : null}

        <div className="space-y-4">
          <p className="text-xs font-bold uppercase tracking-wide text-slate-500">Required</p>

          <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">
            Select Withdrawal Agent
            {isLoadingAgents ? (
              <div className="mt-2 flex justify-center py-3">
                <Loader />
              </div>
            ) : (
              <select
                {...register("withdrawalAgentId")}
                className="mt-1 min-h-11 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-950 outline-none dark:border-white/10 dark:bg-slate-950/60 dark:text-white"
              >
                <option value="">Choose an agent</option>
                {withdrawAgents.map((agent) => (
                  <option key={agent.id} value={agent.id}>
                    {agent.name}
                  </option>
                ))}
              </select>
            )}
            {errors.withdrawalAgentId?.message ? (
              <p className="mt-1 text-xs text-red-600 dark:text-red-300">{errors.withdrawalAgentId.message}</p>
            ) : null}
          </label>

          <Input
            label="Amount"
            type="number"
            leftIcon={<IndianRupee size={16} />}
            error={errors.amount?.message}
            {...register("amount")}
          />
          <Input
            label="UPI ID"
            inputMode="email"
            placeholder="name@upi"
            leftIcon={<Smartphone size={16} />}
            error={errors.upiId?.message}
            required
            {...register("upiId")}
          />
        </div>

        <div className="space-y-4 border-t border-slate-200 pt-4 dark:border-white/10">
          <div>
            <p className="text-xs font-bold uppercase tracking-wide text-slate-500">Optional bank details</p>
            <p className="mt-1 text-xs text-slate-500">Add these only if you want the agent to pay via bank transfer.</p>
          </div>
          <Input
            label="Account Holder Name (optional)"
            leftIcon={<UserRound size={16} />}
            error={errors.accountHolderName?.message}
            {...register("accountHolderName")}
          />
          <Input
            label="Account Number (optional)"
            inputMode="numeric"
            leftIcon={<Landmark size={16} />}
            error={errors.accountNumber?.message}
            {...register("accountNumber")}
          />
          <Input
            label="IFSC (optional)"
            autoCapitalize="characters"
            leftIcon={<Building2 size={16} />}
            error={errors.ifscCode?.message}
            {...register("ifscCode")}
          />
          <Input
            label="Bank Name (optional)"
            leftIcon={<Building2 size={16} />}
            error={errors.bankName?.message}
            {...register("bankName")}
          />
        </div>

        <Button type="submit" size="lg" className="w-full" isLoading={isLoading} disabled={!isFormValid || isLoading}>
          Request Withdrawal
        </Button>
      </form>
    </div>
  );
}

function WithdrawAgentView() {
  useRequireWithdrawAgent();

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-3xl font-black text-slate-950 dark:text-white">Payouts</h1>
        <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">Pending, approved, and rejected withdrawal requests.</p>
      </div>
      <WithdrawAgentPanel />
    </div>
  );
}

export default function WithdrawPage() {
  useRequireAuth();
  const role = useAuthStore((state) => state.role);

  if (role === "withdraw_agent") {
    return (
      <AppShell>
        <WithdrawAgentView />
      </AppShell>
    );
  }

  return (
    <AppShell>
      <WithdrawUserForm />
    </AppShell>
  );
}
