"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import clsx from "clsx";
import toast from "react-hot-toast";
import { ArrowLeftRight, Info } from "lucide-react";
import { Button } from "@/src/components/common/Button";
import { Loader } from "@/src/components/common/Loader";
import {
  formatTransferRole,
  getAdminTransferRulesApi,
  rulesFromMatrix,
  updateAdminTransferRulesApi,
} from "@/src/api/transfer.api";
import type { TransferMatrixGroup, TransferRole } from "@/src/types/transfer.types";

const ROLES: TransferRole[] = ["USER", "ADMIN", "Agent"];
const PERFORMER_TABS: TransferRole[] = ["Agent", "ADMIN", "USER"];

type AgentPreset = "user-to-user" | "user-to-any" | "all" | "none";

const PERFORMER_HELP: Record<TransferRole, string> = {
  Agent:
    "When an Agent is logged in, these rules control whose balance they can debit (From) and credit (To). Example: User → User lets an Agent move money between player wallets.",
  ADMIN: "When an Admin is logged in, choose which account types they may transfer between.",
  USER: "Normal players usually cannot transfer. Keep all OFF unless you want users to move balances themselves.",
};

const AGENT_PRESETS: { id: AgentPreset; label: string; description: string }[] = [
  {
    id: "user-to-user",
    label: "User → User",
    description: "Agent moves money between player accounts only",
  },
  {
    id: "user-to-any",
    label: "User → Anyone",
    description: "Agent can send from any user to user, agent, or admin",
  },
  {
    id: "all",
    label: "Allow all",
    description: "Every from/to combination for Agent",
  },
  {
    id: "none",
    label: "Disable all",
    description: "Agent cannot transfer",
  },
];

function cloneMatrix(matrix: TransferMatrixGroup[]): TransferMatrixGroup[] {
  return matrix.map((group) => ({
    performerRole: group.performerRole,
    combinations: group.combinations.map((combo) => ({ ...combo })),
  }));
}

function applyAgentPreset(matrix: TransferMatrixGroup[], preset: AgentPreset): TransferMatrixGroup[] {
  return matrix.map((group) => {
    if (group.performerRole !== "Agent") {
      return group;
    }

    return {
      ...group,
      combinations: group.combinations.map((combo) => {
        switch (preset) {
          case "user-to-user":
            return { ...combo, allowed: combo.fromRole === "USER" && combo.toRole === "USER" };
          case "user-to-any":
            return { ...combo, allowed: combo.fromRole === "USER" };
          case "all":
            return { ...combo, allowed: true };
          case "none":
          default:
            return { ...combo, allowed: false };
        }
      }),
    };
  });
}

function countAllowed(group: TransferMatrixGroup): number {
  return group.combinations.filter((combo) => combo.allowed).length;
}

