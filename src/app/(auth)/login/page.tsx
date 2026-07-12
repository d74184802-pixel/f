"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense } from "react";
import { useForm } from "react-hook-form";
import toast from "react-hot-toast";
import { KeyRound, Lock, Phone } from "lucide-react";
import { motion } from "framer-motion";
import { Button } from "@/src/components/common/Button";
import { BrandMark } from "@/src/components/common/BrandMark";
import { Input } from "@/src/components/common/Input";
import { routes } from "@/src/config/routes";
import { useAuthStore } from "@/src/store/useAuthStore";
import { getSafeApiErrorMessage } from "@/src/lib/security/safeError";
import { loginSchema, type LoginFormValues } from "@/src/utils/validators";

function LoginPageContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const login = useAuthStore((state) => state.login);
  const isLoading = useAuthStore((state) => state.isLoading);
  const role = useAuthStore((state) => state.role);
  const requiresAdmin2FA = useAuthStore((state) => state.requiresAdmin2FA);
  const isAdminVerified = useAuthStore((state) => state.isAdminVerified);
  const verifyAdmin2FA = useAuthStore((state) => state.verifyAdmin2FA);

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm<LoginFormValues>({
    defaultValues: { phone: "", password: "" },
  });

  const submit = handleSubmit(async (values) => {
    const parsed = loginSchema.safeParse(values);
    if (!parsed.success) {
      parsed.error.issues.forEach((issue) => {
        const field = issue.path[0];
        if (field === "phone" || field === "password") {
          setError(field, { message: issue.message });
        }
      });
      return;
    }

    try {
      await login(parsed.data);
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
    } catch (error) {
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

  return (
    <main className="mx-auto flex min-h-dvh max-w-[420px] flex-col bg-white text-slate-950">
      <div className="bg-gradient-to-br from-[#38bdf8] via-[#0ea5e9] to-[#0284c7] px-5 pb-10 pt-[calc(2rem+env(safe-area-inset-top))] text-white">
        <div className="mb-4">
          <BrandMark tone="onDark" size="lg" href={routes.home} />
        </div>
        <h1 className="text-3xl font-black tracking-tight">{show2FA ? "Admin Verification" : "Welcome back"}</h1>
        <p className="mt-2 text-sm text-white/85">
          {show2FA ? "Enter the passcode to access Admin Dashboard." : "Sign in with your phone and password."}
        </p>
      </div>

      <motion.section
        className="-mt-6 mx-4 flex-1 rounded-2xl border border-slate-200 bg-white p-5 shadow-[0_10px_40px_rgba(15,23,42,0.08)]"
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
      >
        {show2FA ? (
          <form className="space-y-4" onSubmit={submit2fa}>
            <Input
              label="10-digit passcode"
              inputMode="numeric"
              autoComplete="one-time-code"
              leftIcon={<KeyRound size={16} />}
              error={twoFaErrors.code?.message}
              {...register2fa("code")}
            />
            <Button type="submit" variant="sky" size="lg" className="w-full rounded-xl" isLoading={isLoading}>
              Verify & Continue
            </Button>
          </form>
        ) : (
          <form className="space-y-4" onSubmit={submit}>
            <Input label="Phone" type="tel" inputMode="numeric" leftIcon={<Phone size={16} />} error={errors.phone?.message} {...register("phone")} />
            <Input
              label="Password"
              type="password"
              autoComplete="current-password"
              leftIcon={<Lock size={16} />}
              error={errors.password?.message}
              {...register("password")}
            />
            <Button type="submit" variant="sky" size="lg" className="w-full rounded-xl" isLoading={isLoading}>
              Login
            </Button>
          </form>
        )}

        {!show2FA ? (
          <p className="mt-4 text-center text-sm text-slate-500">
            <Link href={routes.forgotPassword} className="font-semibold text-sky-600 hover:text-sky-700">
              Forgot password?
            </Link>
          </p>
        ) : null}

        <p className="mt-6 text-center text-sm text-slate-500">
          New to FieWin?{" "}
          <Link href={routes.signup} className="font-semibold text-sky-600 hover:text-sky-700">
            Create account
          </Link>
        </p>
      </motion.section>
    </main>
  );
}

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <main className="mx-auto grid min-h-dvh max-w-[420px] place-items-center bg-white px-4 text-slate-500">
          <p className="text-sm">Loading…</p>
        </main>
      }
    >
      <LoginPageContent />
    </Suspense>
  );
}
