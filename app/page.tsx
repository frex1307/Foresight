"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { ArrowRight, TrendingUp, Zap, Eye, BarChart3, Bell, Globe } from "lucide-react";

const MOCK_CREATORS = [
  { name: "Alex Xu",        niche: "System Design",   score: 91, trend: "+14", platform: "YT" },
  { name: "Sherry Listens", niche: "DeFi Research",   score: 87, trend: "+9",  platform: "X"  },
  { name: "Neon Circuits",  niche: "Solana Dev",      score: 84, trend: "+22", platform: "GH" },
  { name: "Mika Ohara",     niche: "AI Hardware",     score: 79, trend: "+7",  platform: "YT" },
  { name: "Pablo Vega",     niche: "On-chain Gaming", score: 76, trend: "+11", platform: "TK" },
];

const FEATURES = [
  {
    icon: Eye,
    title: "Early signal detection",
    desc: "Track growth velocity, engagement acceleration, and niche saturation across YouTube, TikTok, X, GitHub, and Spotify — before breakout.",
  },
  {
    icon: BarChart3,
    title: "Composite scoring",
    desc: "Four-axis model: growth rate, niche fit, viral potential, and timing. One number tells you how early you really are.",
  },
  {
    icon: Bell,
    title: "Real-time alerts",
    desc: "Watchlist notifications the moment a tracked creator's score spikes. First to know, first to act.",
  },
  {
    icon: Globe,
    title: "Multi-platform intelligence",
    desc: "Signals aggregated across platforms with cross-correlation. A creator's GitHub stars and TikTok views tell the same story.",
  },
  {
    icon: Zap,
    title: "One-click launch",
    desc: "Found your target? Launch their token directly from Foresight. Privy wallet, Bags API — no context switch.",
  },
  {
    icon: TrendingUp,
    title: "Weekly hot list",
    desc: "Curated every Monday: the ten creators most likely to break through this week, with reasoning.",
  },
];

function ScoreRing({ score, size = 48 }: { score: number; size?: number }) {
  const r = (size - 6) / 2;
  const circ = 2 * Math.PI * r;
  const offset = circ - (score / 100) * circ;
  const color = score >= 80 ? "#34d399" : score >= 60 ? "#7585ff" : "#f59e0b";

  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="shrink-0">
      <circle cx={size/2} cy={size/2} r={r} fill="none" stroke="rgba(255,255,255,0.06)" strokeWidth={3} />
      <circle
        cx={size/2} cy={size/2} r={r}
        fill="none"
        stroke={color}
        strokeWidth={3}
        strokeLinecap="round"
        strokeDasharray={circ}
        strokeDashoffset={offset}
        transform={`rotate(-90 ${size/2} ${size/2})`}
        style={{ transition: "stroke-dashoffset 0.8s ease" }}
      />
      <text
        x="50%" y="50%"
        textAnchor="middle" dominantBaseline="central"
        fontSize={size * 0.26} fontWeight={600}
        fill={color}
      >
        {score}
      </text>
    </svg>
  );
}

function CreatorRow({ creator, delay }: { creator: typeof MOCK_CREATORS[0]; delay: number }) {
  return (
    <div
      className="flex items-center gap-3 px-4 py-3 rounded-xl border border-white/5 bg-white/[0.03] hover:bg-white/[0.06] transition-colors animate-fade-up"
      style={{ animationDelay: `${delay}ms`, animationFillMode: "both", opacity: 0 }}
    >
      <div className="w-8 h-8 rounded-lg bg-surface-700 flex items-center justify-center text-xs font-mono text-surface-300 shrink-0">
        {creator.platform}
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-sm font-medium text-white truncate">{creator.name}</p>
        <p className="text-xs text-surface-400 truncate">{creator.niche}</p>
      </div>
      <div className="text-xs text-emerald-400 font-mono font-medium shrink-0">{creator.trend}</div>
      <ScoreRing score={creator.score} size={40} />
    </div>
  );
}

