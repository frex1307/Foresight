import type { PlatformSignal, ForesightScore } from "@/types";

function clamp(v: number, min = 0, max = 100): number {
  return Math.max(min, Math.min(max, Math.round(v)));
}
function growthRateScore(signals: PlatformSignal[]): number {
  if (!signals.length) return 0;
  const scores = signals.map((s) => {
    if (!s.followers) return 0;
    return clamp((s.followerDelta7d / s.followers) * 100 / 5 * 100);
  });
  return Math.round(scores.reduce((a, b) => a + b, 0) / scores.length);
}
function viralPotentialScore(signals: PlatformSignal[]): number {
  if (!signals.length) return 0;
  const scores = signals.map((s) => {
    const engScore = clamp((s.engagementRate / 10) * 100);
    const velScore = s.viewVelocity ? clamp((s.viewVelocity / 50_000) * 100) : engScore;
    return Math.round(engScore * 0.5 + velScore * 0.5);
  });
  return Math.round(scores.reduce((a, b) => a + b, 0) / scores.length);
}
function timingScore(signals: PlatformSignal[]): number {
  const gr = growthRateScore(signals);
  const viral = viralPotentialScore(signals);
  if (gr > 70 && viral > 70) return clamp(gr * 0.6 + viral * 0.4 + 10);
  return clamp((gr + viral) / 2);
}
function nicheFitScore(niche: string): number {
  const lower = niche.toLowerCase();
  const tight = ["solana","defi","rust","ai hardware","on-chain","web3","system design","protocol","zk","mev","trading","crypto"];
  const med   = ["ai","machine learning","developer","dev","research","blockchain","gaming","tech","ux","product"];
  const broad = ["lifestyle","vlog","general","entertainment","news","creator economy"];
  if (tight.some(n => lower.includes(n))) return clamp(80 + Math.random() * 15);
  if (med.some(n => lower.includes(n)))   return clamp(60 + Math.random() * 20);
  if (broad.some(n => lower.includes(n))) return clamp(30 + Math.random() * 20);
  return clamp(50 + Math.random() * 20);
}
export function computeScore(signals: PlatformSignal[], niche: string, previousScore?: number): ForesightScore {
  const growthRate     = growthRateScore(signals);
  const viralPotential = viralPotentialScore(signals);
  const timing         = timingScore(signals);
  const nicheFit       = clamp(nicheFitScore(niche));
  const total          = clamp(growthRate * 0.35 + viralPotential * 0.30 + timing * 0.20 + nicheFit * 0.15);
  const delta7d        = previousScore !== undefined ? total - previousScore : 0;
  const trend: ForesightScore["trend"] = delta7d > 3 ? "rising" : delta7d < -3 ? "falling" : "stable";
  return { total, growthRate, nicheFit, viralPotential, timing, trend, delta7d };
}