export function TransferRulesPanel() {
  const [matrix, setMatrix] = useState<TransferMatrixGroup[]>([]);
  const [activePerformer, setActivePerformer] = useState<TransferRole>("Agent");
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);

  const loadRules = useCallback(async () => {
    setIsLoading(true);
    try {
      const data = await getAdminTransferRulesApi();
      setMatrix(cloneMatrix(data.matrix));
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Failed to load transfer rules");
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadRules();
  }, [loadRules]);

  const activeGroup = useMemo(
    () => matrix.find((group) => group.performerRole === activePerformer),
    [activePerformer, matrix],
  );

  const toggleRule = (
    performerRole: TransferRole,
    fromRole: TransferRole,
    toRole: TransferRole,
    allowed: boolean,
  ): void => {
    setMatrix((current) =>
      current.map((group) =>
        group.performerRole !== performerRole
          ? group
          : {
              ...group,
              combinations: group.combinations.map((combo) =>
                combo.fromRole === fromRole && combo.toRole === toRole ? { ...combo, allowed } : combo,
              ),
            },
      ),
    );
  };

  const applyPreset = (preset: AgentPreset): void => {
    setMatrix((current) => applyAgentPreset(current, preset));
    setActivePerformer("Agent");
    toast.success("Preset applied — tap Save to apply for all agents");
  };

  const saveRules = async (): Promise<void> => {
    setIsSaving(true);
    try {
      await updateAdminTransferRulesApi(rulesFromMatrix(matrix));
      toast.success("Transfer rules saved. Agents will see changes on next login.");
      await loadRules();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Failed to save rules");
    } finally {
      setIsSaving(false);
    }
  };

  if (isLoading) {
    return (
      <div className="flex justify-center py-10">
        <Loader />
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <section className="rounded-2xl border border-emerald-400/20 bg-emerald-400/10 p-4">
        <div className="flex items-start gap-3">
          <ArrowLeftRight className="mt-0.5 shrink-0 text-emerald-300" size={20} />
          <div>
            <h1 className="text-lg font-black text-emerald-50">Who can transfer money?</h1>
            <p className="mt-1 text-xs leading-relaxed text-emerald-100/80">
              Configure which role (logged-in user) may move balance from one account type to another. Agents
              use the Transfer screen in the app; rules here control which senders and recipients they see.
            </p>
          </div>
        </div>
      </section>

      <div className="flex flex-wrap gap-2">
        {PERFORMER_TABS.map((role) => {
          const group = matrix.find((item) => item.performerRole === role);
          const allowedCount = group ? countAllowed(group) : 0;

          return (
            <button
              key={role}
              type="button"
              onClick={() => setActivePerformer(role)}
              className={clsx(
                "rounded-xl border px-3 py-2 text-left text-xs transition",
                activePerformer === role
                  ? "border-emerald-400/50 bg-emerald-400/15 text-emerald-100"
                  : "border-white/10 bg-white/[0.04] text-slate-300 hover:border-white/20",
              )}
            >
              <span className="block font-bold">{formatTransferRole(role)}</span>
              <span className="text-[10px] text-slate-400">{allowedCount}/9 allowed</span>
            </button>
          );
        })}
      </div>

      {activePerformer === "Agent" ? (
        <section className="rounded-xl border border-white/10 bg-slate-950/50 p-3">
          <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-400">Quick setup for Agent</p>
          <div className="grid grid-cols-2 gap-2">
            {AGENT_PRESETS.map((preset) => (
              <button
                key={preset.id}
                type="button"
                onClick={() => applyPreset(preset.id)}
                className="rounded-xl border border-white/10 bg-white/[0.04] p-3 text-left transition hover:border-emerald-400/30 hover:bg-emerald-400/10"
              >
                <p className="text-sm font-bold text-white">{preset.label}</p>
                <p className="mt-1 text-[10px] leading-snug text-slate-400">{preset.description}</p>
              </button>
            ))}
          </div>
        </section>
      ) : null}

      <section className="rounded-2xl border border-white/10 bg-white/[0.04] p-4">
        <div className="mb-3 flex items-start gap-2">
          <Info size={16} className="mt-0.5 shrink-0 text-slate-400" />
          <p className="text-xs leading-relaxed text-slate-400">{PERFORMER_HELP[activePerformer]}</p>
        </div>

        {activeGroup ? (
          <>
            <p className="mb-3 text-sm font-bold text-emerald-200">
              {formatTransferRole(activePerformer)} — From account → To account
            </p>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[300px] text-left text-xs">
                <thead>
                  <tr className="text-slate-400">
                    <th className="pb-2 pr-2 font-medium">From ↓ / To →</th>
                    {ROLES.map((role) => (
                      <th key={role} className="pb-2 px-1 text-center font-medium">
                        {formatTransferRole(role)}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {ROLES.map((fromRole) => (
                    <tr key={fromRole} className="border-t border-white/5">
                      <td className="py-2.5 pr-2 font-semibold text-slate-200">{formatTransferRole(fromRole)}</td>
                      {ROLES.map((toRole) => {
                        const combo = activeGroup.combinations.find(
                          (item) => item.fromRole === fromRole && item.toRole === toRole,
                        );
                        const allowed = combo?.allowed ?? false;

                        return (
                          <td key={toRole} className="py-2 px-1 text-center">
                            <button
                              type="button"
                              aria-pressed={allowed}
                              aria-label={`${formatTransferRole(fromRole)} to ${formatTransferRole(toRole)}`}
                              onClick={() =>
                                toggleRule(activePerformer, fromRole, toRole, !allowed)
                              }
                              className={clsx(
                                "inline-flex min-h-10 min-w-10 flex-col items-center justify-center rounded-lg border px-1 text-[9px] font-bold transition",
                                allowed
                                  ? "border-emerald-400/50 bg-emerald-400/25 text-emerald-50"
                                  : "border-white/10 bg-white/5 text-slate-500",
                              )}
                            >
                              <span>{allowed ? "✓" : "—"}</span>
                              <span className="mt-0.5 font-normal opacity-80">Allow</span>
                            </button>
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="mt-3 text-[10px] text-slate-500">
              Tap a cell to allow or block that transfer path. Changes apply after you save.
            </p>
          </>
        ) : (
          <p className="text-sm text-slate-400">No rules loaded for this role.</p>
        )}
      </section>

      <Button type="button" size="lg" className="w-full" isLoading={isSaving} onClick={() => void saveRules()}>
        Save transfer rules
      </Button>
    </div>
  );
}
