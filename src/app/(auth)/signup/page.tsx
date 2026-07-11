"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect } from "react";
import { useForm } from "react-hook-form";
import toast from "react-hot-toast";
import { Gift, Lock, Phone, User } from "lucide-react";
import { motion } from "framer-motion";
import { Button } from "@/src/components/common/Button";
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
          ? "Account created. You received ₹100 referral bonus!"
          : "Account created",
      );
      router.replace(routes.home);
    } catch (error) {
      toast.error(getSafeApiErrorMessage(error));
    }
  });

  return (
    <motion.section
      className="glass-card w-full rounded-2xl p-5"
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
    >
      <div className="mb-8">
        <div className="mb-4 grid h-12 w-12 place-items-center rounded-2xl bg-violet-500 text-xl font-black text-white dark:bg-violet-400 dark:text-slate-950">
          F
        </div>
        <h1 className="text-3xl font-black text-slate-950 dark:text-white">Create Account</h1>
        <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
          Enter your details and choose a secure password.
        </p>
      </div>

      <form className="space-y-4" onSubmit={submit}>
        <Input label="Name" leftIcon={<User size={16} />} error={errors.name?.message} {...register("name")} />
        <Input label="Phone" inputMode="numeric" leftIcon={<Phone size={16} />} error={errors.phone?.message} {...register("phone")} />
        <Input
          label="Password"
          type="password"
          autoComplete="new-password"
          leftIcon={<Lock size={16} />}
          error={errors.password?.message}
          {...register("password")}
        />
        <Input
          label="Referral code (optional)"
          leftIcon={<Gift size={16} />}
          error={errors.referralCode?.message}
          placeholder="AB12CD34"
          helperText="Get ₹100 bonus when you sign up with a valid referral code"
          autoCapitalize="characters"
          {...register("referralCode")}
        />
        <Button type="submit" size="lg" className="w-full" isLoading={isLoading}>
          Create Account
        </Button>
      </form>

      <p className="mt-6 text-center text-sm text-slate-500 dark:text-slate-400">
        Already registered?{" "}
        <Link
          href={routes.login}
          className="font-semibold text-emerald-600 hover:text-emerald-700 dark:text-emerald-300 dark:hover:text-emerald-200"
        >
          Login
        </Link>
      </p>
    </motion.section>
  );
}

export default function SignupPage() {
  return (
    <main className="mx-auto grid min-h-dvh max-w-[420px] place-items-center bg-slate-100 px-4 py-[calc(2rem+env(safe-area-inset-top))] text-slate-950 dark:bg-slate-900 dark:text-white">
      <Suspense
        fallback={
          <div className="glass-card w-full rounded-2xl p-5 text-center text-sm text-slate-500 dark:text-slate-400">
            Loading…
          </div>
        }
      >
        <SignupForm />
      </Suspense>
    </main>
  );
}
