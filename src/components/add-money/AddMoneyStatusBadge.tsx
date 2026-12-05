import clsx from "clsx";
import type { AddMoneyStatus } from "@/src/types/add-money.types";

interface AddMoneyStatusBadgeProps {
  status: AddMoneyStatus;
}

const statusClasses: Record<AddMoneyStatus, string> = {
  PENDING_PAYMENT: "bg-amber-100 text-amber-700",
  UNDER_VERIFICATION: "bg-blue-100 text-blue-700",
  PAYMENT_SUBMITTED: "bg-blue-100 text-amber-700",
  APPROVED: "bg-emerald-100 text-emerald-700",
  REJECTED: "bg-red-100 text-red-600",
  CANCELLED: "bg-slate-100 text-slate-500",
  EXPIRED: "bg-slate-100 text-slate-500",
};

const statusLabels: Record<AddMoneyStatus, string> = {
  PENDING_PAYMENT: "Awaiting payment",
  UNDER_VERIFICATION: "Under verification",
  PAYMENT_SUBMITTED: "Payment submitted",
  APPROVED: "Approved",
  REJECTED: "Rejected",
  CANCELLED: "Cancelled",
  EXPIRED: "Expired",
};

export function AddMoneyStatusBadge({ status }: AddMoneyStatusBadgeProps) {
  return (
    <span className={clsx("shrink-0 rounded-full px-2.5 py-1 text-[10px] font-black uppercase tracking-wide", statusClasses[status])}>
      {statusLabels[status]}
    </span>
  );
}
