"use client";

import { useEffect, useState } from "react";
import clsx from "clsx";
import toast from "react-hot-toast";
import { ListOrdered, Rocket, ShieldCheck, Sparkles } from "lucide-react";
import { AdminColorChips } from "@/src/components/admin/AdminColorChips";
import { AdminProtectionBanner } from "@/src/components/admin/AdminProtectionBanner";
import { Button } from "@/src/components/common/Button";
import { Loader } from "@/src/components/common/Loader";
import { Modal } from "@/src/components/common/Modal";
import { useAdminStore } from "@/src/store/useAdminStore";
import { formatCurrency } from "@/src/utils/formatCurrency";
import { COLOR_META, NUMBER_CHOICES } from "@/src/utils/constants";
import {
  colorsEqual,
  defaultApiColorsForNumber,
  isDualColorNumber,
  outcomeColorsFromApi,
  toggleDualColor,
  uiColorToApi,
  type ApiColor,
} from "@/src/utils/adminQueue";
import type { QueueOutcome } from "@/src/types/admin.types";

const UI_COLORS = ["red", "green", "violet"] as const;

interface QueueSlotDraft {
  number: number;
  colors: ApiColor[];
}

interface PendingUnsafeSave {
  index: number;
  draft: QueueSlotDraft;
  warning: string;
  remainingBalance?: number;
}

function draftFromOutcome(outcome: QueueOutcome): QueueSlotDraft {
  return {
    number: outcome.number,
    colors: outcomeColorsFromApi(outcome),
  };
}

function draftChanged(draft: QueueSlotDraft, outcome: QueueOutcome | null): boolean {
  if (!outcome) {
    return true;
  }

  return draft.number !== outcome.number || !colorsEqual(draft.colors, outcome.colors);
}

interface ColorPickerProps {
  number: number;
  colors: ApiColor[];
  disabled?: boolean;
  onChange: (colors: ApiColor[]) => void;
}

function ColorPicker({ number, colors, disabled, onChange }: ColorPickerProps) {
  const dual = isDualColorNumber(number);

  return (
    <div>
      <p className="text-xs text-slate-400">{dual ? "Pick colors" : "Pick color"}</p>
      <div className="mt-1.5 flex gap-2">
        {UI_COLORS.map((uiColor) => {
          const apiColor = uiColorToApi(uiColor);
          const isActive = colors.includes(apiColor);
          const meta = COLOR_META[uiColor];

          return (
            <button
              key={uiColor}
              type="button"
              disabled={disabled}
              aria-label={meta.label}
              aria-pressed={isActive}
              onClick={() => {
                if (dual) {
                  onChange(toggleDualColor(number, colors, apiColor));
                  return;
                }
                onChange([apiColor]);
              }}
              className={clsx(
                "h-10 w-10 rounded-full bg-gradient-to-br transition",
                meta.className,
                isActive ? `ring-2 ring-white ${meta.glowClassName}` : "opacity-50 hover:opacity-80",
                disabled && "cursor-not-allowed opacity-30",
              )}
            />
          );
        })}
      </div>
      <div className="mt-1.5">
        <AdminColorChips colors={colors} size="xs" />
      </div>
    </div>
  );
}

interface QueueSlotFieldsProps {
  index: number;
  draft: QueueSlotDraft;
  isEditing: boolean;
  disabled?: boolean;
  onDraftChange: (draft: QueueSlotDraft) => void;
  onSave?: () => void;
}

function QueueSlotFields({ index, draft, isEditing, disabled, onDraftChange, onSave }: QueueSlotFieldsProps) {
  const isCurrent = index === 0;

  const onNumberChange = (number: number): void => {
    onDraftChange({
      number,
      colors: defaultApiColorsForNumber(number),
    });
  };

  return (
    <div
      className={clsx(
        "rounded-xl border p-3",
        isCurrent ? "border-amber-400/30 bg-amber-400/5" : "border-white/10 bg-slate-950/50",
      )}
    >
      <p className="text-[10px] font-bold uppercase tracking-wide text-slate-500">
        {isCurrent ? "Slot 0 · current upcoming" : `Slot ${index} · up next`}
      </p>

      <label className="mt-2 block">
        <span className="text-xs text-slate-400">Number</span>
        <select
          value={draft.number}
          disabled={disabled || isEditing}
          onChange={(event) => onNumberChange(Number(event.target.value))}
          className="mt-1 w-full rounded-lg border border-white/10 bg-slate-950 px-2 py-2 text-lg font-black text-white outline-none"
        >
          {NUMBER_CHOICES.map((number) => (
            <option key={number} value={number}>
              {number}
            </option>
          ))}
        </select>
      </label>

      <div className="mt-3">
        <ColorPicker
          number={draft.number}
          colors={draft.colors}
          disabled={disabled || isEditing}
          onChange={(colors) => onDraftChange({ ...draft, colors })}
        />
      </div>

      {!isCurrent && onSave ? (
        <Button
          type="button"
          size="sm"
          variant="secondary"
          className="mt-3 w-full"
          disabled={disabled || isEditing}
          isLoading={isEditing}
          onClick={onSave}
        >
          Save slot
        </Button>
      ) : null}
    </div>
  );
}

