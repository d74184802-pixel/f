import clsx from "clsx";
import type { AddMoneyStatus } from "@/src/types/add-money.types";

interface AddMoneyStatusBadgeProps {
  status: AddMoneyStatus;
}

const statusClasses: Record<AddMoneyStatus, string> = {
  PENDING: "bg-amber-400/15 text-amber-700 dark:text-amber-200",
  CONFIRMED: "bg-emerald-400/15 text-emerald-700 dark:text-emerald-200",
  REJECTED: "bg-red-400/15 text-red-700 dark:text-red-200",
  EXPIRED: "bg-slate-400/15 text-slate-600 dark:text-slate-300",
};

export function AddMoneyStatusBadge({ status }: AddMoneyStatusBadgeProps) {
  return (
    <span className={clsx("rounded-full px-2 py-0.5 text-[10px] font-black uppercase", statusClasses[status])}>
      {status}
    </span>
  );
}
