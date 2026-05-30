"use client";

import { useEffect } from "react";
import { clearSocketListeners, syncSocketListeners } from "@/src/lib/socket/bindSocketListeners";
import { connectSocket, disconnectSocket, getSocket } from "@/src/services/socket";
import { useAuthStore } from "@/src/store/useAuthStore";
import { useSocketConnectionStore } from "@/src/store/useSocketConnectionStore";

/** App-wide socket lifecycle — mount once via SocketBridge only. */
export function useSocketLifecycle(): void {
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const hasHydrated = useAuthStore((state) => state.hasHydrated);
  const role = useAuthStore((state) => state.role);
  const setConnected = useSocketConnectionStore((state) => state.setConnected);

  useEffect(() => {
    if (!hasHydrated) {
      return;
    }

    if (!isAuthenticated) {
      clearSocketListeners();
      disconnectSocket();
      setConnected(false);
      return;
    }

    connectSocket();
    if (role) {
      syncSocketListeners(role);
    }

    const socket = getSocket();

    const onConnect = (): void => {
      setConnected(true);
    };

    const onDisconnect = (): void => {
      setConnected(false);
    };

    socket.on("connect", onConnect);
    socket.on("disconnect", onDisconnect);

    if (socket.connected) {
      setConnected(true);
    }

    return () => {
      socket.off("connect", onConnect);
      socket.off("disconnect", onDisconnect);
    };
  }, [hasHydrated, isAuthenticated, role, setConnected]);
}
