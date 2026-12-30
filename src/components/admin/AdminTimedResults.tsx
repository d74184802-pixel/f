"use client";

import { AdminTimedResultManager } from "./AdminTimedResultManager";

export function AdminTimedResults({ game }: { game?: string } = {}) {
  if (game === "SAPRE") {
    return <AdminTimedResultManager game="SAPRE" />;
  }
  if (game === "PARITY") {
    return <AdminTimedResultManager game="PARITY" />;
  }
  return (
    <div className="space-y-6">
      <AdminTimedResultManager game="PARITY" />
      <AdminTimedResultManager game="SAPRE" />
    </div>
  );
}
