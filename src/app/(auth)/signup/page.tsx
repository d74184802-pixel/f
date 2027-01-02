"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm, useWatch } from "react-hook-form";
import toast from "react-hot-toast";
import { ChevronLeft, Gift, Lock, Phone, User } from "lucide-react";
import { Button } from "@/src/components/common/Button";
import { BrandMark } from "@/src/components/common/BrandMark";
import { Input, PasswordChecklist } from "@/src/components/common/Input";
import { routes } from "@/src/config/routes";
import { POLICY_VERSION } from "@/src/config/policy";
import { useAuthStore } from "@/src/store/useAuthStore";
import { getSafeApiErrorMessage } from "@/src/lib/security/safeError";
import { filterMobileInput, passwordRequirements, signupFormSchema, type SignupFormInput } from "@/src/utils/validators";

function SignupForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const target = searchParams.get("next") ?? "";
  const lifafaReturn = /^\/lifafa\/[a-f0-9-]{36}$/i.test(target) ? target : "";
  const signup = useAuthStore((state) => state.signup);
  const isLoading = useAuthStore((state) => state.isLoading);

  const {
    register,
    control,
    handleSubmit,
    setValue,
    formState: { errors, isValid },
  } = useForm<SignupFormInput>({
    mode: "onChange",
    resolver: zodResolver(signupFormSchema),
    defaultValues: { name: "", phone: "", password: "", confirmPassword: "", referralCode: "", policyAccepted: false },
  });
  const password = useWatch({ control, name: "password" });

  useEffect(() => {
    const fromLink = searchParams.get("ref") ?? searchParams.get("referralCode");
    if (fromLink?.trim()) {
      setValue("referralCode", fromLink.trim().toUpperCase(), { shouldValidate: true });
    }
  }, [searchParams, setValue]);

  const submit = handleSubmit(async ({ name, phone, password, referralCode, policyAccepted }) => {
    try {
      await signup({ name, phone, password, referralCode, policyAccepted, policyVersion: POLICY_VERSION });
      toast.success("Account created. You received ₹20 referral bonus!");
      router.replace(lifafaReturn || routes.home);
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
          <Input aria-label="Mobile number" placeholder="+91   Mobile Number" className="!border-0 !rounded-none !bg-white !pl-14 !text-slate-800" inputMode="numeric" onInput={event => filterMobileInput(event.currentTarget)} leftIcon={<Phone size={16} />} error={errors.phone?.message} {...register("phone")} />
          <Input
            aria-label="Login password" placeholder="Login Password (8+ characters)" className="!border-0 !rounded-none !bg-white !pl-14 !text-slate-800"
            type="password"
            autoComplete="new-password"
            leftIcon={<Lock size={16} />}
            error={errors.password?.message}
            {...register("password", { deps: "confirmPassword" })}
          />
          <PasswordChecklist password={password} requirements={passwordRequirements} />
          <Input aria-label="Confirm login password" placeholder="Confirm Login Password" className="!border-0 !rounded-none !bg-white !pl-14 !text-slate-800" type="password" autoComplete="new-password" leftIcon={<Lock size={16} />} error={errors.confirmPassword?.message} {...register("confirmPassword")} />
          <Input
            label="Referral code (required)" className="!border-0 !rounded-none !bg-white !pl-14 !text-slate-800"
            leftIcon={<Gift size={16} />}
            error={errors.referralCode?.message}
            placeholder="Enter your referral code"
            required
            autoCapitalize="characters"
            {...register("referralCode")}
          />
          <div className="flex items-start gap-3 rounded-xl bg-sky-50 p-3 text-sm leading-5 text-slate-700">
            <input id="policy" type="checkbox" required className="mt-0.5 size-5 shrink-0 accent-sky-600"
              aria-labelledby="policy-text" {...register("policyAccepted")} />
            <p id="policy-text">
              <label htmlFor="policy">I have read and agree to the </label>
              <Link href={routes.privacy} target="_blank" rel="noopener" className="font-semibold text-sky-800 underline">Privacy Policy</Link>
              {" and "}
              <Link href={routes.privacy + "#terms"} target="_blank" rel="noopener" className="font-semibold text-sky-800 underline">Terms &amp; Conditions</Link>
              <label htmlFor="policy">. I understand that participation in games is at my own risk and accept the applicable terms.</label>
            </p>
          </div>
          {errors.policyAccepted && <p role="alert" className="text-xs text-red-700">{errors.policyAccepted.message}</p>}
          <Button type="submit" variant="sky" size="lg" disabled={!isValid} className="!mt-5 w-full !rounded-lg !bg-none !bg-[#0095fa] !text-white !shadow-[0_2px_9px_rgba(0,0,0,0.25)] disabled:!bg-[#a3a3a3] disabled:!opacity-100" isLoading={isLoading}>
            Register
          </Button>
        </form>

        <p className="mt-6 text-center text-sm text-slate-500">
          Already have an account?{" "}
          <Link href={lifafaReturn ? routes.login + "?next=" + encodeURIComponent(lifafaReturn) : routes.login} className="font-semibold text-sky-600 hover:text-sky-700">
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
