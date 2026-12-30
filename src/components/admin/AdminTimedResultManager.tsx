"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import clsx from "clsx";
import toast from "react-hot-toast";
import {
  Clock,
  History,
  Link2,
  ListOrdered,
  RefreshCw,
  RotateCcw,
  ShieldAlert,
  Sparkles,
  Wallet,
} from "lucide-react";
import {
  getTimedDashboardApi,
  setTimedCurrentResultApi,
  setTimedFollowQueueApi,
  setTimedQueueResultApi,
  type TimedAdminDashboard,
  type TimedPublishedResult,
  type TimedUpcomingSlot,
} from "@/src/api/timedAdmin.api";
import { AdminColorChips } from "@/src/components/admin/AdminColorChips";
import { ColorSwatch } from "@/src/components/admin/ColorSwatch";
import { Button } from "@/src/components/common/Button";
import { Loader } from "@/src/components/common/Loader";
import { Modal } from "@/src/components/common/Modal";
import { getApiErrorMessage } from "@/src/api/axios";
import {
  watchTimedColor,
  type TimedColorGame,
  type TimedPublishedResultEvent,
} from "@/src/services/timedColorSync";
import {
  apiColorToUi,
  defaultApiColorsForNumber,
  isDualColorNumber,
  uiColorToApi,
  type ApiColor,
} from "@/src/utils/adminQueue";
import { COLOR_META, NUMBER_CHOICES } from "@/src/utils/constants";
import { formatCurrency } from "@/src/utils/formatCurrency";

const UI_COLORS = ["red", "green", "violet"] as const;

const DEFAULT_NUMBER_BY_COLOR: Record<ApiColor, number> = {
  GREEN: 1,
  RED: 2,
  VIOLET: 0,
};

function colorLabelLine(colors: ApiColor[]): string {
  return colors
    .map((color) => COLOR_META[apiColorToUi(color)].label)
    .join(" + ");
}

function sourceLabel(source: TimedAdminDashboard["round"]["source"]): string {
  if (source === "ADMIN_MANUAL") return "Admin saved";
  if (source === "QUEUE_PREVIEW") return "Queue preview";
  return "Auto-calculated";
}

function chipsForEvent(event: {
  resultNumber: number;
  resultColor: string;
}): ApiColor[] {
  return defaultApiColorsForNumber(event.resultNumber);
}

interface ColorPickerProps {
  number: number | null;
  disabled?: boolean;
  onSelectColor: (color: ApiColor) => void;
}

function ColorPicker({ number, disabled, onSelectColor }: ColorPickerProps) {
  const activeColors = number !== null ? defaultApiColorsForNumber(number) : [];
  const dual = number !== null && isDualColorNumber(number);

  return (
    <div>
      <p className="text-xs text-slate-500">
        {dual ? "Winning color (dual digit)" : "Pick winning color"}
      </p>
      <div className="mt-1.5 flex gap-2">
        {UI_COLORS.map((uiColor) => {
          const apiColor = uiColorToApi(uiColor);
          const isActive = activeColors.includes(apiColor);
          const meta = COLOR_META[uiColor];

          return (
            <button
              key={uiColor}
              type="button"
              disabled={disabled}
              aria-label={`Select ${meta.label}`}
              aria-pressed={isActive}
              onClick={() => onSelectColor(apiColor)}
              className={clsx(
                "h-9 w-9 rounded-full bg-gradient-to-br transition",
                meta.className,
                isActive
                  ? `ring-2 ring-slate-900 ring-offset-1 ${meta.glowClassName}`
                  : "opacity-45 hover:opacity-80",
                disabled && "cursor-not-allowed opacity-25",
              )}
            />
          );
        })}
      </div>
      {activeColors.length > 0 ? (
        <div className="mt-1.5 flex items-center gap-1.5">
          <AdminColorChips colors={activeColors} size="xs" />
          <span className="text-[10px] font-medium text-slate-500">
            {colorLabelLine(activeColors)}
          </span>
        </div>
      ) : null}
    </div>
  );
}

interface PendingConfirm {
  kind: "current" | "queue";
  id: string;
  slot: number;
  before: number | null;
  number: number | null;
  color?: ApiColor;
  reason: string;
}

interface PendingUnsafeWarning {
  warning: string;
  remainingBalance?: number;
}

