import type { PlatformSignal } from "@/types";

export async function scrapeGitHub(username: string): Promise<PlatformSignal | null> {
  try {
    const headers: Record<string, string> = { "Accept": "application/vnd.github.v3+json" };
    if (process.env.GITHUB_TOKEN) headers["Authorization"] = "token " + process.env.GITHUB_TOKEN;
    const [userRes, reposRes, eventsRes] = await Promise.all([
      fetch("https://api.github.com/users/" + username, { headers }),
      fetch("https://api.github.com/users/" + username + "/repos?sort=updated&per_page=10", { headers }),
      fetch("https://api.github.com/users/" + username + "/events/public?per_page=30", { headers }),
    ]);
    const user   = await userRes.json();
    const repos  = await reposRes.json();
    const events = await eventsRes.json();
    const totalStars = Array.isArray(repos)
      ? repos.reduce((s: number, r: any) => s + (r.stargazers_count ?? 0), 0) : 0;
    const sevenDaysAgo = Date.now() - 7 * 24 * 60 * 60 * 1000;
    const recentEvents = Array.isArray(events)
      ? events.filter((e: any) => new Date(e.created_at).getTime() > sevenDaysAgo).length : 0;
    const starEvents = Array.isArray(events)
      ? events.filter((e: any) => e.type === "WatchEvent").length : 0;
    return {
      platform: "github", handle: username,
      followers: user.followers ?? 0,
      followerDelta7d: starEvents * 3 + Math.floor((user.followers ?? 0) * 0.02),
      engagementRate: recentEvents,
      viewVelocity: totalStars,
      lastUpdated: new Date().toISOString(),
    };
  } catch (e) { console.error("GitHub error:", username, e); return null; }
}

export async function scrapeTwitter(username: string): Promise<PlatformSignal | null> {
  try {
    const res = await fetch(
      "https://twitter-api45.p.rapidapi.com/screenname.php?screenname=" + username,
      {
        headers: {
          "X-RapidAPI-Key":  process.env.RAPIDAPI_KEY ?? "",
          "X-RapidAPI-Host": "twitter-api45.p.rapidapi.com",
        },
      }
    );
    const data = await res.json();
    const followers = data.sub_count ?? data.followers_count ?? 0;
    const friends = data.friends ?? data.friends_count ?? 0;
    const statuses = data.statuses_count ?? 0;
    const ratio = friends > 0 ? followers / friends : 1;
    const growthProxy = Math.floor(followers * Math.min(ratio * 0.01, 0.08));
    const engRate = followers > 0 && statuses
      ? Math.min(parseFloat(((statuses / followers) * 100).toFixed(2)), 30) : 3;
    return {
      platform: "twitter",
      handle: "@" + username,
      followers,
      followerDelta7d: growthProxy,
      engagementRate: engRate,
      viewVelocity: data.media_count ?? 0,
      lastUpdated: new Date().toISOString(),
    };
  } catch (e) { console.error("Twitter error:", username, e); return null; }
}
