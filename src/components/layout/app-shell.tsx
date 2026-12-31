"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import {
  Shield,
  LayoutDashboard,
  ScanSearch,
  History,
  Users,
  BookOpen,
  Siren,
  Settings,
  Menu,
  X,
  LogOut,
  LogIn,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { LanguageToggle, useLanguage } from "@/lib/i18n";
import { createClient } from "@/lib/supabase/client";
import { isSupabaseConfigured } from "@/lib/supabase/config";

const nav = [
  { href: "/dashboard", key: "nav.overview", icon: LayoutDashboard },
  { href: "/scan", key: "nav.scan", icon: ScanSearch },
  { href: "/history", key: "nav.history", icon: History },
  { href: "/reports", key: "nav.reports", icon: Users },
  { href: "/learn", key: "nav.learn", icon: BookOpen },
  { href: "/emergency", key: "nav.emergency", icon: Siren },
  { href: "/settings", key: "nav.settings", icon: Settings },
];

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { t } = useLanguage();
  const [open, setOpen] = useState(false);
  const configured = isSupabaseConfigured();

  async function handleSignOut() {
    if (!configured) return;
    const supabase = createClient();
    await supabase.auth.signOut();
    window.location.href = "/";
  }

  const NavLinks = ({ onNavigate }: { onNavigate?: () => void }) => (
    <nav className="space-y-1" aria-label="Dashboard navigation">
      {nav.map((item) => {
        const active = pathname === item.href || (item.href !== "/dashboard" && pathname.startsWith(item.href));
        const Icon = item.icon;
        return (
          <Link
            key={item.href}
            href={item.href}
            onClick={onNavigate}
            className={cn(
              "flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition",
              active
                ? "bg-emerald-400/12 text-emerald-100 ring-1 ring-emerald-400/20"
                : "text-slate-300 hover:bg-white/5 hover:text-white",
            )}
          >
            <Icon className={cn("h-4.5 w-4.5", active ? "text-emerald-300" : "text-slate-400")} />
            {t(item.key)}
          </Link>
        );
      })}
    </nav>
  );

  return (
    <div className="min-h-screen bg-background">
      {/* Mobile top bar */}
      <div className="sticky top-0 z-40 flex h-16 items-center justify-between border-b border-white/8 bg-[#070b14]/90 px-4 backdrop-blur lg:hidden">
        <Link href="/" className="flex items-center gap-2 font-semibold text-white">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-400/15 text-emerald-300 ring-1 ring-emerald-400/25">
            <Shield className="h-4 w-4" />
          </span>
          <span>ScamShield <span className="text-emerald-300">AI</span></span>
        </Link>
        <button
          type="button"
          className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-white/10 text-slate-200"
          onClick={() => setOpen((v) => !v)}
          aria-label={open ? "Close menu" : "Open menu"}
          aria-expanded={open}
        >
          {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {open && (
        <div className="border-b border-white/8 bg-[#0a1020] px-4 py-4 lg:hidden">
          <NavLinks onNavigate={() => setOpen(false)} />
          <div className="mt-4 flex items-center justify-between border-t border-white/8 pt-4">
            <LanguageToggle />
            {configured ? (
              <button type="button" onClick={handleSignOut} className="inline-flex items-center gap-2 text-sm text-slate-300 hover:text-white">
                <LogOut className="h-4 w-4" /> Sign out
              </button>
            ) : (
              <Link href="/auth/sign-in" className="inline-flex items-center gap-2 text-sm text-slate-300 hover:text-white">
                <LogIn className="h-4 w-4" /> Sign in
              </Link>
            )}
          </div>
        </div>
      )}

      <div className="mx-auto flex max-w-[1600px]">
        {/* Desktop sidebar */}
        <aside className="hidden w-72 flex-none border-r border-white/8 lg:block">
          <div className="sticky top-0 flex h-screen flex-col px-5 py-6">
            <Link href="/" className="flex items-center gap-2.5 px-2 font-semibold text-white">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-400/15 text-emerald-300 ring-1 ring-emerald-400/25">
                <Shield className="h-5 w-5" />
              </span>
              <span className="text-lg tracking-tight">
                ScamShield <span className="text-emerald-300">AI</span>
              </span>
            </Link>

            <p className="mt-6 px-3 text-[11px] font-semibold uppercase tracking-[0.2em] text-slate-500">
              Workspace
            </p>
            <div className="mt-3 flex-1">
              <NavLinks />
            </div>

            <div className="space-y-4 border-t border-white/8 pt-4">
              {!configured && (
                <div className="rounded-xl border border-amber-400/20 bg-amber-400/5 p-3 text-xs leading-5 text-amber-100">
                  <span className="font-semibold">Demo mode:</span> Supabase not configured. History is stored locally on this device.
                </div>
              )}
              <div className="flex items-center justify-between gap-3 px-1">
                <LanguageToggle />
                {configured ? (
                  <button type="button" onClick={handleSignOut} className="inline-flex items-center gap-2 rounded-lg px-2 py-1.5 text-sm text-slate-400 hover:bg-white/5 hover:text-white">
                    <LogOut className="h-4 w-4" />
                    <span className="sr-only sm:not-sr-only">Sign out</span>
                  </button>
                ) : (
                  <Link href="/auth/sign-in" className="inline-flex items-center gap-2 rounded-lg px-2 py-1.5 text-sm text-slate-400 hover:bg-white/5 hover:text-white">
                    <LogIn className="h-4 w-4" />
                    <span>Sign in</span>
                  </Link>
                )}
              </div>
            </div>
          </div>
        </aside>

        <main className="min-w-0 flex-1 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
          {children}
        </main>
      </div>
    </div>
  );
}
