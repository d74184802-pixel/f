"use client";

import { CommissionHistory } from "@/src/components/agent/CommissionHistory";
import { useCallback, useEffect, useMemo, useState } from "react";
import toast from "react-hot-toast";
import clsx from "clsx";
import { RefreshCw } from "lucide-react";
import { Button } from "@/src/components/common/Button";
import { Input } from "@/src/components/common/Input";
import { Loader } from "@/src/components/common/Loader";
import { Modal } from "@/src/components/common/Modal";
import { useAuthStore } from "@/src/store/useAuthStore";
import { useWalletStore } from "@/src/store/useWalletStore";
import { formatCurrency } from "@/src/utils/formatCurrency";
import type { WithdrawalRequest, WithdrawalRequestStatus } from "@/src/types/wallet.types";

type AgentTab = "PENDING" | "APPROVED" | "REJECTED";

const TABS: { id: AgentTab; label: string }[] = [
  { id: "PENDING", label: "Pending" },
  { id: "APPROVED", label: "Approved" },
  { id: "REJECTED", label: "Rejected" },
];

function statusBadgeClass(status: WithdrawalRequestStatus): string {
  switch (status) {
    case "APPROVED":
      return "bg-sky-500/15 text-sky-700";
    case "REJECTED":
      return "bg-red-500/15 text-red-700 dark:text-red-200";
    default:
      return "bg-amber-500/15 text-amber-700 dark:text-amber-200";
  }
}

function formatBankDetails(request: WithdrawalRequest): string {
  const parts = [request.accountHolderName, request.accountNumber, request.ifscCode, request.bankName].filter(Boolean);
  return parts.length > 0 ? parts.join(" · ") : "—";
}

function RequestCard({
  request,
  isBusy,
  onApprove,
  onReject,
}: {
  request: WithdrawalRequest;
  isBusy?: boolean;
  onApprove?: () => void;
  onReject?: () => void;
}) {
  const isPending = request.status === "PENDING";

  return (
    <div className="space-y-3 overflow-hidden rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
      <div className="flex items-start justify-between gap-2">
        <div>
          <p className="font-bold text-slate-900">{request.user.name}</p>
          {request.user.phone ? <p className="text-xs text-slate-500">{request.user.phone}</p> : null}
          <p className="mt-1 text-xl font-black text-sky-700">{formatCurrency(request.amount)}</p>
        </div>
        <span className={clsx("rounded-full px-2 py-0.5 text-[10px] font-bold uppercase", statusBadgeClass(request.status))}>
          {request.status}
        </span>
      </div>

      <div className="space-y-1 text-xs text-slate-600 dark:text-slate-400">
        <p>
          <span className="font-medium text-slate-500 dark:text-slate-400">UPI:</span> {request.upiId}
        </p>
        <p>
          <span className="font-medium text-slate-500 dark:text-slate-400">Bank:</span> {formatBankDetails(request)}
        </p>
        <p>
          <span className="font-medium text-slate-500 dark:text-slate-400">Requested:</span>{" "}
          {new Date(request.createdAt).toLocaleString()}
        </p>
        {request.status === "REJECTED" && request.rejectionReason ? (
          <p>
            <span className="font-medium text-slate-500 dark:text-slate-400">Reason:</span> {request.rejectionReason}
          </p>
        ) : null}
      </div>

      {isPending && onReject ? (
        <div className="grid grid-cols-2 gap-2">
          <Button type="button" variant="sky" size="sm" className="w-full rounded-xl" disabled={isBusy || !onApprove} onClick={onApprove}>
            Approve
          </Button>
          <Button type="button" variant="secondary" size="sm" className="w-full" disabled={isBusy} onClick={onReject}>
            Reject
          </Button>
        </div>
      ) : null}
    </div>
  );
}

