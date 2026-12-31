"use client";

import Link from "next/link";
import { Shield, Heart } from "lucide-react";
import { T, useLanguage } from "@/lib/i18n";

const footerLinks = {
  Product: [
    { label: "footer.scanMessage", href: "/scan" },
    { label: "footer.dashboard", href: "/dashboard" },
    { label: "footer.communityReports", href: "/reports" },
    { label: "footer.learn", href: "/learn" },
  ],
  Resources: [
    { label: "footer.emergencyHelp", href: "/emergency" },
    { label: "footer.privacy", href: "/privacy" },
    { label: "footer.terms", href: "/terms" },
  ],
};

export function Footer() {
  const { t } = useLanguage();
  return (
    <footer className="border-t border-white/8 bg-[#050810]">
      <div className="container-shell py-14">
        <div className="grid gap-10 lg:grid-cols-[1.2fr_1fr_1fr]">
          <div>
            <div className="flex items-center gap-2.5 font-semibold text-white">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-400/15 text-emerald-300 ring-1 ring-emerald-400/25">
                <Shield className="h-5 w-5" />
              </span>
              <span className="text-lg tracking-tight">
                ScamShield <span className="text-emerald-300">AI</span>
              </span>
            </div>
            <p className="mt-4 max-w-sm text-sm leading-7 text-slate-400">
              {t("footer.tagline")} ScamShield AI helps people spot scams, phishing,
              and social engineering before they take the bait.
            </p>
            <p className="mt-5 text-xs leading-6 text-slate-500 max-w-sm">
              Built for HACKMAS 2026. AI assessments are estimates and not definitive proof of fraud or safety.
            </p>
          </div>

          {Object.entries(footerLinks).map(([group, links]) => (
            <div key={group}>
              <h3 className="text-sm font-semibold text-white">{t(`footer.${group.toLowerCase()}`)}</h3>
              <ul className="mt-4 space-y-3">
                {links.map((link) => (
                  <li key={link.href}>
                    <Link href={link.href} className="text-sm text-slate-400 transition hover:text-emerald-200">
                      {t(link.label)}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="mt-12 flex flex-col items-start justify-between gap-4 border-t border-white/8 pt-6 sm:flex-row sm:items-center">
          <p className="text-xs text-slate-500">
            © {new Date().getFullYear()} ScamShield AI. Made for safer decisions online.
          </p>
          <p className="flex items-center gap-1.5 text-xs text-slate-500">
            <Heart className="h-3.5 w-3.5 text-emerald-300" aria-hidden="true" />
            <T k="footer.staySafe" />
          </p>
        </div>
      </div>
    </footer>
  );
}