export default function LandingPage() {
  const [mounted, setMounted] = useState(false);
  const heroRef = useRef<HTMLDivElement>(null);

  useEffect(() => { setMounted(true); }, []);

  return (
    <div className="min-h-screen bg-surface-900 text-white overflow-x-hidden">

      {/* Nav */}
      <nav className="fixed top-0 inset-x-0 z-50 border-b border-white/5 bg-surface-900/80 backdrop-blur-md">
        <div className="max-w-6xl mx-auto px-6 h-14 flex items-center justify-between">
          <span className="font-display text-lg font-700 tracking-tight">
            fore<span className="text-brand-400">sight</span>
          </span>
          <div className="flex items-center gap-6">
            <Link href="#features" className="text-sm text-surface-300 hover:text-white transition-colors hidden sm:block">
              Features
            </Link>
            <Link href="#how-it-works" className="text-sm text-surface-300 hover:text-white transition-colors hidden sm:block">
              How it works
            </Link>
            <Link
              href="/login"
              className="flex items-center gap-2 px-4 py-1.5 rounded-lg bg-brand-500 hover:bg-brand-400 transition-colors text-sm font-medium"
            >
              Get early access <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero */}
      <section ref={heroRef} className="relative pt-32 pb-24 px-6 bg-grid">
        {/* Radial glow */}
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
          <div className="w-[600px] h-[400px] rounded-full bg-brand-600/20 blur-[120px]" />
        </div>

        <div className="relative max-w-5xl mx-auto text-center">
          <div
            className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-brand-500/30 bg-brand-500/10 text-brand-300 text-xs font-medium mb-8 animate-fade-in"
            style={{ animationFillMode: "both", opacity: 0 }}
          >
            <span className="w-1.5 h-1.5 rounded-full bg-brand-400 animate-pulse" />
            Scanning 50,000+ creators in real time
          </div>

          <h1
            className="font-display text-5xl sm:text-7xl font-800 tracking-tight leading-[1.05] mb-6 animate-fade-up"
            style={{ animationDelay: "100ms", animationFillMode: "both", opacity: 0 }}
          >
            <span className="text-gradient">Know who's next</span>
            <br />
            <span className="text-surface-300 text-4xl sm:text-5xl font-500">before anyone else does.</span>
          </h1>

          <p
            className="text-surface-300 text-lg sm:text-xl max-w-2xl mx-auto mb-10 leading-relaxed animate-fade-up"
            style={{ animationDelay: "200ms", animationFillMode: "both", opacity: 0 }}
          >
            Foresight aggregates growth signals across every platform and surfaces creators on the verge of breakout —
            giving you the timing advantage to act before the market catches up.
          </p>

          <div
            className="flex flex-col sm:flex-row items-center justify-center gap-3 animate-fade-up"
            style={{ animationDelay: "300ms", animationFillMode: "both", opacity: 0 }}
          >
            <Link
              href="/login"
              className="flex items-center gap-2 px-6 py-3 rounded-xl bg-brand-500 hover:bg-brand-400 transition-all font-medium glow-brand"
            >
              Start scouting <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              href="#how-it-works"
              className="px-6 py-3 rounded-xl border border-white/10 hover:border-white/20 hover:bg-white/[0.04] transition-all text-surface-300 hover:text-white"
            >
              See how it works
            </Link>
          </div>
        </div>

        {/* Live preview panel */}
        {mounted && (
          <div
            className="relative max-w-sm mx-auto mt-20 animate-fade-up"
            style={{ animationDelay: "500ms", animationFillMode: "both", opacity: 0 }}
          >
            <div className="rounded-2xl border border-white/10 bg-surface-800/60 backdrop-blur-sm overflow-hidden border-spin">
              <div className="px-4 py-3 border-b border-white/5 flex items-center justify-between">
                <span className="text-xs font-medium text-surface-300">Weekly hot list</span>
                <span className="text-xs text-brand-400 font-mono">LIVE</span>
              </div>
              <div className="p-3 space-y-2">
                {MOCK_CREATORS.map((c, i) => (
                  <CreatorRow key={c.name} creator={c} delay={600 + i * 80} />
                ))}
              </div>
            </div>
          </div>
        )}
      </section>

      {/* Stats strip */}
      <section className="border-y border-white/5 bg-surface-800/30">
        <div className="max-w-6xl mx-auto px-6 py-10 grid grid-cols-2 sm:grid-cols-4 gap-8 text-center">
          {[
            { label: "Creators tracked",   value: "50K+" },
            { label: "Platforms covered",  value: "6"    },
            { label: "Avg lead time",      value: "11d"  },
            { label: "Signal accuracy",    value: "84%"  },
          ].map(({ label, value }) => (
            <div key={label}>
              <p className="font-display text-3xl font-700 text-gradient-brand">{value}</p>
              <p className="text-sm text-surface-400 mt-1">{label}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Features */}
      <section id="features" className="max-w-6xl mx-auto px-6 py-24">
        <div className="text-center mb-16">
          <h2 className="font-display text-4xl font-700 tracking-tight mb-4">
            Every signal. One score.
          </h2>
          <p className="text-surface-400 text-lg max-w-xl mx-auto">
            Built for people who want to move before the crowd — not after it.
          </p>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {FEATURES.map(({ icon: Icon, title, desc }) => (
            <div
              key={title}
              className="p-6 rounded-2xl border border-white/5 bg-surface-800/40 hover:border-brand-500/30 hover:bg-surface-800/60 transition-all card-lift group"
            >
              <div className="w-10 h-10 rounded-xl bg-brand-500/10 border border-brand-500/20 flex items-center justify-center mb-5 group-hover:bg-brand-500/20 transition-colors">
                <Icon className="w-4.5 h-4.5 text-brand-400" />
              </div>
              <h3 className="font-medium text-white mb-2">{title}</h3>
              <p className="text-sm text-surface-400 leading-relaxed">{desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* How it works */}
      <section id="how-it-works" className="bg-surface-800/20 border-y border-white/5">
        <div className="max-w-6xl mx-auto px-6 py-24">
          <div className="text-center mb-16">
            <h2 className="font-display text-4xl font-700 tracking-tight mb-4">How Foresight works</h2>
            <p className="text-surface-400 text-lg max-w-xl mx-auto">
              Three steps from signal to opportunity.
            </p>
          </div>

          <div className="grid sm:grid-cols-3 gap-8 relative">
            <div className="hidden sm:block absolute top-8 left-1/3 right-1/3 h-px bg-gradient-to-r from-transparent via-brand-500/30 to-transparent" />
            {[
              {
                step: "01",
                title: "Continuous scanning",
                desc: "Our crawler monitors growth signals across YouTube, TikTok, X, GitHub, Spotify, and Substack — refreshing every hour.",
              },
              {
                step: "02",
                title: "Score computation",
                desc: "The Foresight engine weights growth rate, niche fit, viral potential, and timing momentum into a single 0–100 score.",
              },
              {
                step: "03",
                title: "Act first",
                desc: "Get alerted when scores spike. Launch a token directly from Foresight and capture the upside before discovery.",
              },
            ].map(({ step, title, desc }) => (
              <div key={step} className="text-center">
                <div className="w-14 h-14 rounded-2xl bg-surface-700 border border-white/10 flex items-center justify-center mx-auto mb-5">
                  <span className="font-mono text-brand-400 text-sm font-600">{step}</span>
                </div>
                <h3 className="font-medium text-white mb-3">{title}</h3>
                <p className="text-sm text-surface-400 leading-relaxed">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="max-w-4xl mx-auto px-6 py-28 text-center">
        <div className="relative rounded-3xl border border-brand-500/20 bg-brand-500/5 p-12 overflow-hidden">
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
            <div className="w-96 h-64 rounded-full bg-brand-600/15 blur-[80px]" />
          </div>
          <h2 className="relative font-display text-4xl font-700 tracking-tight mb-4">
            The best time to act is before everyone else knows.
          </h2>
          <p className="relative text-surface-300 text-lg mb-8 max-w-lg mx-auto">
            Join Foresight and start discovering creators weeks before they reach mainstream attention.
          </p>
          <Link
            href="/login"
            className="inline-flex items-center gap-2 px-8 py-3.5 rounded-xl bg-brand-500 hover:bg-brand-400 transition-all font-medium text-lg glow-brand"
          >
            Get early access <ArrowRight className="w-5 h-5" />
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-white/5 py-10 px-6">
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <span className="font-display text-sm font-600">
            fore<span className="text-brand-400">sight</span>
          </span>
          <p className="text-xs text-surface-500">
            Creator intelligence for the on-chain era.
          </p>
          <p className="text-xs text-surface-600">© 2026 Foresight. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
}
