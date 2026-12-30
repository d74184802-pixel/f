"use client";

import { useEffect, useRef, useState } from "react";
import {
  watchTimedColor,
  type TimedFeedOrderEvent,
  type TimedPublishedResultEvent,
} from "@/src/services/timedColorSync";
import toast from "react-hot-toast";
import { api, getApiErrorMessage } from "@/src/api/axios";
import { AppShell } from "@/src/components/layout/AppShell";
import { EveryoneOrdersTable } from "./orders/EveryoneOrdersTable";
import type { GameOrderRow } from "@/src/types/gameOrders.types";
import { PeriodHeader } from "./PeriodHeader";
import { NumberGrid } from "./NumberGrid";
import { ColorButton } from "./ColorButton";
import { BetModal } from "./BetModal";
import { useAuthStore } from "@/src/store/useAuthStore";
import type {
  ColorChoice,
  NumberChoice,
  GameRound,
} from "@/src/types/game.types";

interface Order {
  id: string;
  amount: number;
  color: string | null;
  number: number | null;
  status: string;
  winAmount?: number;
  createdAt?: string;
}
interface Snapshot {
  paused: boolean;
  manual: boolean;
  round: GameRound;
  now: number;
  balance: number;
  orders: Order[];
  everyone: (Order & { user: string; isMe: boolean })[];
  results: { id: string; resultNumber: number; resultColor: string }[];
}
type Ticket = {
  roundId: string;
  requestId: string;
  choice: ColorChoice | NumberChoice;
};

