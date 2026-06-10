"use client";

import { useEffect, useMemo, useState } from "react";
import toast from "react-hot-toast";
import clsx from "clsx";
import { CheckCircle2, Copy, IndianRupee, LinkIcon, Pencil, Users, XCircle } from "lucide-react";
import { BottomSheet } from "@/src/components/common/BottomSheet";
import { Button } from "@/src/components/common/Button";
import { Input } from "@/src/components/common/Input";
import { Modal } from "@/src/components/common/Modal";
import { Skeleton } from "@/src/components/common/Skeleton";
import { useAgentPaymentAlerts } from "@/src/hooks/useAgentPaymentAlerts";
import { useSocket } from "@/src/hooks/useSocket";
import {
  requestAgentNotificationPermission,
  useNotificationPermission,
} from "@/src/lib/notifications/agentPaymentAlert";
import { useReferral } from "@/src/hooks/useReferral";
import { useAuthStore } from "@/src/store/useAuthStore";
import { useAgentStore } from "@/src/store/useAgentStore";
import { routes } from "@/src/config/routes";
import { formatCurrency } from "@/src/utils/formatCurrency";
import { agentUpiSchema } from "@/src/utils/validators";
import type { AgentPendingRequest } from "@/src/types/agent.types";

function StatCard({ label, value, tone = "default" }: { label: string; value: string | number; tone?: "default" | "green" | "red" }) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-3 dark:border-white/10 dark:bg-white/[0.04]">
      <p className="text-[11px] font-bold uppercase text-slate-500 dark:text-slate-400">{label}</p>
      <p
        className={clsx(
          "mt-2 text-xl font-black",
          tone === "green" && "text-emerald-600 dark:text-emerald-300",
          tone === "red" && "text-red-500 dark:text-red-300",
        )}
      >
        {value}
      </p>
    </div>
  );
}

function PendingRequestCard({
  request,
  isBusy,
  onApprove,
  onReject,
}: {
  request: AgentPendingRequest;
  isBusy: boolean;
  onApprove: (request: AgentPendingRequest) => void;
  onReject: (request: AgentPendingRequest) => void;
}) {
  const copyTransactionId = async (): Promise<void> => {
    await navigator.clipboard.writeText(request.transactionId);
    toast.success("Transaction ID copied");
  };

  return (
    <div className="glass-card space-y-3 rounded-xl p-4">
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <p className="truncate font-black">{request.user.name}</p>
          {request.user.phone ? <p className="text-xs text-slate-500 dark:text-slate-400">{request.user.phone}</p> : null}
        </div>
        <p className="shrink-0 text-lg font-black text-emerald-600 dark:text-emerald-300">
          {formatCurrency(request.amount)}
        </p>
      </div>

      <div className="space-y-1 text-xs text-slate-500 dark:text-slate-400">
        <button type="button" className="flex max-w-full items-center gap-1 text-left" onClick={() => void copyTransactionId()}>
          <span className="truncate">UTR: {request.transactionId}</span>
          <Copy size={12} className="shrink-0" />
        </button>
        <p>Requested: {new Date(request.createdAt).toLocaleString()}</p>
        {request.screenshotUrl ? (
          <a
            href={request.screenshotUrl}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1 font-bold text-emerald-600 dark:text-emerald-300"
          >
            <LinkIcon size={12} />
            Screenshot
          </a>
        ) : (
          <p>No screenshot attached</p>
        )}
      </div>

      <div className="grid grid-cols-2 gap-2">
        <Button type="button" size="sm" disabled={isBusy} icon={<CheckCircle2 size={15} />} onClick={() => onApprove(request)}>
          Approve
        </Button>
        <Button type="button" size="sm" variant="secondary" disabled={isBusy} icon={<XCircle size={15} />} onClick={() => onReject(request)}>
          Reject
        </Button>
      </div>
    </div>
  );
}

interface AgentDashboardPanelProps {
  /** When true, omit page title (parent provides hub header). */
  embedded?: boolean;
}

