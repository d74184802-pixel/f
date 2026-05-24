export function Loader({ label = "Loading" }: { label?: string }) {
  return (
    <div className="grid min-h-52 place-items-center text-center text-slate-600 dark:text-slate-300">
      <div>
        <div className="mx-auto mb-4 h-10 w-10 animate-spin rounded-full border-2 border-emerald-300 border-t-transparent" />
        <p className="text-sm">{label}</p>
      </div>
    </div>
  );
}
