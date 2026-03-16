"use client";

import { useState } from "react";
import { TrendingUp, Zap, AlertCircle, Check, CheckCheck } from "lucide-react";
import { cn } from "@/lib/utils";

const INITIAL_ALERTS = [
  {
    id: "a1", creatorId: "3", name: "Neon Circuits", niche: "Solana Dev", platform: "GH",
    type: "score_spike" as const,
    message: "Score jumped from 62 → 84 in 72h. Growth rate accelerating on GitHub (+420 stars/week).",
    scoreDelta: 22, read: false, createdAt: "2026-03-17T08:14:00Z",
  },
  {
    id: "a2", creatorId: "2", name: "Sherry Listens", niche: "DeFi Research", platform: "X",
    type: "viral_signal" as const,
    message: "Engagement rate spiked to 14.2% after thread on Solana fee markets. Follower growth +7.1% this week.",
    scoreDelta: 9, read: false, createdAt: "2026-03-17T06:30:00Z",
  },
  {
    id: "a3", creatorId: "10", name: "Yuki Tanaka", niche: "Rust Dev", platform: "GH",
    type: "token_opportunity" as const,
    message: "No token exists on Bags yet. Score is 60 and rising — timing window open.",
    scoreDelta: 8, read: true, createdAt: "2026-03-16T22:00:00Z",
  },
  {
    id: "a4", creatorId: "7", name: "Dmitri Volkov", niche: "AI Research", platform: "X",
    type: "score_spike" as const,
    message: "Score crossed the 65 threshold you set. Steady growth across X and YouTube.",
    scoreDelta: 5, read: true, createdAt: "2026-03-16T14:45:00Z",
  },
];

const TYPE_META = {
  score_spike:       { label: "Score spike",       icon: TrendingUp,  color: "text-brand-400",   bg: "bg-brand-500/10 border-brand-500/20"   },
  viral_signal:      { label: "Viral signal",      icon: Zap,         color: "text-amber-400",   bg: "bg-amber-500/10 border-amber-500/20"   },
  token_opportunity: { label: "Token opportunity", icon: AlertCircle, color: "text-emerald-400", bg: "bg-emerald-500/10 border-emerald-500/20"},
};

function timeAgo(iso: string): string {
  const diff = Date.now() - new Date(iso).getTime();
  const h = Math.floor(diff / 3_600_000);
  if (h < 1) return "just now";
  if (h < 24) return `${h}h ago`;
  return `${Math.floor(h / 24)}d ago`;
}

export default function AlertsPage() {
  const [alerts, setAlerts] = useState(INITIAL_ALERTS);

  const unread = alerts.filter((a) => !a.read).length;

  const markAll = () => setAlerts((prev) => prev.map((a) => ({ ...a, read: true })));
  const markOne = (id: string) => setAlerts((prev) => prev.map((a) => a.id === id ? { ...a, read: true } : a));

  return (
    <div className="p-6 lg:p-8 max-w-3xl">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="font-display text-2xl font-700 text-white mb-1">Alerts</h1>
          <p className="text-surface-400 text-sm">
            {unread > 0 ? `${unread} unread alert${unread > 1 ? "s" : ""}` : "All caught up"}
          </p>
        </div>
        {unread > 0 && (
          <button
            onClick={markAll}
            className="flex items-center gap-2 px-3 py-2 rounded-xl border border-white/10 text-xs text-surface-400 hover:text-white hover:border-white/20 transition-colors"
          >
            <CheckCheck className="w-3.5 h-3.5" /> Mark all read
          </button>
        )}
      </div>

      <div className="space-y-3">
        {alerts.map((alert) => {
          const meta = TYPE_META[alert.type];
          const Icon = meta.icon;
          return (
            <div
              key={alert.id}
              className={cn(
                "p-4 rounded-2xl border transition-colors",
                alert.read
                  ? "border-white/5 bg-surface-800/20"
                  : "border-white/10 bg-surface-800/50"
              )}
            >
              <div className="flex items-start gap-3">
                <div className={`p-2 rounded-xl border shrink-0 ${meta.bg}`}>
                  <Icon className={`w-4 h-4 ${meta.color}`} />
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-3 mb-1">
                    <div className="flex items-center gap-2 min-w-0">
                      <span className={`text-xs font-medium ${meta.color}`}>{meta.label}</span>
                      {!alert.read && (
                        <span className="w-1.5 h-1.5 rounded-full bg-brand-400 shrink-0" />
                      )}
                    </div>
                    <span className="text-xs text-surface-500 shrink-0">{timeAgo(alert.createdAt)}</span>
                  </div>

                  <div className="flex items-center gap-2 mb-2">
                    <div className="w-5 h-5 rounded bg-surface-700 flex items-center justify-center text-[9px] font-mono text-surface-400">
                      {alert.platform}
                    </div>
                    <p className="text-sm font-medium text-white">{alert.name}</p>
                    <span className="text-xs text-surface-500">{alert.niche}</span>
                    <span className="text-xs font-mono text-emerald-400 ml-auto">+{alert.scoreDelta} pts</span>
                  </div>

                  <p className="text-xs text-surface-400 leading-relaxed mb-3">{alert.message}</p>

                  <div className="flex items-center gap-2">
                    <a
                      href={`/creators/${alert.creatorId}`}
                      className="text-xs text-brand-400 hover:text-brand-300 transition-colors"
                    >
                      View creator →
                    </a>
                    {!alert.read && (
                      <button
                        onClick={() => markOne(alert.id)}
                        className="ml-auto flex items-center gap-1 text-xs text-surface-500 hover:text-surface-300 transition-colors"
                      >
                        <Check className="w-3 h-3" /> Mark read
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
