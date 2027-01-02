"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm, useWatch } from "react-hook-form";
import toast from "react-hot-toast";
import { ChevronLeft, KeyRound, Lock, Phone } from "lucide-react";
import { Button } from "@/src/components/common/Button";
import { BrandMark } from "@/src/components/common/BrandMark";
import { Input, PasswordChecklist } from "@/src/components/common/Input";
import { routes } from "@/src/config/routes";
import { PolicyFooter } from "@/src/components/layout/PolicyFooter";
import { useAuthStore } from "@/src/store/useAuthStore";
import { getSafeApiErrorMessage } from "@/src/lib/security/safeError";
import { filterMobileInput, passwordRequirements, loginSchema, type LoginFormValues } from "@/src/utils/validators";

function LoginPageContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const target = searchParams.get("next") ?? "";
  const lifafaReturn = /^\/lifafa\/[a-f0-9-]{36}$/i.test(target) ? target : "";
  const login = useAuthStore((state) => state.login);
  const isLoading = useAuthStore((state) => state.isLoading);
  const role = useAuthStore((state) => state.role);
  const requiresAdmin2FA = useAuthStore((state) => state.requiresAdmin2FA);
  const isAdminVerified = useAuthStore((state) => state.isAdminVerified);
  const verifyAdmin2FA = useAuthStore((state) => state.verifyAdmin2FA);

  const {
    register,
    control,
    handleSubmit,
    formState: { errors, isValid },
  } = useForm<LoginFormValues>({
    mode: "onChange",
    resolver: zodResolver(loginSchema),
    defaultValues: { phone: "", password: "" },
  });
  const password = useWatch({ control, name: "password" });

  const submit = handleSubmit(async (values) => {
    try {
      await login(values);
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
    if (code.length < 4 || code.length > 12) {
      set2faError("code", { message: "Enter your admin passcode" });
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
      <header className="flex h-12 items-center bg-[#0095fa] px-2 text-white shadow-sm">
        <button
          type="button"
          // onClick={() => router.back()}
          aria-label="Go back"
        >
          <ChevronLeft size={24} />
        </button>
        <h1 className="ml-2 text-lg">
          {show2FA ? "Admin Verification" : "Login"}
        </h1>
      </header>
      <div className="flex justify-center pt-8 pb-6">
        <BrandMark href={null} size="lg" className="!h-12" />
      </div>
      <section className="px-4">
        {show2FA ? (
          <form className="space-y-4" onSubmit={submit2fa}>
            <Input
              label="Admin passcode"
              type="password"
              autoComplete="one-time-code"
              leftIcon={<KeyRound size={16} />}
              error={twoFaErrors.code?.message}
              {...register2fa("code")}
            />
            <Button
              type="submit"
              variant="sky"
              size="lg"
              className="w-full rounded-xl"
              isLoading={isLoading}
            >
              Verify & Continue
            </Button>
          </form>
        ) : (
          <form className="space-y-3" onSubmit={submit}>
            <Input
              aria-label="Mobile number"
              placeholder="Enter Mobile Number"
              className="!border-0 !rounded-none !bg-white !pl-14 !text-slate-800 !shadow-none"
              type="tel"
              inputMode="numeric"
              onInput={event => filterMobileInput(event.currentTarget)}
              leftIcon={<Phone size={16} />}
              error={errors.phone?.message}
              {...register("phone")}
            />
            <Input
              aria-label="Password"
              placeholder="Password (8+ characters)"
              className="!border-0 !rounded-none !bg-white !pl-14 !text-slate-800 !shadow-none"
              type="password"
              autoComplete="current-password"
              leftIcon={<Lock size={16} />}
              error={errors.password?.message}
              {...register("password")}
            />
            <PasswordChecklist password={password} requirements={passwordRequirements} />
            <Button
              type="submit"
              variant="sky"
              size="lg"
              disabled={!isValid}
              className="!mt-6 w-full !rounded-lg !bg-none !bg-[#0095fa] !text-white !shadow-[0_2px_9px_rgba(0,0,0,0.25)] disabled:!bg-[#a3a3a3] disabled:!opacity-100"
              isLoading={isLoading}
            >
              Login
            </Button>
          </form>
        )}

        {!show2FA ? (
          <div className="mt-6 grid grid-cols-2 gap-4 text-center text-sm text-[#218ca6]">
            <Link
              href={lifafaReturn ? routes.signup + "?next=" + encodeURIComponent(lifafaReturn) : routes.signup}
              className="rounded border border-[#82b6c1] bg-white px-2 py-3 shadow-sm"
            >
              Create an account
            </Link>
            <Link
              href={routes.forgotPassword}
              className="rounded border border-[#82b6c1] bg-white px-2 py-3 shadow-sm"
            >
              Forgot Password?
            </Link>
          </div>
        ) : null}
      </section>
      <PolicyFooter />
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
