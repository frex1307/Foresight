import { NextRequest, NextResponse } from "next/server";
import { supabase } from "@/lib/supabase";
import { scrapeGitHub, scrapeTwitter } from "@/lib/scraper";
import { computeScore } from "@/lib/scorer";

async function searchGitHubUsers(): Promise<{login: string; bio: string}[]> {
  const queries = [
    "solana blockchain developer followers:>200",
    "defi protocol founder followers:>200",
    "web3 rust developer followers:>200",
    "ai agent llm developer followers:>300",
    "crypto open source followers:>200",
  ];
  const results: {login: string; bio: string}[] = [];
  const seen = new Set<string>();
  const headers: Record<string,string> = { "Accept": "application/vnd.github.v3+json" };
  if (process.env.GITHUB_TOKEN) headers["Authorization"] = "token " + process.env.GITHUB_TOKEN;

  for (const q of queries) {
    try {
      const res = await fetch(
        "https://api.github.com/search/users?q=" + encodeURIComponent(q) + "&sort=followers&per_page=8",
        { headers }
      );
      const data = await res.json();
      if (!data.items) continue;
      for (const item of data.items) {
        if (!seen.has(item.login)) {
          seen.add(item.login);
          results.push({ login: item.login, bio: "" });
        }
      }
      await new Promise(r => setTimeout(r, 500));
    } catch (e) {
      console.error("GitHub search error:", q, e);
    }
  }
  return results.slice(0, 20);
}

async function searchTwitterUsers(): Promise<{username: string; name: string; bio: string; followers: number}[]> {
  const queries = [
    "solana developer",
    "defi researcher web3",
    "web3 builder onchain",
    "rust blockchain",
    "ai crypto agent",
  ];
  const results: {username: string; name: string; bio: string; followers: number}[] = [];
  const seen = new Set<string>();

  for (const query of queries) {
    try {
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
      const timeline = data.timeline ?? [];
      for (const tweet of timeline) {
        const u = tweet.user;
        if (
          u?.screenname &&
          !seen.has(u.screenname) &&
          u.followers_count > 1000 &&
          u.followers_count < 5_000_000
        ) {
          seen.add(u.screenname);
          results.push({
            username: u.screenname,
            name: u.name ?? u.screenname,
            bio: u.description ?? "",
            followers: u.followers_count,
          });
        }
      }
      await new Promise(r => setTimeout(r, 300));
    } catch (e) {
      console.error("Twitter search error:", query, e);
    }
  }
  return results.slice(0, 20);
}

async function creatorExists(handle: string): Promise<boolean> {
  const clean = handle.replace("@", "").toLowerCase();
  const { data } = await supabase
    .from("creators")
    .select("id")
    .ilike("signals::text", "%" + clean + "%")
    .limit(1);
  return (data?.length ?? 0) > 0;
}

function guessNiche(text: string): string {
  const t = text.toLowerCase();
  if (t.includes("solana") || t.includes("anchor") || t.includes("spl"))    return "Solana Dev";
  if (t.includes("defi") || t.includes("protocol") || t.includes("yield"))  return "DeFi Research";
  if (t.includes("rust") || t.includes("systems"))                          return "Rust Development";
  if (t.includes("ai agent") || t.includes("llm") || t.includes("ml"))      return "AI Research";
  if (t.includes("web3") || t.includes("blockchain") || t.includes("nft"))  return "Web3 Dev";
  if (t.includes("game") || t.includes("gaming"))                           return "On-chain Gaming";
  if (t.includes("design") || t.includes("ux"))                             return "Web3 UX";
  return "Crypto & Web3";
}

