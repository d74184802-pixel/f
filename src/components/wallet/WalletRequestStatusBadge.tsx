import clsx from "clsx";
import { CheckCircle2, Clock3, XCircle, TimerOff } from "lucide-react";
import type { WalletRequestStatus } from "@/src/types/walletHistory.types";

interface WalletRequestStatusBadgeProps {
  status: WalletRequestStatus;
  className?: string;
}

const statusConfig: Record<
  WalletRequestStatus,
  { label: string; className: string; icon: typeof Clock3 }
> = {
  PENDING: {
    label: "Pending",
    className: "bg-amber-50 text-amber-700 ring-amber-200 dark:bg-amber-500/15 dark:text-amber-200 dark:ring-amber-500/30",
    icon: Clock3,
  },
  APPROVED: {
    label: "Approved",
    className: "bg-emerald-50 text-emerald-700 ring-emerald-200 dark:bg-emerald-500/15 dark:text-emerald-200 dark:ring-emerald-500/30",
    icon: CheckCircle2,
  },
  REJECTED: {
    label: "Rejected",
    className: "bg-red-50 text-red-700 ring-red-200 dark:bg-red-500/15 dark:text-red-200 dark:ring-red-500/30",
    icon: XCircle,
  },
  CANCELLED: {
    label: "Cancelled",
    className: "bg-slate-100 text-slate-600 ring-slate-200 dark:bg-slate-500/15 dark:text-slate-300 dark:ring-slate-500/30",
    icon: TimerOff,
  },
  EXPIRED: {
    label: "Expired",
    className: "bg-slate-100 text-slate-600 ring-slate-200 dark:bg-slate-500/15 dark:text-slate-300 dark:ring-slate-500/30",
    icon: TimerOff,
  },
};

export function WalletRequestStatusBadge({ status, className }: WalletRequestStatusBadgeProps) {
  const config = statusConfig[status];
  const Icon = config.icon;

  return (
    <span
      className={clsx(
        "inline-flex shrink-0 items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-bold ring-1",
        config.className,
        className,
      )}
    >
      <Icon size={11} strokeWidth={2.25} aria-hidden />
      {config.label}
    </span>
  );
}
