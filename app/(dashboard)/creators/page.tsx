"use client";

import { useState, useEffect } from "react";
import { Search, SlidersHorizontal, ExternalLink } from "lucide-react";

const PLATFORMS = ["All", "YouTube", "TikTok", "X", "GitHub", "Spotify"];
const PLAT_MAP: Record<string, string> = {
  youtube: "YT", tiktok: "TK", twitter: "X", github: "GH", spotify: "SP", substack: "SS",
};
const trendColors: Record<string, string> = {
  rising:  "text-emerald-400 bg-emerald-500/10",
  stable:  "text-brand-300 bg-brand-500/10",
  falling: "text-red-400 bg-red-500/10",
};

function ScoreBar({ score }: { score: number }) {
  const color = score >= 80 ? "bg-emerald-500" : score >= 60 ? "bg-brand-500" : "bg-amber-500";
  return (
    <div className="flex items-center gap-2">
      <div className="flex-1 h-1 bg-surface-700 rounded-full overflow-hidden">
        <div className={`h-full ${color} rounded-full`} style={{ width: `${score}%` }} />
      </div>
      <span className="text-xs font-mono font-medium text-white w-6 text-right">{score}</span>
    </div>
  );
}

function getPrimaryPlatform(signals: any[]): string {
  if (!signals?.length) return "??";
  return PLAT_MAP[signals[0].platform] ?? signals[0].platform.slice(0,2).toUpperCase();
}

function formatFollowers(signals: any[]): string {
  const total = (signals ?? []).reduce((s: number, sig: any) => s + (sig.followers ?? 0), 0);
  if (total >= 1_000_000) return `${(total/1_000_000).toFixed(1)}M`;
  if (total >= 1_000) return `${(total/1_000).toFixed(0)}K`;
  return total ? String(total) : "—";
}

function formatGrowth(signals: any[]): string {
  const total = (signals ?? []).reduce((s: number, sig: any) => s + (sig.followers ?? 0), 0);
  const delta = (signals ?? []).reduce((s: number, sig: any) => s + (sig.followerDelta7d ?? 0), 0);
  if (!total || !delta) return "—";
  return `+${((delta / total) * 100).toFixed(1)}%`;
}

export default function CreatorsPage() {
  const [creators, setCreators] = useState<any[]>([]);
  const [loading, setLoading]   = useState(true);
  const [search, setSearch]     = useState("");
  const [platform, setPlatform] = useState("All");
  const [sortBy, setSortBy]     = useState<"score"|"growth">("score");

  useEffect(() => {
    setLoading(true);
    const params = new URLSearchParams({ sort: sortBy, limit: "50" });
    if (search) params.set("search", search);
    fetch(`/api/creators?${params}`)
      .then(r => r.json())
      .then(d => setCreators(d.creators ?? []))
      .finally(() => setLoading(false));
  }, [sortBy, search]);

  const filtered = creators.filter(c => {
    if (platform === "All") return true;
    const map: Record<string,string> = { YouTube:"YT", TikTok:"TK", X:"X", GitHub:"GH", Spotify:"SP" };
    return (c.signals ?? []).some((s: any) => (PLAT_MAP[s.platform] ?? "") === (map[platform] ?? platform));
  });

  return (
    <div className="p-6 lg:p-8 max-w-6xl">
      <div className="mb-8">
        <h1 className="font-display text-2xl font-700 text-white mb-1">Creators</h1>
        <p className="text-surface-400 text-sm">Discover and filter creators by platform, niche, and score</p>
      </div>

      <div className="flex flex-col sm:flex-row gap-3 mb-6">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-surface-500" />
          <input value={search} onChange={e => setSearch(e.target.value)}
            placeholder="Search by name or niche…"
            className="w-full pl-9 pr-4 py-2 rounded-xl bg-surface-800 border border-white/5 text-sm text-white placeholder-surface-500 focus:outline-none focus:border-brand-500/50 transition-colors" />
        </div>
        <div className="flex gap-2 overflow-x-auto pb-1">
          {PLATFORMS.map(p => (
            <button key={p} onClick={() => setPlatform(p)}
              className={`px-3 py-2 rounded-lg text-xs whitespace-nowrap transition-colors ${
                platform === p
                  ? "bg-brand-500/15 text-brand-300 border border-brand-500/30"
                  : "bg-surface-800 text-surface-400 border border-white/5 hover:text-white"
              }`}>{p}</button>
          ))}
        </div>
        <button onClick={() => setSortBy(s => s === "score" ? "growth" : "score")}
          className="flex items-center gap-2 px-3 py-2 rounded-xl bg-surface-800 border border-white/5 text-xs text-surface-400 hover:text-white transition-colors shrink-0">
          <SlidersHorizontal className="w-3.5 h-3.5" />
          Sort: {sortBy === "score" ? "Score" : "Growth"}
        </button>
      </div>

      <div className="rounded-2xl border border-white/5 bg-surface-800/30 overflow-hidden">
        <div className="grid grid-cols-[auto_1fr_auto_auto_auto_auto] gap-x-4 px-5 py-2.5 border-b border-white/5 text-xs text-surface-500 font-medium">
          <span>#</span><span>Creator</span>
          <span className="hidden sm:block">Followers</span>
          <span className="hidden sm:block">Growth 7d</span>
          <span>Trend</span><span>Score</span>
        </div>
        {loading ? (
          <div className="px-5 py-12 text-center text-sm text-surface-500">Loading creators…</div>
        ) : filtered.length === 0 ? (
          <div className="px-5 py-12 text-center text-sm text-surface-500">No creators found</div>
        ) : (
          <div className="divide-y divide-white/[0.04]">
            {filtered.map((c, i) => (
              <a key={c.id} href={`/creators/${c.id}`}
                className="grid grid-cols-[auto_1fr_auto_auto_auto_auto] gap-x-4 items-center px-5 py-3.5 hover:bg-white/[0.02] transition-colors group">
                <span className="text-xs font-mono text-surface-600">{i+1}</span>
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-8 h-8 rounded-lg bg-surface-700 flex items-center justify-center text-xs font-mono text-surface-300 shrink-0">
                    {getPrimaryPlatform(c.signals)}
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5">
                      <p className="text-sm font-medium text-white truncate">{c.name}</p>
                      <ExternalLink className="w-3 h-3 text-surface-600 opacity-0 group-hover:opacity-100 transition-opacity shrink-0" />
                    </div>
                    <p className="text-xs text-surface-400 truncate">{c.niche}</p>
                  </div>
                </div>
                <span className="text-xs text-surface-300 font-mono hidden sm:block">{formatFollowers(c.signals)}</span>
                <span className="text-xs text-emerald-400 font-mono hidden sm:block">{formatGrowth(c.signals)}</span>
                <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${trendColors[c.score?.trend ?? "stable"]}`}>
                  {c.score?.trend ?? "stable"}
                </span>
                <div className="w-24"><ScoreBar score={c.score?.total ?? 0} /></div>
              </a>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
