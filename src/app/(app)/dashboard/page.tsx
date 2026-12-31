"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  ScanSearch,
  Link2,
  Mail,
  ImageIcon,
  ArrowRight,
  ShieldAlert,
  ShieldCheck,
  AlertTriangle,
  Clock,
  TrendingUp,
  MessageSquareWarning,
} from "lucide-react";
import { Card, CardContent, Badge, LinkButton, EmptyState } from "@/components/ui";
import { fetchHistory } from "@/lib/history-service";
import { getHistoryStats, type LocalScanRecord } from "@/lib/local-history";
import { formatDate, truncate } from "@/lib/utils";
import { cn } from "@/lib/utils";
import { useLanguage } from "@/lib/i18n";

const quickActions = [
  { href: "/scan", label: "Scan a message", desc: "Paste a suspicious text or chat message", icon: MessageSquareWarning, color: "text-emerald-300 bg-emerald-400/10 ring-emerald-400/20" },
  { href: "/scan?tab=url", label: "Check a URL", desc: "Inspect a link before you click", icon: Link2, color: "text-cyan-300 bg-cyan-400/10 ring-cyan-400/20" },
  { href: "/scan?tab=email", label: "Analyze an email", desc: "Review subject and body for red flags", icon: Mail, color: "text-violet-300 bg-violet-400/10 ring-violet-400/20" },
  { href: "/scan?tab=screenshot", label: "Scan a screenshot", desc: "Extract text from an image with OCR", icon: ImageIcon, color: "text-amber-300 bg-amber-400/10 ring-amber-400/20" },
];

const tips = [
  "Never share OTPs, UPI PINs, or passwords — not even with 'support'.",
  "Type website addresses yourself instead of clicking message links.",
  "Urgency is a scammer's favorite tool. Pause before you act.",
  "Verify job offers and scholarships through official websites only.",
];

function riskBadge(cat: string) {
  if (cat === "Dangerous") return <Badge tone="danger">Dangerous</Badge>;
  if (cat === "Suspicious") return <Badge tone="warning">Suspicious</Badge>;
  return <Badge tone="safe">No strong indicators</Badge>;
}

