"use client";

import { useCallback, useEffect, useState } from "react";
import { KeyRound } from "lucide-react";
import { Button } from "@/src/components/common/Button";
import { Input } from "@/src/components/common/Input";
import { getOtpCooldownFromError, getSafeApiErrorMessage } from "@/src/lib/security/safeError";

type OtpVerificationStepProps = {
  phoneLabel?: string;
  isLoading?: boolean;
  onVerify: (otp: string) => Promise<void>;
  onResend: () => Promise<void>;
};

export function OtpVerificationStep({
  phoneLabel,
  isLoading = false,
  onVerify,
  onResend,
}: OtpVerificationStepProps) {
  const [otp, setOtp] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [resendCooldown, setResendCooldown] = useState(0);
  const [isResending, setIsResending] = useState(false);

  useEffect(() => {
    if (resendCooldown <= 0) {
      return;
    }

    const timer = window.setInterval(() => {
      setResendCooldown((value) => Math.max(0, value - 1));
    }, 1000);

    return () => window.clearInterval(timer);
  }, [resendCooldown]);

  const applyCooldownFromError = (err: unknown) => {
    const cooldown = getOtpCooldownFromError(err);
    if (cooldown) {
      setResendCooldown(cooldown.remainingSeconds);
      setError(`${cooldown.message} (${cooldown.remainingSeconds}s remaining)`);
      return;
    }
    setError(getSafeApiErrorMessage(err));
  };

  const handleResend = useCallback(async () => {
    if (resendCooldown > 0 || isResending) {
      return;
    }

    setIsResending(true);
    setError(null);

    try {
      await onResend();
      setResendCooldown(60);
    } catch (resendError) {
      applyCooldownFromError(resendError);
    } finally {
      setIsResending(false);
    }
  }, [isResending, onResend, resendCooldown]);

  const handleVerify = async () => {
    const trimmed = otp.trim();

    if (!/^\d{4,6}$/.test(trimmed)) {
      setError("Enter the OTP sent to your phone");
      return;
    }

    setError(null);

    try {
      await onVerify(trimmed);
    } catch (verifyError) {
      applyCooldownFromError(verifyError);
    }
  };

  return (
    <div className="space-y-4">
      {phoneLabel ? (
        <p className="text-sm text-slate-400">
          OTP sent via <span className="font-semibold text-emerald-300">SMS</span> to{" "}
          <span className="font-semibold text-white">{phoneLabel}</span>
        </p>
      ) : null}

      {resendCooldown > 0 ? (
        <div
          className="rounded-xl border border-amber-400/30 bg-amber-400/10 px-3 py-2 text-center text-sm text-amber-100"
          role="status"
        >
          Please wait <span className="font-black tabular-nums">{resendCooldown}</span> seconds before
          requesting another OTP.
        </div>
      ) : null}

      <Input
        label="OTP"
        inputMode="numeric"
        autoComplete="one-time-code"
        leftIcon={<KeyRound size={16} />}
        value={otp}
        onChange={(event) => setOtp(event.target.value)}
        error={error ?? undefined}
      />
      <Button type="button" size="lg" className="w-full" isLoading={isLoading} onClick={() => void handleVerify()}>
        Verify OTP
      </Button>
      <Button
        type="button"
        variant="ghost"
        className="w-full"
        disabled={resendCooldown > 0 || isResending}
        isLoading={isResending}
        onClick={() => void handleResend()}
      >
        {resendCooldown > 0 ? `Resend OTP in ${resendCooldown}s` : "Resend OTP"}
      </Button>
    </div>
  );
}
