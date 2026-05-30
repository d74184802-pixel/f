"use client";

import { useSocketLifecycle } from "@/src/hooks/useSocketLifecycle";

/** Keeps the realtime socket connected for authenticated sessions app-wide. */
export function SocketBridge() {
  useSocketLifecycle();
  return null;
}
