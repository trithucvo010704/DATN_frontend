"use client";

import React, { createContext, useCallback, useContext, useEffect, useState } from "react";
import { api } from "./api";
import { useAuth } from "./auth";

export interface NotificationType {
  id?: string;
  title: string;
  message: string;
  timestamp?: string;
  read?: boolean;
  isRead?: boolean;
}

interface NotificationContextType {
  notifications: NotificationType[];
  hasUnread: boolean;
  addNotification: (noti: NotificationType) => void;
  markAllAsRead: () => Promise<void>;
  refreshNotifications: () => Promise<void>;
}

const NotificationContext = createContext<NotificationContextType | undefined>(undefined);

export function NotificationProvider({ children }: { children: React.ReactNode }) {
  const { isLoggedIn } = useAuth();
  const [notifications, setNotifications] = useState<NotificationType[]>([]);
  const [hasUnread, setHasUnread] = useState(false);

  const refreshNotifications = useCallback(async () => {
    if (!isLoggedIn) return;
    try {
      const res = await api("/base/notifications?page=1&limit=20");
      const list = Array.isArray(res) ? res : res?.content || res?.data || [];
      setNotifications(list);
      setHasUnread(list.some((item: any) => item.isRead === false || item.read === false));
    } catch {
      // Polling should be quiet; users can still open the notifications page manually.
    }
  }, [isLoggedIn]);

  useEffect(() => {
    if (!isLoggedIn) {
      setNotifications([]);
      setHasUnread(false);
      return;
    }

    refreshNotifications();
    const intervalId = window.setInterval(refreshNotifications, 60_000);
    return () => window.clearInterval(intervalId);
  }, [isLoggedIn, refreshNotifications]);

  const value: NotificationContextType = {
    notifications,
    hasUnread,
    addNotification(noti) {
      setNotifications((prev) => [noti, ...prev]);
      setHasUnread(true);
    },
    async markAllAsRead() {
      await api("/base/notifications/read-all", { method: "POST" });
      setHasUnread(false);
      setNotifications((prev) => prev.map((item) => ({ ...item, read: true, isRead: true })));
    },
    refreshNotifications,
  };

  return <NotificationContext.Provider value={value}>{children}</NotificationContext.Provider>;
}

export function useNotifications() {
  const context = useContext(NotificationContext);
  if (!context) throw new Error("useNotifications must be used within NotificationProvider");
  return context;
}
