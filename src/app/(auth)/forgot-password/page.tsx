"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useForm } from "react-hook-form";
import toast from "react-hot-toast";
import { Lock, Phone } from "lucide-react";
import { motion } from "framer-motion";
import { z } from "zod";
import { Button } from "@/src/components/common/Button";
import { Input } from "@/src/components/common/Input";
import { OtpVerificationStep } from "@/src/components/auth/OtpVerificationStep";
import { routes } from "@/src/config/routes";
import {
  resetPasswordApi,
  sendForgotPasswordOtpApi,
  verifyForgotPasswordOtpApi,
} from "@/src/api/otp.api";
import { getSafeApiErrorMessage } from "@/src/lib/security/safeError";

const phoneSchema = z.object({
  phone: z.string().regex(/^[6-9]\d{9}$/, "Enter a valid 10 digit phone number"),
});

const resetSchema = z.object({
  newPassword: z.string().min(8, "Password must be at least 8 characters"),
});

type Step = "phone" | "otp" | "reset";

export default function ForgotPasswordPage() {
  const router = useRouter();
  const [step, setStep] = useState<Step>("phone");
  const [phone, setPhone] = useState("");
  const [otpActionToken, setOtpActionToken] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const phoneForm = useForm<z.infer<typeof phoneSchema>>();
  const resetForm = useForm<z.infer<typeof resetSchema>>();

  const sendOtp = phoneForm.handleSubmit(async (values) => {
    setIsLoading(true);
    try {
      await sendForgotPasswordOtpApi(values.phone);
      setPhone(values.phone);
      setStep("otp");
      toast.success("If registered, an OTP was sent");
    } catch (error) {
      toast.error(getSafeApiErrorMessage(error));
    } finally {
      setIsLoading(false);
    }
  });

  const verifyOtp = async (otp: string) => {
    setIsLoading(true);
    try {
      const token = await verifyForgotPasswordOtpApi(phone, otp);
      setOtpActionToken(token);
      setStep("reset");
      toast.success("OTP verified");
    } catch (error) {
      toast.error(getSafeApiErrorMessage(error));
      throw error;
    } finally {
      setIsLoading(false);
    }
  };

  const resetPassword = resetForm.handleSubmit(async (values) => {
    const parsed = resetSchema.safeParse(values);
    if (!parsed.success) {
      return;
    }

    setIsLoading(true);
    try {
      await resetPasswordApi({
        phone,
        otpActionToken,
        newPassword: parsed.data.newPassword,
      });
      toast.success("Password reset successful");
      router.replace(routes.login);
    } catch (error) {
      toast.error(getSafeApiErrorMessage(error));
    } finally {
      setIsLoading(false);
    }
  });

  return (
    <main className="mx-auto grid min-h-dvh max-w-[420px] place-items-center bg-slate-900 px-4 py-[calc(2rem+env(safe-area-inset-top))] text-white">
      <motion.section
        className="glass-card w-full rounded-2xl p-5"
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <div className="mb-8">
          <h1 className="text-3xl font-black">Forgot Password</h1>
          <p className="mt-2 text-sm text-slate-400">
            {step === "phone"
              ? "Enter your registered phone number."
              : step === "otp"
                ? "Verify OTP to reset your password."
                : "Choose a new password."}
          </p>
        </div>

        {step === "phone" ? (
          <form className="space-y-4" onSubmit={sendOtp}>
            <Input
              label="Phone"
              inputMode="numeric"
              leftIcon={<Phone size={16} />}
              error={phoneForm.formState.errors.phone?.message}
              {...phoneForm.register("phone")}
            />
            <Button type="submit" size="lg" className="w-full" isLoading={isLoading}>
              Send OTP
            </Button>
          </form>
        ) : null}

        {step === "otp" ? (
          <OtpVerificationStep
            phoneLabel={phone}
            isLoading={isLoading}
            onVerify={verifyOtp}
            onResend={async () => {
              await sendForgotPasswordOtpApi(phone);
            }}
          />
        ) : null}

        {step === "reset" ? (
          <form className="space-y-4" onSubmit={resetPassword}>
            <Input
              label="New password"
              type="password"
              leftIcon={<Lock size={16} />}
              error={resetForm.formState.errors.newPassword?.message}
              {...resetForm.register("newPassword")}
            />
            <Button type="submit" size="lg" className="w-full" isLoading={isLoading}>
              Reset Password
            </Button>
          </form>
        ) : null}

        <p className="mt-6 text-center text-sm text-slate-400">
          <Link href={routes.login} className="font-semibold text-emerald-300">
            Back to login
          </Link>
        </p>
      </motion.section>
    </main>
  );
}
