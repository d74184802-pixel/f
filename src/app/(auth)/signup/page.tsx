"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect } from "react";
import { useForm, useWatch } from "react-hook-form";
import toast from "react-hot-toast";
import { ChevronLeft, Gift, Lock, Phone, User } from "lucide-react";
import { Button } from "@/src/components/common/Button";
import { BrandMark } from "@/src/components/common/BrandMark";
import { Input } from "@/src/components/common/Input";
import { routes } from "@/src/config/routes";
import { useAuthStore } from "@/src/store/useAuthStore";
import { getSafeApiErrorMessage } from "@/src/lib/security/safeError";
import { signupSchema, type SignupFormValues } from "@/src/utils/validators";

function SignupForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const signup = useAuthStore((state) => state.signup);
  const isLoading = useAuthStore((state) => state.isLoading);

  const {
    register,
    control,
    handleSubmit,
    setError,
    setValue,
    formState: { errors },
  } = useForm<SignupFormValues & { confirmPassword: string }>();
  const values = useWatch({ control });
  const passwordsMismatch = Boolean(values.confirmPassword) && values.confirmPassword !== values.password;
  const canRegister = signupSchema.safeParse(values).success && !!values.password && values.password === values.confirmPassword;

  useEffect(() => {
    const fromLink = searchParams.get("ref") ?? searchParams.get("referralCode");
    if (fromLink?.trim()) {
      setValue("referralCode", fromLink.trim().toUpperCase());
    }
  }, [searchParams, setValue]);

  const submit = handleSubmit(async (values) => {
    if (values.password !== values.confirmPassword) {
      return;
    }
    const parsed = signupSchema.safeParse(values);
    if (!parsed.success) {
      parsed.error.issues.forEach((issue) => {
        const field = issue.path[0];
        if (field === "name" || field === "phone" || field === "password" || field === "referralCode") {
          setError(field, { message: issue.message });
        }
      });
      return;
    }

    try {
      await signup(parsed.data);
      toast.success(
        parsed.data.referralCode?.trim()
          ? "Account created. You received ₹20 referral bonus!"
          : "Account created",
      );
      router.replace(routes.home);
    } catch (error) {
      toast.error(getSafeApiErrorMessage(error));
    }
  });

  return (
    <main className="mx-auto flex min-h-dvh max-w-[420px] flex-col bg-white text-slate-950">
      <header className="flex h-12 items-center bg-[#0095fa] px-2 text-white shadow-sm"><button type="button" onClick={() => router.back()} aria-label="Go back"><ChevronLeft size={24}/></button><h1 className="ml-2 text-lg">Register</h1></header>
      <div className="flex justify-center pt-8 pb-6"><BrandMark href={null} size="lg" className="!h-12" /></div>
      <section className="px-4">
        <form className="space-y-2" onSubmit={submit}>
          <Input aria-label="Name" placeholder="Name" className="!border-0 !rounded-none !bg-white !pl-14 !text-slate-800" leftIcon={<User size={16} />} error={errors.name?.message} {...register("name")} />
          <Input aria-label="Mobile number" placeholder="+91   Mobile Number" className="!border-0 !rounded-none !bg-white !pl-14 !text-slate-800" inputMode="numeric" leftIcon={<Phone size={16} />} error={errors.phone?.message} {...register("phone")} />
          <Input
            aria-label="Login password" placeholder="Login Password (8+ characters)" className="!border-0 !rounded-none !bg-white !pl-14 !text-slate-800"
            type="password"
            autoComplete="new-password"
            leftIcon={<Lock size={16} />}
            error={errors.password?.message}
            {...register("password")}
          />
          <Input aria-label="Confirm login password" placeholder="Confirm Login Password" className="!border-0 !rounded-none !bg-white !pl-14 !text-slate-800" type="password" autoComplete="new-password" leftIcon={<Lock size={16} />} aria-invalid={passwordsMismatch} error={passwordsMismatch ? "Passwords do not match" : undefined} {...register("confirmPassword")} />
          <Input
            aria-label="Referral code (optional)" className="!border-0 !rounded-none !bg-white !pl-14 !text-slate-800"
            leftIcon={<Gift size={16} />}
            error={errors.referralCode?.message}
            placeholder="Referral code (optional)"
            autoCapitalize="characters"
            {...register("referralCode")}
          />
          <Button type="submit" variant="sky" size="lg" disabled={!canRegister} className="!mt-5 w-full !rounded-lg !bg-none !bg-[#0095fa] !text-white !shadow-[0_2px_9px_rgba(0,0,0,0.25)] disabled:!bg-[#a3a3a3] disabled:!opacity-100" isLoading={isLoading}>
            Register
          </Button>
        </form>

        <p className="mt-6 text-center text-sm text-slate-500">
          Already have an account?{" "}
          <Link href={routes.login} className="font-semibold text-sky-600 hover:text-sky-700">
            Log in
          </Link>
        </p>
      </section>
    </main>
  );
}

export default function SignupPage() {
  return (
    <Suspense
      fallback={
        <main className="mx-auto grid min-h-dvh max-w-[420px] place-items-center bg-white px-4 text-slate-500">
          <p className="text-sm">Loading…</p>
        </main>
      }
    >
      <SignupForm />
    </Suspense>
  );
}
