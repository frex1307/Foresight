"use client";

import { useState } from "react";
import Link from "next/link";
import { Bell, BellOff, Trash2, ExternalLink, Plus } from "lucide-react";
import { cn } from "@/lib/utils";

const INITIAL_WATCHLIST = [
  { id: "w1", creatorId: "3", name: "Neon Circuits",   niche: "Solana Dev",      platform: "GH", score: 84, delta: "+22", alertEnabled: true,  threshold: 5  },
  { id: "w2", creatorId: "2", name: "Sherry Listens",  niche: "DeFi Research",   platform: "X",  score: 87, delta: "+9",  alertEnabled: true,  threshold: 5  },
  { id: "w3", creatorId: "7", name: "Dmitri Volkov",   niche: "AI Research",     platform: "X",  score: 68, delta: "+5",  alertEnabled: false, threshold: 10 },
  { id: "w4", creatorId:"10", name: "Yuki Tanaka",     niche: "Rust Development",platform: "GH", score: 60, delta: "+8",  alertEnabled: true,  threshold: 8  },
];

function ScoreRing({ score }: { score: number }) {
  const size = 36;
  const r = (size - 4) / 2;
  const circ = 2 * Math.PI * r;
  const offset = circ - (score / 100) * circ;
  const color = score >= 80 ? "#34d399" : score >= 60 ? "#7585ff" : "#f59e0b";
  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
      <circle cx={size/2} cy={size/2} r={r} fill="none" stroke="rgba(255,255,255,0.06)" strokeWidth={2} />
      <circle cx={size/2} cy={size/2} r={r} fill="none" stroke={color} strokeWidth={2}
        strokeLinecap="round" strokeDasharray={circ} strokeDashoffset={offset}
        transform={`rotate(-90 ${size/2} ${size/2})`} />
      <text x="50%" y="50%" textAnchor="middle" dominantBaseline="central"
        fontSize={10} fontWeight={600} fill={color}>{score}</text>
    </svg>
  );
}

export default function WatchlistPage() {
  const [items, setItems] = useState(INITIAL_WATCHLIST);

  const toggleAlert = (id: string) => {
    setItems((prev) => prev.map((w) => w.id === id ? { ...w, alertEnabled: !w.alertEnabled } : w));
  };

  const remove = (id: string) => {
    setItems((prev) => prev.filter((w) => w.id !== id));
  };

  return (
    <div className="p-6 lg:p-8 max-w-4xl">
      <div className="flex items-start justify-between mb-8">
        <div>
          <h1 className="font-display text-2xl font-700 text-white mb-1">Watchlist</h1>
          <p className="text-surface-400 text-sm">{items.length} creators tracked · {items.filter(w => w.alertEnabled).length} with alerts active</p>
        </div>
        <Link
          href="/creators"
          className="flex items-center gap-2 px-4 py-2 rounded-xl bg-brand-500 hover:bg-brand-400 transition-colors text-sm font-medium"
        >
          <Plus className="w-4 h-4" /> Add creator
        </Link>
      </div>

      {items.length === 0 ? (
        <div className="text-center py-20 rounded-2xl border border-dashed border-white/10">
          <p className="text-surface-400 text-sm mb-4">Your watchlist is empty.</p>
          <Link href="/creators" className="text-brand-400 text-sm hover:text-brand-300 transition-colors">
            Browse creators →
          </Link>
        </div>
      ) : (
        <div className="space-y-3">
          {items.map((w) => (
            <div
              key={w.id}
              className="flex items-center gap-4 p-4 rounded-2xl border border-white/5 bg-surface-800/30 hover:bg-surface-800/50 transition-colors group"
            >
              <div className="w-9 h-9 rounded-xl bg-surface-700 flex items-center justify-center text-xs font-mono text-surface-300 shrink-0">
                {w.platform}
              </div>

              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <Link
                    href={`/creators/${w.creatorId}`}
                    className="text-sm font-medium text-white hover:text-brand-300 transition-colors flex items-center gap-1"
                  >
                    {w.name}
                    <ExternalLink className="w-3 h-3 opacity-0 group-hover:opacity-60 transition-opacity" />
                  </Link>
                </div>
                <p className="text-xs text-surface-400">{w.niche}</p>
              </div>

              <span className="text-xs font-mono text-emerald-400 hidden sm:block">{w.delta}</span>

              <ScoreRing score={w.score} />

              {/* Alert threshold */}
              <div className="hidden sm:flex items-center gap-2 text-xs text-surface-500">
                <span>Alert at</span>
                <span className="font-mono text-surface-300">+{w.threshold}</span>
              </div>

              {/* Toggle alert */}
              <button
                onClick={() => toggleAlert(w.id)}
                title={w.alertEnabled ? "Disable alert" : "Enable alert"}
                className={cn(
                  "p-2 rounded-lg transition-colors",
                  w.alertEnabled
                    ? "text-brand-400 bg-brand-500/10 hover:bg-brand-500/20"
                    : "text-surface-500 hover:text-surface-300 hover:bg-surface-700"
                )}
              >
                {w.alertEnabled ? <Bell className="w-4 h-4" /> : <BellOff className="w-4 h-4" />}
              </button>

              {/* Remove */}
              <button
                onClick={() => remove(w.id)}
                className="p-2 rounded-lg text-surface-600 hover:text-red-400 hover:bg-red-500/10 transition-colors"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>
      )}

      {/* Tip */}
      <div className="mt-6 p-4 rounded-xl border border-brand-500/15 bg-brand-500/5">
        <p className="text-xs text-brand-300">
          Alerts fire when a creator's Foresight score rises by your set threshold within a 24h window.
          You'll receive a notification and an email.
        </p>
      </div>
    </div>
  );
}
