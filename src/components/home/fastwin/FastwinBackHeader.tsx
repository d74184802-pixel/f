"use client";

import { useRouter } from "next/navigation";
import { ChevronLeft } from "lucide-react";

interface FastwinBackHeaderProps {
  title: string;
  onBack?: () => void;
}

export function FastwinBackHeader({ title, onBack }: FastwinBackHeaderProps) {
  const router = useRouter();

  return (
    <header className="-mx-3 -mt-3 bg-[#0099f2] px-3 pb-4 pt-[calc(0.75rem+env(safe-area-inset-top))] text-white">
      <div className="relative flex items-center justify-center">
        <button
          type="button"
          onClick={onBack ?? (() => router.back())}
          className="absolute left-0 grid h-9 w-9 place-items-center rounded-full transition active:bg-white/15"
          aria-label="Go back"
        >
          <ChevronLeft size={28} strokeWidth={2.5} />
        </button>
        <h1 className="text-lg font-black tracking-wide">{title}</h1>
      </div>
    </header>
  );
}
