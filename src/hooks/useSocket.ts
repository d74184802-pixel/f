"use client";

import { useSocketConnectionStore } from "@/src/store/useSocketConnectionStore";

/** Read socket connection state without registering duplicate event handlers. */
export function useSocket(): { isConnected: boolean; isMocked: boolean } {
  const isConnected = useSocketConnectionStore((state) => state.isConnected);
  return { isConnected, isMocked: false };
}
