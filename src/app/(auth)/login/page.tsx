"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import toast from "react-hot-toast";
import { KeyRound, Phone } from "lucide-react";
import { motion } from "framer-motion";
import { Button } from "@/src/components/common/Button";
import { Input } from "@/src/components/common/Input";
import { OtpVerificationStep } from "@/src/components/auth/OtpVerificationStep";
import { routes } from "@/src/config/routes";
import { useAuthStore } from "@/src/store/useAuthStore";
import { getOtpCooldownFromError, getSafeApiErrorMessage } from "@/src/lib/security/safeError";
import { loginSchema, type LoginFormValues } from "@/src/utils/validators";

function LoginPageContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const login = useAuthStore((state) => state.login);
  const verifyLoginOtp = useAuthStore((state) => state.verifyLoginOtp);
  const isLoading = useAuthStore((state) => state.isLoading);
  const role = useAuthStore((state) => state.role);
  const requiresAdmin2FA = useAuthStore((state) => state.requiresAdmin2FA);
  const isAdminVerified = useAuthStore((state) => state.isAdminVerified);
  const verifyAdmin2FA = useAuthStore((state) => state.verifyAdmin2FA);
  const [otpStep, setOtpStep] = useState(false);
  const [verifiedPhone, setVerifiedPhone] = useState("");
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
    formState: { errors },
  } = useForm<LoginFormValues>({
    defaultValues: { phone: "" },
  });

  const submit = handleSubmit(async (values) => {
    const parsed = loginSchema.safeParse(values);
    if (!parsed.success) {
      parsed.error.issues.forEach((issue) => {
        if (issue.path[0] === "phone") {
          setError("phone", { message: issue.message });
        }
      });
      return;
    }

    try {
      await login(parsed.data);
      setVerifiedPhone(parsed.data.phone);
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

  const {
    register: register2fa,
    handleSubmit: handle2faSubmit,
    setError: set2faError,
    formState: { errors: twoFaErrors },
  } = useForm<{ code: string }>({ defaultValues: { code: "" } });

  const submit2fa = handle2faSubmit(async (values) => {
    const code = values.code.trim();
    if (!/^\d{6}$/.test(code)) {
      set2faError("code", { message: "Enter 6-digit passcode" });
      return;
    }
    try {
      await verifyAdmin2FA(code);
      toast.success("Admin verified");
      router.replace(routes.admin);
    } catch (error) {
      const message = getSafeApiErrorMessage(error);
      toast.error(message);
      set2faError("code", { message });
    }
  });

  const show2FA = role === "admin" && requiresAdmin2FA && !isAdminVerified;

  const completeLogin = async (otp: string) => {
    await verifyLoginOtp(verifiedPhone, otp);
    const nextRole = useAuthStore.getState().role;
    if (nextRole === "admin") {
      toast.success("Admin login successful");
      return;
    }
    toast.success("Welcome back");
    const next = searchParams.get("next");
    if (next && next.startsWith("/") && !next.startsWith("//")) {
      router.replace(next);
    } else {
      router.replace(routes.home);
    }
  };

  return (
    <main className="mx-auto grid min-h-dvh max-w-[420px] place-items-center bg-slate-900 px-4 py-[calc(2rem+env(safe-area-inset-top))] text-white">
      <motion.section
        className="glass-card w-full rounded-2xl p-5"
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <div className="mb-8">
          <div className="mb-4 grid h-12 w-12 place-items-center rounded-2xl bg-emerald-400 text-xl font-black text-slate-950">B</div>
          <h1 className="text-3xl font-black">
            {show2FA ? "Admin Verification" : otpStep ? "Verify OTP" : "Login"}
          </h1>
          <p className="mt-2 text-sm text-slate-400">
            {show2FA
              ? "Enter the 6-digit passcode to access Admin Dashboard."
              : otpStep
                ? "Enter the OTP sent to your mobile number."
                : "Sign in with your phone number. We will send you an OTP."}
          </p>
        </div>

        {show2FA ? (
          <form className="space-y-4" onSubmit={submit2fa}>
            <Input
              label="6-digit passcode"
              inputMode="numeric"
              autoComplete="one-time-code"
              leftIcon={<KeyRound size={16} />}
              error={twoFaErrors.code?.message}
              {...register2fa("code")}
            />
            <Button type="submit" size="lg" className="w-full" isLoading={isLoading}>
              Verify & Continue
            </Button>
          </form>
        ) : otpStep ? (
          <OtpVerificationStep
            phoneLabel={verifiedPhone}
            isLoading={isLoading}
            onVerify={completeLogin}
            onResend={async () => {
              await login({ phone: verifiedPhone });
            }}
          />
        ) : (
          <form className="space-y-4" onSubmit={submit}>
            {sendCooldownSeconds > 0 ? (
              <div className="rounded-xl border border-amber-400/30 bg-amber-400/10 px-3 py-2 text-center text-sm text-amber-100">
                Please wait <span className="font-black tabular-nums">{sendCooldownSeconds}</span> seconds before
                requesting another OTP.
              </div>
            ) : null}
            <Input label="Phone" type="tel" inputMode="numeric" leftIcon={<Phone size={16} />} error={errors.phone?.message} {...register("phone")} />
            <Button type="submit" size="lg" className="w-full" isLoading={isLoading} disabled={sendCooldownSeconds > 0}>
              {sendCooldownSeconds > 0 ? `Send OTP in ${sendCooldownSeconds}s` : "Send OTP"}
            </Button>
          </form>
        )}

        <p className="mt-6 text-center text-sm text-slate-400">
          New to BigWin?{" "}
          <Link href={routes.signup} className="font-semibold text-emerald-300">
            Create account
          </Link>
        </p>
        {otpStep && !show2FA ? (
          <Button
            type="button"
            variant="ghost"
            className="mt-2 w-full"
            onClick={() => {
              setOtpStep(false);
            }}
          >
            Change phone number
          </Button>
        ) : null}
      </motion.section>
    </main>
  );
}

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <main className="mx-auto grid min-h-dvh max-w-[420px] place-items-center bg-slate-900 px-4 text-white">
          <p className="text-sm text-slate-400">Loading…</p>
        </main>
      }
    >
      <LoginPageContent />
    </Suspense>
  );
}
