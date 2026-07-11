import clsx from "clsx";
import type { AddMoneyStatus } from "@/src/types/add-money.types";

interface AddMoneyStatusBadgeProps {
  status: AddMoneyStatus;
}

const statusClasses: Record<AddMoneyStatus, string> = {
  PENDING: "bg-amber-100 text-amber-700",
  CONFIRMED: "bg-emerald-100 text-emerald-700",
  REJECTED: "bg-red-100 text-red-600",
  EXPIRED: "bg-slate-100 text-slate-500",
};

const statusLabels: Record<AddMoneyStatus, string> = {
  PENDING: "Pending",
  CONFIRMED: "Approved",
  REJECTED: "Rejected",
  EXPIRED: "Expired",
};

export function AddMoneyStatusBadge({ status }: AddMoneyStatusBadgeProps) {
  return (
    <span className={clsx("shrink-0 rounded-full px-2.5 py-1 text-[10px] font-black uppercase tracking-wide", statusClasses[status])}>
      {statusLabels[status]}
    </span>
  );
}
