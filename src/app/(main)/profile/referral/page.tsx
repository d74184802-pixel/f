"use client";

import { AppShell } from "@/src/components/layout/AppShell";
import { FastwinInviteLinkScreen } from "@/src/components/profile/FastwinInviteLinkScreen";
import { useReferral } from "@/src/hooks/useReferral";

export default function ProfileReferralPage() {
  const { status, isLoading, error, refresh } = useReferral();

  return (
    <AppShell>
      <FastwinInviteLinkScreen status={status} isLoading={isLoading} error={error} onRetry={() => void refresh({ silent: false })} />
    </AppShell>
  );
}
