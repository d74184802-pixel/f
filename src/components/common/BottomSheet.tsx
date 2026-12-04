"use client";

import { AnimatePresence, motion } from "framer-motion";
import { X } from "lucide-react";
import { Button } from "@/src/components/common/Button";

interface BottomSheetProps {
  isOpen: boolean;
  title: string;
  children: React.ReactNode;
  onClose: () => void;
}

export function BottomSheet({ isOpen, title, children, onClose }: BottomSheetProps) {
  return (
    <AnimatePresence>
      {isOpen ? (
        <motion.div
          className="fixed inset-0 z-50 flex items-end justify-center bg-slate-950/70 backdrop-blur-sm"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          <motion.div
            className="flex max-h-[82dvh] flex-col w-full max-w-[420px] overflow-hidden rounded-t-2xl border border-white/10 bg-white text-slate-950 shadow-2xl dark:bg-slate-900 dark:text-white"
            initial={{ opacity: 0, y: 80 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 80 }}
            transition={{ duration: 0.2 }}
          >
            <div className="shrink-0 border-b border-slate-200/80 p-4 pb-3 dark:border-white/10">
              <div className="mx-auto mb-3 h-1 w-10 rounded-full bg-slate-300 dark:bg-slate-700" />
              <div className="flex items-center justify-between">
                <h2 className="text-base font-bold">{title}</h2>
                <Button variant="ghost" size="sm" className="h-9 w-9 p-0" onClick={onClose} aria-label="Close sheet">
                  <X size={18} />
                </Button>
              </div>
            </div>
            <div className="min-h-0 overflow-y-auto overscroll-contain p-4 pb-[calc(1rem+env(safe-area-inset-bottom))]">
              {children}
            </div>
          </motion.div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}