export function AdminTimedResultManager({ game }: { game: TimedColorGame }) {
  const [data, setData] = useState<TimedAdminDashboard | null>(null);
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [now, setNow] = useState(0);
  const [isSavingFollowQueue, setIsSavingFollowQueue] = useState(false);
  const [isSavingCurrent, setIsSavingCurrent] = useState(false);
  const [savingQueueId, setSavingQueueId] = useState<string | null>(null);
  const [currentNumber, setCurrentNumber] = useState<number>(0);
  const [currentReason, setCurrentReason] = useState("Admin result adjustment");
  const [queueDrafts, setQueueDrafts] = useState<Record<string, string>>({});
  const [queueReasons, setQueueReasons] = useState<Record<string, string>>({});
  const [confirmAction, setConfirmAction] = useState<PendingConfirm | null>(
    null,
  );
  const [unsafeWarning, setUnsafeWarning] =
    useState<PendingUnsafeWarning | null>(null);
  const offsetRef = useRef(0);
  const lastRoundIdRef = useRef<string | null>(null);
  const refreshRef = useRef<() => void>(() => {});
  const reload = () => refreshRef.current();

  const label = game === "PARITY" ? "Parity" : "Sapre";
  const durationLabel = game === "PARITY" ? "3 min" : "2 min";

  useEffect(() => {
    const controller = new AbortController();

    async function load() {
      try {
        const snapshot = await getTimedDashboardApi(game, controller.signal);
        if (controller.signal.aborted) return;
        offsetRef.current = snapshot.now - Date.now();
        setNow(snapshot.now);
        setData(snapshot);
        setError("");
        setIsLoading(false);

        if (lastRoundIdRef.current !== snapshot.round.id) {
          lastRoundIdRef.current = snapshot.round.id;
          if (snapshot.round.resultNumber !== null) {
            setCurrentNumber(snapshot.round.resultNumber);
          } else if (snapshot.recommendedOutcome) {
            setCurrentNumber(snapshot.recommendedOutcome.number);
          }
        }
      } catch (err) {
        if (!controller.signal.aborted) {
          setError(getApiErrorMessage(err));
          setIsLoading(false);
        }
      }
    }

    refreshRef.current = () => {
      void load();
    };

    const handleLiveResult = (event: TimedPublishedResultEvent) => {
      const liveItem: TimedPublishedResult = {
        id: event.roundId,
        resultNumber: event.resultNumber,
        resultColor: event.resultColor,
        colors: chipsForEvent(event),
        settledAt: event.settledAt,
      };
      setData((prev) => {
        if (!prev) return prev;
        const filtered = prev.recentResults.filter((r) => r.id !== liveItem.id);
        return {
          ...prev,
          lastPublished: liveItem,
          recentResults: [liveItem, ...filtered].slice(0, 20),
        };
      });
    };

    const stop = watchTimedColor(game, load, 4000, {
      onResult: handleLiveResult,
    });
    const clock = setInterval(
      () => setNow(Date.now() + offsetRef.current),
      250,
    );

    return () => {
      controller.abort();
      refreshRef.current = () => {};
      stop();
      clearInterval(clock);
    };
  }, [game]);

  const secondsLeft = data
    ? Math.max(0, Math.ceil((Date.parse(data.round.endsAt) - now) / 1000))
    : 0;
  const lockSeconds = data?.lockSeconds ?? 5;
  const isLockPhase = Boolean(data && secondsLeft <= lockSeconds);

  const selectedOutcomeRisk = useMemo(() => {
    return data?.outcomes.find((o) => o.number === currentNumber) ?? null;
  }, [data?.outcomes, currentNumber]);

  const toggleFollowQueue = async () => {
    if (!data || isSavingFollowQueue) return;
    setIsSavingFollowQueue(true);
    const nextEnabled = !data.followQueueResult;
    try {
      const res = await setTimedFollowQueueApi(game, nextEnabled);
      toast.success(res.message);
      reload();
    } catch (err) {
      toast.error(getApiErrorMessage(err));
    } finally {
      setIsSavingFollowQueue(false);
    }
  };

  const handleSelectColorForCurrent = (color: ApiColor) => {
    const matchesCurrent =
      defaultApiColorsForNumber(currentNumber).includes(color);
    if (!matchesCurrent) {
      setCurrentNumber(DEFAULT_NUMBER_BY_COLOR[color]);
    }
  };

  const requestSaveCurrent = (number: number | null) => {
    if (!data || isLockPhase) return;
    const trimmed = currentReason.trim();
    if (!trimmed) {
      toast.error("Enter a reason for the audit log (1–250 characters)");
      return;
    }
    setConfirmAction({
      kind: "current",
      id: data.round.id,
      slot: 1,
      before:
        data.round.source === "ADMIN_MANUAL" ? data.round.resultNumber : null,
      number,
      color:
        number !== null
          ? number === 0 || number === 5
            ? "VIOLET"
            : defaultApiColorsForNumber(number)[0]
          : undefined,
      reason: trimmed,
    });
  };

  const requestSaveQueue = (slot: TimedUpcomingSlot) => {
    const draftRaw =
      queueDrafts[slot.id] ??
      (slot.manual && slot.resultNumber !== null
        ? String(slot.resultNumber)
        : "");
    const number = draftRaw === "" ? null : Number(draftRaw);
    const reason =
      (queueReasons[slot.id] ?? "Scheduled queue update").trim() ||
      "Scheduled queue update";

    setConfirmAction({
      kind: "queue",
      id: slot.id,
      slot: slot.slot,
      before: slot.manual ? slot.resultNumber : null,
      number,
      color:
        number !== null
          ? number === 0 || number === 5
            ? "VIOLET"
            : defaultApiColorsForNumber(number)[0]
          : undefined,
      reason,
    });
  };

  const executeConfirm = async () => {
    if (!confirmAction) return;
    const action = confirmAction;
    setConfirmAction(null);

    if (action.kind === "current") {
      setIsSavingCurrent(true);
      try {
        const res = await setTimedCurrentResultApi(game, {
          roundId: action.id,
          number: action.number,
          color: action.color,
          expected: action.before,
          reason: action.reason,
        });
        toast.success(
          action.number === null
            ? "Current round reset to automatic"
            : `Saved result No. ${action.number} for ${action.id}`,
        );
        if (!res.safe && res.warning) {
          setUnsafeWarning({
            warning: res.warning,
            remainingBalance: res.remainingBalance,
          });
        }
        reload();
      } catch (err) {
        toast.error(getApiErrorMessage(err));
      } finally {
        setIsSavingCurrent(false);
      }
      return;
    }

    setSavingQueueId(action.id);
    try {
      await setTimedQueueResultApi(game, {
        id: action.id,
        number: action.number,
        color: action.color,
        expected: action.before,
        reason: action.reason,
      });
      toast.success(`Queue slot #${action.slot} updated`);
      setQueueDrafts((prev) => {
        const next = { ...prev };
        delete next[action.id];
        return next;
      });
      reload();
    } catch (err) {
      toast.error(getApiErrorMessage(err));
    } finally {
      setSavingQueueId(null);
    }
  };

  if (isLoading && !data) {
    return (
      <div className="flex justify-center py-12">
        <Loader />
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Upcoming Results Board (matches AdminUpcomingResultBoard) */}
      <section className="rounded-xl border border-slate-200 bg-slate-50">
        <div className="flex items-center justify-between gap-2 border-b border-slate-200 px-3 py-2">
          <div>
            <h2 className="text-sm font-bold text-slate-900">
              {label} · {durationLabel}
            </h2>
            <p className="text-[10px] text-slate-500">
              Realtime · synced across all users
            </p>
          </div>
          <div className="flex shrink-0 items-center gap-1.5">
            <Button
              type="button"
              variant={data?.followQueueResult ? "primary" : "ghost"}
              size="sm"
              icon={<Link2 size={12} />}
              disabled={!data || isSavingFollowQueue}
              onClick={() => void toggleFollowQueue()}
            >
              {data?.followQueueResult ? "Following queue" : "Follow queue"}
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              icon={<RefreshCw size={12} />}
              onClick={reload}
            >
              Refresh
            </Button>
          </div>
        </div>

        <div className="flex items-center justify-between gap-3 border-b border-slate-200 bg-white px-3 py-2">
          <div className="min-w-0">
            <p className="text-[10px] font-semibold uppercase tracking-wide text-emerald-700">
              Current period
            </p>
            <p className="truncate text-sm font-bold tabular-nums text-slate-900">
              {data?.round.id ?? "—"}
            </p>
          </div>
          <div className="flex shrink-0 items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5">
            <Clock size={14} className="text-amber-700" />
            <div className="text-right">
              <p className="text-base font-black leading-none tabular-nums text-slate-900">
                {secondsLeft}s
              </p>
              <p className="text-[9px] text-slate-500">to publish</p>
            </div>
          </div>
        </div>

        {error ? (
          <p role="alert" className="px-3 py-2 text-xs text-red-700">
            {error}
          </p>
        ) : null}

        {data ? (
          <div className="space-y-2.5 p-3">
            {data.followQueueResult ? (
              <p className="rounded-md border border-emerald-500/30 bg-emerald-500/10 px-2 py-1 text-[10px] font-semibold text-emerald-800">
                Follow Queue ON — queued results publish automatically as
                configured.
              </p>
            ) : isLockPhase ? (
              <p className="rounded-md border border-amber-500/30 bg-amber-500/10 px-2 py-1 text-[10px] font-semibold text-amber-800">
                Lock phase ({secondsLeft}s left) — betting and result editing
                are closed.
              </p>
            ) : (
              <p className="text-[10px] leading-snug text-slate-600">
                Follow Queue OFF — system calculates results based on bets and
                wallet balance. Enable Follow Queue to follow the configured
                queue.
              </p>
            )}

            {data.protectionMode ? (
              <p className="rounded-md border border-red-500/25 bg-red-500/10 px-2 py-1 text-[10px] font-semibold text-red-700">
                Protection mode active — low game wallet balance
              </p>
            ) : null}

            {data.unsettled > 0 ? (
              <p
                role="alert"
                className="rounded-md border border-amber-500/30 bg-amber-500/10 px-2 py-1 text-[10px] font-semibold text-amber-800"
              >
                Delayed settlements: {data.unsettled}. Check wallet funding and
                worker logs.
              </p>
            ) : null}

            {/* Currently Published Result */}
            <div className="rounded-xl border border-emerald-300 bg-emerald-50/70 px-3 py-2">
              <p className="text-[10px] font-bold uppercase tracking-wide text-emerald-800">
                Currently published result · live
              </p>
              {data.lastPublished ? (
                <div className="mt-1 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5">
                    <span className="text-3xl font-black leading-none tabular-nums text-slate-900">
                      {data.lastPublished.resultNumber}
                    </span>
                    <div>
                      <AdminColorChips
                        colors={data.lastPublished.colors}
                        size="sm"
                      />
                      <p className="mt-0.5 text-[10px] font-medium text-slate-600">
                        {colorLabelLine(data.lastPublished.colors)}
                      </p>
                    </div>
                  </div>
                  <div className="text-right text-[10px] text-slate-600">
                    <p className="font-bold text-slate-800">
                      {data.lastPublished.id}
                    </p>
                    {data.lastPublished.settledAt ? (
                      <p>
                        {new Date(
                          data.lastPublished.settledAt,
                        ).toLocaleTimeString()}
                      </p>
                    ) : null}
                  </div>
                </div>
              ) : (
                <p className="mt-1 text-xs text-slate-600">
                  No published results yet.
                </p>
              )}
            </div>

            {/* Slot 1 · Current Round */}
            <div>
              <p className="mb-1.5 text-[10px] font-bold uppercase tracking-wide text-amber-700">
                Slot 1 · publishes this period
              </p>
              <div className="flex items-center gap-2.5 rounded-xl border border-amber-400/40 bg-amber-400/10 px-3 py-2">
                <span className="w-8 text-center text-[9px] font-bold uppercase leading-tight text-slate-600">
                  #1
                </span>
                <span className="text-3xl font-black leading-none tabular-nums text-slate-900">
                  {data.round.resultNumber ?? "—"}
                </span>
                <div className="min-w-0">
                  {data.round.colors.length > 0 ? (
                    <AdminColorChips colors={data.round.colors} size="xs" />
                  ) : null}
                  <p className="mt-0.5 truncate text-[10px] font-medium text-slate-600">
                    {data.round.colors.length > 0
                      ? colorLabelLine(data.round.colors)
                      : "Pending draw"}
                  </p>
                  <p className="mt-0.5 truncate text-[9px] font-semibold text-amber-800">
                    {sourceLabel(data.round.source)}
                  </p>
                </div>
              </div>
            </div>

            {/* Slots 2-6 · Next in Queue */}
            {data.upcoming.length > 0 ? (
              <div>
                <p className="mb-1.5 text-[10px] font-bold uppercase tracking-wide text-slate-500">
                  Next in queue
                </p>
                <div className="flex gap-2 overflow-x-auto pb-0.5">
                  {data.upcoming.map((slot) => (
                    <div
                      key={slot.id}
                      className="flex shrink-0 items-center gap-2.5 rounded-xl border border-slate-200 bg-white px-3 py-2"
                    >
                      <span className="w-8 text-center text-[9px] font-bold uppercase leading-tight text-slate-500">
                        #{slot.slot}
                      </span>
                      <span className="text-xl font-black leading-none tabular-nums text-slate-900">
                        {slot.resultNumber ?? "—"}
                      </span>
                      <div className="min-w-0">
                        {slot.colors.length > 0 ? (
                          <AdminColorChips colors={slot.colors} size="xs" />
                        ) : null}
                        <p className="mt-0.5 truncate text-[10px] font-medium text-slate-500">
                          {slot.manual
                            ? "Queued"
                            : slot.resultNumber !== null
                              ? "Projected"
                              : "Auto"}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ) : null}
          </div>
        ) : null}
      </section>

      {/* Edit Current Round & Upcoming Queue (matches AdminPredictionPanel) */}
      {data ? (
        <section className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
          <div className="mb-3 flex items-center gap-2">
            <Sparkles className="text-amber-700" size={16} />
            <h2 className="text-base font-black text-slate-900">
              Select result &amp; edit queue
            </h2>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-4 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <p className="text-xs font-bold uppercase tracking-wide text-slate-600">
                Current round · {data.round.id}
              </p>
              <span
                className={clsx(
                  "rounded-full px-2 py-0.5 text-[10px] font-bold uppercase",
                  isLockPhase
                    ? "bg-amber-500/20 text-amber-800"
                    : "bg-emerald-500/20 text-emerald-800",
                )}
              >
                {isLockPhase ? "Locked (≤5s)" : "Editable"}
              </span>
            </div>

            <label className="block">
              <span className="text-xs text-slate-600">
                Winning number (0–9)
              </span>
              <select
                aria-label="Current round winning number"
                value={currentNumber}
                disabled={isLockPhase || isSavingCurrent}
                onChange={(e) => setCurrentNumber(Number(e.target.value))}
                className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-2 py-2 text-lg font-black text-slate-900 outline-none disabled:opacity-50"
              >
                {NUMBER_CHOICES.map((num) => (
                  <option key={num} value={num}>
                    {num} · {colorLabelLine(defaultApiColorsForNumber(num))}
                  </option>
                ))}
              </select>
            </label>

            <ColorPicker
              number={currentNumber}
              disabled={isLockPhase || isSavingCurrent}
              onSelectColor={handleSelectColorForCurrent}
            />

            {selectedOutcomeRisk ? (
              <div className="flex items-center justify-between rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs">
                <span className="text-slate-600">
                  Projected wallet:{" "}
                  <strong
                    className={
                      selectedOutcomeRisk.projectedBalance >= 0
                        ? "text-emerald-700"
                        : "text-red-700"
                    }
                  >
                    {formatCurrency(selectedOutcomeRisk.projectedBalance)}
                  </strong>
                </span>
                <span
                  className={clsx(
                    "rounded-md px-1.5 py-0.5 text-[10px] font-bold uppercase",
                    selectedOutcomeRisk.affordable
                      ? "bg-emerald-500/20 text-emerald-800"
                      : "bg-red-500/20 text-red-700",
                  )}
                >
                  {selectedOutcomeRisk.affordable ? "Safe" : "Low funds"}
                </span>
              </div>
            ) : null}

            <label className="block">
              <span className="text-xs text-slate-600">
                Audit reason (required)
              </span>
              <input
                type="text"
                maxLength={250}
                value={currentReason}
                disabled={isLockPhase || isSavingCurrent}
                onChange={(e) => setCurrentReason(e.target.value)}
                placeholder="Reason for selecting or correcting this result"
                className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900 outline-none disabled:opacity-50"
              />
            </label>

            <div className="grid grid-cols-2 gap-2">
              <Button
                type="button"
                disabled={isLockPhase || isSavingCurrent}
                isLoading={isSavingCurrent}
                onClick={() => requestSaveCurrent(currentNumber)}
              >
                Save current result
              </Button>
              <Button
                type="button"
                variant="secondary"
                icon={<RotateCcw size={14} />}
                disabled={
                  isLockPhase ||
                  isSavingCurrent ||
                  data.round.source !== "ADMIN_MANUAL"
                }
                onClick={() => requestSaveCurrent(null)}
              >
                Reset to auto
              </Button>
            </div>
            {isLockPhase ? (
              <p className="text-center text-[11px] font-medium text-amber-800">
                Editing disabled during the final {lockSeconds} seconds of the
                round.
              </p>
            ) : null}
          </div>

          {/* Upcoming Queue Slots */}
          <div className="mt-4">
            <div className="mb-2 flex items-center gap-2">
              <ListOrdered size={16} className="text-slate-600" />
              <p className="text-sm font-bold text-slate-800">
                Next in queue (slots 2–6)
              </p>
            </div>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              {data.upcoming.map((slot) => {
                const draftValue =
                  queueDrafts[slot.id] ??
                  (slot.manual && slot.resultNumber !== null
                    ? String(slot.resultNumber)
                    : "");
                const parsedNumber =
                  draftValue === "" ? null : Number(draftValue);
                const isSavingSlot = savingQueueId === slot.id;
                const reasonValue =
                  queueReasons[slot.id] ?? "Scheduled queue update";

                return (
                  <div
                    key={slot.id}
                    className="rounded-xl border border-slate-200 bg-white p-3 space-y-2.5"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-[10px] font-bold uppercase tracking-wide text-slate-500">
                        Slot #{slot.slot} · {slot.id}
                      </p>
                      <span className="text-[10px] text-slate-500">
                        {new Date(slot.startsAt).toLocaleTimeString()}
                      </span>
                    </div>

                    <select
                      aria-label={`Result for ${slot.id}`}
                      value={draftValue}
                      disabled={isSavingSlot}
                      onChange={(e) =>
                        setQueueDrafts((prev) => ({
                          ...prev,
                          [slot.id]: e.target.value,
                        }))
                      }
                      className="w-full rounded-lg border border-slate-200 bg-white px-2 py-2 text-sm font-bold text-slate-900 outline-none"
                    >
                      <option value="">
                        {game === "SAPRE" ? "Pattern default" : "Automatic"}
                      </option>
                      {NUMBER_CHOICES.map((num) => (
                        <option key={num} value={num}>
                          {num} ·{" "}
                          {colorLabelLine(defaultApiColorsForNumber(num))}
                        </option>
                      ))}
                    </select>

                    <ColorPicker
                      number={parsedNumber}
                      disabled={isSavingSlot}
                      onSelectColor={(color) => {
                        const targetNum =
                          parsedNumber !== null &&
                          defaultApiColorsForNumber(parsedNumber).includes(
                            color,
                          )
                            ? parsedNumber
                            : DEFAULT_NUMBER_BY_COLOR[color];
                        setQueueDrafts((prev) => ({
                          ...prev,
                          [slot.id]: String(targetNum),
                        }));
                      }}
                    />

                    <input
                      type="text"
                      maxLength={250}
                      aria-label={`Reason for ${slot.id}`}
                      value={reasonValue}
                      disabled={isSavingSlot}
                      onChange={(e) =>
                        setQueueReasons((prev) => ({
                          ...prev,
                          [slot.id]: e.target.value,
                        }))
                      }
                      className="w-full rounded-lg border border-slate-200 bg-white px-2 py-1.5 text-[11px] text-slate-700 outline-none"
                    />

                    <Button
                      type="button"
                      size="sm"
                      variant="secondary"
                      className="w-full"
                      disabled={isSavingSlot}
                      isLoading={isSavingSlot}
                      onClick={() => requestSaveQueue(slot)}
                    >
                      Save slot
                    </Button>
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      ) : null}

      {/* Risk & Exposure Matrix (matches AdminRiskCommandCenter) */}
      {data ? (
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-2">
            <div className="rounded-2xl border border-emerald-400/35 bg-emerald-50 p-3">
              <div className="flex items-center gap-1.5 text-emerald-800">
                <Wallet size={14} />
                <p className="text-[10px] font-bold uppercase tracking-wide">
                  House balance
                </p>
              </div>
              <p className="mt-1 text-xl font-black text-slate-900">
                {formatCurrency(data.walletBalance)}
              </p>
              <p className="text-[10px] text-emerald-800">{label} wallet</p>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-slate-50 p-3">
              <p className="text-[10px] font-bold uppercase tracking-wide text-slate-500">
                Round bets
              </p>
              <p className="mt-1 text-xl font-black text-slate-900">
                {formatCurrency(data.betTotals.totalCollected)}
              </p>
              <p className="truncate text-[10px] text-slate-500">
                {data.betTotals.totalCount} bets · {data.round.id}
              </p>
            </div>
          </div>

          <section className="rounded-2xl border border-slate-200 bg-slate-50 p-3">
            <p className="mb-2 text-sm font-black text-slate-900">
              Bet exposure
            </p>
            <div className="grid grid-cols-3 gap-2">
              {(["RED", "GREEN", "VIOLET"] as const).map((color) => (
                <div
                  key={color}
                  className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-2 py-2"
                >
                  <ColorSwatch color={apiColorToUi(color)} size="md" />
                  <p className="text-sm font-black text-slate-900">
                    {formatCurrency(data.betTotals[color])}
                  </p>
                </div>
              ))}
            </div>
            <p className="mb-1 mt-3 text-[10px] font-bold uppercase text-slate-500">
              Numbers 0–9
            </p>
            <div className="grid grid-cols-5 gap-1">
              {data.betTotals.numbers.map((amount, num) => (
                <div
                  key={num}
                  className="rounded-lg border border-slate-200 bg-white px-1 py-1.5 text-center"
                >
                  <p className="text-[10px] text-slate-500">{num}</p>
                  <p className="text-[11px] font-bold text-slate-900">
                    {formatCurrency(amount)}
                  </p>
                </div>
              ))}
            </div>
          </section>

          <section className="rounded-2xl border border-slate-200 bg-slate-50 p-3">
            <div className="mb-2 flex items-center gap-2">
              <ShieldAlert size={16} className="text-slate-600" />
              <p className="text-sm font-black text-slate-900">
                Outcome matrix (0–9)
              </p>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[520px] text-left text-xs text-slate-800">
                <thead>
                  <tr className="text-[10px] uppercase text-slate-500">
                    <th className="px-2 py-1">#</th>
                    <th className="px-2 py-1">Colors</th>
                    <th className="px-2 py-1 text-right">Payout</th>
                    <th className="px-2 py-1 text-right">Losing</th>
                    <th className="px-2 py-1 text-right">Remaining</th>
                    <th className="px-2 py-1 text-right">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {data.outcomes.map((outcome) => {
                    const isRecommended =
                      data.recommendedOutcome?.number === outcome.number;
                    return (
                      <tr
                        key={outcome.number}
                        className={clsx(
                          "border-t border-slate-200",
                          isRecommended && "bg-emerald-400/10",
                          !outcome.affordable && "bg-red-500/5",
                        )}
                      >
                        <td className="px-2 py-2 font-black text-slate-900">
                          {outcome.number}
                        </td>
                        <td className="px-2 py-2">
                          <AdminColorChips
                            colors={defaultApiColorsForNumber(outcome.number)}
                          />
                        </td>
                        <td className="px-2 py-2 text-right">
                          {formatCurrency(outcome.winningPayout)}
                        </td>
                        <td className="px-2 py-2 text-right">
                          {formatCurrency(outcome.losingBetAmount)}
                        </td>
                        <td
                          className={clsx(
                            "px-2 py-2 text-right font-semibold",
                            outcome.projectedBalance >= 0
                              ? "text-emerald-700"
                              : "text-red-700",
                          )}
                        >
                          {formatCurrency(outcome.projectedBalance)}
                        </td>
                        <td className="px-2 py-2 text-right">
                          {isRecommended ? (
                            <span className="rounded-md bg-amber-400/25 px-1.5 py-0.5 text-[10px] font-bold text-amber-800">
                              Engine
                            </span>
                          ) : null}
                          <span
                            className={clsx(
                              "ml-1 rounded-md px-1.5 py-0.5 text-[10px] font-bold uppercase",
                              outcome.affordable
                                ? "bg-emerald-500/20 text-emerald-800"
                                : "bg-red-500/20 text-red-700",
                            )}
                          >
                            {outcome.affordable ? "Safe" : "Unsafe"}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </section>

          {/* Recent Published Results */}
          <section className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
            <div className="mb-2 flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <History className="text-sky-700" size={16} />
                <h2 className="text-base font-black text-slate-900">
                  Recent published results
                </h2>
              </div>
              <button
                type="button"
                onClick={reload}
                className="text-xs font-semibold text-emerald-700"
              >
                Refresh
              </button>
            </div>
            {data.recentResults.length === 0 ? (
              <p className="text-xs text-slate-500">
                No published results yet.
              </p>
            ) : (
              <div className="max-h-56 space-y-1.5 overflow-y-auto">
                {data.recentResults.map((item) => (
                  <div
                    key={item.id}
                    className="flex items-center justify-between gap-2 rounded-lg border border-slate-200 bg-white px-2.5 py-2"
                  >
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-xs font-bold text-slate-900">
                        {item.id}
                      </p>
                      <p className="text-[10px] text-slate-500">
                        {item.settledAt
                          ? new Date(item.settledAt).toLocaleString()
                          : "—"}
                      </p>
                    </div>
                    <p className="text-lg font-black text-slate-900">
                      {item.resultNumber}
                    </p>
                    <AdminColorChips colors={item.colors} size="xs" />
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* Transparent Audit History */}
          {/* <section className="rounded-2xl border border-slate-200 bg-white p-4 text-xs text-slate-800">
            <h2 className="mb-2 text-sm font-black text-slate-900">
              Audit history
            </h2>
            {data.auditHistory.length === 0 ? (
              <p className="text-slate-500">No changes recorded.</p>
            ) : (
              <div className="max-h-56 divide-y divide-slate-200 overflow-y-auto">
                {data.auditHistory.map((entry) => (
                  <div key={entry.id} className="break-words py-2">
                    <div className="flex flex-wrap items-center justify-between gap-1">
                      <strong>
                        {entry.resource} ·{" "}
                        {String(entry.before ?? "Automatic")} →{" "}
                        {String(entry.after ?? "Automatic")}
                      </strong>
                      <span className="rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-semibold uppercase text-slate-600">
                        {entry.action === "PARITY_WALLET_OVERRIDE"
                          ? "System wallet"
                          : entry.scope ?? "Admin"}
                      </span>
                    </div>
                    {entry.reason ? (
                      <p className="mt-0.5 text-slate-600">{entry.reason}</p>
                    ) : null}
                    <small className="text-slate-500">
                      {new Date(entry.createdAt).toLocaleString()} ·{" "}
                      {entry.userId
                        ? `Admin ${entry.userId}`
                        : entry.role ?? "SYSTEM"}
                    </small>
                  </div>
                ))}
              </div>
            )}
          </section> */}
        </div>
      ) : null}

      <Modal
        isOpen={confirmAction !== null}
        title={
          confirmAction?.kind === "current"
            ? "Save current round result?"
            : "Save queue slot?"
        }
        onClose={() => setConfirmAction(null)}
      >
        {confirmAction ? (
          <div className="space-y-4">
            <div className="space-y-1 text-sm text-slate-700">
              <p>
                Round: <strong>{confirmAction.id}</strong> (Slot #
                {confirmAction.slot})
              </p>
              <p className="flex flex-wrap items-center gap-2">
                <span>
                  {confirmAction.before === null
                    ? "Auto"
                    : confirmAction.before}{" "}
                  →{" "}
                  <strong>
                    {confirmAction.number === null
                      ? "Auto / Pattern"
                      : confirmAction.number}
                  </strong>
                </span>
                {confirmAction.number !== null ? (
                  <AdminColorChips
                    colors={defaultApiColorsForNumber(confirmAction.number)}
                    size="sm"
                  />
                ) : null}
              </p>
              <p className="text-xs text-slate-500">
                Reason: {confirmAction.reason}
              </p>
            </div>
            <div className="flex gap-2">
              <Button
                type="button"
                variant="ghost"
                className="flex-1"
                onClick={() => setConfirmAction(null)}
              >
                Cancel
              </Button>
              <Button
                type="button"
                className="flex-1"
                onClick={() => void executeConfirm()}
              >
                Confirm save
              </Button>
            </div>
          </div>
        ) : null}
      </Modal>

      <Modal
        isOpen={unsafeWarning !== null}
        title="Low wallet balance warning"
        onClose={() => setUnsafeWarning(null)}
      >
        {unsafeWarning ? (
          <div className="space-y-4">
            <p className="text-sm text-amber-800">{unsafeWarning.warning}</p>
            {typeof unsafeWarning.remainingBalance === "number" ? (
              <p className="text-xs text-slate-600">
                Projected remaining balance:{" "}
                <strong className="text-red-700">
                  {formatCurrency(unsafeWarning.remainingBalance)}
                </strong>
              </p>
            ) : null}
            <Button
              type="button"
              className="w-full"
              onClick={() => setUnsafeWarning(null)}
            >
              I understand
            </Button>
          </div>
        ) : null}
      </Modal>
    </div>
  );
}
