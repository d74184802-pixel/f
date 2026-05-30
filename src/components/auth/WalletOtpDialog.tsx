"use client";

import { useEffect, useRef, useState } from "react";
import toast from "react-hot-toast";
import { Button } from "@/src/components/common/Button";
import { OtpVerificationStep } from "@/src/components/auth/OtpVerificationStep";
import { sendWalletOtpApi, verifyWalletOtpApi } from "@/src/api/otp.api";
import { getOtpCooldownFromError, getSafeApiErrorMessage } from "@/src/lib/security/safeError";

type WalletOtpDialogProps = {
  open: boolean;
  title?: string;
  onClose: () => void;
  onVerified: (otpActionToken: string) => Promise<void>;
};

export function WalletOtpDialog({
  open,
  title = "Verify OTP",
  onClose,
  onVerified,
}: WalletOtpDialogProps) {
  const [isLoading, setIsLoading] = useState(false);
  const [sent, setSent] = useState(false);
  const sendStartedRef = useRef(false);

  useEffect(() => {
    if (!open) {
      setSent(false);
      sendStartedRef.current = false;
      return;
    }

    if (sendStartedRef.current) {
      return;
    }

    sendStartedRef.current = true;

    const send = async () => {
      setIsLoading(true);
      try {
        await sendWalletOtpApi();
        setSent(true);
        toast.success("OTP sent to your phone");
      } catch (error) {
        const cooldown = getOtpCooldownFromError(error);
        if (cooldown) {
          setSent(true);
          toast(cooldown.message);
          return;
        }

        toast.error(getSafeApiErrorMessage(error));
        onClose();
      } finally {
        setIsLoading(false);
      }
    };

    void send();
  }, [open, onClose]);

  if (!open) {
    return null;
  }

  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-black/70 p-4">
      <div className="glass-card w-full max-w-md rounded-2xl p-5">
        <div className="mb-4 flex items-center justify-between gap-3">
          <h2 className="text-lg font-black">{title}</h2>
          <Button type="button" variant="ghost" onClick={onClose}>
            Close
          </Button>
        </div>
        {sent ? (
          <OtpVerificationStep
            isLoading={isLoading}
            onVerify={async (otp) => {
              setIsLoading(true);
              try {
                const token = await verifyWalletOtpApi(otp);
                await onVerified(token);
              } finally {
                setIsLoading(false);
              }
            }}
            onResend={async () => {
              await sendWalletOtpApi({ forceNew: true });
            }}
          />
        ) : (
          <p className="text-sm text-slate-400">Sending OTP…</p>
        )}
      </div>
    </div>
  );
}
