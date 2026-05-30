"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { Loader } from "@/src/components/common/Loader";
import { routes } from "@/src/config/routes";

/** Legacy route — agent tools live on the Transfer hub. */
export default function AgentLegacyRedirectPage() {
  const router = useRouter();

  useEffect(() => {
    router.replace(routes.transfer);
  }, [router]);

  return (
    <div className="grid min-h-dvh place-items-center bg-slate-100 dark:bg-slate-950">
      <Loader label="Opening transfer…" />
    </div>
  );
}
