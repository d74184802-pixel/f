"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { useForm, useWatch } from "react-hook-form";
import {
  ChevronLeft,
  Building2,
  Landmark,
  Smartphone,
  UserRound,
} from "lucide-react";
import toast from "react-hot-toast";
import { AppShell } from "@/src/components/layout/AppShell";
import { Button } from "@/src/components/common/Button";
import { Input } from "@/src/components/common/Input";
import { Loader } from "@/src/components/common/Loader";
import { WithdrawAgentPanel } from "@/src/components/wallet/WithdrawAgentPanel";
import { FastwinPageHeader } from "@/src/components/home/fastwin/FastwinPageHeader";
import { cancelWithdrawalApi, getWithdrawalHistoryApi } from "@/src/api/wallet.api";
import { routes } from "@/src/config/routes";
import { useRequireAuth, useRequireWithdrawAgent } from "@/src/hooks/useAuth";
import { loadBankDetailsFromSession } from "@/src/lib/security/bankStorage";
import { getSafeApiErrorMessage } from "@/src/lib/security/safeError";
import { useAuthStore } from "@/src/store/useAuthStore";
import { useWalletStore } from "@/src/store/useWalletStore";
import type { CreateWithdrawalPayload } from "@/src/types/wallet.types";
import type { WithdrawalHistoryRecord } from "@/src/types/walletHistory.types";
import {
  MAX_WITHDRAWAL_AMOUNT,
  MIN_WITHDRAWAL_AMOUNT,
  withdrawRequestSchema,
  type WithdrawRequestFormValues,
} from "@/src/utils/validators";
import { formatCurrency } from "@/src/utils/formatCurrency";

type WithdrawView = "amount" | "details" | "records";

function toWithdrawalPayload(
  values: WithdrawRequestFormValues,
): CreateWithdrawalPayload {
  const accountHolderName = values.accountHolderName.trim();
  const accountNumber = values.accountNumber.trim();
  const ifscCode = values.ifscCode.trim();
  const bankName = values.bankName.trim();
  return {
    withdrawalAgentId: values.withdrawalAgentId,
    amount: values.amount,
    upiId: values.upiId,
    ...(accountHolderName ? { accountHolderName } : {}),
    ...(accountNumber ? { accountNumber } : {}),
    ...(ifscCode ? { ifscCode } : {}),
    ...(bankName ? { bankName } : {}),
  };
}

function WithdrawalHeader({
  title,
  onBack,
  onRecords,
}: {
  title: string;
  onBack: () => void;
  onRecords?: () => void;
}) {
  return (
    <header
      className={
        onRecords
          ? "relative grid h-12 grid-cols-[4rem_1fr_4rem] items-center bg-[#078bfa] px-2 text-white"
          : "relative grid h-12 grid-cols-[2.25rem_1fr] items-center bg-[#078bfa] px-2 text-white"
      }
    >
      <button
        type="button"
        onClick={onBack}
        aria-label="Go back"
        className="grid h-10 w-10 place-items-center"
      >
        <ChevronLeft size={26} />
      </button>
      <h1
        className={
          onRecords
            ? "text-center text-xl font-medium"
            : "text-left text-xl font-medium"
        }
      >
        {title}
      </h1>
      {onRecords ? (
        <button
          type="button"
          onClick={onRecords}
          className="justify-self-end text-sm font-medium"
        >
          Records
        </button>
      ) : null}
    </header>
  );
}

