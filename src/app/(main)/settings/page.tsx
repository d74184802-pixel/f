"use client";

import { Bell, Fingerprint, Moon, Shield } from "lucide-react";
import { AppShell } from "@/src/components/layout/AppShell";

const settings = [
  { icon: Bell, title: "Result alerts", description: "Notify when a round settles.", enabled: true },
  { icon: Fingerprint, title: "Biometric lock", description: "Require device authentication before withdrawals.", enabled: false },
  { icon: Shield, title: "Responsible play limit", description: "Daily limit set to ₹25,000.", enabled: true },
  { icon: Moon, title: "Dark mode", description: "Optimized neon dark interface.", enabled: true },
];

export default function SettingsPage() {
  return (
    <AppShell>
      <div className="space-y-5">
        <div>
          <h1 className="text-3xl font-black text-slate-950 dark:text-white">Settings</h1>
          <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">Tune security, notifications, and play preferences.</p>
        </div>
        <section className="glass-card divide-y divide-slate-200 rounded-2xl dark:divide-white/10">
          {settings.map((item) => {
            const Icon = item.icon;
            return (
              <div key={item.title} className="flex items-center justify-between gap-4 p-4">
                <div className="flex items-center gap-3">
                  <div className="grid h-10 w-10 place-items-center rounded-xl bg-emerald-50 text-emerald-600 dark:bg-white/10 dark:text-emerald-300">
                    <Icon size={18} />
                  </div>
                  <div>
                    <p className="font-semibold text-slate-950 dark:text-white">{item.title}</p>
                    <p className="text-sm text-slate-500 dark:text-slate-400">{item.description}</p>
                  </div>
                </div>
                <button
                  type="button"
                  aria-pressed={item.enabled}
                  className={`relative h-7 w-12 rounded-full transition ${item.enabled ? "bg-emerald-500 dark:bg-emerald-400" : "bg-slate-300 dark:bg-slate-700"}`}
                >
                  <span className={`absolute top-1 h-5 w-5 rounded-full bg-white transition ${item.enabled ? "left-6" : "left-1"}`} />
                </button>
              </div>
            );
          })}
        </section>
      </div>
    </AppShell>
  );
}
