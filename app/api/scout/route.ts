import { NextRequest, NextResponse } from "next/server";
import { computeScore } from "@/lib/scorer";
import type { Creator, PlatformSignal } from "@/types";

/**
 * POST /api/scout
 * Body: { query?: string; platform?: string; limit?: number }
 *
 * Runs the Foresight scout engine:
 * 1. Pulls trending signals from Birdeye + Helius (on-chain)
 * 2. Scores each creator candidate
 * 3. Returns ranked list with scores
 *
 * In production: also ingests off-chain platform signals via
 * scheduled cron (Vercel Cron or external worker).
 */

// Mock signal generator — replace with real scrapers in production
function mockSignals(seed: number): PlatformSignal[] {
  const platforms = ["youtube", "tiktok", "twitter", "github"] as const;
  return platforms.slice(0, 2 + (seed % 3)).map((platform) => ({
    platform,
    handle: `@creator_${seed}`,
    followers: 5000 + seed * 3000,
    followerDelta7d: Math.floor((seed * 137) % 2000),
    engagementRate: 2 + (seed % 8),
    viewVelocity: platform === "youtube" || platform === "tiktok"
      ? 10_000 + seed * 8000
      : undefined,
    lastUpdated: new Date().toISOString(),
  }));
}

const NICHES = [
  "Solana Dev", "DeFi Research", "AI Hardware", "System Design",
  "On-chain Gaming", "Rust Development", "Creator Economy", "Web3 UX",
];

export async function POST(req: NextRequest) {
  try {
    const body = await req.json().catch(() => ({}));
    const limit = Math.min(Number(body.limit ?? 20), 50);

    // Build candidate list (mock — replace with real data pipeline)
    const candidates: Creator[] = Array.from({ length: limit }, (_, i) => {
      const signals = mockSignals(i + 1);
      const niche = NICHES[i % NICHES.length];
      const score = computeScore(signals, niche);

      return {
        id: String(i + 1),
        name: `Creator ${i + 1}`,
        avatar: `C${i + 1}`,
        niche,
        bio: `Independent creator focused on ${niche.toLowerCase()}.`,
        signals,
        score,
        createdAt: new Date().toISOString(),
      };
    });

    // Rank by total score descending
    const ranked = candidates.sort((a, b) => b.score.total - a.score.total);

    return NextResponse.json({ creators: ranked, generatedAt: new Date().toISOString() });
  } catch (err) {
    console.error("[scout]", err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