function RecordCard({ record, onCancel, cancelling }: {
  record: WithdrawalHistoryRecord;
  onCancel: (record: WithdrawalHistoryRecord) => void;
  cancelling: boolean;
}) {
  const label =
    record.status === "APPROVED"
      ? "Completed"
      : record.status === "REJECTED"
        ? "Rejected"
        : record.status === "EXPIRED"
          ? "Expired"
          : record.status === "CANCELLED" ? "Cancelled" : "Pending";
  const badge =
    record.status === "APPROVED"
      ? "bg-[#00a98d]"
      : record.status === "REJECTED"
        ? "bg-red-500"
        : record.status === "EXPIRED" || record.status === "CANCELLED"
          ? "bg-slate-500"
          : "bg-amber-500";
  const date = new Date(record.createdAt);
  const dateText = Number.isNaN(date.getTime())
    ? "—"
    : new Intl.DateTimeFormat("en-GB", {
        day: "2-digit",
        month: "2-digit",
        hour: "2-digit",
        minute: "2-digit",
        hour12: false,
      })
        .format(date)
        .replace(",", "");
  return (
    <article className="relative rounded border border-[#d6e5ee] bg-[#f4f9fc] px-4 pb-2 pt-8 text-sm text-[#30343a]">
      <span
        className={`absolute left-0 top-0 rounded px-1.5 py-0.5 text-sm font-medium text-white ${badge}`}
      >
        {label}
      </span>
      <span className="absolute right-4 top-1 text-sm">{dateText}</span>
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <p>UPI:</p>
          <p className="break-all text-[#6859a2]">{record.upiId || "—"}</p>
        </div>
        <p className="shrink-0 text-xl font-bold text-[#00a78e]">
          {formatCurrency(record.amount)}
        </p>
      </div>
      <p className="mt-2">Ref:</p>
      <p className="break-all">{record.id}</p>
      {record.agentName ? (
        <p className="mt-2 border-t border-[#d5d8e6] pt-1">
          Agent: {record.agentName}
        </p>
      ) : null}
      {record.rejectionReason ? (
        <p className="mt-1 text-red-600">Reason: {record.rejectionReason}</p>
      ) : null}
      {record.status === "PENDING" && record.paymentConfirmed === false && (
        <button
          type="button"
          className="mt-3 min-h-11 w-full rounded-lg border border-red-300 bg-white font-medium text-red-700 disabled:opacity-50"
          disabled={cancelling}
          onClick={() => onCancel(record)}
        >
          {cancelling ? "Cancelling…" : "Cancel Request"}
        </button>
      )}
    </article>
  );
}

