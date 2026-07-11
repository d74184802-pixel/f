"use client";

import { useEffect, useMemo, useState } from "react";
import toast from "react-hot-toast";
import clsx from "clsx";
import {
  ArrowRight,
  Check,
  ChevronRight,
  Copy,
  IndianRupee,
  LinkIcon,
  ReceiptText,
  ShieldCheck,
  Smartphone,
  UserRound,
  Wallet,
} from "lucide-react";
import { AddMoneyHistoryList } from "@/src/components/add-money/AddMoneyHistoryList";
import { AddMoneyStatusBadge } from "@/src/components/add-money/AddMoneyStatusBadge";
import { AppShell } from "@/src/components/layout/AppShell";
import { BottomSheet } from "@/src/components/common/BottomSheet";
import { Button } from "@/src/components/common/Button";
import { Input } from "@/src/components/common/Input";
import { Skeleton } from "@/src/components/common/Skeleton";
import { useSocket } from "@/src/hooks/useSocket";
import { useAddMoneyStore } from "@/src/store/useAddMoneyStore";
import { useAgentStore } from "@/src/store/useAgentStore";
import { useAuthStore } from "@/src/store/useAuthStore";
import { formatCurrency } from "@/src/utils/formatCurrency";
import { addMoneyRequestSchema } from "@/src/utils/validators";
import type { AddMoneyAgent } from "@/src/types/add-money.types";

type Step = 1 | 2 | 3 | 4;

const QUICK_AMOUNTS = [100, 500, 1000, 5000] as const;

const STEPS = [
  { value: 1, label: "Amount" },
  { value: 2, label: "Agent" },
  { value: 3, label: "UTR" },
  { value: 4, label: "Done" },
] as const;

