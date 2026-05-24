"use client";

import { useEffect, useMemo } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import toast from "react-hot-toast";
import { Building2, IndianRupee, Landmark, Smartphone, UserRound } from "lucide-react";
import { AppShell } from "@/src/components/layout/AppShell";
import { Button } from "@/src/components/common/Button";
import { Input } from "@/src/components/common/Input";
import { Loader } from "@/src/components/common/Loader";
import { WithdrawAgentPanel } from "@/src/components/wallet/WithdrawAgentPanel";
import { routes } from "@/src/config/routes";
import { useRequireAuth, useRequireWithdrawAgent } from "@/src/hooks/useAuth";
import { loadBankDetailsFromSession } from "@/src/lib/security/bankStorage";
import { getSafeApiErrorMessage } from "@/src/lib/security/safeError";
import { useAuthStore } from "@/src/store/useAuthStore";
import { useWalletStore } from "@/src/store/useWalletStore";
import {
  MIN_WITHDRAWAL_AMOUNT,
  withdrawRequestSchema,
  type WithdrawRequestFormValues,
} from "@/src/utils/validators";

function WithdrawUserForm() {
  const router = useRouter();
  const balance = useAuthStore((state) => state.user?.balance ?? 0);
  const withdrawAgents = useWalletStore((state) => state.withdrawAgents);
  const isLoadingAgents = useWalletStore((state) => state.isLoadingAgents);
  const isLoading = useWalletStore((state) => state.isLoading);
  const fetchWithdrawAgents = useWalletStore((state) => state.fetchWithdrawAgents);
  const createWithdrawal = useWalletStore((state) => state.createWithdrawal);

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

  const isFormValid = useMemo(() => {
    const parsed = withdrawRequestSchema.safeParse({
      ...watchedValues,
      ifscCode: watchedValues.ifscCode?.toUpperCase() ?? "",
    });

    if (!parsed.success) {
      return false;
    }

    return parsed.data.amount <= balance;
  }, [balance, watchedValues]);

  const submit = handleSubmit(async (values) => {
    if (isLoading) {
      return;
    }

    const parsed = withdrawRequestSchema.safeParse({
      ...values,
      ifscCode: values.ifscCode.toUpperCase(),
    });

    if (!parsed.success) {
      parsed.error.issues.forEach((issue) => {
        const field = issue.path[0];
        if (typeof field === "string" && field in values) {
          setError(field as keyof WithdrawRequestFormValues, { message: issue.message });
        }
      });
      return;
    }

    if (parsed.data.amount > balance) {
      setError("amount", { message: "Amount exceeds wallet balance" });
      return;
    }

    try {
      await createWithdrawal(parsed.data);
      toast.success("Withdrawal requested");
      router.push(routes.wallet);
    } catch (error) {
      toast.error(getSafeApiErrorMessage(error));
    }
  });

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-3xl font-black">Withdraw</h1>
        <p className="mt-2 text-sm text-slate-400">Send winnings to your bank account with clear status tracking.</p>
      </div>
      <form onSubmit={submit} className="glass-card space-y-5 rounded-2xl p-4">
        <div className="rounded-2xl border border-emerald-300/20 bg-emerald-300/10 p-4">
          <p className="text-sm text-slate-300">Available balance</p>
          <p className="mt-1 text-2xl font-black">₹{balance.toLocaleString("en-IN")}</p>
        </div>

        <label className="block text-sm font-medium text-slate-300">
          Select Withdrawal Agent
          {isLoadingAgents ? (
            <div className="mt-2 flex justify-center py-3">
              <Loader />
            </div>
          ) : (
            <select
              {...register("withdrawalAgentId")}
              className="mt-1 min-h-11 w-full rounded-xl border border-white/10 bg-slate-950/60 px-3 text-sm text-white outline-none"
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
            <p className="mt-1 text-xs text-red-300">{errors.withdrawalAgentId.message}</p>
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
          {...register("upiId")}
        />
        <Input
          label="Account Holder Name"
          leftIcon={<UserRound size={16} />}
          error={errors.accountHolderName?.message}
          {...register("accountHolderName")}
        />
        <Input
          label="Account Number"
          inputMode="numeric"
          leftIcon={<Landmark size={16} />}
          error={errors.accountNumber?.message}
          {...register("accountNumber")}
        />
        <Input
          label="IFSC"
          autoCapitalize="characters"
          leftIcon={<Building2 size={16} />}
          error={errors.ifscCode?.message}
          {...register("ifscCode")}
        />
        <Input label="Bank Name" leftIcon={<Building2 size={16} />} error={errors.bankName?.message} {...register("bankName")} />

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
        <h1 className="text-3xl font-black">Withdrawal requests</h1>
        <p className="mt-2 text-sm text-slate-400">Review and process assigned withdrawal requests.</p>
      </div>
      <WithdrawAgentPanel />
    </div>
  );
}

export default function WithdrawPage() {
  useRequireAuth();
  const role = useAuthStore((state) => state.role);

  return <AppShell>{role === "withdraw_agent" ? <WithdrawAgentView /> : <WithdrawUserForm />}</AppShell>;
}
