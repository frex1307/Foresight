import { useState, useEffect, useCallback } from "react";
import type { WatchlistEntry } from "@/types";

export function useWatchlist(userId: string | null) {
  const [items, setItems]   = useState<WatchlistEntry[]>([]);
  const [loading, setLoading] = useState(false);

  const refresh = useCallback(async () => {
    if (!userId) return;
    setLoading(true);
    const res = await fetch(`/api/watchlist?userId=${userId}`);
    const data = await res.json();
    setItems(data.items ?? []);
    setLoading(false);
  }, [userId]);

  useEffect(() => { refresh(); }, [refresh]);

  const add = async (creatorId: string, alertEnabled = true, alertThreshold = 5) => {
    await fetch("/api/watchlist", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ userId, creatorId, alertEnabled, alertThreshold }),
    });
    await refresh();
  };

  const remove = async (creatorId: string) => {
    await fetch(`/api/watchlist?userId=${userId}&creatorId=${creatorId}`, { method: "DELETE" });
    setItems((prev) => prev.filter((w) => w.creatorId !== creatorId));
  };

  const isWatched = (creatorId: string) => items.some((w) => w.creatorId === creatorId);

  return { items, loading, add, remove, isWatched, refresh };
}
