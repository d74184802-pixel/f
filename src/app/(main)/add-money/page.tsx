"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import toast from "react-hot-toast";
import { CreditCard, IndianRupee } from "lucide-react";
import clsx from "clsx";
import { AppShell } from "@/src/components/layout/AppShell";
import { Button } from "@/src/components/common/Button";
import { Input } from "@/src/components/common/Input";
import { routes } from "@/src/config/routes";
import { useWalletStore } from "@/src/store/useWalletStore";
import { PAYMENT_METHODS } from "@/src/utils/constants";
import { moneySchema, type MoneyFormValues } from "@/src/utils/validators";

export default function AddMoneyPage() {
  const router = useRouter();
  const addFunds = useWalletStore((state) => state.addFunds);
  const isLoading = useWalletStore((state) => state.isLoading);
  const {
    register,
    handleSubmit,
    setError,
    setValue,
    formState: { errors },
  } = useForm<MoneyFormValues>({
    defaultValues: { amount: 1000, methodId: "upi" },
  });
  const [methodId, setMethodId] = useState("upi");

  const submit = handleSubmit(async (values) => {
    const parsed = moneySchema.safeParse(values);
    if (!parsed.success) {
      parsed.error.issues.forEach((issue) => {
        const field = issue.path[0];
        if (field === "amount" || field === "methodId") {
          setError(field, { message: issue.message });
        }
      });
      return;
    }

    await addFunds(parsed.data.amount, parsed.data.methodId);
    toast.success("Money added");
    router.push(routes.wallet);
  });

  return (
    <AppShell>
      <div className="space-y-5">
        <div>
          <h1 className="text-3xl font-black">Add Money</h1>
          <p className="mt-2 text-sm text-slate-400">Top up your game wallet instantly with mock payment rails.</p>
        </div>
        <form onSubmit={submit} className="glass-card space-y-5 rounded-2xl p-4">
          <Input label="Amount" type="number" inputMode="numeric" leftIcon={<IndianRupee size={16} />} error={errors.amount?.message} {...register("amount")} />
          <div>
            <label className="mb-2 block text-sm font-medium text-slate-200">Payment Method</label>
            <div className="flex flex-col gap-3">
              {PAYMENT_METHODS.map((method) => (
                <button
                  key={method.id}
                  type="button"
                  onClick={() => {
                    setMethodId(method.id);
                    setValue("methodId", method.id, { shouldValidate: true });
                  }}
                  className={clsx(
                    "flex items-center justify-between rounded-xl border p-4 text-left transition",
                    methodId === method.id ? "border-emerald-300 bg-emerald-300/10" : "border-white/10 bg-white/[0.04]",
                  )}
                >
                  <span className="flex items-center gap-3">
                    <span className="grid h-10 w-10 place-items-center rounded-xl bg-white/10 text-emerald-300">
                      <CreditCard size={18} />
                    </span>
                    <span>
                      <span className="block font-semibold">{method.label}</span>
                      <span className="block text-sm text-slate-400">{method.detail}</span>
                    </span>
                  </span>
                  <span className="text-xs font-semibold text-slate-400">{method.feeLabel}</span>
                </button>
              ))}
            </div>
            {errors.methodId?.message ? <p className="mt-2 text-sm text-red-300">{errors.methodId.message}</p> : null}
          </div>
          <input type="hidden" {...register("methodId")} />
          <Button type="submit" size="lg" className="w-full" isLoading={isLoading}>
            Add Money
          </Button>
        </form>
      </div>
    </AppShell>
  );
}
