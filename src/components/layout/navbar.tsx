"use client";

import Link from "next/link";
import { useState } from "react";
import { Shield, Menu, X } from "lucide-react";
import { LinkButton } from "@/components/ui";
import { LanguageToggle, useLanguage } from "@/lib/i18n";

const navLinks = [
  { href: "/#features", key: "nav.features" },
  { href: "/scan", key: "nav.scan" },
  { href: "/reports", key: "nav.reports" },
  { href: "/learn", key: "nav.learn" },
  { href: "/emergency", key: "nav.emergency" },
];

export function Navbar() {
  const [open, setOpen] = useState(false);
  const { t } = useLanguage();

  return (
    <header className="sticky top-0 z-50 border-b border-white/8 bg-[#070b14]/80 backdrop-blur-xl">
      <div className="container-shell flex h-16 items-center justify-between gap-4">
        <Link href="/" className="flex items-center gap-2.5 font-semibold text-white" onClick={() => setOpen(false)}>
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-400/15 text-emerald-300 ring-1 ring-emerald-400/25">
            <Shield className="h-5 w-5" />
          </span>
          <span className="text-lg tracking-tight">
            ScamShield <span className="text-emerald-300">AI</span>
          </span>
        </Link>

        <nav className="hidden items-center gap-1 md:flex" aria-label="Primary">
          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="rounded-lg px-3 py-2 text-sm text-slate-300 transition hover:bg-white/5 hover:text-white"
            >
              {t(link.key)}
            </Link>
          ))}
        </nav>

        <div className="hidden items-center gap-3 md:flex">
          <LanguageToggle />
          <LinkButton href="/scan" size="sm">
            {t("nav.scanNow")}
          </LinkButton>
        </div>

        <button
          type="button"
          className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-white/10 text-slate-200 md:hidden"
          aria-label={open ? "Close menu" : "Open menu"}
          aria-expanded={open}
          onClick={() => setOpen((v) => !v)}
        >
          {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {open && (
        <div className="border-t border-white/8 bg-[#070b14]/95 md:hidden">
          <nav className="container-shell flex flex-col gap-1 py-4" aria-label="Mobile">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setOpen(false)}
                className="rounded-lg px-3 py-2.5 text-sm text-slate-200 hover:bg-white/5"
              >
                {t(link.key)}
              </Link>
            ))}
            <div className="mt-3 flex items-center justify-between gap-3 border-t border-white/8 pt-4">
              <LanguageToggle />
              <LinkButton href="/scan" size="sm" className="flex-1">
                {t("nav.scanNow")}
              </LinkButton>
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}
