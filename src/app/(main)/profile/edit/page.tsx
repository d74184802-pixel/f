"use client";

import { useEffect, useMemo, useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import toast from "react-hot-toast";
import { useRouter } from "next/navigation";
import { ArrowLeft, Mail, Phone, UserRound } from "lucide-react";
import { AppShell } from "@/src/components/layout/AppShell";
import { Button } from "@/src/components/common/Button";
import { Input } from "@/src/components/common/Input";
import { useAuthStore } from "@/src/store/useAuthStore";

const editProfileSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters"),
  email: z.email("Enter a valid email address"),
  phone: z.string().regex(/^[6-9]\d{9}$/, "Enter a valid 10 digit phone number"),
});

type EditProfileValues = z.infer<typeof editProfileSchema>;

export default function ProfileEditPage() {
  const router = useRouter();
  const user = useAuthStore((state) => state.user);
  const updateUser = useAuthStore((state) => state.updateUser);
  const [isSaving, setIsSaving] = useState(false);

  const defaults = useMemo<EditProfileValues>(
    () => ({
      name: user?.name ?? "",
      email: user?.email ?? "",
      phone: user?.phone ?? "",
    }),
    [user?.email, user?.name, user?.phone],
  );

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isDirty },
  } = useForm<EditProfileValues>({
    defaultValues: defaults,
    resolver: zodResolver(editProfileSchema),
    mode: "onTouched",
  });

  useEffect(() => {
    reset(defaults);
  }, [defaults, reset]);

  const submit = handleSubmit(async (values) => {
    setIsSaving(true);
    await new Promise((resolve) => {
      window.setTimeout(resolve, 450);
    });
    updateUser(values);
    setIsSaving(false);
    toast.success("Profile updated");
    router.back();
  });

  return (
    <AppShell>
      <div className="space-y-5">
        <div className="flex items-center gap-3">
          <Button type="button" variant="ghost" className="rounded-xl" icon={<ArrowLeft size={18} />} onClick={() => router.back()}>
            Back
          </Button>
          <div className="min-w-0">
            <h1 className="truncate text-2xl font-black">Edit Profile</h1>
            <p className="mt-1 text-sm text-slate-400">Update your basic account details.</p>
          </div>
        </div>

        <section className="glass-card rounded-2xl p-4">
          <form className="flex flex-col gap-4" onSubmit={submit}>
            <Input label="Name" leftIcon={<UserRound size={16} />} error={errors.name?.message} {...register("name")} />
            <Input label="Email" inputMode="email" leftIcon={<Mail size={16} />} error={errors.email?.message} {...register("email")} />
            <Input label="Phone" inputMode="numeric" leftIcon={<Phone size={16} />} error={errors.phone?.message} {...register("phone")} />

            <div className="grid grid-cols-2 gap-2 pt-1">
              <Button type="button" variant="secondary" className="rounded-xl" onClick={() => router.back()}>
                Cancel
              </Button>
              <Button type="submit" className="rounded-xl" isLoading={isSaving} disabled={!isDirty}>
                Save
              </Button>
            </div>
          </form>
        </section>
      </div>
    </AppShell>
  );
}

