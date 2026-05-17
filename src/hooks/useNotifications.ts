import { useState, useEffect } from "react";
import { supabase, isSupabaseConfigured } from "@/lib/supabase";

export interface NotificationItem {
  id: string;
  user_id?: string;
  message: string;
  type: "motivation" | "streak" | "achievement";
  read: boolean;
  created_at: string;
}

const DEFAULT_MOCK_NOTIFICATIONS: NotificationItem[] = [
  {
    id: "m-1",
    message: "AuraFit Coach welcomes you! Let's conquer your daily health goals! 🌟",
    type: "achievement",
    read: false,
    created_at: new Date().toISOString(),
  },
  {
    id: "m-2",
    message: "Your aura grows as your streak stays alive. Don't skip a single day! 🔥",
    type: "streak",
    read: false,
    created_at: new Date(Date.now() - 1000 * 60 * 60).toISOString(),
  }
];

export function useNotifications(userId?: string) {
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [loading, setLoading] = useState(true);

  // Load notifications
  const loadNotifications = async () => {
    if (!userId) return;

    try {
      setLoading(true);
      if (isSupabaseConfigured() && userId !== "00000000-0000-0000-0000-000000000000") {
        const { data, error } = await supabase
          .from("notifications")
          .select("*")
          .eq("user_id", userId)
          .order("created_at", { ascending: false });

        if (!error && data) {
          setNotifications(data);
          localStorage.setItem(`aurafit_notifications_${userId}`, JSON.stringify(data));
        }
      } else {
        // Load offline storage
        const cached = localStorage.getItem(`aurafit_notifications_${userId}`);
        if (cached) {
          setNotifications(JSON.parse(cached));
        } else {
          setNotifications(DEFAULT_MOCK_NOTIFICATIONS);
          localStorage.setItem(`aurafit_notifications_${userId}`, JSON.stringify(DEFAULT_MOCK_NOTIFICATIONS));
        }
      }
    } catch (err) {
      console.error("Failed to load notifications:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadNotifications();
  }, [userId]);

  // Mark a single notification as read
  const markAsRead = async (id: string) => {
    const updated = notifications.map((n) => (n.id === id ? { ...n, read: true } : n));
    setNotifications(updated);

    if (userId) {
      localStorage.setItem(`aurafit_notifications_${userId}`, JSON.stringify(updated));
    }

    if (isSupabaseConfigured() && userId && userId !== "00000000-0000-0000-0000-000000000000") {
      try {
        await supabase
          .from("notifications")
          .update({ read: true })
          .eq("id", id);
      } catch (err) {
        console.warn("Could not sync read status to database:", err);
      }
    }
  };

  // Mark all notifications as read
  const markAllAsRead = async () => {
    const updated = notifications.map((n) => ({ ...n, read: true }));
    setNotifications(updated);

    if (userId) {
      localStorage.setItem(`aurafit_notifications_${userId}`, JSON.stringify(updated));
    }

    if (isSupabaseConfigured() && userId && userId !== "00000000-0000-0000-0000-000000000000") {
      try {
        await supabase
          .from("notifications")
          .update({ read: true })
          .eq("user_id", userId)
          .eq("read", false);
      } catch (err) {
        console.warn("Could not sync clear status to database:", err);
      }
    }
  };

  // Add a new notification
  const addNotification = async (message: string, type: "motivation" | "streak" | "achievement") => {
    const newNotif: NotificationItem = {
      id: Math.random().toString(36).substring(7),
      user_id: userId,
      message,
      type,
      read: false,
      created_at: new Date().toISOString(),
    };

    const nextList = [newNotif, ...notifications];
    setNotifications(nextList);

    if (userId) {
      localStorage.setItem(`aurafit_notifications_${userId}`, JSON.stringify(nextList));
    }

    if (isSupabaseConfigured() && userId && userId !== "00000000-0000-0000-0000-000000000000") {
      try {
        await supabase.from("notifications").insert(newNotif);
      } catch (err) {
        console.warn("Could not push notification to database:", err);
      }
    }
  };

  const unreadCount = notifications.filter((n) => !n.read).length;

  return {
    notifications,
    loading,
    unreadCount,
    markAsRead,
    markAllAsRead,
    addNotification,
    refresh: loadNotifications,
  };
}
