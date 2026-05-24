"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import { ArrowLeftRight } from "lucide-react";
import { AppShell } from "@/src/components/layout/AppShell";
import { Button } from "@/src/components/common/Button";
import { Input } from "@/src/components/common/Input";
import { Loader } from "@/src/components/common/Loader";
import { routes } from "@/src/config/routes";
import {
  createTransferApi,
  formatTransferRole,
  getTransferHistoryApi,
  getTransferUsersApi,
} from "@/src/api/transfer.api";
import { useTransferStore } from "@/src/store/useTransferStore";
import { useAuthStore } from "@/src/store/useAuthStore";
import { formatCurrency } from "@/src/utils/formatCurrency";
import type { RolePair, TransferRecord, TransferUser } from "@/src/types/transfer.types";

function filterSenders(users: TransferUser[], allowedPairs: RolePair[]): TransferUser[] {
  const fromRoles = new Set(allowedPairs.map((pair) => pair.fromRole));

  return users.filter((user) => fromRoles.has(user.role));
}

function filterRecipients(
  users: TransferUser[],
  allowedPairs: RolePair[],
  fromUser: TransferUser | null,
): TransferUser[] {
  if (!fromUser) {
    return [];
  }

  return users.filter(
    (user) =>
      user.id !== fromUser.id &&
      allowedPairs.some(
        (pair) => pair.fromRole === fromUser.role && pair.toRole === user.role,
      ),
  );
}

export default function TransferPage() {
  const router = useRouter();
  const canTransfer = useTransferStore((state) => state.canTransfer);
  const hasLoadedAccess = useTransferStore((state) => state.hasLoadedAccess);
  const allowedPairs = useTransferStore((state) => state.allowedPairs);
  const performerRole = useTransferStore((state) => state.performerRole);
  const refreshUser = useAuthStore((state) => state.refreshUser);

  const [users, setUsers] = useState<TransferUser[]>([]);
  const [history, setHistory] = useState<TransferRecord[]>([]);
  const [fromUserId, setFromUserId] = useState("");
  const [toUserId, setToUserId] = useState("");
  const [amount, setAmount] = useState("100");
  const [note, setNote] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const fromUser = useMemo(
    () => users.find((user) => user.id === fromUserId) ?? null,
    [fromUserId, users],
  );

  const senders = useMemo(() => filterSenders(users, allowedPairs), [allowedPairs, users]);
  const recipients = useMemo(
    () => filterRecipients(users, allowedPairs, fromUser),
    [allowedPairs, fromUser, users],
  );

  const loadData = useCallback(async () => {
    setIsLoading(true);
    try {
      const [usersResponse, historyResponse] = await Promise.all([
        getTransferUsersApi(),
        getTransferHistoryApi({ page: 1, limit: 20 }),
      ]);
      setUsers(usersResponse.users);
      setHistory(historyResponse.transfers);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Failed to load transfer data");
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!hasLoadedAccess) {
      return;
    }

    if (!canTransfer) {
      router.replace(routes.home);
      return;
    }

    void loadData();
  }, [canTransfer, hasLoadedAccess, loadData, router]);

  useEffect(() => {
    if (!fromUserId) {
      return;
    }

    if (!recipients.some((user) => user.id === toUserId)) {
      setToUserId("");
    }
  }, [fromUserId, recipients, toUserId]);

  const submitTransfer = async (): Promise<void> => {
    const parsedAmount = Number(amount);

    if (!fromUserId || !toUserId) {
      toast.error("Select sender and recipient");
      return;
    }

    if (!Number.isFinite(parsedAmount) || parsedAmount <= 0) {
      toast.error("Enter a valid amount");
      return;
    }

    setIsSubmitting(true);
    try {
      await createTransferApi({
        fromUserId,
        toUserId,
        amount: parsedAmount,
        note: note.trim() || undefined,
      });
      toast.success("Transfer completed");
      setAmount("100");
      setNote("");
      setToUserId("");
      await Promise.all([loadData(), refreshUser()]);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Transfer failed");
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!hasLoadedAccess || isLoading) {
    return (
      <AppShell>
        <div className="flex justify-center py-16">
          <Loader />
        </div>
      </AppShell>
    );
  }

  return (
    <AppShell>
      <div className="space-y-3">
        <div>
          <div className="mb-1 flex items-center gap-2 text-emerald-300">
            <ArrowLeftRight size={18} />
            <span className="text-xs font-semibold uppercase tracking-wide">Transfer</span>
          </div>
          <h1 className="text-2xl font-black">Move balance</h1>
          <p className="mt-1 text-xs text-slate-400">
            Acting as {performerRole ? formatTransferRole(performerRole) : "—"}. Only allowed role pairs are shown.
          </p>
        </div>

        <section className="glass-card space-y-3 rounded-xl p-4">
          <label className="block text-sm font-medium text-slate-300">
            From account
            <select
              value={fromUserId}
              onChange={(e) => setFromUserId(e.target.value)}
              className="mt-1 min-h-11 w-full rounded-xl border border-white/10 bg-slate-950/60 px-3 text-sm text-white outline-none"
            >
              <option value="">Select sender</option>
              {senders.map((user) => (
                <option key={user.id} value={user.id}>
                  {user.name} ({formatTransferRole(user.role)}) · {formatCurrency(user.balance)}
                </option>
              ))}
            </select>
          </label>

          <label className="block text-sm font-medium text-slate-300">
            To account
            <select
              value={toUserId}
              onChange={(e) => setToUserId(e.target.value)}
              disabled={!fromUserId}
              className="mt-1 min-h-11 w-full rounded-xl border border-white/10 bg-slate-950/60 px-3 text-sm text-white outline-none disabled:opacity-50"
            >
              <option value="">Select recipient</option>
              {recipients.map((user) => (
                <option key={user.id} value={user.id}>
                  {user.name} ({formatTransferRole(user.role)}) · {formatCurrency(user.balance)}
                </option>
              ))}
            </select>
          </label>

          <Input
            label="Amount"
            type="number"
            inputMode="decimal"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
          />

          <Input label="Note (optional)" value={note} onChange={(e) => setNote(e.target.value)} />

          <Button
            type="button"
            size="lg"
            className="w-full"
            icon={<ArrowLeftRight size={18} />}
            isLoading={isSubmitting}
            onClick={() => void submitTransfer()}
          >
            Transfer now
          </Button>
        </section>

        <section className="glass-card rounded-xl p-4">
          <h2 className="mb-3 text-base font-bold">Recent transfers</h2>
          <div className="space-y-2">
            {history.length === 0 ? (
              <p className="text-xs text-slate-400">No transfers yet.</p>
            ) : (
              history.map((item) => (
                <div
                  key={item.id}
                  className="rounded-lg border border-white/10 bg-white/[0.04] p-3 text-sm"
                >
                  <div className="flex items-center justify-between gap-2">
                    <p className="font-semibold">{formatCurrency(item.amount)}</p>
                    <p className="text-[10px] text-slate-400">
                      {new Date(item.createdAt).toLocaleString()}
                    </p>
                  </div>
                  <p className="mt-1 text-xs text-slate-400">
                    {item.fromUser.name} ({formatTransferRole(item.fromUser.role)}) → {item.toUser.name} (
                    {formatTransferRole(item.toUser.role)})
                  </p>
                  {item.note ? <p className="mt-1 text-[10px] text-slate-500">{item.note}</p> : null}
                </div>
              ))
            )}
          </div>
        </section>
      </div>
    </AppShell>
  );
}
