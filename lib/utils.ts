import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatNumber(n: number): string {
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`;
  if (n >= 1_000) return `${(n / 1_000).toFixed(1)}K`;
  return n.toString();
}

export function formatDelta(n: number): string {
  const sign = n >= 0 ? "+" : "";
  return `${sign}${formatNumber(Math.abs(n))}`;
}

export function scoreColor(score: number): string {
  if (score >= 80) return "text-emerald-400";
  if (score >= 60) return "text-brand-400";
  if (score >= 40) return "text-amber-400";
  return "text-surface-400";
}

export function scoreBg(score: number): string {
  if (score >= 80) return "bg-emerald-500/10 border-emerald-500/20";
  if (score >= 60) return "bg-brand-500/10 border-brand-500/20";
  if (score >= 40) return "bg-amber-500/10 border-amber-500/20";
  return "bg-surface-700 border-surface-600";
}

export function platformIcon(platform: string): string {
  const icons: Record<string, string> = {
    youtube: "YT",
    tiktok: "TK",
    twitter: "X",
    github: "GH",
    spotify: "SP",
    substack: "SS",
  };
  return icons[platform] ?? "??";
}
