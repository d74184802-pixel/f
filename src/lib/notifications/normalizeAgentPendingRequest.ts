import type { AgentPendingRequest } from "@/src/types/agent.types";

function readString(value: unknown): string | null {
  return typeof value === "string" && value.trim() ? value.trim() : null;
}

function readNumber(value: unknown): number | null {
  if (typeof value === "number" && Number.isFinite(value)) {
    return value;
  }
  if (typeof value === "string" && value.trim()) {
    const parsed = Number(value);
    return Number.isFinite(parsed) ? parsed : null;
  }
  return null;
}

/** Maps socket/API payloads into AgentPendingRequest when possible. */
export function normalizeAgentPendingRequest(payload: unknown): AgentPendingRequest | null {
  if (!payload || typeof payload !== "object") {
    return null;
  }

  const raw = payload as Record<string, unknown>;
  const nestedRequest =
    raw.request && typeof raw.request === "object" ? (raw.request as Record<string, unknown>) : null;
  const source = nestedRequest ?? raw;

  const requestId = readString(source.requestId) ?? readString(source.id);
  if (!requestId) {
    return null;
  }

  const userRaw = source.user;
  const user =
    userRaw && typeof userRaw === "object"
      ? {
          id: readString((userRaw as Record<string, unknown>).id) ?? undefined,
          name:
            readString((userRaw as Record<string, unknown>).name) ??
            readString((userRaw as Record<string, unknown>).userName) ??
            "Player",
          phone: readString((userRaw as Record<string, unknown>).phone) ?? undefined,
        }
      : {
          name: readString(source.userName) ?? "Player",
        };

  const amount = readNumber(source.amount);
  const transactionId = readString(source.transactionId);
  if (amount === null || !transactionId) {
    return null;
  }

  return {
    id: requestId,
    requestId,
    user,
    amount,
    transactionId,
    screenshotUrl: readString(source.screenshotUrl) ?? null,
    createdAt: readString(source.createdAt) ?? new Date().toISOString(),
  };
}

/** Normalizes `agent:pending-sync` payloads (array or wrapped list). */
export function normalizeAgentPendingRequestList(payload: unknown): AgentPendingRequest[] {
  if (!payload) {
    return [];
  }

  if (Array.isArray(payload)) {
    return payload
      .map((item) => normalizeAgentPendingRequest(item))
      .filter((item): item is AgentPendingRequest => item !== null);
  }

  if (typeof payload === "object") {
    const record = payload as Record<string, unknown>;
    const list = record.requests ?? record.pending ?? record.history;
    if (Array.isArray(list)) {
      return normalizeAgentPendingRequestList(list);
    }
  }

  const single = normalizeAgentPendingRequest(payload);
  return single ? [single] : [];
}
