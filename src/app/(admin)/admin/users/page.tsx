"use client";

import { AdminShell } from "@/src/components/admin/AdminShell";
import { AdminUsersPanel } from "@/src/components/admin/AdminUsersPanel";

export default function AdminUsersPage() {
  return (
    <AdminShell title="Users">
      <AdminUsersPanel />
    </AdminShell>
  );
}
