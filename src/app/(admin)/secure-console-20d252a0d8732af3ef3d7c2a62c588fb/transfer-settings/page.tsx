"use client";

import { AdminShell } from "@/src/components/admin/AdminShell";
import { TransferRulesPanel } from "@/src/components/admin/TransferRulesPanel";

export default function AdminTransferSettingsPage() {
  return (
    <AdminShell title="Transfer settings">
      <TransferRulesPanel />
    </AdminShell>
  );
}
