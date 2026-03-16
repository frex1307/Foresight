"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { LayoutDashboard, Users, Bookmark, Bell, Settings, LogOut } from "lucide-react";
import { cn } from "@/lib/utils";

const NAV = [
  { href: "/dashboard",  label: "Overview",   icon: LayoutDashboard },
  { href: "/creators",   label: "Creators",   icon: Users           },
  { href: "/watchlist",  label: "Watchlist",  icon: Bookmark        },
  { href: "/alerts",     label: "Alerts",     icon: Bell            },
];

function SidebarLink({ href, label, icon: Icon }: typeof NAV[0]) {
  const path = usePathname();
  const active = path === href || path.startsWith(href + "/");
  return (
    <Link
      href={href}
      className={cn(
        "flex items-center gap-3 px-3 py-2 rounded-lg text-sm transition-all",
        active
          ? "bg-brand-500/15 text-brand-300 border border-brand-500/20"
          : "text-surface-400 hover:text-white hover:bg-white/[0.04]"
      )}
    >
      <Icon className="w-4 h-4 shrink-0" />
      {label}
    </Link>
  );
}

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-surface-900 flex">

      {/* Sidebar */}
      <aside className="w-56 shrink-0 border-r border-white/5 flex flex-col py-6 px-3 hidden lg:flex">
        <Link href="/" className="px-3 mb-8 font-display text-lg font-700">
          fore<span className="text-brand-400">sight</span>
        </Link>

        <nav className="flex-1 space-y-1">
          {NAV.map((item) => <SidebarLink key={item.href} {...item} />)}
        </nav>

        <div className="border-t border-white/5 pt-4 space-y-1">
          <Link href="/settings" className="flex items-center gap-3 px-3 py-2 rounded-lg text-sm text-surface-400 hover:text-white hover:bg-white/[0.04] transition-all">
            <Settings className="w-4 h-4" /> Settings
          </Link>
          <button className="w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm text-surface-400 hover:text-red-400 hover:bg-red-500/5 transition-all">
            <LogOut className="w-4 h-4" /> Sign out
          </button>
        </div>
      </aside>

      {/* Main */}
      <main className="flex-1 min-w-0 overflow-y-auto">
        {children}
      </main>
    </div>
  );
}
