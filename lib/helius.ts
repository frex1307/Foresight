const BASE = "https://api.helius.xyz/v0";
const RPC  = `https://mainnet.helius-rpc.com/?api-key=${process.env.HELIUS_API_KEY}`;

export interface WalletActivity {
  signature: string;
  timestamp: number;
  type: string;
  source: string;
  tokenTransfers: Array<{
    mint: string;
    fromUserAccount: string;
    toUserAccount: string;
    tokenAmount: number;
  }>;
}

export interface HolderDistribution {
  total: number;
  top10Pct: number;
  top25Pct: number;
  giniCoefficient: number;
}

async function heliusFetch<T>(path: string, body?: unknown): Promise<T> {
  const url = `${BASE}${path}?api-key=${process.env.HELIUS_API_KEY}`;
  const res = await fetch(url, {
    method: body ? "POST" : "GET",
    headers: { "Content-Type": "application/json" },
    body: body ? JSON.stringify(body) : undefined,
    next: { revalidate: 120 },
  });
  if (!res.ok) throw new Error(`Helius error: ${res.status} ${path}`);
  return res.json() as Promise<T>;
}

export async function getWalletTransactions(address: string, limit = 100): Promise<WalletActivity[]> {
  return heliusFetch<WalletActivity[]>(`/addresses/${address}/transactions`, { limit });
}

export async function getTokenHolders(mint: string): Promise<{ total: number; accounts: Array<{ address: string; amount: number }> }> {
  const res = await fetch(RPC, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      jsonrpc: "2.0",
      id: "foresight",
      method: "getTokenLargestAccounts",
      params: [mint],
    }),
  });
  const json = await res.json();
  return {
    total: json.result?.value?.length ?? 0,
    accounts: json.result?.value ?? [],
  };
}

export async function getAssetsByOwner(owner: string) {
  return heliusFetch("/assets/owner", { ownerAddress: owner, page: 1, limit: 50 });
}
