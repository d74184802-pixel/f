"use client";

import { useCallback, useEffect, useState } from "react";
import toast from "react-hot-toast";
import clsx from "clsx";
import { Button } from "@/src/components/common/Button";
import { Input } from "@/src/components/common/Input";
import { Loader } from "@/src/components/common/Loader";
import { Modal } from "@/src/components/common/Modal";
import { useWalletStore } from "@/src/store/useWalletStore";
import { formatCurrency } from "@/src/utils/formatCurrency";
import type { WithdrawalRequest } from "@/src/types/wallet.types";

function formatBankDetails(request: WithdrawalRequest): string {
  return `${request.accountHolderName} · ${request.accountNumber} · ${request.ifscCode} · ${request.bankName}`;
}

export function WithdrawAgentPanel() {
  const agentRequests = useWalletStore((state) => state.agentRequests);
  const isLoadingAgentRequests = useWalletStore((state) => state.isLoadingAgentRequests);
  const actionRequestId = useWalletStore((state) => state.actionRequestId);
  const fetchAgentRequests = useWalletStore((state) => state.fetchAgentRequests);
  const approveAgentRequest = useWalletStore((state) => state.approveAgentRequest);
  const rejectAgentRequest = useWalletStore((state) => state.rejectAgentRequest);

  const [approveTarget, setApproveTarget] = useState<WithdrawalRequest | null>(null);
  const [rejectTarget, setRejectTarget] = useState<WithdrawalRequest | null>(null);
  const [rejectReason, setRejectReason] = useState("");
  const [pendingAction, setPendingAction] = useState<"approve" | "reject" | null>(null);

  const loadRequests = useCallback(async () => {
    try {
      await fetchAgentRequests();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Failed to load withdrawal requests");
    }
  }, [fetchAgentRequests]);

  useEffect(() => {
    void loadRequests();
  }, [loadRequests]);

  const confirmApprove = async (): Promise<void> => {
    if (!approveTarget) {
      return;
    }

    setPendingAction("approve");
    try {
      await approveAgentRequest(approveTarget.id);
      toast.success("Withdrawal approved");
      setApproveTarget(null);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Failed to approve withdrawal");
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
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Failed to reject withdrawal");
    } finally {
      setPendingAction(null);
    }
  };

  const pendingRequests = agentRequests.filter((request) => request.status === "PENDING");

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-3xl font-black">Withdrawal requests</h1>
        <p className="mt-2 text-sm text-slate-400">Review assigned payout requests and approve or reject them.</p>
      </div>

      {isLoadingAgentRequests ? (
        <div className="flex justify-center py-10">
          <Loader />
        </div>
      ) : null}

      {!isLoadingAgentRequests && pendingRequests.length === 0 ? (
        <p className="glass-card rounded-2xl p-4 text-sm text-slate-400">No pending withdrawal requests.</p>
      ) : null}

      <div className="space-y-3">
        {pendingRequests.map((request) => {
          const isBusy = actionRequestId === request.id;

          return (
            <div key={request.id} className="glass-card space-y-3 rounded-2xl p-4">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="font-bold">{request.user.name}</p>
                  <p className="mt-1 text-xl font-black">{formatCurrency(request.amount)}</p>
                </div>
                <span className="rounded-full bg-amber-400/15 px-2 py-0.5 text-[10px] font-bold uppercase text-amber-200">
                  {request.status}
                </span>
              </div>

              <div className="space-y-1 text-xs text-slate-400">
                <p>
                  <span className="text-slate-500">UPI:</span> {request.upiId}
                </p>
                <p>
                  <span className="text-slate-500">Bank:</span> {formatBankDetails(request)}
                </p>
                <p>
                  <span className="text-slate-500">Requested:</span> {new Date(request.createdAt).toLocaleString()}
                </p>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <Button type="button" size="sm" className="w-full" disabled={isBusy} onClick={() => setApproveTarget(request)}>
                  Approve
                </Button>
                <Button
                  type="button"
                  variant="secondary"
                  size="sm"
                  className="w-full"
                  disabled={isBusy}
                  onClick={() => {
                    setRejectTarget(request);
                    setRejectReason("");
                  }}
                >
                  Reject
                </Button>
              </div>
            </div>
          );
        })}
      </div>

      <Modal isOpen={Boolean(approveTarget)} title="Is payment done?" onClose={() => setApproveTarget(null)}>
        <p className="mb-4 text-sm text-slate-400">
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
            className={clsx("border-red-400/30 text-red-200")}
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
