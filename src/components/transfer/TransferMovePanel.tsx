"use client";

import { useCallback, useEffect, useState } from "react";
import toast from "react-hot-toast";
import { ArrowLeftRight, Search, User } from "lucide-react";
import { Button } from "@/src/components/common/Button";
import { Input } from "@/src/components/common/Input";
import { Loader } from "@/src/components/common/Loader";
import {
  createTransferApi,
  formatTransferRole,
  getTransferHistoryApi,
  lookupTransferRecipientApi,
} from "@/src/api/transfer.api";
import { useAuthStore } from "@/src/store/useAuthStore";
import { formatCurrency } from "@/src/utils/formatCurrency";
import type { TransferRecord, TransferUser } from "@/src/types/transfer.types";

export function TransferMovePanel() {
  const authUser = useAuthStore((state) => state.user);
  const refreshUser = useAuthStore((state) => state.refreshUser);

  const [history, setHistory] = useState<TransferRecord[]>([]);
  const [toUserIdInput, setToUserIdInput] = useState("");
  const [recipient, setRecipient] = useState<TransferUser | null>(null);
  const [recipientError, setRecipientError] = useState<string | null>(null);
  const [amount, setAmount] = useState("");
  const [note, setNote] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [isLookingUp, setIsLookingUp] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const loadHistory = useCallback(async () => {
    setIsLoading(true);
    try {
      const historyResponse = await getTransferHistoryApi({ page: 1, limit: 20 });
      setHistory(historyResponse.transfers);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Failed to load transfers");
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadHistory();
  }, [loadHistory]);

  const lookupRecipient = async (): Promise<void> => {
    const trimmedId = toUserIdInput.trim();

    if (!trimmedId) {
      setRecipient(null);
      setRecipientError("Enter a recipient user ID");
      return;
    }

    if (authUser && trimmedId === authUser.id) {
      setRecipient(null);
      setRecipientError("Cannot transfer to your own account");
      return;
    }

    setIsLookingUp(true);
    setRecipientError(null);

    try {
      const { user } = await lookupTransferRecipientApi(trimmedId);
      setRecipient(user);
      setToUserIdInput(user.id);
      toast.success(`Recipient: ${user.name}`);
    } catch (error) {
      setRecipient(null);
      setRecipientError(error instanceof Error ? error.message : "Recipient not found");
    } finally {
      setIsLookingUp(false);
    }
  };

  const submitTransfer = async (): Promise<void> => {
    if (!authUser?.id) {
      toast.error("Please log in again");
      return;
    }

    const trimmedId = toUserIdInput.trim();
    const parsedAmount = Number(amount);

    if (!trimmedId) {
      toast.error("Enter recipient user ID");
      return;
    }

    if (!recipient || recipient.id !== trimmedId) {
      toast.error("Find and confirm the recipient first");
      return;
    }

    if (!Number.isFinite(parsedAmount) || parsedAmount <= 0) {
      toast.error("Enter a valid amount");
      return;
    }

    setIsSubmitting(true);
    try {
      await createTransferApi({
        fromUserId: authUser.id,
        toUserId: trimmedId,
        amount: parsedAmount,
        note: note.trim() || undefined,
      });
      toast.success("Transfer completed");
      setAmount("");
      setNote("");
      setToUserIdInput("");
      setRecipient(null);
      setRecipientError(null);
      await Promise.all([loadHistory(), refreshUser()]);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Transfer failed");
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isLoading && !authUser) {
    return (
      <div className="flex justify-center py-12">
        <Loader />
      </div>
    );
  }

  if (!authUser) {
    return null;
  }

  return (
    <div className="space-y-3">
      <section className="glass-card space-y-3 rounded-xl p-4">
        <div className="rounded-xl border border-emerald-400/25 bg-emerald-400/10 p-3">
          <p className="text-xs font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-300">
            From account
          </p>
          <div className="mt-2 flex items-start gap-3">
            <span className="grid h-10 w-10 place-items-center rounded-full bg-emerald-500/20 text-emerald-600 dark:text-emerald-300">
              <User size={18} />
            </span>
            <div className="min-w-0 flex-1">
              <p className="font-semibold text-slate-950 dark:text-white">{authUser.name}</p>
              <p className="mt-0.5 truncate text-xs text-slate-500 dark:text-slate-400">
                ID: {authUser.id}
              </p>
              <p className="mt-1 text-sm font-bold text-emerald-600 dark:text-emerald-300">
                Balance: {formatCurrency(authUser.balance)}
              </p>
            </div>
          </div>
        </div>

        <div className="space-y-2">
          <Input
            label="To account (user ID)"
            value={toUserIdInput}
            onChange={(event) => {
              setToUserIdInput(event.target.value);
              setRecipient(null);
              setRecipientError(null);
            }}
            onBlur={() => {
              if (toUserIdInput.trim()) {
                void lookupRecipient();
              }
            }}
            placeholder="Paste recipient user ID"
            error={recipientError ?? undefined}
            helperText="Enter the user ID, then tap Find recipient"
          />
          <Button
            type="button"
            variant="secondary"
            className="w-full"
            icon={<Search size={18} />}
            isLoading={isLookingUp}
            onClick={() => void lookupRecipient()}
          >
            Find recipient
          </Button>
        </div>

        {recipient ? (
          <div className="rounded-xl border border-white/10 bg-white/[0.04] p-3 text-sm">
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Recipient
            </p>
            <p className="mt-1 font-semibold text-slate-950 dark:text-white">{recipient.name}</p>
            <p className="text-xs text-slate-500">
              {formatTransferRole(recipient.role)} · {recipient.phone}
            </p>
          </div>
        ) : null}

        <Input
          label="Amount"
          type="number"
          inputMode="decimal"
          min={1}
          value={amount}
          onChange={(event) => setAmount(event.target.value)}
          placeholder="Enter amount"
          disabled={!recipient}
        />

        <Input
          label="Note (optional)"
          value={note}
          onChange={(event) => setNote(event.target.value)}
          disabled={!recipient}
        />

        <Button
          type="button"
          size="lg"
          className="w-full"
          icon={<ArrowLeftRight size={18} />}
          isLoading={isSubmitting}
          disabled={!recipient || !amount}
          onClick={() => void submitTransfer()}
        >
          Transfer now
        </Button>
      </section>

      <section className="glass-card rounded-xl p-4">
        <h2 className="mb-3 text-base font-bold">Recent transfers</h2>
        {isLoading ? (
          <div className="flex justify-center py-6">
            <Loader />
          </div>
        ) : history.length === 0 ? (
          <p className="text-xs text-slate-400">No transfers yet.</p>
        ) : (
          <div className="space-y-2">
            {history.map((item) => (
              <div key={item.id} className="rounded-lg border border-white/10 bg-white/[0.04] p-3 text-sm">
                <div className="flex items-center justify-between gap-2">
                  <p className="font-semibold">{formatCurrency(item.amount)}</p>
                  <p className="text-[10px] text-slate-400">
                    {new Date(item.createdAt).toLocaleString()}
                  </p>
                </div>
                <p className="mt-1 text-xs text-slate-400">
                  {item.fromUser.name} → {item.toUser.name}
                </p>
                {item.note ? <p className="mt-1 text-[10px] text-slate-500">{item.note}</p> : null}
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
