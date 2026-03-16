import { NextRequest, NextResponse } from "next/server";
import { supabaseAdmin as supabase } from "@/lib/supabase";
import { scrapeTwitter } from "@/lib/scraper";
import { computeScore } from "@/lib/scorer";

function guessNiche(text: string): string {
  const t = text.toLowerCase();
  if (t.includes("solana") || t.includes("anchor")) return "Solana Dev";
  if (t.includes("defi") || t.includes("protocol")) return "DeFi Research";
  if (t.includes("rust"))                           return "Rust Development";
  if (t.includes("ai") || t.includes("llm") || t.includes("agent")) return "AI Research";
  if (t.includes("web3") || t.includes("blockchain") || t.includes("crypto")) return "Web3 Dev";
  if (t.includes("game") || t.includes("gaming"))  return "On-chain Gaming";
  return "Crypto & Web3";
}

export async function GET(req: NextRequest) {
  const auth = req.headers.get("authorization");
  if (process.env.CRON_SECRET && auth !== `Bearer ${process.env.CRON_SECRET}`) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const query = req.nextUrl.searchParams.get("q") ?? "solana developer web3";

  const res = await fetch(
    "https://twitter-api45.p.rapidapi.com/search.php?query=" + encodeURIComponent(query) + "&searchType=Top",
    {
      headers: {
        "X-RapidAPI-Key":  process.env.RAPIDAPI_KEY ?? "",
        "X-RapidAPI-Host": "twitter-api45.p.rapidapi.com",
      },
    }
  );
  const data = await res.json();
  if (data.status !== "ok") {
    return NextResponse.json({ error: "Twitter API error", data }, { status: 500 });
  }

  const timeline = data.timeline ?? [];
  const discovered = [];
  const skipped = [];
  const seen = new Set<string>();

  for (const tweet of timeline) {
    // field is user_info not user
    const u = tweet.user_info;
    if (!u?.screen_name || seen.has(u.screen_name)) continue;
    if ((u.followers_count ?? 0) < 1000 || (u.followers_count ?? 0) > 5_000_000) {
      skipped.push({ handle: u.screen_name, reason: "followers: " + u.followers_count });
      continue;
    }
    seen.add(u.screen_name);

    // Check exists
    const { data: existing } = await supabase
      .from("creators")
      .select("id")
      .ilike("signals::text", "%" + u.screen_name + "%")
      .limit(1);

    if (existing?.length) {
      skipped.push({ handle: u.screen_name, reason: "exists" });
      continue;
    }

    const signal = await scrapeTwitter(u.screen_name);
    if (!signal) {
      skipped.push({ handle: u.screen_name, reason: "scrape failed" });
      continue;
    }

    const bio   = u.description ?? "";
    const niche = guessNiche(bio + " " + tweet.text);
    const score = computeScore([signal], niche);

    if (score.total < 20) {
      skipped.push({ handle: u.screen_name, reason: "score: " + score.total });
      continue;
    }

    const { data: created, error } = await supabase.from("creators").insert({
      name:          u.name ?? u.screen_name,
      avatar:        u.screen_name.slice(0, 2).toUpperCase(),
      niche,
      bio:           bio.slice(0, 200),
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
        creator_id:  created.id,
        score:       score.total,
        recorded_at: new Date().toISOString(),
      });
      discovered.push({
        handle:    u.screen_name,
        name:      u.name,
        niche,
        followers: signal.followers,
        score:     score.total,
      });
    } else {
      skipped.push({ handle: u.screen_name, reason: "db: " + error?.message });
    }

    if (discovered.length >= 5) break;
  }

  return NextResponse.json({
    discovered: discovered.length,
    new_creators: discovered,
    skipped,
    timestamp: new Date().toISOString(),
  });
}
