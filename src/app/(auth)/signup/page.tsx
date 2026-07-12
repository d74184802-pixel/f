"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect } from "react";
import { useForm } from "react-hook-form";
import toast from "react-hot-toast";
import { Gift, Lock, Phone, User } from "lucide-react";
import { motion } from "framer-motion";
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
    <main className="mx-auto flex min-h-dvh max-w-[420px] flex-col bg-white text-slate-950">
      <div className="bg-gradient-to-br from-[#38bdf8] via-[#0ea5e9] to-[#0284c7] px-5 pb-10 pt-[calc(2rem+env(safe-area-inset-top))] text-white">
        <div className="mb-4">
          <BrandMark tone="onDark" size="lg" href={routes.home} />
        </div>
        <h1 className="text-3xl font-black tracking-tight">Create Account</h1>
        <p className="mt-2 text-sm text-white/85">Enter your details and choose a secure password.</p>
      </div>

      <motion.section
        className="-mt-6 mx-4 mb-6 flex-1 rounded-2xl border border-slate-200 bg-white p-5 shadow-[0_10px_40px_rgba(15,23,42,0.08)]"
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
      >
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
          <Button type="submit" variant="sky" size="lg" className="w-full rounded-xl" isLoading={isLoading}>
            Create Account
          </Button>
        </form>

        <p className="mt-6 text-center text-sm text-slate-500">
          Already registered?{" "}
          <Link href={routes.login} className="font-semibold text-sky-600 hover:text-sky-700">
            Login
          </Link>
        </p>
      </motion.section>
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
