import { NextRequest, NextResponse } from "next/server";
import { supabaseAdmin as supabase } from "@/lib/supabase";

// GET /api/alerts?userId=xxx&unread=true
export async function GET(req: NextRequest) {
  const { searchParams } = req.nextUrl;
  const userId = searchParams.get("userId");
  const unread = searchParams.get("unread") === "true";
  if (!userId) return NextResponse.json({ error: "userId required" }, { status: 400 });

  let query = supabase
    .from("alerts")
    .select("*, creators(id, name, avatar, niche)")
    .eq("user_id", userId)
    .order("created_at", { ascending: false })
    .limit(50);

  if (unread) query = query.eq("read", false);

  const { data, error } = await query;
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ alerts: data });
}

// PATCH /api/alerts — mark as read
export async function PATCH(req: NextRequest) {
  const { alertId, userId, markAll } = await req.json();

  if (markAll && userId) {
    const { error } = await supabase
      .from("alerts")
      .update({ read: true })
      .eq("user_id", userId)
      .eq("read", false);
    if (error) return NextResponse.json({ error: error.message }, { status: 500 });
    return NextResponse.json({ success: true });
  }

  if (!alertId) return NextResponse.json({ error: "alertId required" }, { status: 400 });
  const { error } = await supabase.from("alerts").update({ read: true }).eq("id", alertId);
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ success: true });
}
