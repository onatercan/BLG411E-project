import { useState, useEffect, useCallback } from "react";

export type ActivityType = "order" | "raffle_entry";

export interface RecentActivity {
  id: string;
  type: ActivityType;
  title: string;
  description: string;
  timestamp: string;
  metadata?: {
    orderId?: string;
    raffleId?: string;
    raffleName?: string;
    orderTotal?: number;
  };
}

const STORAGE_KEY = "recent-activity";

export function useRecentActivity() {
  const [activities, setActivities] = useState<RecentActivity[]>([]);

  useEffect(() => {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      try {
        const parsed = JSON.parse(stored);
        setActivities(parsed);
      } catch (error) {
        console.error("Failed to parse recent activity:", error);
      }
    }
  }, []);

  const addActivity = useCallback((activity: Omit<RecentActivity, "id" | "timestamp">) => {
    const newActivity: RecentActivity = {
      ...activity,
      id: crypto.randomUUID(),
      timestamp: new Date().toISOString(),
    };

    setActivities((prev) => {
      const updated = [newActivity, ...prev].slice(0, 20);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
      return updated;
    });
  }, []);

  const clearActivities = useCallback(() => {
    setActivities([]);
    localStorage.removeItem(STORAGE_KEY);
  }, []);

  return {
    activities,
    addActivity,
    clearActivities,
  };
}