export function TimedColorScreen({ game }: { game: "PARITY" | "SAPRE" }) {
  const url = "/api/timed-games/" + game;
  const [state, setState] = useState<Snapshot>();
  const [now, setNow] = useState(0);
  const [error, setError] = useState("");
  const [ticket, setTicket] = useState<Ticket>();
  const [amount, setAmount] = useState(10);
  const [busy, setBusy] = useState(false);
  const [mine, setMine] = useState(false);
  const [revision, setRevision] = useState(0);
  const offset = useRef(0);
  useEffect(() => {
    const controller = new AbortController();
    async function sync() {
      try {
        const { data } = await api.get<Snapshot>(url, {
          signal: controller.signal,
        });
        if (controller.signal.aborted) return;
        offset.current = data.now - Date.now();
        setNow(data.now);
        setState(data);
        setTicket((old) => (!data.paused && old?.roundId === data.round.id ? old : undefined));
        useAuthStore.getState().applyBalanceFromBackend(data.balance);
        setError("");
      } catch (err) {
        if (!controller.signal.aborted) setError(getApiErrorMessage(err));
      }
    }
    const handleLiveResult = (event: TimedPublishedResultEvent) => {
      if (controller.signal.aborted) return;
      setState((prev) => {
        if (!prev) return prev;
        const nextItem = {
          id: event.roundId,
          resultNumber: event.resultNumber,
          resultColor: event.resultColor,
        };
        const rest = prev.results.filter((r) => r.id !== nextItem.id);
        return {
          ...prev,
          results: [nextItem, ...rest].slice(0, 50),
        };
      });
    };
    const handleLiveOrder = (event: TimedFeedOrderEvent) => {
      if (controller.signal.aborted) return;
      setState((prev) => {
        if (!prev || prev.round.id !== event.roundId) return prev;
        if (prev.everyone.some((item) => item.id === event.id)) return prev;

        const nextOrder: Snapshot["everyone"][number] = {
          id: event.id,
          amount: event.amount,
          color: event.color,
          number: event.number,
          status: event.status,
          user: event.user,
          isMe: false,
          createdAt: event.createdAt,
        };
        // Keep real user orders prioritized first; prepend live entries right after them.
        const real = prev.everyone.filter((item) => !item.id.startsWith("ord-"));
        const feed = prev.everyone.filter((item) => item.id.startsWith("ord-"));
        return {
          ...prev,
          everyone: [...real, nextOrder, ...feed].slice(0, 200),
        };
      });
    };
    const stop = watchTimedColor(game, sync, 3000, {
      onResult: handleLiveResult,
      onOrder: handleLiveOrder,
    });
    const clock = setInterval(() => setNow(Date.now() + offset.current), 250);
    return () => {
      controller.abort();
      stop();
      clearInterval(clock);
    };
  }, [url, revision, game]);
  const seconds = state
    ? Math.max(0, Math.ceil((Date.parse(state.round.endsAt) - now) / 1000))
    : 0;
  const locked = seconds <= 5 || Boolean(error || state?.paused);
  function select(choice: Ticket["choice"]) {
    if (state && !locked)
      setTicket({
        choice,
        requestId: crypto.randomUUID(),
        roundId: state.round.id,
      });
  }
  async function confirm(stake: number) {
    if (!ticket || busy || locked) return;
    setBusy(true);
    try {
      await api.post(url + "/bets", {
        ...ticket,
        amount: stake,
        choice:
          typeof ticket.choice === "string"
            ? ticket.choice.toUpperCase()
            : ticket.choice,
      });
      toast.success("Bet placed");
      setTicket(undefined);
      setMine(true);
    } catch (err) {
      toast.error(getApiErrorMessage(err));
    } finally {
      setBusy(false);
      setRevision((n) => n + 1);
    }
  }
  const color = typeof ticket?.choice === "string" ? ticket.choice : null;
  const number = typeof ticket?.choice === "number" ? ticket.choice : null;
  const orders = (mine ? state?.orders : state?.everyone) ?? [];
  const roundId = state?.round.id ?? "";
  const publicRows: GameOrderRow[] = (state?.everyone ?? []).map((o) => ({
    id: o.id,
    period: roundId,
    user: o.user,
    isMe: o.isMe,
    point: o.amount,
    createdAt: o.createdAt,
    select: o.color?.[0] ?? String(o.number),
    selectTone: o.color
      ? (o.color.toLowerCase() as ColorChoice)
      : o.number === 0 || o.number === 5
        ? "violet"
        : Number(o.number) % 2
          ? "green"
          : "red",
  }));
  const visibleRows = publicRows;
  return (
    <AppShell reserveTabSpace>
      <section className="glass-card timed-color-card w-full min-w-0 shrink-0 rounded-xl">
        <h1 className="px-3 pt-3 text-lg font-bold">
          {game === "PARITY" ? "Parity" : "Sapre"}
        </h1>
        {state?.paused && <p role="status" className="px-3 text-sm text-amber-700">Betting paused. Accepted bets will still settle.</p>}
        {error && (
          <p role="alert" className="px-3 text-red-600">
            {error}
          </p>
        )}
        <PeriodHeader
          currentRound={state?.round ?? null}
          secondsLeft={seconds}
          isLocked={locked}
        />
        <section className="flex gap-2 p-3">
          {(["green", "violet", "red"] as const).map((c) => (
            <ColorButton
              key={c}
              color={c}
              isSelected={c === color}
              disabled={locked || busy}
              onSelect={select}
            />
          ))}
        </section>
        <NumberGrid
          selectedNumber={number}
          disabled={locked || busy}
          onSelect={select}
        />
        <section className="border-y p-3">
          <h2 className="font-semibold">Latest records</h2>
          <div className="flex gap-2 overflow-x-auto py-2">
            {state?.results.map((r) => (
              <span
                key={r.id}
                title={r.id}
                className={
                  "grid size-9 shrink-0 place-items-center rounded-full font-bold text-white " +
                  ({
                    RED: "bg-red-600",
                    GREEN: "bg-green-600",
                    VIOLET: "bg-violet-600",
                  }[r.resultColor] ?? "bg-slate-600")
                }
              >
                {r.resultNumber}
              </span>
            ))}
            {state && !state.results.length && "Waiting for the first result"}
          </div>
        </section>
        <div className="flex border-b border-slate-200 dark:border-white/10">
          {["Everyone’s Order", "My Order"].map((label, i) => (
            <button
              key={label}
              className={
                "min-w-0 flex-1 border-b-2 px-1 py-3 text-sm font-semibold " +
                (mine === Boolean(i) ? "border-emerald-600 text-emerald-700" : "border-transparent")
              }
              onClick={() => setMine(Boolean(i))}
            >
              {label}
            </button>
          ))}
        </div>
        {/* {!mine && showPreview && <p className="px-3 py-2 text-xs text-slate-500">Sample orders · waiting for the first bet</p>} */}
        {!mine && (
          <div className="max-h-[min(24rem,48dvh)] overflow-y-auto overscroll-contain">
            <EveryoneOrdersTable
              rows={visibleRows}
              variant="light"
              isLoading={!state && !error}
              emptyMessage="No orders for this round yet."
            />
          </div>
        )}
        {mine && orders.length > 0 && (
          <ul className="px-3 pb-2">
            {orders.map((o) => (
              <li
                key={o.id}
                className="grid grid-cols-[1fr_1fr_1.5fr] items-center gap-2 border-b py-3 text-sm tabular-nums [overflow-wrap:anywhere] last:border-0"
              >
                <span>{o.color ?? o.number}</span>
                <span>₹{o.amount}</span>
                <span className="text-right">
                  {o.status}
                  {o.winAmount ? " +₹" + o.winAmount : ""}
                </span>
              </li>
            ))}
          </ul>
        )}
        {mine && !orders.length && (
          <p className="p-3 text-center text-sm">
            {state ? "No orders yet" : "Loading round…"}
          </p>
        )}
      </section>
      <BetModal
        isOpen={Boolean(ticket)}
        betType={ticket ? (color ? "color" : "number") : null}
        selectedColor={color}
        selectedNumber={number}
        defaultAmount={amount}
        balance={state?.balance ?? 0}
        isLocked={locked}
        isLoading={busy}
        onAmountChange={setAmount}
        onClose={() => setTicket(undefined)}
        onConfirm={confirm}
      />
    </AppShell>
  );
}
