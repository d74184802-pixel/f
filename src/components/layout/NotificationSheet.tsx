"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import clsx from "clsx";
import type { LucideIcon } from "lucide-react";
import { CheckCheck, IndianRupee, ReceiptText, Wallet } from "lucide-react";
import { BottomSheet } from "@/src/components/common/BottomSheet";
import { Button } from "@/src/components/common/Button";
import { syncAgentNotificationsInbox } from "@/src/lib/notifications/agentPaymentSync";
import { useAuthStore } from "@/src/store/useAuthStore";
import { useNotificationStore } from "@/src/store/useNotificationStore";
import type { AppNotification, AppNotificationKind } from "@/src/types/notification.types";

interface NotificationSheetProps {
  isOpen: boolean;
  onClose: () => void;
}

const KIND_ICONS: Record<AppNotificationKind, LucideIcon> = {
  agent_add_money: IndianRupee,
  payment_confirmed: Wallet,
  payment_rejected: ReceiptText,
  payment_expired: ReceiptText,
};

function formatWhen(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) {
    return "";
  }

  const diffMs = Date.now() - date.getTime();
  const minutes = Math.floor(diffMs / 60_000);

  if (minutes < 1) {
    return "Just now";
  }
  if (minutes < 60) {
    return `${minutes}m ago`;
  }

  const hours = Math.floor(minutes / 60);
  if (hours < 24) {
    return `${hours}h ago`;
  }

  return date.toLocaleString();
}

function NotificationRow({
  item,
  onOpen,
}: {
  item: AppNotification;
  onOpen: (item: AppNotification) => void;
}) {
  const Icon = KIND_ICONS[item.kind];

  return (
    <button
      type="button"
      onClick={() => onOpen(item)}
      className={clsx(
        "w-full rounded-xl border p-3 text-left transition",
        item.read
          ? "border-slate-200 bg-white dark:border-white/10 dark:bg-white/[0.03]"
          : "border-emerald-400/30 bg-emerald-400/10",
      )}
    >
      <div className="flex gap-3">
        <span
          className={clsx(
            "grid h-10 w-10 shrink-0 place-items-center rounded-lg",
            item.read
              ? "bg-slate-100 text-slate-600 dark:bg-white/10 dark:text-slate-300"
              : "bg-emerald-500/20 text-emerald-700 dark:text-emerald-200",
          )}
        >
          <Icon size={18} />
        </span>
        <span className="min-w-0 flex-1">
          <span className="flex items-start justify-between gap-2">
            <span className="text-sm font-black text-slate-950 dark:text-white">{item.title}</span>
            <span className="shrink-0 text-[10px] text-slate-500 dark:text-slate-400">{formatWhen(item.createdAt)}</span>
          </span>
          <span className="mt-1 block text-xs leading-relaxed text-slate-600 dark:text-slate-400">{item.body}</span>
        </span>
      </div>
    </button>
  );
}

export function NotificationSheet({ isOpen, onClose }: NotificationSheetProps) {
  const router = useRouter();
  const role = useAuthStore((state) => state.role);
  const notifications = useNotificationStore((state) => state.notifications);
  const unreadCount = useNotificationStore((state) => state.unreadCount);
  const markRead = useNotificationStore((state) => state.markRead);
  const markAllRead = useNotificationStore((state) => state.markAllRead);

  useEffect(() => {
    if (!isOpen || role !== "agent") {
      return;
    }

    syncAgentNotificationsInbox();
  }, [isOpen, role]);

  const openNotification = (item: AppNotification): void => {
    markRead(item.id);
    onClose();
    if (item.href) {
      router.push(item.href);
    }
  };

  return (
    <BottomSheet isOpen={isOpen} title="Notifications" onClose={onClose}>
      <div className="space-y-3">
        {unreadCount > 0 ? (
          <div className="flex justify-end">
            <Button
              type="button"
              size="sm"
              variant="secondary"
              icon={<CheckCheck size={14} />}
              onClick={markAllRead}
            >
              Mark all read
            </Button>
          </div>
        ) : null}

        {notifications.length === 0 ? (
          <p className="rounded-xl border border-dashed border-slate-300 p-6 text-center text-sm text-slate-500 dark:border-white/10 dark:text-slate-400">
            No notifications yet. New add-money requests and payment updates will appear here.
          </p>
        ) : (
          <div className="space-y-2">
            {notifications.map((item) => (
              <NotificationRow key={item.id} item={item} onOpen={openNotification} />
            ))}
          </div>
        )}
      </div>
    </BottomSheet>
  );
}
