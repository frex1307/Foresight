const BASE = "https://public-api.birdeye.so";

export interface TokenOverview {
  address: string;
  symbol: string;
  name: string;
  price: number;
  priceChange24h: number;
  volume24h: number;
  liquidity: number;
  mc: number;
  holder: number;
}

export interface TokenTrade {
  txHash: string;
  blockTime: number;
  side: "buy" | "sell";
  price: number;
  amount: number;
  volume: number;
  maker: string;
}

async function birdeyeFetch<T>(path: string, params?: Record<string, string>): Promise<T> {
  const url = new URL(`${BASE}${path}`);
  if (params) Object.entries(params).forEach(([k, v]) => url.searchParams.set(k, v));

  const res = await fetch(url.toString(), {
    headers: {
      "X-API-KEY": process.env.BIRDEYE_API_KEY ?? "",
      "x-chain": "solana",
    },
    next: { revalidate: 60 },
  });

  if (!res.ok) throw new Error(`Birdeye error: ${res.status} ${path}`);
  const json = await res.json();
  return json.data as T;
}

export async function getTokenOverview(address: string): Promise<TokenOverview> {
  return birdeyeFetch<TokenOverview>("/defi/token_overview", { address });
}

export async function getTrendingTokens(limit = 20): Promise<TokenOverview[]> {
  const data = await birdeyeFetch<{ items: TokenOverview[] }>("/defi/token_trending", {
    sort_by: "volume24hUSD",
    sort_type: "desc",
    offset: "0",
    limit: String(limit),
  });
  return data.items;
}

export async function getTokenTrades(address: string, limit = 50): Promise<TokenTrade[]> {
  const data = await birdeyeFetch<{ items: TokenTrade[] }>("/defi/txs/token", {
    address,
    tx_type: "swap",
    limit: String(limit),
  });
  return data.items;
}
