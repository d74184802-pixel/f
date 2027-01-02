import Link from "next/link";
import { routes } from "@/src/config/routes";

export function PolicyFooter() {
  return (
    <footer className="mt-auto flex shrink-0 flex-wrap justify-center gap-x-4 border-t border-slate-200 bg-white px-3 py-3 text-sm font-semibold text-sky-800">
      <Link className="py-2 underline underline-offset-4" href={routes.privacy}>Privacy Policy</Link>
      <Link className="py-2 underline underline-offset-4" href={routes.privacy + "#terms"}>Terms &amp; Conditions</Link>
    </footer>
  );
}
