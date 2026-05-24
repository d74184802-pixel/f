"use client";

import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import toast from "react-hot-toast";
import { Building2, Landmark, Smartphone } from "lucide-react";
import { Button } from "@/src/components/common/Button";
import { Input } from "@/src/components/common/Input";
import { loadBankDetailsFromSession, saveBankDetailsToSession } from "@/src/lib/security/bankStorage";
import { bankDetailsSchema, type BankDetailsFormValues } from "@/src/utils/validators";

const defaultValues: BankDetailsFormValues = {
  accountNumber: "",
  ifsc: "",
  upiId: "",
};

export function BankForm() {
  const [isSaving, setIsSaving] = useState(false);
  const {
    register,
    handleSubmit,
    setError,
    reset,
    formState: { errors },
  } = useForm<BankDetailsFormValues>({ defaultValues });

  useEffect(() => {
    const saved = loadBankDetailsFromSession();
    if (saved.accountNumber || saved.ifsc || saved.upiId) {
      reset({
        accountNumber: saved.accountNumber ?? "",
        ifsc: saved.ifsc ?? "",
        upiId: saved.upiId ?? "",
      });
    }
  }, [reset]);

  const submit = handleSubmit(async (values) => {
    if (isSaving) {
      return;
    }

    const parsed = bankDetailsSchema.safeParse({ ...values, ifsc: values.ifsc.toUpperCase() });
    if (!parsed.success) {
      parsed.error.issues.forEach((issue) => {
        const field = issue.path[0];
        if (field === "accountNumber" || field === "ifsc" || field === "upiId") {
          setError(field, { message: issue.message });
        }
      });
      return;
    }

    setIsSaving(true);
    try {
      saveBankDetailsToSession({
        accountNumber: parsed.data.accountNumber,
        ifsc: parsed.data.ifsc,
        upiId: parsed.data.upiId,
      });
      toast.success("Bank details saved for this session");
    } finally {
      setIsSaving(false);
    }
  });

  return (
    <section className="glass-card rounded-2xl p-4">
      <div className="mb-4">
        <h2 className="text-lg font-black text-slate-950 dark:text-white">Bank Details</h2>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">Saved only for this browser session (not persisted long-term).</p>
      </div>
      <form className="flex flex-col gap-4" onSubmit={submit}>
        <Input
          label="Account Number"
          inputMode="numeric"
          leftIcon={<Landmark size={16} />}
          error={errors.accountNumber?.message}
          {...register("accountNumber")}
        />
        <Input
          label="IFSC"
          autoCapitalize="characters"
          leftIcon={<Building2 size={16} />}
          error={errors.ifsc?.message}
          {...register("ifsc")}
        />
        <Input
          label="UPI ID"
          inputMode="email"
          placeholder="name@upi"
          leftIcon={<Smartphone size={16} />}
          error={errors.upiId?.message}
          {...register("upiId")}
        />
        <Button type="submit" size="lg" className="rounded-xl" isLoading={isSaving} disabled={isSaving}>
          Save Bank Details
        </Button>
      </form>
    </section>
  );
}
