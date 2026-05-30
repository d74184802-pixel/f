"use client";

import { create } from "zustand";

interface SocketConnectionState {
  isConnected: boolean;
  setConnected: (connected: boolean) => void;
}

export const useSocketConnectionStore = create<SocketConnectionState>((set) => ({
  isConnected: false,
  setConnected: (connected) => set({ isConnected: connected }),
}));
