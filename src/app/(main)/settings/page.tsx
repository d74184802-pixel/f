"use client";

import { Bell, Fingerprint, Moon, Shield } from "lucide-react";
import { AppShell } from "@/src/components/layout/AppShell";
import { FastwinPageHeader } from "@/src/components/home/fastwin/FastwinPageHeader";
import { FastwinCard } from "@/src/components/home/fastwin/FastwinCard";

const settings = [
  { icon: Bell, title: "Result alerts", description: "Notify when a round settles.", enabled: true },
  { icon: Fingerprint, title: "Biometric lock", description: "Require device authentication before withdrawals.", enabled: false },
  { icon: Shield, title: "Responsible play limit", description: "Daily limit set to ₹25,000.", enabled: true },
  { icon: Moon, title: "Dark mode", description: "Optimized dark interface.", enabled: true },
];

export default function SettingsPage() {
  return (
    <AppShell>
      <div className="space-y-4 pb-2">
        <FastwinPageHeader
          eyebrow="Preferences"
          title="Settings"
          subtitle="Tune security, notifications, and play preferences."
        />

        <FastwinCard padding="none">
          {settings.map((item, index) => {
            const Icon = item.icon;
            return (
              <div
                key={item.title}
                className={`flex items-center justify-between gap-4 p-4 ${index > 0 ? "border-t border-slate-100" : ""}`}
              >
                <div className="flex items-center gap-3">
                  <div className="grid h-10 w-10 place-items-center rounded-xl bg-sky-50 text-sky-600">
                    <Icon size={18} />
                  </div>
                  <div>
                    <p className="font-semibold text-slate-900">{item.title}</p>
                    <p className="text-sm text-slate-400">{item.description}</p>
                  </div>
                </div>
                <button
                  type="button"
                  aria-pressed={item.enabled}
                  className={`relative h-7 w-12 rounded-full transition ${item.enabled ? "bg-sky-500" : "bg-slate-300"}`}
                >
                  <span className={`absolute top-1 h-5 w-5 rounded-full bg-white transition ${item.enabled ? "left-6" : "left-1"}`} />
                </button>
              </div>
            );
          })}
        </FastwinCard>
      </div>
    </AppShell>
  );
}
