"use client";

import { useEffect, useMemo, useState } from "react";
import toast from "react-hot-toast";
import clsx from "clsx";
import { Check, ChevronRight, Copy, IndianRupee, LinkIcon, ReceiptText, ShieldCheck, UserRound } from "lucide-react";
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
import { formatCurrency } from "@/src/utils/formatCurrency";
import { addMoneyRequestSchema } from "@/src/utils/validators";
import type { AddMoneyAgent } from "@/src/types/add-money.types";

type Step = 1 | 2 | 3 | 4;

function isAgentSelectable(agent: AddMoneyAgent): boolean {
  return agent.isActive && agent.isOnline;
}

function StepPill({ value, label, active, done }: { value: number; label: string; active: boolean; done: boolean }) {
  return (
    <div className="flex min-w-0 items-center gap-2">
      <span
        className={clsx(
          "grid h-7 w-7 shrink-0 place-items-center rounded-full text-xs font-black",
          done
            ? "bg-emerald-500 text-white"
            : active
              ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-400/20 dark:text-emerald-100"
              : "bg-slate-100 text-slate-500 dark:bg-white/10 dark:text-slate-400",
        )}
      >
        {done ? <Check size={14} /> : value}
      </span>
      <span className={clsx("truncate text-[11px] font-bold", active ? "text-slate-950 dark:text-white" : "text-slate-500")}>
        {label}
      </span>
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
  const selectable = isAgentSelectable(agent);

  return (
    <button
      type="button"
      disabled={!selectable}
      onClick={() => onSelect(agent)}
      className={clsx(
        "w-full rounded-xl border p-3 text-left transition",
        !selectable && "cursor-not-allowed opacity-60",
        selected
          ? "border-emerald-400 bg-emerald-400/10"
          : "border-slate-200 bg-white hover:border-emerald-300 dark:border-white/10 dark:bg-white/[0.04]",
      )}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="truncate text-sm font-black">{agent.name}</p>
          <p className="mt-1 break-all text-xs text-slate-500 dark:text-slate-400">{agent.upiId}</p>
        </div>
        <span className="flex shrink-0 items-center gap-1 text-[10px] font-bold uppercase text-slate-500 dark:text-slate-400">
          <span className={clsx("h-2 w-2 rounded-full", agent.isOnline ? "bg-emerald-500" : "bg-red-500")} />
          {agent.isOnline ? "Active" : "Inactive"}
        </span>
      </div>
    </button>
  );
}

export default function AddMoneyPage() {
  useSocket();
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
      } else if (selectedAgent && !selectedAgent.isActive) {
        nextErrors.agentId = "Selected agent is disabled";
      } else if (selectedAgent && !selectedAgent.isOnline) {
        nextErrors.agentId = "Selected agent is offline";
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

    if (!selectedAgent?.isActive) {
      setErrors({ agentId: "Selected agent is disabled" });
      setStep(2);
      return;
    }

    if (!selectedAgent.isOnline) {
      setErrors({ agentId: "Selected agent is offline" });
      setStep(2);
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

  const canContinueAgent = Boolean(selectedAgentId && selectedAgent && isAgentSelectable(selectedAgent));

  useEffect(() => {
    if (selectedAgent && !isAgentSelectable(selectedAgent)) {
      setSelectedAgentId("");
    }
  }, [selectedAgent, agents]);

  return (
    <AppShell>
      <div className="space-y-4">
        <div>
          <h1 className="text-3xl font-black">Add Money</h1>
          <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">Pay an agent by UPI and submit your UTR for approval.</p>
        </div>

        <div className="grid grid-cols-4 gap-2 rounded-xl border border-slate-200 bg-white p-2 dark:border-white/10 dark:bg-white/[0.04]">
          <StepPill value={1} label="Amount" active={step === 1} done={step > 1} />
          <StepPill value={2} label="Agent" active={step === 2} done={step > 2} />
          <StepPill value={3} label="UTR" active={step === 3} done={step > 3} />
          <StepPill value={4} label="Submit" active={step === 4} done={submitted} />
        </div>

        <section className="glass-card space-y-4 rounded-xl p-4">
          {step === 1 ? (
            <>
              <Input
                label="Amount"
                type="number"
                inputMode="numeric"
                min={100}
                value={amount}
                leftIcon={<IndianRupee size={16} />}
                error={errors.amount}
                onChange={(event) => setAmount(event.target.value)}
              />
              <div className="grid grid-cols-4 gap-2">
                {[100, 500, 1000, 5000].map((quickAmount) => (
                  <Button key={quickAmount} type="button" variant="secondary" size="sm" onClick={() => setAmount(String(quickAmount))}>
                    ₹{quickAmount}
                  </Button>
                ))}
              </div>
            </>
          ) : null}

          {step === 2 ? (
            <>
              <button
                type="button"
                onClick={() => setAgentSheetOpen(true)}
                className={clsx(
                  "flex min-h-16 w-full items-center justify-between rounded-xl border p-3 text-left",
                  errors.agentId ? "border-red-400/70" : "border-slate-200 dark:border-white/10",
                )}
              >
                <span className="flex min-w-0 items-center gap-3">
                  <span className="grid h-10 w-10 shrink-0 place-items-center rounded-lg bg-emerald-400/15 text-emerald-600 dark:text-emerald-200">
                    <UserRound size={18} />
                  </span>
                  <span className="min-w-0">
                    <span className="block text-sm font-black">{selectedAgent?.name ?? "Select Agent"}</span>
                    <span className="block truncate text-xs text-slate-500 dark:text-slate-400">
                      {selectedAgent?.upiId ?? "Name, UPI ID and active status"}
                    </span>
                  </span>
                </span>
                <ChevronRight size={18} className="text-slate-400" />
              </button>
              {errors.agentId ? <p className="text-sm text-red-400">{errors.agentId}</p> : null}
              {selectedAgent ? (
                <div className="rounded-xl border border-emerald-300/20 bg-emerald-300/10 p-3">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-slate-500 dark:text-slate-400">Pay this UPI ID</p>
                      <p className="mt-1 break-all text-sm font-black">{selectedAgent.upiId}</p>
                    </div>
                    <Button type="button" size="sm" variant="secondary" icon={<Copy size={14} />} onClick={() => void copyUpi()}>
                      Copy
                    </Button>
                  </div>
                </div>
              ) : null}
            </>
          ) : null}

          {step === 3 ? (
            <>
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
                helperText="Use a link if upload is not available in this build."
              />
            </>
          ) : null}

          {step === 4 ? (
            <div className="space-y-3">
              {submitted || lastSubmittedRequest ? (
                <div className="rounded-xl border border-amber-300/20 bg-amber-300/10 p-4">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-sm font-black">Waiting For Agent Approval</p>
                    <AddMoneyStatusBadge status={lastSubmittedRequest?.status ?? "PENDING"} />
                  </div>
                  <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                    Your wallet updates automatically when the agent confirms payment.
                  </p>
                </div>
              ) : null}
              <div className="rounded-xl border border-slate-200 bg-white p-3 dark:border-white/10 dark:bg-white/[0.04]">
                <div className="flex items-center justify-between">
                  <span className="text-xs text-slate-500 dark:text-slate-400">Amount</span>
                  <span className="text-sm font-black">{Number.isFinite(parsedAmount) ? formatCurrency(parsedAmount) : "₹0"}</span>
                </div>
                <div className="mt-2 flex items-center justify-between gap-3">
                  <span className="text-xs text-slate-500 dark:text-slate-400">Agent</span>
                  <span className="truncate text-sm font-bold">{selectedAgent?.name ?? "-"}</span>
                </div>
                <div className="mt-2 flex items-center justify-between gap-3">
                  <span className="text-xs text-slate-500 dark:text-slate-400">UTR</span>
                  <span className="truncate text-sm font-bold">{transactionId || "-"}</span>
                </div>
              </div>
            </div>
          ) : null}

          <div className="grid grid-cols-2 gap-2">
            <Button type="button" variant="secondary" disabled={step === 1 || isSubmitting} onClick={() => setStep((Math.max(step - 1, 1) as Step))}>
              Back
            </Button>
            {step < 4 ? (
              <Button type="button" disabled={step === 2 && !canContinueAgent} onClick={goNext}>
                Continue
              </Button>
            ) : (
              <Button type="button" isLoading={isSubmitting} disabled={isSubmitting || submitted} icon={<ShieldCheck size={16} />} onClick={() => void submit()}>
                Submit
              </Button>
            )}
          </div>
        </section>

        {isLoadingAgents && step === 2 ? (
          <div className="space-y-2">
            <Skeleton className="h-14" />
            <Skeleton className="h-14" />
          </div>
        ) : null}

        <AddMoneyHistoryList records={history} isLoading={isHistoryLoading} />
      </div>

      <BottomSheet isOpen={agentSheetOpen} title="Select Agent" onClose={() => setAgentSheetOpen(false)}>
        {isLoadingAgents ? (
          <div className="space-y-2">
            <Skeleton className="h-16" />
            <Skeleton className="h-16" />
            <Skeleton className="h-16" />
          </div>
        ) : agents.length === 0 ? (
          <p className="rounded-xl border border-dashed border-slate-300 p-5 text-center text-sm text-slate-500 dark:border-white/10 dark:text-slate-400">
            No agents are available right now.
          </p>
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
