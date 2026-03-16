export type Platform = "youtube" | "tiktok" | "twitter" | "github" | "spotify" | "substack";

export interface PlatformSignal {
  platform: Platform;
  handle: string;
  followers: number;
  followerDelta7d: number;
  engagementRate: number;
  viewVelocity?: number;
  lastUpdated: string;
}

export interface Creator {
  id: string;
  name: string;
  avatar: string;
  niche: string;
  bio: string;
  signals: PlatformSignal[];
  score: ForesightScore;
  tokenAddress?: string;
  launchedAt?: string;
  createdAt: string;
}

export interface ForesightScore {
  total: number;          // 0–100
  growthRate: number;     // 0–100
  nicheFit: number;       // 0–100
  viralPotential: number; // 0–100
  timing: number;         // 0–100
  trend: "rising" | "stable" | "falling";
  delta7d: number;        // score change over 7 days
}

export interface WatchlistEntry {
  id: string;
  creatorId: string;
  creator: Creator;
  addedAt: string;
  alertEnabled: boolean;
  alertThreshold: number; // score delta to trigger alert
}

export interface Alert {
  id: string;
  creatorId: string;
  creator: Creator;
  type: "score_spike" | "viral_signal" | "token_opportunity";
  message: string;
  scoreDelta: number;
  read: boolean;
  createdAt: string;
}

export interface WeeklyHotList {
  week: string;
  creators: Creator[];
  generatedAt: string;
}
