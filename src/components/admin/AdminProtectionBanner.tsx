"use client";

import { AlertTriangle } from "lucide-react";
import { useAdminStore } from "@/src/store/useAdminStore";

export function AdminProtectionBanner() {
  const protectionMode = useAdminStore((state) => state.protectionMode);
  const protectionAlert = useAdminStore((state) => state.protectionAlert);

  if (!protectionMode) {
    return null;
  }

  return (
    <div
      role="alert"
      className="rounded-2xl border border-red-400/40 bg-red-500/15 px-4 py-3 text-red-100"
    >
      <div className="flex items-start gap-2">
        <AlertTriangle className="mt-0.5 shrink-0 text-red-300" size={18} />
        <div>
          <p className="text-sm font-black uppercase tracking-wide">Protection mode</p>
          <p className="mt-1 text-sm text-red-100/90">
            {protectionAlert ??
              "No safe outcome — auto-publish disabled. Admin action required."}
          </p>
        </div>
      </div>
    </div>
  );
}
