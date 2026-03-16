"use client";
import { usePrivy } from "@privy-io/react-auth";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import Link from "next/link";
import { ArrowRight, Shield, Zap, Eye } from "lucide-react";

export default function LoginPage() {
  const { login, authenticated, ready } = usePrivy();
  const router = useRouter();

  useEffect(() => {
    if (ready && authenticated) router.push("/dashboard");
  }, [ready, authenticated, router]);

  return (
    <div className="min-h-screen bg-surface-900 flex flex-col lg:flex-row">
      <div className="hidden lg:flex flex-col justify-between w-1/2 bg-surface-800/40 border-r border-white/5 p-12 relative overflow-hidden">
        <div className="absolute inset-0 bg-grid opacity-60" />
        <div className="absolute bottom-0 left-0 right-0 h-80 bg-gradient-to-t from-brand-600/10 to-transparent" />
        <Link href="/" className="relative font-display text-2xl font-700">
          fore<span className="text-brand-400">sight</span>
        </Link>
        <div className="relative space-y-8">
          {[
            { icon: Eye,    text: "Scan 50,000+ creators in real time" },
            { icon: Zap,    text: "One-click token launch when timing is right" },
            { icon: Shield, text: "Non-custodial — your wallet, your keys" },
          ].map(({ icon: Icon, text }) => (
            <div key={text} className="flex items-center gap-4">
              <div className="w-10 h-10 rounded-xl bg-brand-500/10 border border-brand-500/20 flex items-center justify-center shrink-0">
                <Icon className="w-4 h-4 text-brand-400" />
              </div>
              <p className="text-surface-300 text-sm leading-relaxed">{text}</p>
            </div>
          ))}
        </div>
        <p className="relative text-xs text-surface-600">Creator intelligence for the on-chain era.</p>
      </div>

      <div className="flex-1 flex items-center justify-center px-6 py-16">
        <div className="w-full max-w-sm">
          <h1 className="font-display text-3xl font-700 text-white mb-2">Get started</h1>
          <p className="text-surface-400 text-sm mb-8">Sign in to access your creator intelligence dashboard.</p>
          <button
            onClick={login}
            disabled={!ready}
            className="w-full flex items-center justify-between px-4 py-3.5 rounded-xl bg-brand-500 hover:bg-brand-400 transition-colors text-white font-medium text-sm disabled:opacity-50"
          >
            <span>Sign in with Privy</span>
            <ArrowRight className="w-4 h-4" />
          </button>
          <p className="mt-6 text-xs text-center text-surface-600">
            By continuing, you agree to our{" "}
            <Link href="/terms" className="text-surface-400 hover:text-white transition-colors">Terms</Link>
            {" "}and{" "}
            <Link href="/privacy" className="text-surface-400 hover:text-white transition-colors">Privacy Policy</Link>.
          </p>
        </div>
      </div>
    </div>
  );
}
