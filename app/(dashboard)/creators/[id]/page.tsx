"use client";
import { useState, useEffect } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Bookmark, Zap, TrendingUp, Users } from "lucide-react";

const PLAT_MAP: Record<string,string> = {
  youtube:"YT", tiktok:"TK", twitter:"X", github:"GH", spotify:"SP", substack:"SS",
};

function ScoreGauge({ label, value }: { label: string; value: number }) {
  const color = value>=80?"bg-emerald-500":value>=60?"bg-brand-500":"bg-amber-500";
  const tc = value>=80?"text-emerald-400":value>=60?"text-brand-400":"text-amber-400";
  return (
    <div className="mb-3">
      <div className="flex justify-between mb-1.5">
        <span className="text-xs text-surface-400">{label}</span>
        <span className={`text-xs font-mono font-medium ${tc}`}>{value}</span>
      </div>
      <div className="h-1.5 bg-surface-700 rounded-full overflow-hidden">
        <div className={`h-full rounded-full transition-all duration-700 ${color}`} style={{width:`${value}%`}}/>
      </div>
    </div>
  );
}

function MiniChart({ data }: { data: {score:number;date:string}[] }) {
  if (!data.length) return <div className="text-xs text-surface-500 text-center py-4">No history yet</div>;
  const W=300,H=72,P=8;
  const scores=data.map(d=>d.score);
  const min=Math.max(0,Math.min(...scores)-10);
  const max=Math.min(100,Math.max(...scores)+10);
  const xStep=(W-P*2)/Math.max(data.length-1,1);
  const yScale=(v:number)=>H-P-((v-min)/(max-min||1))*(H-P*2);
  const pts=data.map((d,i)=>({x:P+i*xStep,y:yScale(d.score)}));
  const poly=pts.map(p=>`${p.x},${p.y}`).join(" ");
  const area=`M${pts[0].x},${H} `+pts.map(p=>`L${p.x},${p.y}`).join(" ")+` L${pts[pts.length-1].x},${H} Z`;
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="w-full">
      <defs><linearGradient id="cg" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#7585ff" stopOpacity="0.3"/>
        <stop offset="100%" stopColor="#7585ff" stopOpacity="0"/>
      </linearGradient></defs>
      <path d={area} fill="url(#cg)"/>
      <polyline points={poly} fill="none" stroke="#7585ff" strokeWidth="1.5" strokeLinejoin="round"/>
      {pts.map((p,i)=><circle key={i} cx={p.x} cy={p.y} r={3} fill="#7585ff"/>)}
    </svg>
  );
}

