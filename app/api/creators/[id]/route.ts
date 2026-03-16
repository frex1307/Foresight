import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!url || !key) {
    return NextResponse.json({ error: "Missing env" }, { status: 500 });
  }

  const supabase = createClient(url, key);

  const { data: creator, error } = await supabase
    .from("creators")
    .select("*")
    .eq("id", id)
    .single();

  if (error || !creator) {
    return NextResponse.json({ error: "Not found", detail: error?.message }, { status: 404 });
  }

  const { data: history } = await supabase
    .from("score_history")
    .select("score, recorded_at")
    .eq("creator_id", id)
    .order("recorded_at", { ascending: true })
    .limit(12);

  return NextResponse.json({
    creator: {
      id: creator.id,
      name: creator.name,
      avatar: creator.avatar,
      niche: creator.niche,
      bio: creator.bio,
      signals: typeof creator.signals === "string" ? JSON.parse(creator.signals) : creator.signals,
      score: {
        total:          creator.score_total,
        growthRate:     creator.score_growth,
        nicheFit:       creator.score_niche,
        viralPotential: creator.score_viral,
        timing:         creator.score_timing,
        trend:          creator.score_trend,
        delta7d:        creator.score_delta7d,
      },
      tokenAddress: creator.token_address ?? undefined,
      createdAt: creator.created_at,
    },
    history: (history ?? []).map((h: any) => ({
      date: h.recorded_at,
      score: h.score,
    })),
  });
}