export default function DashboardPage() {
  const { t } = useLanguage();
  const [items, setItems] = useState<LocalScanRecord[]>([]);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    let active = true;
    fetchHistory().then((res) => {
      if (active) {
        setItems(res.items);
        setLoaded(true);
      }
    });
    return () => { active = false; };
  }, []);

  const stats = useMemo(() => getHistoryStats(items), [items]);
  const recent = items.slice(0, 5);

  const distribution = useMemo(() => {
    const total = stats.total || 1;
    return {
      safe: Math.round((stats.safe / total) * 100),
      suspicious: Math.round((stats.suspicious / total) * 100),
      dangerous: Math.round((stats.dangerous / total) * 100),
    };
  }, [stats]);

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-sm font-medium text-emerald-300">{t("dashboard.kicker")}</p>
          <h1 className="mt-2 text-3xl font-bold tracking-tight text-white">{t("dashboard.title")}</h1>
          <p className="mt-2 text-sm text-slate-400">
            {t("dashboard.subtitle")}
          </p>
        </div>
        <LinkButton href="/scan">
          <ScanSearch className="h-4 w-4" />
          {t("dashboard.newScan")}
        </LinkButton>
      </div>

      {/* Stats */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Card>
          <CardContent className="p-5">
            <div className="flex items-center justify-between">
              <p className="text-sm text-slate-400">{t("dashboard.totalScans")}</p>
              <Clock className="h-4 w-4 text-slate-500" />
            </div>
            <p className="mt-3 text-3xl font-bold text-white">{loaded ? stats.total : "—"}</p>
            <p className="mt-1 text-xs text-slate-500">Local &amp; signed-in cloud scans</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-5">
            <div className="flex items-center justify-between">
              <p className="text-sm text-slate-400">{t("dashboard.dangerous")}</p>
              <ShieldAlert className="h-4 w-4 text-red-300" />
            </div>
            <p className="mt-3 text-3xl font-bold text-red-200">{loaded ? stats.dangerous : "—"}</p>
            <p className="mt-1 text-xs text-slate-500">High-risk results</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-5">
            <div className="flex items-center justify-between">
              <p className="text-sm text-slate-400">{t("dashboard.suspicious")}</p>
              <AlertTriangle className="h-4 w-4 text-amber-300" />
            </div>
            <p className="mt-3 text-3xl font-bold text-amber-200">{loaded ? stats.suspicious : "—"}</p>
            <p className="mt-1 text-xs text-slate-500">Needs caution</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-5">
            <div className="flex items-center justify-between">
              <p className="text-sm text-slate-400">{t("dashboard.avgScore")}</p>
              <TrendingUp className="h-4 w-4 text-cyan-300" />
            </div>
            <p className="mt-3 text-3xl font-bold text-white">{loaded ? stats.avgScore : "—"}<span className="text-base text-slate-500">/100</span></p>
            <p className="mt-1 text-xs text-slate-500">Across your scans</p>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 xl:grid-cols-[1.6fr_1fr]">
        {/* Recent activity */}
        <Card>
          <CardContent className="p-5 sm:p-6">
            <div className="flex items-center justify-between gap-4">
              <div>
                <h2 className="text-lg font-semibold text-white">{t("dashboard.recentActivity")}</h2>
                <p className="mt-1 text-sm text-slate-400">Your latest scan results.</p>
              </div>
              <Link href="/history" className="text-sm text-emerald-300 hover:text-emerald-200 inline-flex items-center gap-1">
                View all <ArrowRight className="h-4 w-4" />
              </Link>
            </div>

            {!loaded ? (
              <div className="mt-6 space-y-3">
                {[1, 2, 3].map((i) => <div key={i} className="h-16 animate-pulse rounded-xl bg-white/5" />)}
              </div>
            ) : recent.length === 0 ? (
              <div className="mt-6">
                <EmptyState
                  icon={<ScanSearch className="h-10 w-10" />}
                  title="No scans yet"
                  description="Scan a suspicious message, URL, email, or screenshot to see your results here."
                  action={<LinkButton href="/scan">Run your first scan</LinkButton>}
                />
              </div>
            ) : (
              <div className="mt-6 space-y-3">
                {recent.map((item) => (
                  <div key={item.id} className="flex flex-col gap-3 rounded-xl border border-white/8 bg-white/[0.02] p-4 sm:flex-row sm:items-center sm:justify-between">
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-xs uppercase tracking-wider text-slate-500">{item.scanType}</span>
                        {riskBadge(item.riskCategory)}
                        <span className="font-mono text-xs text-slate-400">{item.riskScore}/100</span>
                      </div>
                      <p className="mt-2 truncate text-sm text-slate-200">{truncate(item.inputPreview, 90)}</p>
                      <p className="mt-1 text-xs text-slate-500">{formatDate(item.createdAt)}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Risk distribution */}
        <Card>
          <CardContent className="p-5 sm:p-6">
            <h2 className="text-lg font-semibold text-white">{t("dashboard.riskDistribution")}</h2>
            <p className="mt-1 text-sm text-slate-400">Based on your local scan history.</p>

            {stats.total === 0 ? (
              <div className="mt-8 text-center text-sm text-slate-500 py-10">
                No data yet. Run a scan to see your risk breakdown.
              </div>
            ) : (
              <div className="mt-6 space-y-5">
                <div className="flex h-4 overflow-hidden rounded-full bg-white/8">
                  <div className="bg-emerald-400" style={{ width: `${distribution.safe}%` }} />
                  <div className="bg-amber-400" style={{ width: `${distribution.suspicious}%` }} />
                  <div className="bg-red-400" style={{ width: `${distribution.dangerous}%` }} />
                </div>
                <div className="space-y-3">
                  {[
                    { label: "No strong indicators", value: stats.safe, pct: distribution.safe, dot: "bg-emerald-400" },
                    { label: "Suspicious", value: stats.suspicious, pct: distribution.suspicious, dot: "bg-amber-400" },
                    { label: "Dangerous", value: stats.dangerous, pct: distribution.dangerous, dot: "bg-red-400" },
                  ].map((row) => (
                    <div key={row.label} className="flex items-center justify-between gap-4 text-sm">
                      <div className="flex items-center gap-2 text-slate-300">
                        <span className={cn("h-2.5 w-2.5 rounded-full", row.dot)} />
                        {row.label}
                      </div>
                      <div className="text-slate-400">{row.value} <span className="text-slate-500">({row.pct}%)</span></div>
                    </div>
                  ))}
                </div>
                <div className="rounded-xl border border-white/8 bg-white/[0.02] p-4 text-xs leading-6 text-slate-400">
                  This chart reflects your own scan history, not global or fabricated data.
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Quick actions */}
      <div>
        <h2 className="text-lg font-semibold text-white">{t("dashboard.quickActions")}</h2>
        <p className="mt-1 text-sm text-slate-400">Jump straight into the right scan.</p>
        <div className="mt-4 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {quickActions.map((action) => {
            const Icon = action.icon;
            return (
              <Link key={action.label} href={action.href} className="group rounded-2xl border border-white/10 bg-white/[0.03] p-5 transition hover:border-emerald-400/20 hover:bg-white/[0.06]">
                <div className={cn("flex h-10 w-10 items-center justify-center rounded-xl ring-1", action.color)}>
                  <Icon className="h-5 w-5" />
                </div>
                <p className="mt-4 font-semibold text-white">{action.label}</p>
                <p className="mt-1.5 text-sm leading-6 text-slate-400">{action.desc}</p>
                <span className="mt-4 inline-flex items-center gap-1 text-sm text-emerald-300 group-hover:gap-2 transition-all">
                  Open <ArrowRight className="h-4 w-4" />
                </span>
              </Link>
            );
          })}
        </div>
      </div>

      {/* Tips */}
      <Card>
        <CardContent className="p-5 sm:p-6">
          <div className="flex items-center gap-2">
            <ShieldCheck className="h-5 w-5 text-emerald-300" />
            <h2 className="text-lg font-semibold text-white">{t("dashboard.protectionTips")}</h2>
          </div>
          <div className="mt-4 grid gap-3 md:grid-cols-2">
            {tips.map((tip) => (
              <div key={tip} className="flex items-start gap-3 rounded-xl border border-white/8 bg-white/[0.02] p-4">
                <span className="mt-1 h-1.5 w-1.5 flex-none rounded-full bg-emerald-300" />
                <p className="text-sm leading-6 text-slate-300">{tip}</p>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
