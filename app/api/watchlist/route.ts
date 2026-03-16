import { NextRequest, NextResponse } from "next/server";
import { supabaseAdmin as supabase } from "@/lib/supabase";

// GET /api/watchlist?userId=xxx
export async function GET(req: NextRequest) {
  const userId = req.nextUrl.searchParams.get("userId");
  if (!userId) return NextResponse.json({ error: "userId required" }, { status: 400 });

  const { data, error } = await supabase
    .from("watchlist")
    .select("*, creators(*)")
    .eq("user_id", userId)
    .order("added_at", { ascending: false });

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ items: data });
}

// POST /api/watchlist — add creator to watchlist
export async function POST(req: NextRequest) {
  const { userId, creatorId, alertEnabled = true, alertThreshold = 5 } = await req.json();
  if (!userId || !creatorId) return NextResponse.json({ error: "Missing fields" }, { status: 400 });

  const { data, error } = await supabase
    .from("watchlist")
    .upsert({ user_id: userId, creator_id: creatorId, alert_enabled: alertEnabled, alert_threshold: alertThreshold })
    .select()
    .single();

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ item: data }, { status: 201 });
}

// DELETE /api/watchlist?userId=xxx&creatorId=yyy
export async function DELETE(req: NextRequest) {
  const { searchParams } = req.nextUrl;
  const userId    = searchParams.get("userId");
  const creatorId = searchParams.get("creatorId");
  if (!userId || !creatorId) return NextResponse.json({ error: "Missing params" }, { status: 400 });

  const { error } = await supabase
    .from("watchlist")
    .delete()
    .eq("user_id", userId)
    .eq("creator_id", creatorId);

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ success: true });
}
