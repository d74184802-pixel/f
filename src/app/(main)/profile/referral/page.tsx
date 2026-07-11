"use client";

import { AppShell } from "@/src/components/layout/AppShell";
import { FastwinInviteLinkScreen } from "@/src/components/profile/FastwinInviteLinkScreen";
import { useReferral } from "@/src/hooks/useReferral";

export default function ProfileReferralPage() {
  const { status, isLoading } = useReferral();

  return (
    <AppShell>
      <FastwinInviteLinkScreen status={status} isLoading={isLoading} />
    </AppShell>
  );
}
