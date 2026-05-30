"use client";

import { create } from "zustand";
import type { AppNotification, AppNotificationKind } from "@/src/types/notification.types";

const MAX_NOTIFICATIONS = 50;
const pushedNotificationIds = new Set<string>();

interface AddNotificationInput {
  id: string;
  kind: AppNotificationKind;
  title: string;
  body: string;
  href?: string;
}

interface NotificationState {
  notifications: AppNotification[];
  unreadCount: number;
  push: (input: AddNotificationInput) => void;
  markRead: (id: string) => void;
  markAllRead: () => void;
  remove: (id: string) => void;
  reset: () => void;
}

function countUnread(notifications: AppNotification[]): number {
  return notifications.filter((item) => !item.read).length;
}

export const useNotificationStore = create<NotificationState>((set) => ({
  notifications: [],
  unreadCount: 0,
  push: (input) => {
    if (pushedNotificationIds.has(input.id)) {
      return;
    }

    pushedNotificationIds.add(input.id);

    set((state) => {
      if (state.notifications.some((item) => item.id === input.id)) {
        return state;
      }

      const notification: AppNotification = {
        ...input,
        read: false,
        createdAt: new Date().toISOString(),
      };

      const notifications = [notification, ...state.notifications].slice(0, MAX_NOTIFICATIONS);

      return {
        notifications,
        unreadCount: countUnread(notifications),
      };
    });
  },
  markRead: (id) => {
    set((state) => {
      const notifications = state.notifications.map((item) =>
        item.id === id ? { ...item, read: true } : item,
      );

      return {
        notifications,
        unreadCount: countUnread(notifications),
      };
    });
  },
  markAllRead: () => {
    set((state) => ({
      notifications: state.notifications.map((item) => ({ ...item, read: true })),
      unreadCount: 0,
    }));
  },
  remove: (id) => {
    set((state) => {
      const notifications = state.notifications.filter((item) => item.id !== id);
      pushedNotificationIds.delete(id);

      return {
        notifications,
        unreadCount: countUnread(notifications),
      };
    });
  },
  reset: () => {
    pushedNotificationIds.clear();
    set({ notifications: [], unreadCount: 0 });
  },
}));
