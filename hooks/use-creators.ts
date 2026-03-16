import { useState, useEffect } from "react";
import type { Creator } from "@/types";

interface UseCreatorsOptions {
  platform?: string;
  sort?: "score" | "growth";
  limit?: number;
}

export function useCreators(opts: UseCreatorsOptions = {}) {
  const [creators, setCreators] = useState<Creator[]>([]);
  const [loading, setLoading]   = useState(true);
  const [error, setError]       = useState<string | null>(null);

  useEffect(() => {
    const params = new URLSearchParams();
    if (opts.platform) params.set("platform", opts.platform);
    if (opts.sort)     params.set("sort", opts.sort);
    if (opts.limit)    params.set("limit", String(opts.limit));

    setLoading(true);
    fetch(`/api/creators?${params}`)
      .then((r) => r.json())
      .then((d) => { setCreators(d.creators ?? []); setError(null); })
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, [opts.platform, opts.sort, opts.limit]);

  return { creators, loading, error };
}

export function useScout(limit = 20) {
  const [creators, setCreators] = useState<Creator[]>([]);
  const [loading, setLoading]   = useState(true);

  useEffect(() => {
    fetch("/api/scout", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ limit }),
    })
      .then((r) => r.json())
      .then((d) => setCreators(d.creators ?? []))
      .finally(() => setLoading(false));
  }, [limit]);

  return { creators, loading };
}
