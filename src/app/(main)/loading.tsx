import { AppShell } from "@/src/components/layout/AppShell";

export default function Loading() {
  return (
    <AppShell>
      <div role="status" aria-label="Loading page" className="animate-pulse space-y-4 py-2 motion-reduce:animate-none">
        <div className="h-10 w-1/2 rounded-xl bg-slate-200 dark:bg-slate-700" />
        <div className="h-36 rounded-2xl bg-slate-200 dark:bg-slate-700" />
        <div className="h-20 rounded-2xl bg-slate-200 dark:bg-slate-700" />
        <div className="h-20 rounded-2xl bg-slate-200 dark:bg-slate-700" />
      </div>
    </AppShell>
  );
}