async function saveCreator(
  name: string, avatar: string, niche: string, bio: string, signals: any[]
): Promise<{saved: boolean; score: number}> {
  const score = computeScore(signals, niche);
  if (score.total < 20) return { saved: false, score: score.total };

  const { data: created, error } = await supabase.from("creators").insert({
    name, avatar, niche,
    bio: bio.slice(0, 200),
    signals,
    score_total:   score.total,
    score_growth:  score.growthRate,
    score_niche:   score.nicheFit,
    score_viral:   score.viralPotential,
    score_timing:  score.timing,
    score_trend:   score.trend,
    score_delta7d: 0,
    updated_at:    new Date().toISOString(),
  }).select().single();

  if (error || !created) {
    console.error("Save error:", error?.message);
    return { saved: false, score: score.total };
  }

  await supabase.from("score_history").insert({
    creator_id:  created.id,
    score:       score.total,
    recorded_at: new Date().toISOString(),
  });

  return { saved: true, score: score.total };
}

export async function GET(req: NextRequest) {
  const auth = req.headers.get("authorization");
  if (process.env.CRON_SECRET && auth !== `Bearer ${process.env.CRON_SECRET}`) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const discovered: any[] = [];
  const skipped: any[] = [];

  const ghHeaders: Record<string,string> = { "Accept": "application/vnd.github.v3+json" };
  if (process.env.GITHUB_TOKEN) ghHeaders["Authorization"] = "token " + process.env.GITHUB_TOKEN;

  // ── GitHub ──────────────────────────────────────────────────────────────────
  const ghCandidates = await searchGitHubUsers();
  console.log("GitHub candidates:", ghCandidates.length);

  for (const candidate of ghCandidates) {
    try {
      const exists = await creatorExists(candidate.login);
      if (exists) {
        skipped.push({ source: "github", handle: candidate.login, reason: "already exists" });
        continue;
      }

      const [signal, userRes] = await Promise.all([
        scrapeGitHub(candidate.login),
        fetch("https://api.github.com/users/" + candidate.login, { headers: ghHeaders }),
      ]);

      const user = await userRes.json();
      if (!signal || signal.followers < 100) {
        skipped.push({ source: "github", handle: candidate.login, reason: "followers too low: " + (signal?.followers ?? 0) });
        continue;
      }

      const bio   = user.bio ?? "";
      const niche = guessNiche(bio + " " + (user.company ?? ""));
      const name  = user.name ?? candidate.login;
      const { saved, score } = await saveCreator(
        name,
        candidate.login.slice(0, 2).toUpperCase(),
        niche,
        bio,
        [signal]
      );

      if (saved) {
        discovered.push({ source: "github", handle: candidate.login, name, niche, followers: signal.followers, score });
      } else {
        skipped.push({ source: "github", handle: candidate.login, reason: "score too low: " + score });
      }

      await new Promise(r => setTimeout(r, 200));
    } catch (e) {
      console.error("GH process error:", candidate.login, e);
      skipped.push({ source: "github", handle: candidate.login, reason: "error" });
    }
  }

  // ── Twitter ──────────────────────────────────────────────────────────────────
  const twCandidates = await searchTwitterUsers();
  console.log("Twitter candidates:", twCandidates.length);

  for (const candidate of twCandidates) {
    try {
      const exists = await creatorExists(candidate.username);
      if (exists) {
        skipped.push({ source: "twitter", handle: candidate.username, reason: "already exists" });
        continue;
      }

      const signal = await scrapeTwitter(candidate.username);
      if (!signal || signal.followers < 1000) {
        skipped.push({ source: "twitter", handle: candidate.username, reason: "followers too low" });
        continue;
      }

      const niche = guessNiche(candidate.bio);
      const { saved, score } = await saveCreator(
        candidate.name,
        candidate.username.slice(0, 2).toUpperCase(),
        niche,
        candidate.bio,
        [signal]
      );

      if (saved) {
        discovered.push({ source: "twitter", handle: candidate.username, name: candidate.name, niche, followers: signal.followers, score });
      } else {
        skipped.push({ source: "twitter", handle: candidate.username, reason: "score too low: " + score });
      }

      await new Promise(r => setTimeout(r, 200));
    } catch (e) {
      console.error("TW process error:", candidate.username, e);
      skipped.push({ source: "twitter", handle: candidate.username, reason: "error" });
    }
  }

  return NextResponse.json({
    discovered: discovered.length,
    skipped:    skipped.length,
    new_creators: discovered,
    timestamp:  new Date().toISOString(),
  });
}