export function AgentDashboardPanel({ embedded = false }: AgentDashboardPanelProps) {
  useSocket();
  useAgentPaymentAlerts(true);
  const user = useAuthStore((state) => state.user);
  const { status: referralStatus } = useReferral();
  const dashboard = useAgentStore((state) => state.dashboard);
  const pendingRequests = useAgentStore((state) => state.pendingRequests);
  const currentUpiId = useAgentStore((state) => state.currentUpiId);
  const isDashboardLoading = useAgentStore((state) => state.isDashboardLoading);
  const isPendingLoading = useAgentStore((state) => state.isPendingLoading);
  const isUpdatingUpi = useAgentStore((state) => state.isUpdatingUpi);
  const actionRequestId = useAgentStore((state) => state.actionRequestId);
  const fetchDashboard = useAgentStore((state) => state.fetchDashboard);
  const fetchPendingRequests = useAgentStore((state) => state.fetchPendingRequests);
  const approveRequest = useAgentStore((state) => state.approveRequest);
  const rejectRequest = useAgentStore((state) => state.rejectRequest);
  const updateUpi = useAgentStore((state) => state.updateUpi);

  const [approveTarget, setApproveTarget] = useState<AgentPendingRequest | null>(null);
  const [rejectTarget, setRejectTarget] = useState<AgentPendingRequest | null>(null);
  const [remarks, setRemarks] = useState("");
  const [upiSheetOpen, setUpiSheetOpen] = useState(false);
  const [upiId, setUpiId] = useState("");
  const [upiError, setUpiError] = useState("");
  const [dismissedNotificationPrompt, setDismissedNotificationPrompt] = useState(false);
  const notificationPermission = useNotificationPermission();
  const canPromptNotifications =
    !dismissedNotificationPrompt && notificationPermission === "default";

  useEffect(() => {
    void Promise.all([fetchDashboard(), fetchPendingRequests()]).catch((error) => {
      toast.error(error instanceof Error ? error.message : "Failed to load agent dashboard");
    });
  }, [fetchDashboard, fetchPendingRequests]);

  const stats = useMemo(
    () => ({
      currentBalance: dashboard?.currentBalance ?? 0,
      pendingCount: dashboard?.pendingCount ?? pendingRequests.length,
      approvedToday: dashboard?.approvedToday ?? 0,
      rejectedToday: dashboard?.rejectedToday ?? 0,
    }),
    [dashboard, pendingRequests.length],
  );

  const confirmApprove = async (): Promise<void> => {
    if (!approveTarget) {
      return;
    }

    try {
      await approveRequest(approveTarget.id);
      toast.success("Payment approved");
      setApproveTarget(null);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Failed to approve request");
    }
  };

  const confirmReject = async (): Promise<void> => {
    if (!rejectTarget) {
      return;
    }

    const trimmedRemarks = remarks.trim();
    if (!trimmedRemarks) {
      toast.error("Remarks are required");
      return;
    }

    try {
      await rejectRequest(rejectTarget.id, trimmedRemarks);
      toast.success("Payment rejected");
      setRejectTarget(null);
      setRemarks("");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Failed to reject request");
    }
  };

  const saveUpi = async (): Promise<void> => {
    const parsed = agentUpiSchema.safeParse({ upiId });
    if (!parsed.success) {
      setUpiError(parsed.error.issues[0]?.message ?? "Enter a valid UPI ID");
      return;
    }

    try {
      await updateUpi(parsed.data.upiId);
      toast.success("UPI ID updated");
      setUpiSheetOpen(false);
      setUpiError("");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Failed to update UPI");
    }
  };

  return (
    <div className="space-y-4">
      {!embedded ? (
        <div>
          <h1 className="text-3xl font-black">Agent Dashboard</h1>
          <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
            Review incoming UPI payments and keep your profile current.
          </p>
        </div>
      ) : null}

      <section className="grid grid-cols-2 gap-2">
        {isDashboardLoading ? (
          <>
            <Skeleton className="h-20" />
            <Skeleton className="h-20" />
            <Skeleton className="h-20" />
            <Skeleton className="h-20" />
          </>
        ) : (
          <>
            <StatCard label="Current Balance" value={formatCurrency(stats.currentBalance)} />
            <StatCard label="Pending Requests" value={stats.pendingCount} />
            <StatCard label="Approved Today" value={stats.approvedToday} tone="green" />
            <StatCard label="Rejected Today" value={stats.rejectedToday} tone="red" />
          </>
        )}
      </section>

      {referralStatus?.canInviteOthers ? (
        <section className="glass-card rounded-xl p-4">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <h2 className="text-sm font-black">Referral</h2>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                Users who register with your agent referral code.
              </p>
              <p className="mt-3 font-mono text-lg font-black tracking-[0.14em]">{referralStatus.referralCode}</p>
              <p className="mt-2 flex items-center gap-2 text-sm text-slate-500 dark:text-slate-400">
                <Users size={15} />
                {referralStatus.referredUserCount ?? referralStatus.invitedCount} referral signup
                {(referralStatus.referredUserCount ?? referralStatus.invitedCount) === 1 ? "" : "s"}
              </p>
            </div>
            <Button
              type="button"
              size="sm"
              variant="secondary"
              icon={<Copy size={14} />}
              onClick={async () => {
                const link = `${window.location.origin}${routes.signup}?ref=${encodeURIComponent(referralStatus.referralCode)}`;
                await navigator.clipboard.writeText(link);
                toast.success("Referral link copied");
              }}
            >
              Copy link
            </Button>
          </div>
        </section>
      ) : null}

      <section className="glass-card rounded-xl p-4">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <h2 className="text-sm font-black">Agent Profile</h2>
            <p className="mt-2 truncate text-sm">{user?.name ?? "Agent"}</p>
            <p className="text-xs text-slate-500 dark:text-slate-400">{user?.phone ?? "Phone not available"}</p>
            <p className="mt-2 break-all text-xs text-slate-500 dark:text-slate-400">UPI: {currentUpiId || "Update required"}</p>
          </div>
          <Button
            type="button"
            size="sm"
            variant="secondary"
            icon={<Pencil size={14} />}
            onClick={() => {
              setUpiId(currentUpiId);
              setUpiSheetOpen(true);
            }}
          >
            UPI
          </Button>
        </div>
      </section>

      <section className="space-y-3">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-base font-black">Pending Requests</h2>
          <div className="flex items-center gap-2">
            {canPromptNotifications ? (
              <button
                type="button"
                className="rounded-full border border-emerald-400/30 px-2 py-1 text-[10px] font-bold text-emerald-700 dark:text-emerald-200"
                onClick={() => {
                  setDismissedNotificationPrompt(true);
                  void requestAgentNotificationPermission();
                }}
              >
                Enable alerts
              </button>
            ) : null}
            <span className="rounded-full bg-amber-400/15 px-2 py-1 text-[10px] font-black text-amber-700 dark:text-amber-200">
              {pendingRequests.length} pending
            </span>
          </div>
        </div>

        {isPendingLoading ? (
          <div className="space-y-2">
            <Skeleton className="h-32" />
            <Skeleton className="h-32" />
          </div>
        ) : pendingRequests.length === 0 ? (
          <p className="rounded-xl border border-dashed border-slate-300 p-5 text-center text-sm text-slate-500 dark:border-white/10 dark:text-slate-400">
            No pending add-money requests.
          </p>
        ) : (
          <div className="space-y-3">
            {pendingRequests.map((request) => (
              <PendingRequestCard
                key={request.id}
                request={request}
                isBusy={actionRequestId === request.id}
                onApprove={setApproveTarget}
                onReject={(nextRequest) => {
                  setRejectTarget(nextRequest);
                  setRemarks("");
                }}
              />
            ))}
          </div>
        )}
      </section>

      <Modal isOpen={Boolean(approveTarget)} title="Confirm payment received?" onClose={() => setApproveTarget(null)}>
        <p className="mb-4 text-sm text-slate-400">
          Approve only after confirming {approveTarget ? formatCurrency(approveTarget.amount) : "the payment"} in your UPI app.
        </p>
        <div className="grid grid-cols-2 gap-2">
          <Button type="button" variant="secondary" onClick={() => setApproveTarget(null)}>
            Cancel
          </Button>
          <Button type="button" isLoading={actionRequestId === approveTarget?.id} onClick={() => void confirmApprove()}>
            Yes
          </Button>
        </div>
      </Modal>

      <Modal
        isOpen={Boolean(rejectTarget)}
        title="Reject payment"
        onClose={() => {
          setRejectTarget(null);
          setRemarks("");
        }}
      >
        <Input label="Remarks" value={remarks} placeholder="Payment not received" onChange={(event) => setRemarks(event.target.value)} />
        <div className="mt-4 grid grid-cols-2 gap-2">
          <Button
            type="button"
            variant="secondary"
            onClick={() => {
              setRejectTarget(null);
              setRemarks("");
            }}
          >
            Cancel
          </Button>
          <Button
            type="button"
            variant="secondary"
            className="border-red-400/30 text-red-600 dark:text-red-200"
            isLoading={actionRequestId === rejectTarget?.id}
            disabled={!remarks.trim()}
            onClick={() => void confirmReject()}
          >
            Reject
          </Button>
        </div>
      </Modal>

      <BottomSheet isOpen={upiSheetOpen} title="Update UPI ID" onClose={() => setUpiSheetOpen(false)}>
        <div className="space-y-4">
          <Input
            label="UPI ID"
            value={upiId}
            leftIcon={<IndianRupee size={16} />}
            error={upiError}
            placeholder="agent@upi"
            onChange={(event) => {
              setUpiId(event.target.value);
              setUpiError("");
            }}
          />
          <Button type="button" className="w-full" isLoading={isUpdatingUpi} onClick={() => void saveUpi()}>
            Save UPI
          </Button>
        </div>
      </BottomSheet>
    </div>
  );
}
