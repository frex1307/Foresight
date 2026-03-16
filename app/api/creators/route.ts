import { NextRequest, NextResponse } from "next/server";
import { supabaseAdmin as supabase } from "@/lib/supabase";

export async function GET(req: NextRequest) {
  const { searchParams } = req.nextUrl;
  const sort   = searchParams.get("sort") ?? "score_total";
  const limit  = Math.min(Number(searchParams.get("limit") ?? 50), 100);
  const search = searchParams.get("search") ?? "";

  let query = supabase
    .from("creators")
    .select("*")
    .order(sort === "growth" ? "score_growth" : "score_total", { ascending: false })
    .limit(limit);

  if (search) {
    query = query.or(`name.ilike.%${search}%,niche.ilike.%${search}%`);
  }

  const { data, error } = await query;
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  const creators = (data ?? []).map((row: any) => ({
    id: row.id,
    name: row.name,
    avatar: row.avatar,
    niche: row.niche,
    bio: row.bio,
    signals: typeof row.signals === "string" ? JSON.parse(row.signals) : row.signals,
    score: {
      total:          row.score_total,
      growthRate:     row.score_growth,
      nicheFit:       row.score_niche,
      viralPotential: row.score_viral,
      timing:         row.score_timing,
      trend:          row.score_trend,
      delta7d:        row.score_delta7d,
    },
    tokenAddress: row.token_address ?? undefined,
    createdAt: row.created_at,
  }));

  return NextResponse.json({ creators });
}

export async function POST(req: NextRequest) {
  const body = await req.json();
  const { name, avatar, niche, bio, signals, score_total, score_growth, score_niche, score_viral, score_timing, score_trend, score_delta7d } = body;

  const { data, error } = await supabase
    .from("creators")
    .insert([{ name, avatar, niche, bio, signals, score_total: score_total ?? 0, score_growth: score_growth ?? 0, score_niche: score_niche ?? 0, score_viral: score_viral ?? 0, score_timing: score_timing ?? 0, score_trend: score_trend ?? "stable", score_delta7d: score_delta7d ?? 0 }])
    .select()
    .single();

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ creator: data }, { status: 201 });
}
