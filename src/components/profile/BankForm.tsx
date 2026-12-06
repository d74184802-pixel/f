"use client";

import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import toast from "react-hot-toast";
import { Building2, Landmark, Smartphone } from "lucide-react";
import { Button } from "@/src/components/common/Button";
import { Input } from "@/src/components/common/Input";
import { saveBankDetailsApi } from "@/src/api/otp.api";
import {
  loadBankDetailsFromSession,
  saveBankDetailsToSession,
} from "@/src/lib/security/bankStorage";
import { getSafeApiErrorMessage } from "@/src/lib/security/safeError";
import {
  bankDetailsSchema,
  type BankDetailsFormValues,
} from "@/src/utils/validators";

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

    const parsed = bankDetailsSchema.safeParse(values);
    if (!parsed.success) {
      parsed.error.issues.forEach((issue) => {
        const field = issue.path[0];
        if (
          field === "accountNumber" ||
          field === "ifsc" ||
          field === "upiId"
        ) {
          setError(field, { message: issue.message });
        }
      });
      return;
    }

    setIsSaving(true);
    try {
      const accountNumber = parsed.data.accountNumber.trim();
      const ifsc = parsed.data.ifsc.trim().toUpperCase();

      await saveBankDetailsApi({
        upiId: parsed.data.upiId,
        ...(accountNumber ? { accountNumber } : {}),
        ...(ifsc ? { ifscCode: ifsc } : {}),
      });
      saveBankDetailsToSession({
        upiId: parsed.data.upiId,
        ...(accountNumber ? { accountNumber } : {}),
        ...(ifsc ? { ifsc } : {}),
      });
      toast.success("Bank details saved");
    } catch (error) {
      toast.error(getSafeApiErrorMessage(error));
      throw error;
    } finally {
      setIsSaving(false);
    }
  });

  return (
    <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
      <div className="mb-4">
        <h2 className="text-lg font-black text-slate-900">Bank Details</h2>
        <p className="mt-1 text-sm text-slate-400">
          UPI ID is required. Account number and IFSC are optional.
        </p>
      </div>

      <form className="flex flex-col gap-4" onSubmit={submit}>
        <Input
          label="Account Number (optional)"
          inputMode="numeric"
          leftIcon={<Landmark size={16} />}
          error={errors.accountNumber?.message}
          {...register("accountNumber")}
        />
        <Input
          label="IFSC (optional)"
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
          required
          {...register("upiId")}
        />
        <Button
          type="submit"
          variant="sky"
          size="lg"
          className="rounded-xl"
          isLoading={isSaving}
          disabled={isSaving}
        >
          Save Payment Details
        </Button>
      </form>
    </section>
  );
}
