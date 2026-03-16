import { NextRequest, NextResponse } from "next/server";
import { supabaseAdmin as supabase } from "@/lib/supabase";
import { scrapeGitHub } from "@/lib/scraper";
import { computeScore } from "@/lib/scorer";

function guessNiche(text: string): string {
  const t = text.toLowerCase();
  if (t.includes("solana") || t.includes("anchor")) return "Solana Dev";
  if (t.includes("defi") || t.includes("protocol")) return "DeFi Research";
  if (t.includes("rust"))                           return "Rust Development";
  if (t.includes("ai") || t.includes("llm"))        return "AI Research";
  if (t.includes("web3") || t.includes("blockchain")) return "Web3 Dev";
  return "Crypto & Web3";
}

export async function GET(req: NextRequest) {
  const auth = req.headers.get("authorization");
  if (process.env.CRON_SECRET && auth !== `Bearer ${process.env.CRON_SECRET}`) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const headers: Record<string,string> = { "Accept": "application/vnd.github.v3+json" };
  if (process.env.GITHUB_TOKEN) headers["Authorization"] = "token " + process.env.GITHUB_TOKEN;

  // Single focused query — less API calls
  const res = await fetch(
    "https://api.github.com/search/users?q=solana+OR+defi+OR+web3+followers:%3E300&sort=followers&per_page=10",
    { headers }
  );
  const data = await res.json();
  if (!data.items) return NextResponse.json({ error: "GitHub API failed", data }, { status: 500 });

  const discovered = [];
  const skipped = [];

  for (const item of data.items.slice(0, 8)) {
    // Check if exists
    const { data: existing } = await supabase
      .from("creators")
      .select("id")
      .ilike("signals::text", "%" + item.login + "%")
      .limit(1);

    if (existing?.length) {
      skipped.push({ handle: item.login, reason: "exists" });
      continue;
    }

    // Get full profile
    const userRes = await fetch("https://api.github.com/users/" + item.login, { headers });
    const user = await userRes.json();

    if (user.followers < 100) {
      skipped.push({ handle: item.login, reason: "followers: " + user.followers });
      continue;
    }

    const signal = await scrapeGitHub(item.login);
    if (!signal) {
      skipped.push({ handle: item.login, reason: "scrape failed" });
      continue;
    }

    const bio   = user.bio ?? "";
    const niche = guessNiche(bio + " " + (user.company ?? ""));
    const score = computeScore([signal], niche);

    if (score.total < 20) {
      skipped.push({ handle: item.login, reason: "score: " + score.total });
      continue;
    }

    const { data: created, error } = await supabase.from("creators").insert({
      name:          user.name ?? item.login,
      avatar:        item.login.slice(0, 2).toUpperCase(),
      niche, bio:    bio.slice(0, 200),
      signals:       [signal],
      score_total:   score.total,
      score_growth:  score.growthRate,
      score_niche:   score.nicheFit,
      score_viral:   score.viralPotential,
      score_timing:  score.timing,
      score_trend:   score.trend,
      score_delta7d: 0,
      updated_at:    new Date().toISOString(),
    }).select().single();

    if (created) {
      await supabase.from("score_history").insert({
        creator_id: created.id, score: score.total, recorded_at: new Date().toISOString(),
      });
      discovered.push({ handle: item.login, name: user.name ?? item.login, niche, followers: user.followers, score: score.total });
    } else {
      skipped.push({ handle: item.login, reason: "db error: " + error?.message });
    }
  }

  return NextResponse.json({ discovered: discovered.length, new_creators: discovered, skipped, timestamp: new Date().toISOString() });
}