export default function CreatorDetailPage() {
  const params = useParams();
  const id = params?.id as string;
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [watchlisted, setWatchlisted] = useState(false);

  useEffect(() => {
    if (!id) return;
    setLoading(true);
    fetch(`/api/creators/${id}`)
      .then(r => r.json())
      .then(d => { setData(d); setLoading(false); })
      .catch(() => setLoading(false));
  }, [id]);

  if (loading) return <div className="p-8 text-center text-surface-500 text-sm">Loading creator…</div>;
  if (!data?.creator) return (
    <div className="p-8 text-center">
      <p className="text-surface-500 text-sm">Creator not found.</p>
      <p className="text-surface-600 text-xs mt-2">ID: {id}</p>
    </div>
  );

  const c=data.creator, s=c.score, history=data.history??[];
  const ringColor=s.total>=80?"#34d399":s.total>=60?"#7585ff":"#f59e0b";
  const circ=2*Math.PI*42, offset=circ-(s.total/100)*circ;

  return (
    <div className="p-6 lg:p-8 max-w-5xl">
      <Link href="/creators" className="inline-flex items-center gap-2 text-sm text-surface-400 hover:text-white transition-colors mb-6">
        <ArrowLeft className="w-4 h-4"/> Back to creators
      </Link>
      <div className="flex flex-col sm:flex-row sm:items-start gap-6 mb-8">
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 rounded-2xl bg-brand-500/20 border border-brand-500/30 flex items-center justify-center font-display text-xl font-700 text-brand-300 shrink-0">
            {c.avatar}
          </div>
          <div>
            <h1 className="font-display text-2xl font-700 text-white">{c.name}</h1>
            <p className="text-surface-400 text-sm">{c.niche}</p>
            {c.bio && <p className="text-surface-500 text-xs mt-1 max-w-sm">{c.bio}</p>}
          </div>
        </div>
        <div className="sm:ml-auto flex items-center gap-3 flex-wrap">
          <button onClick={()=>setWatchlisted(!watchlisted)}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl border text-sm transition-all ${
              watchlisted?"bg-brand-500/15 border-brand-500/30 text-brand-300":"border-white/10 text-surface-300 hover:border-white/20 hover:text-white"
            }`}>
            <Bookmark className={`w-4 h-4 ${watchlisted?"fill-brand-400":""}`}/>
            {watchlisted?"Watching":"Watch"}
          </button>
          <a href={"https://bags.fm/launch?name=" + encodeURIComponent(c.name)} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 px-4 py-2 rounded-xl bg-brand-500 hover:bg-brand-400 transition-colors text-sm font-medium"><Zap className="w-4 h-4"/> Launch token</a>
        </div>
      </div>
      <div className="grid lg:grid-cols-3 gap-5">
        <div className="lg:col-span-1 rounded-2xl border border-white/5 bg-surface-800/40 p-5">
          <h2 className="text-sm font-medium text-white mb-5">Foresight score</h2>
          <div className="flex justify-center mb-6">
            <svg width={100} height={100} viewBox="0 0 100 100">
              <circle cx={50} cy={50} r={42} fill="none" stroke="rgba(255,255,255,0.06)" strokeWidth={5}/>
              <circle cx={50} cy={50} r={42} fill="none" stroke={ringColor} strokeWidth={5}
                strokeLinecap="round" strokeDasharray={circ} strokeDashoffset={offset}
                transform="rotate(-90 50 50)" style={{transition:"stroke-dashoffset 1s ease"}}/>
              <text x="50" y="44" textAnchor="middle" fontSize={24} fontWeight={700} fill={ringColor}>{s.total}</text>
              <text x="50" y="60" textAnchor="middle" fontSize={10} fill="rgba(255,255,255,0.4)">/ 100</text>
            </svg>
          </div>
          <ScoreGauge label="Growth rate"     value={s.growthRate}/>
          <ScoreGauge label="Niche fit"       value={s.nicheFit}/>
          <ScoreGauge label="Viral potential" value={s.viralPotential}/>
          <ScoreGauge label="Timing"          value={s.timing}/>
          <div className="mt-4 pt-4 border-t border-white/5 flex items-center justify-between">
            <span className="text-xs text-surface-500">7d delta</span>
            <span className={`text-xs font-mono ${s.delta7d>=0?"text-emerald-400":"text-red-400"}`}>
              {s.delta7d>=0?"+":""}{s.delta7d} pts
            </span>
          </div>
          <div className="mt-2 flex items-center justify-between">
            <span className="text-xs text-surface-500">Trend</span>
            <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${
              s.trend==="rising"?"text-emerald-400 bg-emerald-500/10":
              s.trend==="falling"?"text-red-400 bg-red-500/10":
              "text-brand-300 bg-brand-500/10"}`}>{s.trend}</span>
          </div>
        </div>
        <div className="lg:col-span-2 space-y-5">
          <div className="rounded-2xl border border-white/5 bg-surface-800/40 p-5">
            <h2 className="text-sm font-medium text-white mb-4">Score history</h2>
            <MiniChart data={history}/>
          </div>
          <div className="rounded-2xl border border-white/5 bg-surface-800/40 p-5">
            <h2 className="text-sm font-medium text-white mb-4">Platform signals</h2>
            <div className="space-y-3">
              {(c.signals??[]).map((sig:any,i:number)=>(
                <div key={i} className="flex items-center gap-4 p-3 rounded-xl bg-surface-700/30 border border-white/[0.04]">
                  <div className="w-9 h-9 rounded-lg bg-surface-600 flex items-center justify-center text-xs font-mono text-surface-300 shrink-0">
                    {PLAT_MAP[sig.platform]??sig.platform?.slice(0,2).toUpperCase()}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm text-white font-medium">{sig.handle}</p>
                    <div className="flex gap-4 mt-1">
                      <span className="text-xs text-surface-400 flex items-center gap-1">
                        <Users className="w-3 h-3"/>
                        {(sig.followers??0)>=1_000_000?`${((sig.followers??0)/1_000_000).toFixed(1)}M`:
                         (sig.followers??0)>=1000?`${((sig.followers??0)/1000).toFixed(1)}K`:
                         (sig.followers??0)}
                      </span>
                      {(sig.engagementRate??0)>0&&<span className="text-xs text-surface-400">{Number(sig.engagementRate).toFixed(1)}%</span>}
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <p className="text-xs font-mono text-emerald-400">+{(sig.followerDelta7d??0)>=1000?`${((sig.followerDelta7d??0)/1000).toFixed(1)}K`:(sig.followerDelta7d??0)}</p>
                    <p className="text-xs text-surface-500">7d</p>
                  </div>
                  <TrendingUp className="w-4 h-4 text-emerald-400/60 shrink-0"/>
                </div>
              ))}
            </div>
            {c.signals?.[0]?.lastUpdated&&(
              <p className="text-xs text-surface-600 mt-3">Last scraped: {new Date(c.signals[0].lastUpdated).toLocaleString()}</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
