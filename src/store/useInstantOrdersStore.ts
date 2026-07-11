"use client";

import { create } from "zustand";
import type { InstantSessionOrder } from "@/src/types/gameOrders.types";

interface InstantOrdersState {
  orders: InstantSessionOrder[];
  recordOrder: (order: InstantSessionOrder) => void;
  updateOrder: (id: string, patch: Partial<InstantSessionOrder>) => void;
}

const MAX_ORDERS = 80;

export const useInstantOrdersStore = create<InstantOrdersState>((set) => ({
  orders: [],

  recordOrder: (order) => {
    set((state) => ({
      orders: [order, ...state.orders.filter((item) => item.id !== order.id)].slice(0, MAX_ORDERS),
    }));
  },

  updateOrder: (id, patch) => {
    set((state) => ({
      orders: state.orders.map((order) => (order.id === id ? { ...order, ...patch } : order)),
    }));
  },
}));
