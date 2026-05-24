"use client";

import { useEffect, useState } from "react";
import clsx from "clsx";
import toast from "react-hot-toast";
import { ListOrdered, Rocket, Sparkles } from "lucide-react";
import { formatQueueColors } from "@/src/api/admin.api";
import { Button } from "@/src/components/common/Button";
import { Loader } from "@/src/components/common/Loader";
import { useAdminStore } from "@/src/store/useAdminStore";
import { COLOR_META, NUMBER_CHOICES } from "@/src/utils/constants";
import {
  colorsEqual,
  defaultApiColorsForNumber,
  isDualColorNumber,
  normalizeApiColors,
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

function draftFromOutcome(outcome: QueueOutcome): QueueSlotDraft {
  return {
    number: outcome.number,
    colors: normalizeApiColors(outcome.colors),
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
      <p className="text-xs text-slate-400">{dual ? "Colors (dual number)" : "Color"}</p>
      <div className="mt-1 flex flex-wrap gap-1.5">
        {UI_COLORS.map((uiColor) => {
          const apiColor = uiColorToApi(uiColor);
          const isActive = colors.includes(apiColor);

          return (
            <button
              key={uiColor}
              type="button"
              disabled={disabled}
              onClick={() => {
                if (dual) {
                  onChange(toggleDualColor(number, colors, apiColor));
                  return;
                }
                onChange([apiColor]);
              }}
              className={clsx(
                "rounded-lg border px-3 py-2 text-xs font-bold uppercase transition",
                isActive
                  ? "border-emerald-400/50 bg-emerald-400/20 text-emerald-100"
                  : "border-white/10 bg-white/[0.04] text-slate-300 hover:border-white/20",
                (disabled) && "cursor-not-allowed opacity-40",
              )}
            >
              {COLOR_META[uiColor].label}
            </button>
          );
        })}
      </div>
      <p className="mt-1 text-[11px] text-slate-500">{formatQueueColors(colors)}</p>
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
        {isCurrent ? "Current (index 0)" : `Index ${index}`}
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
  const editingIndex = useAdminStore((state) => state.editingIndex);
  const error = useAdminStore((state) => state.error);
  const fetchUpcomingQueue = useAdminStore((state) => state.fetchUpcomingQueue);
  const editResult = useAdminStore((state) => state.editResult);
  const publishResult = useAdminStore((state) => state.publishResult);

  const [currentDraft, setCurrentDraft] = useState<QueueSlotDraft>({ number: 0, colors: ["RED", "VIOLET"] });
  const [queueDrafts, setQueueDrafts] = useState<QueueSlotDraft[]>([]);

  useEffect(() => {
    if (currentPrediction) {
      setCurrentDraft(draftFromOutcome(currentPrediction));
    }
  }, [currentPrediction]);

  useEffect(() => {
    setQueueDrafts(nextFive.map(draftFromOutcome));
  }, [nextFive]);

  const saveSlot = async (index: number, draft: QueueSlotDraft): Promise<void> => {
    try {
      await editResult({ index, number: draft.number, colors: draft.colors });
      toast.success(index === 0 ? "Current prediction saved" : `Queue slot ${index} saved`);
    } catch (saveError) {
      toast.error(saveError instanceof Error ? saveError.message : "Failed to save");
    }
  };

  const publish = async (): Promise<void> => {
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

  const currentHasChanges = currentPrediction ? draftChanged(currentDraft, currentPrediction) : false;
  const isBusy = isPublishing || editingIndex !== null;

  return (
    <section className="rounded-2xl border border-white/10 bg-white/[0.04] p-4">
      <div className="mb-4 flex items-start justify-between gap-2">
        <div className="flex items-center gap-2">
          <Sparkles className="text-amber-300" size={18} />
          <div>
            <h2 className="text-lg font-black">Prediction queue</h2>
            <p className="text-xs text-slate-400">Set number and color for current and queued results</p>
          </div>
        </div>
        <Button type="button" variant="ghost" size="sm" onClick={() => void fetchUpcomingQueue()}>
          Refresh
        </Button>
      </div>

      {error ? <p className="mb-3 text-sm text-red-300">{error}</p> : null}

      {isLoading && !currentPrediction ? (
        <div className="flex justify-center py-10">
          <Loader />
        </div>
      ) : currentPrediction ? (
        <>
          <div className="rounded-2xl border border-amber-400/30 bg-gradient-to-br from-amber-400/10 to-slate-950/60 p-4">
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
                onClick={() => void saveSlot(0, currentDraft)}
              >
                Save edit
              </Button>
              <Button
                type="button"
                icon={<Rocket size={16} />}
                disabled={isBusy}
                isLoading={isPublishing}
                onClick={() => void publish()}
              >
                Publish now
              </Button>
            </div>
          </div>

          <div className="mt-4">
            <div className="mb-2 flex items-center gap-2">
              <ListOrdered size={16} className="text-slate-400" />
              <p className="text-sm font-bold text-slate-200">Next in queue</p>
            </div>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              {nextFive.map((item, offset) => {
                const index = offset + 1;
                const draft = queueDrafts[offset] ?? draftFromOutcome(item);
                const hasChanges = draftChanged(draft, item);

                return (
                  <QueueSlotFields
                    key={`${index}-${item.number}-${item.colors.join("-")}`}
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
                    onSave={hasChanges ? () => void saveSlot(index, draft) : undefined}
                  />
                );
              })}
            </div>
          </div>
        </>
      ) : null}
    </section>
  );
}

