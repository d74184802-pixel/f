"use client";

import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import clsx from "clsx";
import { IndianRupee, Phone, Plus, Power, Smartphone, UserRound } from "lucide-react";
import { AdminShell } from "@/src/components/admin/AdminShell";
import { Button } from "@/src/components/common/Button";
import { Input } from "@/src/components/common/Input";
import { Skeleton } from "@/src/components/common/Skeleton";
import { useSocket } from "@/src/hooks/useSocket";
import { useAgentStore } from "@/src/store/useAgentStore";
import { formatCurrency } from "@/src/utils/formatCurrency";
import { adminCreateAgentSchema } from "@/src/utils/validators";

type CreateAgentErrors = Partial<Record<"name" | "phone" | "upiId" | "currentBalance", string>>;

export default function AdminAgentsPage() {
  useSocket();
  const adminAgents = useAgentStore((state) => state.adminAgents);
  const isAdminAgentsLoading = useAgentStore((state) => state.isAdminAgentsLoading);
  const isCreatingAdminAgent = useAgentStore((state) => state.isCreatingAdminAgent);
  const toggleAgentId = useAgentStore((state) => state.toggleAgentId);
  const fetchAdminAgents = useAgentStore((state) => state.fetchAdminAgents);
  const createAdminAgent = useAgentStore((state) => state.createAdminAgent);
  const toggleAdminAgent = useAgentStore((state) => state.toggleAdminAgent);

  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [upiId, setUpiId] = useState("");
  const [currentBalance, setCurrentBalance] = useState("0");
  const [isActive, setIsActive] = useState(true);
  const [errors, setErrors] = useState<CreateAgentErrors>({});

  useEffect(() => {
    void fetchAdminAgents().catch((error) => {
      toast.error(error instanceof Error ? error.message : "Failed to load agents");
    });
  }, [fetchAdminAgents]);

  const resetForm = (): void => {
    setName("");
    setPhone("");
    setUpiId("");
    setCurrentBalance("0");
    setIsActive(true);
    setErrors({});
  };

  const submit = async (event: React.FormEvent<HTMLFormElement>): Promise<void> => {
    event.preventDefault();

    const parsed = adminCreateAgentSchema.safeParse({
      name,
      phone,
      upiId,
      currentBalance,
      isActive,
    });

    if (!parsed.success) {
      const nextErrors: CreateAgentErrors = {};
      parsed.error.issues.forEach((issue) => {
        const field = issue.path[0];
        if (field === "name" || field === "phone" || field === "upiId" || field === "currentBalance") {
          nextErrors[field] = issue.message;
        }
      });
      setErrors(nextErrors);
      return;
    }

    try {
      await createAdminAgent(parsed.data);
      toast.success("Agent created");
      resetForm();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Failed to create agent");
    }
  };

  const toggleAgent = async (agentId: string, nextActive: boolean): Promise<void> => {
    try {
      await toggleAdminAgent(agentId, nextActive);
      toast.success(nextActive ? "Agent activated" : "Agent deactivated");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Failed to update agent");
    }
  };

  return (
    <AdminShell title="Agents">
      <div className="space-y-4">
        <form onSubmit={submit} className="glass-card space-y-3 rounded-xl p-4">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-black">Create Agent</h2>
            <span className={clsx("rounded-full px-2 py-1 text-[10px] font-black", isActive ? "bg-emerald-400/15 text-emerald-200" : "bg-red-400/15 text-red-200")}>
              {isActive ? "Active" : "Inactive"}
            </span>
          </div>

          <Input label="Name" value={name} leftIcon={<UserRound size={16} />} error={errors.name} onChange={(event) => setName(event.target.value)} />
          <Input label="Phone" value={phone} inputMode="numeric" leftIcon={<Phone size={16} />} error={errors.phone} onChange={(event) => setPhone(event.target.value)} />
          <Input label="UPI ID" value={upiId} leftIcon={<Smartphone size={16} />} error={errors.upiId} onChange={(event) => setUpiId(event.target.value)} />
          <Input
            label="Current Balance"
            value={currentBalance}
            type="number"
            min={0}
            leftIcon={<IndianRupee size={16} />}
            error={errors.currentBalance}
            onChange={(event) => setCurrentBalance(event.target.value)}
          />

          <label className="flex items-center justify-between rounded-xl border border-white/10 bg-white/[0.04] p-3 text-sm font-semibold">
            Active agent
            <input
              type="checkbox"
              checked={isActive}
              className="h-5 w-5 accent-emerald-400"
              onChange={(event) => setIsActive(event.target.checked)}
            />
          </label>

          <Button type="submit" className="w-full" icon={<Plus size={16} />} isLoading={isCreatingAdminAgent}>
            Create Agent
          </Button>
        </form>

        <section className="space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-black">Agents</h2>
            <span className="rounded-full bg-white/10 px-2 py-1 text-[10px] font-black text-slate-300">
              {adminAgents.length} total
            </span>
          </div>

          {isAdminAgentsLoading ? (
            <div className="space-y-2">
              <Skeleton className="h-24" />
              <Skeleton className="h-24" />
              <Skeleton className="h-24" />
            </div>
          ) : adminAgents.length === 0 ? (
            <p className="rounded-xl border border-dashed border-white/10 p-5 text-center text-sm text-slate-400">
              No agents created yet.
            </p>
          ) : (
            <div className="space-y-2">
              {adminAgents.map((agent) => (
                <div key={agent.id} className="glass-card rounded-xl p-3">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="truncate text-sm font-black">{agent.name}</p>
                      <p className="mt-1 text-xs text-slate-400">{agent.phone}</p>
                    </div>
                    <span className="flex shrink-0 items-center gap-1 text-[10px] font-bold uppercase text-slate-400">
                      <span className={clsx("h-2 w-2 rounded-full", agent.isOnline ? "bg-emerald-400" : "bg-red-400")} />
                      {agent.isOnline ? "Active" : "Inactive"}
                    </span>
                  </div>

                  <div className="mt-3 grid grid-cols-[1fr_auto] gap-3">
                    <div className="min-w-0 text-xs text-slate-400">
                      <p className="break-all">UPI: {agent.upiId}</p>
                      <p className="mt-1 font-bold text-slate-200">Balance: {formatCurrency(agent.currentBalance)}</p>
                      <p className="mt-1 text-[10px] uppercase tracking-wide text-slate-500">
                        Account {agent.isActive ? "enabled" : "disabled"}
                      </p>
                    </div>
                    <Button
                      type="button"
                      size="sm"
                      variant={agent.isActive ? "secondary" : "primary"}
                      className={agent.isActive ? "border-red-400/30 text-red-200" : undefined}
                      icon={<Power size={14} />}
                      isLoading={toggleAgentId === agent.id}
                      onClick={() => void toggleAgent(agent.id, !agent.isActive)}
                    >
                      {agent.isActive ? "Disable" : "Enable"}
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </AdminShell>
  );
}
