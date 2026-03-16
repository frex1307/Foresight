"use client";

import { useEffect, useState } from "react";
import { TrendingUp, Users, Bell, Zap } from "lucide-react";

const PLAT_MAP: Record<string, string> = {
  youtube: "YT", tiktok: "TK", twitter: "X", github: "GH", spotify: "SP", substack: "SS",
};

function ScoreRing({ score }: { score: number }) {
  const size = 40, r = (size-5)/2, circ = 2*Math.PI*r, offset = circ-(score/100)*circ;
  const color = score >= 80 ? "#34d399" : score >= 60 ? "#7585ff" : "#f59e0b";
  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
      <circle cx={size/2} cy={size/2} r={r} fill="none" stroke="rgba(255,255,255,0.06)" strokeWidth={2.5}/>
      <circle cx={size/2} cy={size/2} r={r} fill="none" stroke={color} strokeWidth={2.5}
        strokeLinecap="round" strokeDasharray={circ} strokeDashoffset={offset}
        transform={`rotate(-90 ${size/2} ${size/2})`}/>
      <text x="50%" y="50%" textAnchor="middle" dominantBaseline="central"
        fontSize={11} fontWeight={600} fill={color}>{score}</text>
    </svg>
  );
}

export default function DashboardPage() {
  const [creators, setCreators] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/creators?limit=10&sort=score")
      .then(r => r.json())
      .then(d => setCreators(d.creators ?? []))
      .finally(() => setLoading(false));
  }, []);

  const avgScore = creators.length
    ? Math.round(creators.reduce((s, c) => s + (c.score?.total ?? 0), 0) / creators.length)
    : 0;

  const stats = [
    { label: "Creators tracked", icon: Users,      color: "text-brand-400",   value: creators.length ? `${creators.length}+` : "—" },
    { label: "Avg score today",  icon: TrendingUp, color: "text-emerald-400", value: avgScore || "—" },
    { label: "Active alerts",    icon: Bell,       color: "text-amber-400",   value: "—" },
    { label: "Tokens launched",  icon: Zap,        color: "text-brand-300",   value: "—" },
  ];

  return (
    <div className="p-6 lg:p-8 max-w-6xl">
      <div className="mb-8">
        <h1 className="font-display text-2xl font-700 text-white mb-1">Overview</h1>
        <p className="text-surface-400 text-sm">
          {new Date().toLocaleDateString("en-US", { weekday:"long", year:"numeric", month:"long", day:"numeric" })}
        </p>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {stats.map(({ label, icon: Icon, color, value }) => (
          <div key={label} className="p-4 rounded-2xl border border-white/5 bg-surface-800/40">
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs text-surface-400">{label}</span>
              <Icon className={`w-4 h-4 ${color}`} />
            </div>
            <p className="text-2xl font-display font-700 text-white">{value}</p>
          </div>
        ))}
      </div>

      <div className="rounded-2xl border border-white/5 bg-surface-800/30 overflow-hidden">
        <div className="px-5 py-4 border-b border-white/5 flex items-center justify-between">
          <h2 className="font-medium text-white text-sm">Top creators this week</h2>
          <span className="text-xs text-brand-400 font-mono bg-brand-500/10 px-2 py-0.5 rounded-full">Live</span>
        </div>
        {loading ? (
          <div className="px-5 py-12 text-center text-sm text-surface-500">Loading…</div>
        ) : (
          <div className="divide-y divide-white/[0.04]">
            {creators.map((c, i) => {
              const platLabel = PLAT_MAP[c.signals?.[0]?.platform] ?? "??";
              const delta = c.score?.delta7d ?? 0;
              return (
                <a key={c.id} href={`/creators/${c.id}`}
                  className="flex items-center gap-4 px-5 py-3.5 hover:bg-white/[0.02] transition-colors">
                  <span className="text-xs font-mono text-surface-600 w-4 shrink-0">{i+1}</span>
                  <div className="w-8 h-8 rounded-lg bg-surface-700 flex items-center justify-center text-xs font-mono text-surface-300 shrink-0">
                    {platLabel}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-white">{c.name}</p>
                    <p className="text-xs text-surface-400">{c.niche}</p>
                  </div>
                  {delta !== 0 && (
                    <span className={`text-xs font-mono ${delta > 0 ? "text-emerald-400" : "text-red-400"}`}>
                      {delta > 0 ? "+" : ""}{delta}
                    </span>
                  )}
                  <ScoreRing score={c.score?.total ?? 0} />
                </a>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