function StepProgress({ step, submitted }: { step: Step; submitted: boolean }) {
  return (
    <div className="mt-4 rounded-2xl border border-slate-200 bg-white p-3 shadow-sm">
      <div className="grid grid-cols-4 gap-1">
        {STEPS.map((item, index) => {
          const done = item.value < step || (item.value === 4 && submitted);
          const active = item.value === step;
          const isLast = index === STEPS.length - 1;

          return (
            <div key={item.value} className="relative flex flex-col items-center">
              {!isLast ? (
                <span
                  className={clsx(
                    "absolute left-[calc(50%+14px)] top-3.5 h-0.5 w-[calc(100%-28px)]",
                    done ? "bg-sky-400" : "bg-slate-200",
                  )}
                  aria-hidden
                />
              ) : null}
              <span
                className={clsx(
                  "relative z-[1] grid h-7 w-7 place-items-center rounded-full text-[11px] font-black transition",
                  done
                    ? "bg-sky-500 text-white shadow-[0_4px_12px_rgba(14,165,233,0.35)]"
                    : active
                      ? "bg-sky-100 text-sky-700 ring-2 ring-sky-400/40"
                      : "bg-slate-100 text-slate-400",
                )}
              >
                {done ? <Check size={13} strokeWidth={3} /> : item.value}
              </span>
              <span
                className={clsx(
                  "mt-1.5 text-[10px] font-bold",
                  active || done ? "text-slate-800" : "text-slate-400",
                )}
              >
                {item.label}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function AgentRow({
  agent,
  selected,
  onSelect,
}: {
  agent: AddMoneyAgent;
  selected: boolean;
  onSelect: (agent: AddMoneyAgent) => void;
}) {
  return (
    <button
      type="button"
      onClick={() => onSelect(agent)}
      className={clsx(
        "flex w-full items-center gap-3 rounded-xl border p-3.5 text-left transition active:scale-[0.99]",
        selected
          ? "border-sky-400 bg-sky-50 shadow-[0_4px_14px_rgba(14,165,233,0.12)]"
          : "border-slate-200 bg-white hover:border-sky-200 hover:bg-sky-50/40",
      )}
    >
      <span
        className={clsx(
          "grid h-10 w-10 shrink-0 place-items-center rounded-xl",
          selected ? "bg-sky-500 text-white" : "bg-slate-100 text-slate-500",
        )}
      >
        <UserRound size={18} />
      </span>
      <span className="min-w-0 flex-1">
        <p className="truncate text-sm font-black text-slate-900">{agent.name}</p>
        <p className="mt-0.5 break-all text-xs text-slate-500">{agent.upiId}</p>
      </span>
      <span
        className={clsx(
          "grid h-5 w-5 shrink-0 place-items-center rounded-full border-2",
          selected ? "border-sky-500 bg-sky-500 text-white" : "border-slate-300 bg-white",
        )}
      >
        {selected ? <Check size={11} strokeWidth={3} /> : null}
      </span>
    </button>
  );
}

function SummaryRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between gap-3 py-2">
      <span className="text-xs font-medium text-slate-500">{label}</span>
      <span className="truncate text-right text-sm font-bold text-slate-900">{value}</span>
    </div>
  );
}

export default function AddMoneyPage() {
  useSocket();
  const balance = useAuthStore((state) => state.user?.balance ?? 0);
  const agents = useAgentStore((state) => state.agents);
  const isLoadingAgents = useAgentStore((state) => state.isLoadingAgents);
  const fetchAgents = useAgentStore((state) => state.fetchAgents);
  const history = useAddMoneyStore((state) => state.history);
  const isHistoryLoading = useAddMoneyStore((state) => state.isHistoryLoading);
  const isSubmitting = useAddMoneyStore((state) => state.isSubmitting);
  const lastSubmittedRequest = useAddMoneyStore((state) => state.lastSubmittedRequest);
  const fetchHistory = useAddMoneyStore((state) => state.fetchHistory);
  const submitRequest = useAddMoneyStore((state) => state.submitRequest);

  const [step, setStep] = useState<Step>(1);
  const [amount, setAmount] = useState("500");
  const [selectedAgentId, setSelectedAgentId] = useState("");
  const [transactionId, setTransactionId] = useState("");
  const [screenshotUrl, setScreenshotUrl] = useState("");
  const [agentSheetOpen, setAgentSheetOpen] = useState(false);
  const [errors, setErrors] = useState<Partial<Record<"amount" | "agentId" | "transactionId", string>>>({});
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    void fetchAgents().catch((error) => toast.error(error instanceof Error ? error.message : "Failed to load agents"));
    void fetchHistory().catch((error) => toast.error(error instanceof Error ? error.message : "Failed to load history"));
  }, [fetchAgents, fetchHistory]);

  const selectedAgent = useMemo(
    () => agents.find((agent) => agent.id === selectedAgentId) ?? null,
    [agents, selectedAgentId],
  );

  const parsedAmount = Number(amount);

  const validateStep = (targetStep: Step): boolean => {
    const nextErrors: Partial<Record<"amount" | "agentId" | "transactionId", string>> = {};

    if (targetStep >= 2) {
      const amountParsed = addMoneyRequestSchema.shape.amount.safeParse(amount);
      if (!amountParsed.success) {
        nextErrors.amount = amountParsed.error.issues[0]?.message;
      }
    }

    if (targetStep >= 3) {
      if (!selectedAgentId) {
        nextErrors.agentId = "Select an agent";
      }
    }

    if (targetStep >= 4) {
      const transactionParsed = addMoneyRequestSchema.shape.transactionId.safeParse(transactionId);
      if (!transactionParsed.success) {
        nextErrors.transactionId = transactionParsed.error.issues[0]?.message;
      }
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const goNext = (): void => {
    const next = Math.min(step + 1, 4) as Step;
    if (validateStep(next)) {
      setStep(next);
    }
  };

  const copyUpi = async (): Promise<void> => {
    if (!selectedAgent?.upiId) {
      return;
    }

    await navigator.clipboard.writeText(selectedAgent.upiId);
    toast.success("UPI ID copied");
  };

  const submit = async (): Promise<void> => {
    const payload = {
      amount: parsedAmount,
      agentId: selectedAgentId,
      transactionId,
      screenshotUrl,
    };
    const parsed = addMoneyRequestSchema.safeParse(payload);
    if (!parsed.success) {
      const nextErrors: Partial<Record<"amount" | "agentId" | "transactionId", string>> = {};
      parsed.error.issues.forEach((issue) => {
        const field = issue.path[0];
        if (field === "amount" || field === "agentId" || field === "transactionId") {
          nextErrors[field] = issue.message;
        }
      });
      setErrors(nextErrors);
      return;
    }

    try {
      await submitRequest(parsed.data);
      setSubmitted(true);
      setStep(4);
      toast.success("Request submitted");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Failed to submit request");
    }
  };

  const canContinueAgent = Boolean(selectedAgentId && selectedAgent);

  return (
    <AppShell>
      <div className="space-y-4 pb-2">
        <section className="overflow-hidden rounded-2xl bg-gradient-to-br from-[#38bdf8] via-[#0ea5e9] to-[#0284c7] p-4 text-white shadow-[0_10px_28px_rgba(14,165,233,0.35)]">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-white/75">Recharge</p>
              <h1 className="mt-0.5 text-2xl font-black tracking-tight">Add Money</h1>
              <p className="mt-2 text-xs leading-5 text-white/85">
                Pay an agent via UPI, then submit your UTR for quick approval.
              </p>
            </div>
            <div className="shrink-0 rounded-xl bg-white/15 px-3 py-2 text-right backdrop-blur-sm">
              <p className="flex items-center justify-end gap-1 text-[10px] font-semibold text-white/75">
                <Wallet size={12} />
                Balance
              </p>
              <p className="mt-0.5 text-sm font-black">{formatCurrency(balance)}</p>
            </div>
          </div>
        </section>

        <StepProgress step={step} submitted={submitted} />

        <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="border-b border-slate-100 px-4 py-3">
            <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-sky-600">Step {step} of 4</p>
            <h2 className="mt-0.5 text-base font-black text-slate-900">
              {step === 1 ? "Choose amount" : null}
              {step === 2 ? "Select payment agent" : null}
              {step === 3 ? "Enter payment details" : null}
              {step === 4 ? "Review & submit" : null}
            </h2>
          </div>

          <div className="space-y-4 p-4">
            {step === 1 ? (
              <>
                <div
                  className={clsx(
                    "rounded-2xl border bg-slate-50 px-4 py-5 text-center",
                    errors.amount ? "border-red-300" : "border-slate-200",
                  )}
                >
                  <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-slate-400">Recharge amount</p>
                  <div className="mt-2 flex items-center justify-center gap-1">
                    <IndianRupee size={22} className="text-sky-500" />
                    <input
                      type="number"
                      inputMode="numeric"
                      min={100}
                      value={amount}
                      onChange={(event) => {
                        setAmount(event.target.value);
                        setErrors((current) => ({ ...current, amount: undefined }));
                      }}
                      className="w-[9rem] bg-transparent text-center text-4xl font-black tracking-tight text-slate-900 outline-none"
                      aria-label="Recharge amount"
                    />
                  </div>
                  <p className="mt-2 text-xs text-slate-400">Minimum ₹100</p>
                </div>
                {errors.amount ? <p className="text-center text-sm font-medium text-red-500">{errors.amount}</p> : null}

                <div className="grid grid-cols-4 gap-2">
                  {QUICK_AMOUNTS.map((quickAmount) => {
                    const selected = amount === String(quickAmount);
                    return (
                      <button
                        key={quickAmount}
                        type="button"
                        onClick={() => {
                          setAmount(String(quickAmount));
                          setErrors((current) => ({ ...current, amount: undefined }));
                        }}
                        className={clsx(
                          "rounded-xl border py-2.5 text-sm font-black transition active:scale-[0.98]",
                          selected
                            ? "border-sky-400 bg-sky-50 text-sky-700 shadow-[0_4px_12px_rgba(14,165,233,0.15)]"
                            : "border-slate-200 bg-white text-slate-700 hover:border-sky-200 hover:bg-sky-50/50",
                        )}
                      >
                        ₹{quickAmount}
                      </button>
                    );
                  })}
                </div>
              </>
            ) : null}

            {step === 2 ? (
              <>
                <div className="flex items-start gap-2.5 rounded-xl border border-sky-100 bg-sky-50 px-3 py-2.5">
                  <Smartphone size={16} className="mt-0.5 shrink-0 text-sky-600" />
                  <p className="text-xs leading-5 text-sky-900">
                    Send <span className="font-black">{formatCurrency(parsedAmount)}</span> to the agent&apos;s UPI ID using any UPI app.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => setAgentSheetOpen(true)}
                  className={clsx(
                    "flex min-h-[4.25rem] w-full items-center justify-between rounded-xl border p-3.5 text-left transition active:scale-[0.99]",
                    errors.agentId
                      ? "border-red-300 bg-red-50/40"
                      : selectedAgent
                        ? "border-sky-300 bg-sky-50/60"
                        : "border-slate-200 bg-slate-50 hover:border-sky-200",
                  )}
                >
                  <span className="flex min-w-0 items-center gap-3">
                    <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-sky-500 text-white shadow-[0_4px_12px_rgba(14,165,233,0.3)]">
                      <UserRound size={20} />
                    </span>
                    <span className="min-w-0">
                      <span className="block text-sm font-black text-slate-900">{selectedAgent?.name ?? "Select agent"}</span>
                      <span className="mt-0.5 block truncate text-xs text-slate-500">
                        {selectedAgent?.upiId ?? "Tap to choose who you paid"}
                      </span>
                    </span>
                  </span>
                  <ChevronRight size={18} className="shrink-0 text-slate-400" />
                </button>
                {errors.agentId ? <p className="text-sm font-medium text-red-500">{errors.agentId}</p> : null}

                {selectedAgent ? (
                  <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-3.5">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <p className="text-[11px] font-bold uppercase tracking-wide text-emerald-700">UPI ID to pay</p>
                        <p className="mt-1.5 break-all text-sm font-black text-slate-900">{selectedAgent.upiId}</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => void copyUpi()}
                        className="inline-flex shrink-0 items-center gap-1.5 rounded-lg bg-emerald-600 px-3 py-2 text-xs font-bold text-white shadow-[0_4px_12px_rgba(5,150,105,0.28)] transition active:scale-95"
                      >
                        <Copy size={13} />
                        Copy
                      </button>
                    </div>
                  </div>
                ) : null}
              </>
            ) : null}

            {step === 3 ? (
              <>
                <div className="rounded-xl border border-amber-100 bg-amber-50 px-3 py-2.5 text-xs leading-5 text-amber-900">
                  After paying, paste the <span className="font-black">UTR / Transaction ID</span> from your UPI app receipt.
                </div>

                <Input
                  label="UTR / Transaction ID"
                  value={transactionId}
                  leftIcon={<ReceiptText size={16} />}
                  error={errors.transactionId}
                  placeholder="UPI123456789"
                  onChange={(event) => setTransactionId(event.target.value.toUpperCase())}
                />
                <Input
                  label="Screenshot URL (optional)"
                  value={screenshotUrl}
                  leftIcon={<LinkIcon size={16} />}
                  placeholder="https://..."
                  onChange={(event) => setScreenshotUrl(event.target.value)}
                  helperText="Paste a link if you have a payment screenshot."
                />
              </>
            ) : null}

            {step === 4 ? (
              <div className="space-y-3">
                {submitted || lastSubmittedRequest ? (
                  <div className="rounded-xl border border-amber-200 bg-amber-50 p-4">
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-sm font-black text-amber-900">Waiting for approval</p>
                      <AddMoneyStatusBadge status={lastSubmittedRequest?.status ?? "PENDING"} />
                    </div>
                    <p className="mt-1.5 text-xs leading-5 text-amber-800/80">
                      Your wallet updates automatically once the agent confirms your payment.
                    </p>
                  </div>
                ) : null}

                <div className="divide-y divide-slate-100 rounded-xl border border-slate-200 bg-slate-50 px-3.5">
                  <SummaryRow
                    label="Amount"
                    value={Number.isFinite(parsedAmount) ? formatCurrency(parsedAmount) : "₹0"}
                  />
                  <SummaryRow label="Agent" value={selectedAgent?.name ?? "—"} />
                  <SummaryRow label="UPI ID" value={selectedAgent?.upiId ?? "—"} />
                  <SummaryRow label="UTR" value={transactionId || "—"} />
                </div>
              </div>
            ) : null}
          </div>

          <div className="grid grid-cols-2 gap-2 border-t border-slate-100 bg-slate-50/60 p-4">
            <Button
              type="button"
              variant="secondary"
              className="rounded-xl border-slate-200 bg-white"
              disabled={step === 1 || isSubmitting}
              onClick={() => setStep((Math.max(step - 1, 1) as Step))}
            >
              Back
            </Button>
            {step < 4 ? (
              <Button
                type="button"
                className="rounded-xl bg-gradient-to-r from-sky-400 to-sky-600 shadow-[0_6px_18px_rgba(14,165,233,0.35)]"
                disabled={step === 2 && !canContinueAgent}
                onClick={goNext}
                icon={<ArrowRight size={16} />}
              >
                Continue
              </Button>
            ) : (
              <Button
                type="button"
                className="rounded-xl bg-gradient-to-r from-emerald-500 to-emerald-600 shadow-[0_6px_18px_rgba(16,185,129,0.35)]"
                isLoading={isSubmitting}
                disabled={isSubmitting || submitted}
                icon={<ShieldCheck size={16} />}
                onClick={() => void submit()}
              >
                Submit
              </Button>
            )}
          </div>
        </section>

        {isLoadingAgents && step === 2 ? (
          <div className="space-y-2">
            <Skeleton className="h-14 rounded-xl" />
            <Skeleton className="h-14 rounded-xl" />
          </div>
        ) : null}

        <AddMoneyHistoryList records={history} isLoading={isHistoryLoading} />
      </div>

      <BottomSheet isOpen={agentSheetOpen} title="Select Agent" onClose={() => setAgentSheetOpen(false)}>
        {isLoadingAgents ? (
          <div className="space-y-2">
            <Skeleton className="h-16 rounded-xl" />
            <Skeleton className="h-16 rounded-xl" />
            <Skeleton className="h-16 rounded-xl" />
          </div>
        ) : agents.length === 0 ? (
          <div className="rounded-xl border border-dashed border-slate-200 bg-slate-50 p-6 text-center">
            <UserRound className="mx-auto text-slate-300" size={28} />
            <p className="mt-2 text-sm font-bold text-slate-700">No agents available</p>
            <p className="mt-1 text-xs text-slate-400">Please check back in a few minutes.</p>
          </div>
        ) : (
          <div className="space-y-2">
            {agents.map((agent) => (
              <AgentRow
                key={agent.id}
                agent={agent}
                selected={agent.id === selectedAgentId}
                onSelect={(nextAgent) => {
                  setSelectedAgentId(nextAgent.id);
                  setErrors((current) => ({ ...current, agentId: undefined }));
                  setAgentSheetOpen(false);
                }}
              />
            ))}
          </div>
        )}
      </BottomSheet>
    </AppShell>
  );
}
