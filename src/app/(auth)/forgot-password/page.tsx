"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useForm } from "react-hook-form";
import toast from "react-hot-toast";
import { Lock, Phone } from "lucide-react";
import { motion } from "framer-motion";
import { Button } from "@/src/components/common/Button";
import { BrandMark } from "@/src/components/common/BrandMark";
import { Input } from "@/src/components/common/Input";
import { OtpVerificationStep } from "@/src/components/auth/OtpVerificationStep";
import { routes } from "@/src/config/routes";
import {
  resetPasswordApi,
  sendForgotPasswordOtpApi,
  verifyForgotPasswordOtpApi,
} from "@/src/api/otp.api";
import { getSafeApiErrorMessage } from "@/src/lib/security/safeError";
import { loginSchema, passwordSchema } from "@/src/utils/validators";
import { z } from "zod";

const phoneSchema = loginSchema.pick({ phone: true });
const resetSchema = z.object({ newPassword: passwordSchema });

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

  const stepSubtitle =
    step === "phone"
      ? "Enter your registered phone number."
      : step === "otp"
        ? "Verify OTP to reset your password."
        : "Choose a new password.";

  return (
    <main className="mx-auto flex min-h-dvh max-w-[420px] flex-col bg-white text-slate-950">
      <div className="bg-gradient-to-br from-[#38bdf8] via-[#0ea5e9] to-[#0284c7] px-5 pb-10 pt-[calc(2rem+env(safe-area-inset-top))] text-white">
        <div className="mb-4">
          <BrandMark tone="onDark" size="lg" href={routes.home} />
        </div>
        <h1 className="text-3xl font-black tracking-tight">Forgot Password</h1>
        <p className="mt-2 text-sm text-white/85">{stepSubtitle}</p>
      </div>

      <motion.section
        className="-mt-6 mx-4 mb-6 flex-1 rounded-2xl border border-slate-200 bg-white p-5 shadow-[0_10px_40px_rgba(15,23,42,0.08)]"
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
      >
        {step === "phone" ? (
          <form className="space-y-4" onSubmit={sendOtp}>
            <Input
              label="Phone"
              inputMode="numeric"
              leftIcon={<Phone size={16} />}
              error={phoneForm.formState.errors.phone?.message}
              {...phoneForm.register("phone")}
            />
            <Button type="submit" variant="sky" size="lg" className="w-full rounded-xl" isLoading={isLoading}>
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
            <Button type="submit" variant="sky" size="lg" className="w-full rounded-xl" isLoading={isLoading}>
              Reset Password
            </Button>
          </form>
        ) : null}

        <p className="mt-6 text-center text-sm text-slate-500">
          <Link href={routes.login} className="font-semibold text-sky-600 hover:text-sky-700">
            Back to login
          </Link>
        </p>
      </motion.section>
    </main>
  );
}