export function AdminPredictionPanel() {
  const currentPrediction = useAdminStore((state) => state.currentPrediction);
  const nextFive = useAdminStore((state) => state.nextFive);
  const isLoading = useAdminStore((state) => state.isLoading);
  const isPublishing = useAdminStore((state) => state.isPublishing);
  const isApplyingRisk = useAdminStore((state) => state.isApplyingRisk);
  const editingIndex = useAdminStore((state) => state.editingIndex);
  const protectionMode = useAdminStore((state) => state.protectionMode);
  const error = useAdminStore((state) => state.error);
  const fetchUpcomingQueue = useAdminStore((state) => state.fetchUpcomingQueue);
  const editResult = useAdminStore((state) => state.editResult);
  const applyRiskToQueue = useAdminStore((state) => state.applyRiskToQueue);
  const publishResult = useAdminStore((state) => state.publishResult);

  const [currentDraft, setCurrentDraft] = useState<QueueSlotDraft>({ number: 0, colors: ["RED", "VIOLET"] });
  const [queueDrafts, setQueueDrafts] = useState<QueueSlotDraft[]>([]);
  const [pendingUnsafe, setPendingUnsafe] = useState<PendingUnsafeSave | null>(null);
  const [confirmSave, setConfirmSave] = useState<{ index: number; draft: QueueSlotDraft } | null>(null);

  useEffect(() => {
    if (currentPrediction) {
      setCurrentDraft(draftFromOutcome(currentPrediction));
    }
  }, [currentPrediction]);

  useEffect(() => {
    setQueueDrafts((nextFive ?? []).map(draftFromOutcome));
  }, [nextFive]);

  const performSave = async (index: number, draft: QueueSlotDraft, skipUnsafeAck = false): Promise<void> => {
    try {
      const response = await editResult({ index, number: draft.number, colors: draft.colors });

      if (
        !skipUnsafeAck &&
        response.safe === false &&
        response.warning
      ) {
        setPendingUnsafe({
          index,
          draft,
          warning: response.warning,
          remainingBalance: response.risk?.remainingBalance,
        });
        return;
      }

      toast.success(index === 0 ? "Current prediction saved" : `Queue slot ${index} saved`);
      if (response.warning) {
        toast(response.warning, { icon: "⚠️", duration: 5000 });
      }
    } catch (saveError) {
      toast.error(saveError instanceof Error ? saveError.message : "Failed to save");
    }
  };

  const saveSlot = (index: number, draft: QueueSlotDraft): void => {
    setConfirmSave({ index, draft });
  };

  const publish = async (): Promise<void> => {
    if (protectionMode) {
      toast.error("Publish disabled while protection mode is active");
      return;
    }

    try {
      if (currentPrediction && draftChanged(currentDraft, currentPrediction)) {
        await editResult({
          index: 0,
          number: currentDraft.number,
          colors: currentDraft.colors,
        });
      }
      const result = await publishResult();
      toast.success(result ? `Published No. ${result.number}` : "Result published");
    } catch (publishError) {
      toast.error(publishError instanceof Error ? publishError.message : "Publish failed");
    }
  };

  const applyRisk = async (): Promise<void> => {
    try {
      await applyRiskToQueue();
      toast.success("Safest outcome applied to queue");
    } catch (applyError) {
      toast.error(applyError instanceof Error ? applyError.message : "Apply failed");
    }
  };

  const currentHasChanges = currentPrediction ? draftChanged(currentDraft, currentPrediction) : false;
  const isBusy = isPublishing || isApplyingRisk || editingIndex !== null;

  return (
    <>
      <section className="rounded-2xl border border-white/10 bg-white/[0.04] p-4">
        <div className="mb-3 flex items-start justify-between gap-2">
          <div className="flex items-center gap-2">
            <Sparkles className="text-amber-300" size={16} />
            <h2 className="text-base font-black">Edit queue</h2>
          </div>
          <Button type="button" variant="ghost" size="sm" onClick={() => void fetchUpcomingQueue()}>
            Refresh
          </Button>
        </div>

        <AdminProtectionBanner />

        {error ? <p className="mb-3 text-sm text-red-300">{error}</p> : null}

        {!isLoading && currentPrediction ? (
          <p className="mb-3 rounded-lg border border-white/10 bg-slate-950/50 px-3 py-2 text-[11px] text-slate-400">
            Change the current or upcoming slots below, then <span className="font-semibold text-white">Publish now</span>{" "}
            to release the current upcoming result to players.
          </p>
        ) : null}

        {isLoading && !currentPrediction ? (
          <div className="flex justify-center py-10">
            <Loader />
          </div>
        ) : currentPrediction ? (
          <>
            <Button
              type="button"
              variant="secondary"
              className="mb-3 w-full"
              icon={<ShieldCheck size={16} />}
              disabled={isBusy || protectionMode}
              isLoading={isApplyingRisk}
              onClick={() => void applyRisk()}
            >
              Apply safest outcome to queue
            </Button>

            <div className="rounded-2xl border border-white/10 bg-slate-950/40 p-4">
              <p className="mb-3 text-xs font-bold uppercase tracking-wide text-slate-500">
                Edit current upcoming (index 0)
              </p>
              <QueueSlotFields
                index={0}
                draft={currentDraft}
                isEditing={editingIndex === 0}
                disabled={isBusy}
                onDraftChange={setCurrentDraft}
              />

              <div className="mt-4 grid grid-cols-2 gap-2">
                <Button
                  type="button"
                  variant="secondary"
                  disabled={isBusy || !currentHasChanges}
                  isLoading={editingIndex === 0}
                  onClick={() => saveSlot(0, currentDraft)}
                >
                  Save edit
                </Button>
                <Button
                  type="button"
                  icon={<Rocket size={16} />}
                  disabled={isBusy || protectionMode}
                  isLoading={isPublishing}
                  onClick={() => void publish()}
                >
                  Publish now
                </Button>
              </div>
              {protectionMode ? (
                <p className="mt-2 text-center text-[11px] text-red-300">
                  Publish blocked — no safe outcome available
                </p>
              ) : null}
            </div>

            <div className="mt-4">
              <div className="mb-2 flex items-center gap-2">
                <ListOrdered size={16} className="text-slate-400" />
                <p className="text-sm font-bold text-slate-200">Next in queue</p>
              </div>
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                {(nextFive ?? []).map((item, offset) => {
                  const index = offset + 1;
                  const draft = queueDrafts[offset] ?? draftFromOutcome(item);
                  const hasChanges = draftChanged(draft, item);

                  return (
                    <QueueSlotFields
                      key={`${index}-${item.number}-${outcomeColorsFromApi(item).join("-")}`}
                      index={index}
                      draft={draft}
                      isEditing={editingIndex === index}
                      disabled={isBusy}
                      onDraftChange={(nextDraft) => {
                        setQueueDrafts((current) => {
                          const copy = [...current];
                          copy[offset] = nextDraft;
                          return copy;
                        });
                      }}
                      onSave={hasChanges ? () => saveSlot(index, draft) : undefined}
                    />
                  );
                })}
              </div>
            </div>
          </>
        ) : null}
      </section>

      <Modal
        isOpen={confirmSave !== null}
        title="Save queue slot?"
        onClose={() => setConfirmSave(null)}
      >
        {confirmSave ? (
          <div className="space-y-4">
            <p className="flex flex-wrap items-center gap-2 text-sm text-slate-300">
              Update slot {confirmSave.index} to{" "}
              <span className="font-black text-white">{confirmSave.draft.number}</span>
              <AdminColorChips colors={confirmSave.draft.colors} />
            </p>
            <div className="flex gap-2">
              <Button type="button" variant="ghost" className="flex-1" onClick={() => setConfirmSave(null)}>
                Cancel
              </Button>
              <Button
                type="button"
                className="flex-1"
                onClick={() => {
                  const payload = confirmSave;
                  setConfirmSave(null);
                  void performSave(payload.index, payload.draft);
                }}
              >
                Save
              </Button>
            </div>
          </div>
        ) : null}
      </Modal>

      <Modal
        isOpen={pendingUnsafe !== null}
        title="Unsafe outcome"
        onClose={() => setPendingUnsafe(null)}
      >
        {pendingUnsafe ? (
          <div className="space-y-4">
            <p className="text-sm text-amber-200">{pendingUnsafe.warning}</p>
            {typeof pendingUnsafe.remainingBalance === "number" ? (
              <p className="text-xs text-slate-400">
                Remaining balance:{" "}
                <span className="font-bold text-red-300">
                  {formatCurrency(pendingUnsafe.remainingBalance)}
                </span>
              </p>
            ) : null}
            <p className="text-xs text-slate-500">Outcome was saved. Acknowledge to continue.</p>
            <Button type="button" className="w-full" onClick={() => setPendingUnsafe(null)}>
              I understand
            </Button>
          </div>
        ) : null}
      </Modal>
    </>
  );
}