export function WithdrawAgentPanel() {
  const agentRequests = useWalletStore((state) => state.agentRequests);
  const isLoadingAgentRequests = useWalletStore((state) => state.isLoadingAgentRequests);
  const actionRequestId = useWalletStore((state) => state.actionRequestId);
  const fetchAgentRequests = useWalletStore((state) => state.fetchAgentRequests);
  const approveAgentRequest = useWalletStore((state) => state.approveAgentRequest);
  const rejectAgentRequest = useWalletStore((state) => state.rejectAgentRequest);

  const [tab, setTab] = useState<AgentTab>("PENDING");
  const [commissionVersion, refreshCommission] = useState(0);
  const [approveTarget, setApproveTarget] = useState<WithdrawalRequest | null>(null);
  const [rejectTarget, setRejectTarget] = useState<WithdrawalRequest | null>(null);
  const [rejectReason, setRejectReason] = useState("");
  const [pendingAction, setPendingAction] = useState<"approve" | "reject" | null>(null);

  const loadRequests = useCallback(
    async (options?: { notify?: boolean }) => {
      try {
        await fetchAgentRequests();
        await useAuthStore.getState().refreshUser();
        if (options?.notify) {
          toast.success("Requests refreshed");
        }
      } catch (error) {
        toast.error(error instanceof Error ? error.message : "Failed to load withdrawal requests");
      }
    },
    [fetchAgentRequests],
  );

  useEffect(() => {
    void loadRequests();
  }, [loadRequests]);

  const isInitialLoad = isLoadingAgentRequests && agentRequests.length === 0;

  const counts = useMemo(
    () => ({
      PENDING: agentRequests.filter((r) => r.status === "PENDING").length,
      APPROVED: agentRequests.filter((r) => r.status === "APPROVED").length,
      REJECTED: agentRequests.filter((r) => r.status === "REJECTED").length,
    }),
    [agentRequests],
  );

  const filteredRequests = useMemo(
    () => {
      const rows = agentRequests.filter((request) => request.status === tab);
      // The API orders by createdAt and ID descending. Keep history newest first.
      return tab === "PENDING" ? rows.reverse() : rows;
    },
    [agentRequests, tab],
  );

  const confirmApprove = async (): Promise<void> => {
    if (!approveTarget || approveTarget.id !== filteredRequests[0]?.id) {
      setApproveTarget(null);
      toast.error("The queue changed. Check the oldest pending withdrawal.");
      return;
    }

    setPendingAction("approve");
    try {
      await approveAgentRequest(approveTarget.id);
      refreshCommission(n => n + 1);
      toast.success("Withdrawal approved");
      setApproveTarget(null);
      setTab("APPROVED");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Failed to approve withdrawal");
      setApproveTarget(null);
      await fetchAgentRequests().catch(() => toast.error("Could not refresh withdrawal requests"));
    } finally {
      setPendingAction(null);
    }
  };

  const confirmReject = async (): Promise<void> => {
    if (!rejectTarget) {
      return;
    }

    const reason = rejectReason.trim();
    if (!reason) {
      toast.error("Rejection reason is required");
      return;
    }

    setPendingAction("reject");
    try {
      await rejectAgentRequest(rejectTarget.id, reason);
      toast.success("Withdrawal rejected");
      setRejectTarget(null);
      setRejectReason("");
      setTab("REJECTED");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Failed to reject withdrawal");
    } finally {
      setPendingAction(null);
    }
  };

  return (
    <div className="space-y-4">
      <CommissionHistory kind="Withdrawal" key={commissionVersion} />
      <div className="flex items-stretch gap-2">
        <div className="flex min-w-0 flex-1 gap-2">
        {TABS.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setTab(item.id)}
            className={clsx(
              "flex-1 rounded-xl border px-2 py-2 text-center text-xs font-bold transition",
              tab === item.id
                ? "border-sky-400 bg-sky-50 text-sky-700"
                : "border-slate-200 bg-slate-50 text-slate-600",
            )}
          >
            {item.label}
            <span className="mt-0.5 block text-[10px] font-semibold opacity-80">{counts[item.id]}</span>
          </button>
        ))}
        </div>
        <Button
          type="button"
          variant="secondary"
          size="sm"
          className="shrink-0 px-3"
          aria-label="Refresh requests"
          icon={<RefreshCw size={16} />}
          isLoading={isLoadingAgentRequests}
          onClick={() => void loadRequests({ notify: true })}
        />
      </div>

      {isInitialLoad ? (
        <div className="flex justify-center py-10">
          <Loader />
        </div>
      ) : null}

      {!isLoadingAgentRequests && filteredRequests.length === 0 ? (
        <p className="rounded-2xl border border-slate-200 bg-white p-4 text-sm text-slate-500 shadow-sm">
          No {tab.toLowerCase()} withdrawal requests.
        </p>
      ) : null}

      <div className="space-y-3">
        {tab === "PENDING" && filteredRequests.length > 1 && (
          <p className="text-sm text-slate-600 dark:text-slate-300">
            Oldest first. Pay and approve the first request before moving to the next.
          </p>
        )}
        {filteredRequests.map((request, index) => {
          const isBusy = actionRequestId === request.id;

          return (
            <RequestCard
              key={request.id}
              request={request}
              isBusy={isBusy}
              onApprove={tab === "PENDING" && index === 0 ? () => setApproveTarget(request) : undefined}
              onReject={
                tab === "PENDING"
                  ? () => {
                      setRejectTarget(request);
                      setRejectReason("");
                    }
                  : undefined
              }
            />
          );
        })}
      </div>

      <Modal isOpen={Boolean(approveTarget)} title="Is payment done?" onClose={() => setApproveTarget(null)}>
        <p className="mb-4 text-sm text-slate-600 dark:text-slate-400">
          Confirm only after you have sent {approveTarget ? formatCurrency(approveTarget.amount) : "the amount"} to the
          user.
        </p>
        <div className="grid grid-cols-2 gap-2">
          <Button type="button" variant="secondary" onClick={() => setApproveTarget(null)}>
            Cancel
          </Button>
          <Button
            type="button"
            isLoading={pendingAction === "approve"}
            disabled={pendingAction === "approve"}
            onClick={() => void confirmApprove()}
          >
            Confirm Approve
          </Button>
        </div>
      </Modal>

      <Modal
        isOpen={Boolean(rejectTarget)}
        title="Do you want to reject this withdrawal?"
        onClose={() => {
          setRejectTarget(null);
          setRejectReason("");
        }}
      >
        <Input
          label="Rejection reason"
          value={rejectReason}
          onChange={(event) => setRejectReason(event.target.value)}
          placeholder="Invalid bank details"
        />
        <div className="mt-4 grid grid-cols-2 gap-2">
          <Button
            type="button"
            variant="secondary"
            onClick={() => {
              setRejectTarget(null);
              setRejectReason("");
            }}
          >
            Cancel
          </Button>
          <Button
            type="button"
            variant="secondary"
            className={clsx("border-red-400/30 text-red-600 dark:text-red-200")}
            isLoading={pendingAction === "reject"}
            disabled={pendingAction === "reject" || !rejectReason.trim()}
            onClick={() => void confirmReject()}
          >
            Confirm Reject
          </Button>
        </div>
      </Modal>
    </div>
  );
}
