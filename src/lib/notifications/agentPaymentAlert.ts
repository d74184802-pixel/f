import { useSyncExternalStore } from "react";
import toast from "react-hot-toast";
import { formatCurrency } from "@/src/utils/formatCurrency";
import type { AgentPendingRequest } from "@/src/types/agent.types";

const NOTIFICATION_TAG_PREFIX = "agent-add-money-";

export function vibrateForNewPaymentRequest(): void {
  if (typeof navigator === "undefined" || !("vibrate" in navigator)) {
    return;
  }

  try {
    navigator.vibrate([180, 90, 180, 90, 240]);
  } catch {
    // Some browsers block vibration outside user gestures.
  }
}

export function useNotificationPermission(): NotificationPermission | "unsupported" {
  return useSyncExternalStore(
    () => () => undefined,
    () => ("Notification" in window ? Notification.permission : "unsupported"),
    () => "unsupported",
  );
}

export async function requestAgentNotificationPermission(): Promise<NotificationPermission | "unsupported"> {
  if (typeof window === "undefined" || !("Notification" in window)) {
    return "unsupported";
  }

  if (Notification.permission === "granted" || Notification.permission === "denied") {
    return Notification.permission;
  }

  try {
    return await Notification.requestPermission();
  } catch {
    return "denied";
  }
}

export async function alertAgentNewPaymentRequest(request: AgentPendingRequest): Promise<void> {
  vibrateForNewPaymentRequest();

  const title = "New add-money request";
  const body = `${request.user.name} · ${formatCurrency(request.amount)} · UTR ${request.transactionId}`;

  toast.success(body, { id: `${NOTIFICATION_TAG_PREFIX}${request.id}` });

  if (typeof window === "undefined" || !("Notification" in window) || Notification.permission !== "granted") {
    return;
  }

  try {
    const notification = new Notification(title, {
      body,
      tag: `${NOTIFICATION_TAG_PREFIX}${request.id}`,
      icon: "/favicon.ico",
    });

    notification.onclick = () => {
      window.focus();
      notification.close();
    };
  } catch {
    // Notification constructor can fail on some mobile browsers.
  }
}
