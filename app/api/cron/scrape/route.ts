import { NextRequest, NextResponse } from "next/server";
import { supabaseAdmin as supabase } from "@/lib/supabase";
import { scrapeGitHub, scrapeTwitter } from "@/lib/scraper";
import { computeScore } from "@/lib/scorer";

export async function GET(req: NextRequest) {
  const auth = req.headers.get("authorization");
  if (process.env.CRON_SECRET && auth !== `Bearer ${process.env.CRON_SECRET}`) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const batch = parseInt(req.nextUrl.searchParams.get("batch") ?? "0");
  const size  = 10;

  const { data: creators, error } = await supabase
    .from("creators")
    .select("id, name, niche, signals, score_total")
    .order("updated_at", { ascending: true })
    .range(batch * size, (batch + 1) * size - 1);

  if (error || !creators) {
    return NextResponse.json({ error: "Failed to fetch" }, { status: 500 });
  }

  const { data: watchlistEntries } = await supabase
    .from("watchlist")
    .select("user_id, creator_id, alert_enabled, alert_threshold");

  const results = [];

  for (const creator of creators) {
    try {
      const existing: any[] = typeof creator.signals === "string"
        ? JSON.parse(creator.signals) : creator.signals ?? [];

      const updated: any[] = [];
      for (const sig of existing) {
        let fresh = null;
        if (sig.platform === "github")  fresh = await scrapeGitHub(sig.handle.replace("@",""));
        if (sig.platform === "twitter") fresh = await scrapeTwitter(sig.handle.replace("@",""));
        updated.push(fresh ? { ...sig, ...fresh } : { ...sig, lastUpdated: new Date().toISOString() });
      }

      const { data: prevHistory } = await supabase
        .from("score_history").select("score")
        .eq("creator_id", creator.id)
        .order("recorded_at", { ascending: false }).limit(1);

      const prevScore = prevHistory?.[0]?.score ?? creator.score_total ?? 0;
      const newScore  = computeScore(updated, creator.niche, prevScore);
      const delta     = newScore.total - prevScore;

      await supabase.from("creators").update({
        signals: updated, score_total: newScore.total,
        score_growth: newScore.growthRate, score_niche: newScore.nicheFit,
        score_viral: newScore.viralPotential, score_timing: newScore.timing,
        score_trend: newScore.trend, score_delta7d: delta,
        updated_at: new Date().toISOString(),
      }).eq("id", creator.id);

      await supabase.from("score_history").insert({
        creator_id: creator.id, score: newScore.total,
        recorded_at: new Date().toISOString(),
      });

      if (watchlistEntries) {
        const watchers = watchlistEntries.filter((w: any) => w.creator_id === creator.id && w.alert_enabled);
        for (const watcher of watchers) {
          if (delta >= (watcher.alert_threshold ?? 5)) {
            await supabase.from("alerts").insert({
              user_id: watcher.user_id, creator_id: creator.id,
              type: "score_spike",
              message: `${creator.name} score jumped +${delta} pts (${prevScore} → ${newScore.total}).`,
              score_delta: delta, read: false,
            });
          }
          if (newScore.viralPotential >= 80 && delta > 0) {
            await supabase.from("alerts").insert({
              user_id: watcher.user_id, creator_id: creator.id,
              type: "viral_signal",
              message: `${creator.name} viral potential hit ${newScore.viralPotential}/100.`,
              score_delta: delta, read: false,
            });
          }
        }
      }

      results.push({ name: creator.name, prev: prevScore, score: newScore.total, delta, trend: newScore.trend, status: "ok" });
    } catch (e) {
      console.error("Error:", creator.name, e);
      results.push({ name: creator.name, status: "error" });
    }
  }

  // Check if there are more batches
  const { count } = await supabase.from("creators").select("*", { count: "exact", head: true });
  const totalBatches = Math.ceil((count ?? 0) / size);
  const hasMore = batch + 1 < totalBatches;

  return NextResponse.json({
    batch, size,
    updated: results.filter((r: any) => r.status === "ok").length,
    errors:  results.filter((r: any) => r.status === "error").length,
    hasMore, nextBatch: hasMore ? batch + 1 : null,
    totalCreators: count,
    results,
    timestamp: new Date().toISOString(),
  });
}
