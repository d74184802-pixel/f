import { routes } from "@/src/config/routes";
import { useNotificationStore } from "@/src/store/useNotificationStore";
import { formatCurrency } from "@/src/utils/formatCurrency";
import type { AgentPendingRequest } from "@/src/types/agent.types";
import type { AppNotificationKind } from "@/src/types/notification.types";

export function pushAgentAddMoneyNotification(request: AgentPendingRequest): void {
  useNotificationStore.getState().push({
    id: `agent-add-money-${request.requestId || request.id}`,
    kind: "agent_add_money",
    title: "New add-money request",
    body: `${request.user.name} · ${formatCurrency(request.amount)} · UTR ${request.transactionId}`,
    href: routes.transfer,
  });
}

export function pushPaymentStatusNotification(
  kind: Extract<AppNotificationKind, "payment_confirmed" | "payment_rejected" | "payment_expired">,
  message: string,
  requestId?: string,
): void {
  const titles: Record<typeof kind, string> = {
    payment_confirmed: "Payment confirmed",
    payment_rejected: "Payment rejected",
    payment_expired: "Payment expired",
  };

  useNotificationStore.getState().push({
    id: requestId ? `${kind}-${requestId}` : `${kind}-${Date.now()}`,
    kind,
    title: titles[kind],
    body: message,
    href: kind === "payment_confirmed" ? routes.wallet : routes.addMoney,
  });
}
