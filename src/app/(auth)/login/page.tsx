"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense } from "react";
import { useForm } from "react-hook-form";
import toast from "react-hot-toast";
import { KeyRound, Lock, Phone } from "lucide-react";
import { motion } from "framer-motion";
import { Button } from "@/src/components/common/Button";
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
    <main className="mx-auto grid min-h-dvh max-w-[420px] place-items-center bg-slate-100 px-4 py-[calc(2rem+env(safe-area-inset-top))] text-slate-950 dark:bg-slate-900 dark:text-white">
      <motion.section
        className="glass-card w-full rounded-2xl p-5"
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <div className="mb-8">
          <div className="mb-4 grid h-12 w-12 place-items-center rounded-2xl bg-emerald-500 text-xl font-black text-white dark:bg-emerald-400 dark:text-slate-950">
            B
          </div>
          <h1 className="text-3xl font-black text-slate-950 dark:text-white">
            {show2FA ? "Admin Verification" : "Login"}
          </h1>
          <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
            {show2FA ? "Enter the passcode to access Admin Dashboard." : "Sign in with your phone and password."}
          </p>
        </div>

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
            <Button type="submit" size="lg" className="w-full" isLoading={isLoading}>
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
            <Button type="submit" size="lg" className="w-full" isLoading={isLoading}>
              Login
            </Button>
          </form>
        )}

        {!show2FA ? (
          <p className="mt-4 text-center text-sm text-slate-500 dark:text-slate-400">
            <Link
              href={routes.forgotPassword}
              className="font-semibold text-emerald-600 hover:text-emerald-700 dark:text-emerald-300 dark:hover:text-emerald-200"
            >
              Forgot password?
            </Link>
          </p>
        ) : null}

        <p className="mt-6 text-center text-sm text-slate-500 dark:text-slate-400">
          New to BigWin?{" "}
          <Link
            href={routes.signup}
            className="font-semibold text-emerald-600 hover:text-emerald-700 dark:text-emerald-300 dark:hover:text-emerald-200"
          >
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
        <main className="mx-auto grid min-h-dvh max-w-[420px] place-items-center bg-slate-100 px-4 text-slate-500 dark:bg-slate-900 dark:text-slate-400">
          <p className="text-sm">Loading…</p>
        </main>
      }
    >
      <LoginPageContent />
    </Suspense>
  );
}
