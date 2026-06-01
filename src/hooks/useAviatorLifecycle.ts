"use client";

import { useEffect } from "react";
import { joinAviatorRoom } from "@/src/lib/socket/aviatorSocket";
import { useAviatorStore } from "@/src/store/useAviatorStore";
import { useSocketConnectionStore } from "@/src/store/useSocketConnectionStore";

/** Load Aviator state and join socket room while the page is mounted. */
export function useAviatorLifecycle(): void {
  const isConnected = useSocketConnectionStore((state) => state.isConnected);
  const hydrate = useAviatorStore((state) => state.hydrate);
  const teardown = useAviatorStore((state) => state.teardown);

  useEffect(() => {
    void hydrate().catch(() => undefined);
    return () => {
      teardown();
    };
  }, [hydrate, teardown]);

  useEffect(() => {
    if (isConnected) {
      joinAviatorRoom();
    }
  }, [isConnected]);
}