function WithdrawUserForm() {
  const router = useRouter();

  const withdrawAgents = useWalletStore((state) => state.withdrawAgents);
  const withdrawalRequirements = useWalletStore(
    (state) => state.withdrawalRequirements,
  );
  const isLoadingAgents = useWalletStore((state) => state.isLoadingAgents);
  const isLoading = useWalletStore((state) => state.isLoading);
  const fetchWithdrawAgents = useWalletStore(
    (state) => state.fetchWithdrawAgents,
  );
  const createWithdrawal = useWalletStore((state) => state.createWithdrawal);
  const [view, setView] = useState<WithdrawView>("amount");
  const [records, setRecords] = useState<WithdrawalHistoryRecord[]>([]);
  const [recordsLoading, setRecordsLoading] = useState(false);
  const [cancelling, setCancelling] = useState(false);
  const [recordsError, setRecordsError] = useState<string | null>(null);
  const savedBank = loadBankDetailsFromSession();

  const {
    register,
    handleSubmit,
    control,
    setError,
    formState: { errors },
  } = useForm<WithdrawRequestFormValues>({
    defaultValues: {
      withdrawalAgentId: "",
      upiId: savedBank.upiId ?? "",
      accountHolderName: "",
      accountNumber: savedBank.accountNumber ?? "",
      ifscCode: savedBank.ifsc ?? "",
      bankName: "",
    },
  });
  const watchedValues = useWatch({ control });
  const amount = Number(watchedValues.amount);
  const amountValid =
    withdrawRequestSchema.shape.amount.safeParse(amount).success;
  const balance = withdrawalRequirements?.withdrawableWinnings ?? 0;
  const canWithdraw = withdrawalRequirements?.isEligible ?? false;
  const eligibilityMessage = withdrawalRequirements?.hasQualifyingRecharge === false
    ? `Complete a recharge of at least ${formatCurrency(withdrawalRequirements.minRechargeAmount)} before withdrawing.`
    : `Play at least ${formatCurrency(withdrawalRequirements?.minPlayAmount ?? 100)} before withdrawing. Played: ${formatCurrency(withdrawalRequirements?.totalPlayed ?? 0)}.`;

  const canContinue =
    amountValid && amount <= balance && canWithdraw && !isLoadingAgents;
  const isFormValid = useMemo(() => {
    const parsed = withdrawRequestSchema.safeParse(watchedValues);
    return canWithdraw && parsed.success && parsed.data.amount <= balance;
  }, [balance, canWithdraw, watchedValues]);

  useEffect(() => {
    void fetchWithdrawAgents().catch((error: unknown) =>
      toast.error(getSafeApiErrorMessage(error)),
    );
  }, [fetchWithdrawAgents]);

  async function loadRecords() {
    setRecordsLoading(true);
    setRecordsError(null);
    try {
      setRecords(await getWithdrawalHistoryApi());
    } catch (error) {
      setRecordsError(getSafeApiErrorMessage(error));
    } finally {
      setRecordsLoading(false);
    }
  }

  async function cancelRequest(record: WithdrawalHistoryRecord) {
    if (cancelling || !window.confirm(
      `Cancel your ${formatCurrency(record.amount)} withdrawal and return the funds to your wallet?`,
    )) return;
    setCancelling(true);
    try {
      const { balance } = await cancelWithdrawalApi(record.id);
      useAuthStore.getState().applyBalanceFromBackend(balance);
      toast.success("Withdrawal cancelled. Funds returned to your wallet.");
    } catch (error) {
      toast.error(getSafeApiErrorMessage(error));
    } finally {
      await Promise.allSettled([loadRecords(), fetchWithdrawAgents(), useWalletStore.getState().hydrateWallet()]);
      setCancelling(false);
    }
  }

  function openRecords() {
    setView("records");
    void loadRecords();
  }

  const submit = handleSubmit(async (values) => {
    if (isLoading) return;
    const parsed = withdrawRequestSchema.safeParse(values);
    if (!parsed.success) {
      parsed.error.issues.forEach((issue) => {
        const field = issue.path[0];
        if (typeof field === "string" && field in values)
          setError(field as keyof WithdrawRequestFormValues, {
            message: issue.message,
          });
      });
      return;
    }
    if (!canWithdraw) {
      toast.error(eligibilityMessage);
      return;
    }
    if (parsed.data.amount > balance) {
      setError("amount", { message: "Amount exceeds available game winnings" });
      return;
    }
    try {
      await createWithdrawal(toWithdrawalPayload(parsed.data));
      toast.success("Withdrawal requested");
      openRecords();
    } catch (error) {
      toast.error(getSafeApiErrorMessage(error));
    }
  });

  return (
    <div className="min-h-full bg-white pb-4 text-slate-900">
      <WithdrawalHeader
        title={view === "records" ? "Withdrawal Records" : "Withdraw"}
        onBack={() =>
          view === "amount" ? router.push(routes.home) : setView("amount")
        }
        onRecords={view === "records" ? undefined : openRecords}
      />

      {view === "records" ? (
        <section className="space-y-2 px-3 py-2">
          {recordsLoading ? (
            <div className="flex justify-center py-8">
              <Loader />
            </div>
          ) : recordsError ? (
            <div
              role="alert"
              className="py-8 text-center text-sm text-slate-500"
            >
              <p>{recordsError}</p>
              <button
                type="button"
                onClick={() => void loadRecords()}
                className="mt-3 rounded bg-[#078bfa] px-4 py-2 font-bold text-white"
              >
                Try again
              </button>
            </div>
          ) : records.length === 0 ? (
            <p className="py-10 text-center text-sm text-slate-400">
              No withdrawal records yet.
            </p>
          ) : (
            <>
              {records.map((record) => (
                <RecordCard key={record.id} record={record} cancelling={cancelling} onCancel={cancelRequest} />
              ))}
              {records.length === 100 ? (
                <p className="py-2 text-center text-xs text-slate-500">
                  Showing the latest 100 records.
                </p>
              ) : null}
            </>
          )}
        </section>
      ) : view === "amount" ? (
        <section className="px-7">
          <div className="pt-5 text-center">
            <p className="text-base text-[#999]">Available game winnings</p>
            <p className="mt-1 text-3xl font-bold text-[#303239]">
              {typeof withdrawalRequirements?.withdrawableWinnings !== "number" ? (isLoadingAgents ? "Loading?" : "Unavailable") : new Intl.NumberFormat("en-IN", {
                style: "currency",
                currency: "INR",
                minimumFractionDigits: 2,
                maximumFractionDigits: 2,
              }).format(balance)}
            </p>
          </div>
          <div className="pt-[clamp(7rem,25dvh,14rem)]">
            <label htmlFor="withdraw-amount" className="text-lg font-bold">
              Amount
            </label>
            <div className="mt-2 flex items-center gap-3 border-b-2 border-[#d4d4d4] pb-2">
              <span className="text-3xl">₹</span>
              <input
                id="withdraw-amount"
                type="number"
                inputMode="decimal"
                min={MIN_WITHDRAWAL_AMOUNT}
                max={MAX_WITHDRAWAL_AMOUNT}
                placeholder={`${MIN_WITHDRAWAL_AMOUNT} - ${MAX_WITHDRAWAL_AMOUNT}`}
                className="min-w-0 flex-1 bg-transparent text-[clamp(1.8rem,8vw,2.75rem)] outline-none placeholder:text-[#c9c9c9]"
                {...register("amount", { valueAsNumber: true })}
              />
            </div>
            <div className="mt-2 flex justify-between gap-2 text-xs text-[#999]">
              <span>Minimum: {formatCurrency(MIN_WITHDRAWAL_AMOUNT)}</span>
              <span>
                Maximum:{" "}
                <span className="text-[#078bfa]">
                  {formatCurrency(MAX_WITHDRAWAL_AMOUNT)}
                </span>
              </span>
            </div>
            {withdrawalRequirements && !canWithdraw ? (
              <p className="mt-2 text-xs text-amber-700">
                {eligibilityMessage}
              </p>
            ) : null}
            {!isLoadingAgents && !withdrawalRequirements ? (
              <div className="mt-2 text-xs text-red-600">
                Could not load withdrawal requirements.{" "}
                <button
                  type="button"
                  className="underline"
                  onClick={() =>
                    void fetchWithdrawAgents().catch((error: unknown) =>
                      toast.error(getSafeApiErrorMessage(error)),
                    )
                  }
                >
                  Retry
                </button>
              </div>
            ) : null}
            {Number.isFinite(amount) && amount > balance ? (
              <p className="mt-2 text-xs text-red-600">
                Amount exceeds available game winnings.
              </p>
            ) : null}
            <button
              type="button"
              disabled={!canContinue}
              onClick={() => setView("details")}
              className="mt-7 h-14 w-full rounded-xl bg-[#078bfa] text-lg font-bold text-white shadow-[0_3px_9px_rgba(0,0,0,.25)] disabled:cursor-not-allowed disabled:bg-[#a1a1a1]"
            >
              Withdrawal
            </button>
          </div>
        </section>
      ) : (
        <section className="px-4 py-4">
          <p className="mb-4 text-sm text-slate-500">
            Withdrawal amount:{" "}
            <span className="font-bold text-slate-900">
              {formatCurrency(amount)}
            </span>
          </p>
          <form onSubmit={submit} className="space-y-4">
            <label className="block text-sm font-medium text-slate-700">
              Select Withdrawal Agent
              {isLoadingAgents ? (
                <div className="flex justify-center py-3">
                  <Loader />
                </div>
              ) : (
                <select
                  {...register("withdrawalAgentId")}
                  className="mt-1 min-h-11 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-950 outline-none focus:border-sky-400"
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
                <span className="mt-1 block text-xs text-red-600">
                  {errors.withdrawalAgentId.message}
                </span>
              ) : null}
            </label>
            <Input
              label="UPI ID"
              inputMode="email"
              placeholder="name@upi"
              leftIcon={<Smartphone size={16} />}
              error={errors.upiId?.message}
              required
              {...register("upiId")}
            />
            <div className="border-t border-slate-100 pt-4">
              <p className="text-xs font-bold uppercase tracking-wide text-slate-400">
                Optional bank details
              </p>
              <p className="mt-1 text-xs text-slate-400">
                Add these only if you want the agent to pay via bank transfer.
              </p>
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
            <Button
              type="submit"
              variant="sky"
              size="lg"
              className="w-full rounded-xl"
              isLoading={isLoading}
              disabled={!isFormValid || isLoading}
            >
              Request Withdrawal
            </Button>
          </form>
        </section>
      )}
    </div>
  );
}

function WithdrawAgentView() {
  useRequireWithdrawAgent();
  return (
    <div className="space-y-4 px-3 py-3">
      <FastwinPageHeader
        eyebrow="Agent"
        title="Payouts"
        subtitle="Pending, approved, and rejected withdrawal requests."
      />
      <WithdrawAgentPanel />
    </div>
  );
}

export default function WithdrawPage() {
  useRequireAuth();
  const role = useAuthStore((state) => state.role);
  return (
    <AppShell>
      {role === "withdraw_agent" ? <WithdrawAgentView /> : <WithdrawUserForm />}
    </AppShell>
  );
}
