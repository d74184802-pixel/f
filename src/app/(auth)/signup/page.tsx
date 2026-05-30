"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import toast from "react-hot-toast";
import { Gift, Phone, User } from "lucide-react";
import { motion } from "framer-motion";
import { Button } from "@/src/components/common/Button";
import { Input } from "@/src/components/common/Input";
import { OtpVerificationStep } from "@/src/components/auth/OtpVerificationStep";
import { routes } from "@/src/config/routes";
import { useAuthStore } from "@/src/store/useAuthStore";
import { getOtpCooldownFromError, getSafeApiErrorMessage } from "@/src/lib/security/safeError";
import { signupSchema, type SignupFormValues } from "@/src/utils/validators";

function SignupForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const sendRegistrationOtp = useAuthStore((state) => state.sendRegistrationOtp);
  const signup = useAuthStore((state) => state.signup);
  const isLoading = useAuthStore((state) => state.isLoading);
  const [otpStep, setOtpStep] = useState(false);
  const [pendingSignup, setPendingSignup] = useState<SignupFormValues | null>(null);
  const [sendCooldownSeconds, setSendCooldownSeconds] = useState(0);

  useEffect(() => {
    if (sendCooldownSeconds <= 0) {
      return;
    }

    const timer = window.setInterval(() => {
      setSendCooldownSeconds((value) => Math.max(0, value - 1));
    }, 1000);

    return () => window.clearInterval(timer);
  }, [sendCooldownSeconds]);

  const {
    register,
    handleSubmit,
    setError,
    setValue,
    formState: { errors },
  } = useForm<SignupFormValues>();

  useEffect(() => {
    const fromLink = searchParams.get("ref") ?? searchParams.get("referralCode");
    if (fromLink?.trim()) {
      setValue("referralCode", fromLink.trim().toUpperCase());
    }
  }, [searchParams, setValue]);

  const submit = handleSubmit(async (values) => {
    const parsed = signupSchema.safeParse(values);
    if (!parsed.success) {
      parsed.error.issues.forEach((issue) => {
        const field = issue.path[0];
        if (field === "name" || field === "phone" || field === "referralCode") {
          setError(field, { message: issue.message });
        }
      });
      return;
    }

    try {
      await sendRegistrationOtp(parsed.data.phone);
      setPendingSignup(parsed.data);
      setOtpStep(true);
      toast.success("OTP sent to your phone");
    } catch (error) {
      const cooldown = getOtpCooldownFromError(error);
      if (cooldown) {
        setSendCooldownSeconds(cooldown.remainingSeconds);
      }
      toast.error(getSafeApiErrorMessage(error));
    }
  });

  const completeSignup = async (otp: string) => {
    if (!pendingSignup) {
      return;
    }

    await signup({ ...pendingSignup, otp });
    toast.success("Account created");
    router.replace(routes.home);
  };

  return (
    <motion.section
      className="glass-card w-full rounded-2xl p-5"
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
    >
      <div className="mb-8">
        <div className="mb-4 grid h-12 w-12 place-items-center rounded-2xl bg-violet-400 text-xl font-black text-slate-950">B</div>
        <h1 className="text-3xl font-black">{otpStep ? "Verify OTP" : "Create Account"}</h1>
        <p className="mt-2 text-sm text-slate-400">
          {otpStep
            ? "Enter the OTP to verify your phone and complete registration."
            : "Enter your name and phone. We will send you an OTP to verify."}
        </p>
      </div>

      {otpStep && pendingSignup ? (
        <>
          <OtpVerificationStep
            phoneLabel={pendingSignup.phone}
            isLoading={isLoading}
            onVerify={completeSignup}
            onResend={async () => {
              await sendRegistrationOtp(pendingSignup.phone);
            }}
          />
          <Button type="button" variant="ghost" className="mt-4 w-full" onClick={() => setOtpStep(false)}>
            Back
          </Button>
        </>
      ) : (
        <form className="space-y-4" onSubmit={submit}>
          {sendCooldownSeconds > 0 ? (
            <div className="rounded-xl border border-amber-400/30 bg-amber-400/10 px-3 py-2 text-center text-sm text-amber-100">
              Please wait <span className="font-black tabular-nums">{sendCooldownSeconds}</span> seconds before
              requesting another OTP.
            </div>
          ) : null}
          <Input label="Name" leftIcon={<User size={16} />} error={errors.name?.message} {...register("name")} />
          <Input label="Phone" inputMode="numeric" leftIcon={<Phone size={16} />} error={errors.phone?.message} {...register("phone")} />
          <Input
            label="Referral code (optional)"
            leftIcon={<Gift size={16} />}
            error={errors.referralCode?.message}
            placeholder="AB12CD34"
            autoCapitalize="characters"
            {...register("referralCode")}
          />
          <Button type="submit" size="lg" className="w-full" isLoading={isLoading} disabled={sendCooldownSeconds > 0}>
            {sendCooldownSeconds > 0 ? `Send OTP in ${sendCooldownSeconds}s` : "Send OTP"}
          </Button>
        </form>
      )}

      <p className="mt-6 text-center text-sm text-slate-400">
        Already registered?{" "}
        <Link href={routes.login} className="font-semibold text-emerald-300">
          Login
        </Link>
      </p>
    </motion.section>
  );
}

export default function SignupPage() {
  return (
    <main className="mx-auto grid min-h-dvh max-w-[420px] place-items-center bg-slate-900 px-4 py-[calc(2rem+env(safe-area-inset-top))] text-white">
      <Suspense fallback={<div className="glass-card w-full rounded-2xl p-5 text-center text-slate-400">Loading…</div>}>
        <SignupForm />
      </Suspense>
    </main>
  );
}
