"use client";

import { useEffect, useMemo, useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import toast from "react-hot-toast";
import { useRouter } from "next/navigation";
import { ArrowLeft, Phone, UserRound } from "lucide-react";
import { AppShell } from "@/src/components/layout/AppShell";
import { Button } from "@/src/components/common/Button";
import { Input } from "@/src/components/common/Input";
import { OtpVerificationStep } from "@/src/components/auth/OtpVerificationStep";
import { sendChangePhoneOtpApi, verifyChangePhoneOtpApi } from "@/src/api/otp.api";
import { useAuthStore } from "@/src/store/useAuthStore";
import { getSafeApiErrorMessage } from "@/src/lib/security/safeError";

const editProfileSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters"),
  phone: z.string().regex(/^[6-9]\d{9}$/, "Enter a valid 10 digit phone number"),
});

type EditProfileValues = z.infer<typeof editProfileSchema>;

export default function ProfileEditPage() {
  const router = useRouter();
  const user = useAuthStore((state) => state.user);
  const updateUser = useAuthStore((state) => state.updateUser);
  const [isSaving, setIsSaving] = useState(false);
  const [phoneOtpStep, setPhoneOtpStep] = useState(false);
  const [pendingPhone, setPendingPhone] = useState("");

  const defaults = useMemo<EditProfileValues>(
    () => ({
      name: user?.name ?? "",
      phone: user?.phone ?? "",
    }),
    [user?.name, user?.phone],
  );

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isDirty },
  } = useForm<EditProfileValues>({
    defaultValues: defaults,
    resolver: zodResolver(editProfileSchema),
    mode: "onTouched",
  });

  useEffect(() => {
    reset(defaults);
  }, [defaults, reset]);

  const submit = handleSubmit(async (values) => {
    const phoneChanged = values.phone !== (user?.phone ?? "");

    if (phoneChanged) {
      setIsSaving(true);
      try {
        await sendChangePhoneOtpApi(values.phone);
        setPendingPhone(values.phone);
        setPhoneOtpStep(true);
        toast.success("OTP sent to your new phone number");
      } catch (error) {
        toast.error(getSafeApiErrorMessage(error));
      } finally {
        setIsSaving(false);
      }
      return;
    }

    updateUser({ name: values.name });
    toast.success("Profile updated");
    router.back();
  });

  const verifyPhoneChange = async (otp: string) => {
    setIsSaving(true);
    try {
      const updatedUser = await verifyChangePhoneOtpApi(pendingPhone, otp);
      updateUser(updatedUser);
      toast.success("Phone number updated");
      setPhoneOtpStep(false);
      router.back();
    } catch (error) {
      toast.error(getSafeApiErrorMessage(error));
      throw error;
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <AppShell>
      <div className="space-y-5">
        <div className="flex items-center gap-3">
          <Button type="button" variant="ghost" className="rounded-xl" icon={<ArrowLeft size={18} />} onClick={() => router.back()}>
            Back
          </Button>
          <div className="min-w-0">
            <h1 className="truncate text-2xl font-black text-slate-950 dark:text-white">Edit Profile</h1>
            <p className="mt-1 text-sm text-slate-400">Update your name or phone number.</p>
          </div>
        </div>

        <section className="glass-card rounded-2xl p-4">
          {phoneOtpStep ? (
            <OtpVerificationStep
              phoneLabel={pendingPhone}
              isLoading={isSaving}
              onVerify={verifyPhoneChange}
              onResend={async () => {
                await sendChangePhoneOtpApi(pendingPhone);
              }}
            />
          ) : (
            <form className="flex flex-col gap-4" onSubmit={submit}>
              <Input label="Name" leftIcon={<UserRound size={16} />} error={errors.name?.message} {...register("name")} />
              <Input label="Phone" inputMode="numeric" leftIcon={<Phone size={16} />} error={errors.phone?.message} {...register("phone")} />

              <div className="grid grid-cols-2 gap-2 pt-1">
                <Button type="button" variant="secondary" className="rounded-xl" onClick={() => router.back()}>
                  Cancel
                </Button>
                <Button type="submit" className="rounded-xl" isLoading={isSaving} disabled={!isDirty}>
                  Save
                </Button>
              </div>
            </form>
          )}
        </section>
      </div>
    </AppShell>
  );
}
