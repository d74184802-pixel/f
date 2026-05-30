import { alertAgentNewPaymentRequest } from "@/src/lib/notifications/agentPaymentAlert";
import { pushAgentAddMoneyNotification } from "@/src/lib/notifications/pushAppNotification";
import {
  normalizeAgentPendingRequest,
  normalizeAgentPendingRequestList,
} from "@/src/lib/notifications/normalizeAgentPendingRequest";
import { useAgentStore } from "@/src/store/useAgentStore";
import { useNotificationStore } from "@/src/store/useNotificationStore";
import type { AgentPendingRequest } from "@/src/types/agent.types";

let seenPendingIds: Set<string> | null = null;

function pendingKeys(request: AgentPendingRequest): string[] {
  const keys = [request.id, request.requestId].filter(Boolean);
  return [...new Set(keys)];
}

function isPendingSeen(request: AgentPendingRequest, seen: Set<string>): boolean {
  return pendingKeys(request).some((key) => seen.has(key));
}

function markPendingSeen(request: AgentPendingRequest, seen: Set<string>): void {
  pendingKeys(request).forEach((key) => seen.add(key));
}

function notifyNewAgentRequests(requests: AgentPendingRequest[]): void {
  requests.forEach((request) => {
    pushAgentAddMoneyNotification(request);
    void alertAgentNewPaymentRequest(request);
  });
}

export function resetAgentPendingSeen(): void {
  seenPendingIds = null;
}

/** Merge API/socket list; notify only for IDs not seen before (after initial baseline). */
export function mergeAgentPendingRequests(
  requests: AgentPendingRequest[],
  options?: { baseline?: boolean },
): void {
  const baseline = options?.baseline ?? seenPendingIds === null;

  if (baseline) {
    seenPendingIds = new Set(requests.flatMap((request) => pendingKeys(request)));
    useAgentStore.setState({
      pendingRequests: requests,
      isPendingLoading: false,
    });
    return;
  }

  const seen = seenPendingIds ?? new Set<string>();
  const fresh = requests.filter((request) => !isPendingSeen(request, seen));

  seenPendingIds = new Set(requests.flatMap((request) => pendingKeys(request)));

  useAgentStore.setState({
    pendingRequests: requests,
    isPendingLoading: false,
  });

  if (fresh.length > 0) {
    notifyNewAgentRequests(fresh);
  }
}

/** Applies `agent:pending-sync` from socket. */
export function applyAgentPendingSync(payload: unknown): void {
  const requests = normalizeAgentPendingRequestList(payload);
  mergeAgentPendingRequests(requests);
}

/** Handles `agent:add-money-request` — vibrate/notify and prepend to list. */
export function handleAgentAddMoneyRequest(payload: unknown): void {
  const request = normalizeAgentPendingRequest(payload);
  if (!request) {
    return;
  }

  const seen = seenPendingIds ?? new Set<string>();
  if (isPendingSeen(request, seen)) {
    return;
  }

  markPendingSeen(request, seen);
  seenPendingIds = seen;

  notifyNewAgentRequests([request]);

  useAgentStore.setState((state) => ({
    pendingRequests: [
      request,
      ...state.pendingRequests.filter(
        (item) => !pendingKeys(item).some((key) => pendingKeys(request).includes(key)),
      ),
    ],
    dashboard: state.dashboard
      ? { ...state.dashboard, pendingCount: state.dashboard.pendingCount + 1 }
      : null,
  }));

  void useAgentStore.getState().fetchDashboard().catch(() => undefined);
}

/** Backfill navbar inbox from pending rows (e.g. user opens bell). */
export function syncAgentNotificationsInbox(): void {
  const pending = useAgentStore.getState().pendingRequests;
  const existingIds = new Set(useNotificationStore.getState().notifications.map((item) => item.id));

  pending.forEach((request) => {
    const notificationId = `agent-add-money-${request.requestId || request.id}`;
    if (!existingIds.has(notificationId)) {
      pushAgentAddMoneyNotification(request);
    }
  });
}

export function markAgentPendingSeen(requests: { id: string; requestId?: string }[]): void {
  seenPendingIds = new Set(requests.flatMap((request) => [request.id, request.requestId].filter(Boolean) as string[]));
}
