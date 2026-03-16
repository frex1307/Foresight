import { createClient } from "@supabase/supabase-js";

export const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
);

export const supabaseAdmin = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
);

// ── Types matching Supabase schema ──────────────────────────────────────────

export type DbCreator = {
  id: string;
  name: string;
  avatar: string;
  niche: string;
  bio: string;
  signals: string; // JSON
  score_total: number;
  score_growth: number;
  score_niche: number;
  score_viral: number;
  score_timing: number;
  score_trend: "rising" | "stable" | "falling";
  score_delta7d: number;
  token_address: string | null;
  created_at: string;
  updated_at: string;
};

export type DbWatchlist = {
  id: string;
  user_id: string;
  creator_id: string;
  alert_enabled: boolean;
  alert_threshold: number;
  added_at: string;
};

export type DbAlert = {
  id: string;
  user_id: string;
  creator_id: string;
  type: "score_spike" | "viral_signal" | "token_opportunity";
  message: string;
  score_delta: number;
  read: boolean;
  created_at: string;
};
