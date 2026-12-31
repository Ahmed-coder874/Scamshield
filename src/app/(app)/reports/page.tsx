"use client";

import { useEffect, useState } from "react";
import { Users, ShieldCheck, Clock, Flag, AlertCircle, Plus } from "lucide-react";
import { Card, CardContent, Badge, Button, Input, Label, Textarea, Alert, EmptyState } from "@/components/ui";
import { DEMO_REPORTS } from "@/lib/demo-data";
import type { ScamReport } from "@/lib/types";
import { formatDate } from "@/lib/utils";
import { useToast } from "@/components/toast";
import { useLanguage } from "@/lib/i18n";

const CATEGORIES = [
  { value: "phishing", label: "Phishing" },
  { value: "upi_fraud", label: "UPI fraud" },
  { value: "fake_job", label: "Fake job offer" },
  { value: "scholarship_scam", label: "Scholarship scam" },
  { value: "impersonation", label: "Impersonation" },
  { value: "investment_scam", label: "Investment scam" },
  { value: "fake_support", label: "Fake customer support" },
  { value: "other", label: "Other" },
];

const LOCAL_KEY = "scamshield_local_reports_v1";

function getLocalReports(): ScamReport[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(LOCAL_KEY);
    return raw ? (JSON.parse(raw) as ScamReport[]) : [];
  } catch {
    return [];
  }
}

function statusBadge(status: ScamReport["status"]) {
  if (status === "verified") return <Badge tone="safe"><ShieldCheck className="h-3 w-3" /> Verified</Badge>;
  if (status === "rejected") return <Badge tone="danger">Rejected</Badge>;
  return <Badge tone="warning"><Clock className="h-3 w-3" /> Pending review</Badge>;
}

export default function ReportsPage() {
  const [reports, setReports] = useState<ScamReport[]>([]);
  const [localReports, setLocalReports] = useState<ScamReport[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [filter, setFilter] = useState("all");
  const [form, setForm] = useState({ title: "", category: "phishing", description: "", domain: "" });
  const { toast } = useToast();
  const { t } = useLanguage();

  useEffect(() => {
    async function load() {
      setLocalReports(getLocalReports());
      try {
        const res = await fetch("/api/reports");
        if (res.ok) {
          const data = await res.json();
          setReports(data.reports || []);
        }
      } catch {
        // ignore; show demo
      } finally {
        setLoading(false);
      }
    }
    void load();
  }, []);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setNotice(null);
    setSubmitting(true);
    try {
      const res = await fetch("/api/reports", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) {
        const details = data?.details ? Object.values(data.details).flat().join(" ") : "";
        throw new Error(`${data?.error || "Could not submit report."} ${details}`.trim());
      }
      if (data.stored === "local") {
        const newReport: ScamReport = data.report;
        const next = [newReport, ...getLocalReports()].slice(0, 20);
        window.localStorage.setItem(LOCAL_KEY, JSON.stringify(next));
        setLocalReports(next);
        setNotice(data.message);
        toast("Report validated and saved locally.", "success");
      } else {
        setReports((prev) => [data.report, ...prev]);
        setNotice("Report submitted for moderation. Thank you for helping others stay safe.");
        toast("Report submitted for moderation.", "success");
      }
      setForm({ title: "", category: "phishing", description: "", domain: "" });
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Submission failed.");
    } finally {
      setSubmitting(false);
    }
  }

  const allReports = [...localReports, ...reports, ...DEMO_REPORTS];
  const filtered = filter === "all" ? allReports : allReports.filter((r) => r.category === filter);
  const hasRemoteData = reports.length > 0;

  return (
    <div className="space-y-8">
      <div>
        <p className="text-sm font-medium text-emerald-300">{t("reports.kicker")}</p>
        <h1 className="mt-2 text-3xl font-bold tracking-tight text-white">{t("reports.title")}</h1>
        <p className="mt-2 max-w-2xl text-sm leading-7 text-slate-400">
          Explore reported scam patterns and submit suspicious descriptions or domains. Reports are moderated; do not include personal information, phone numbers, or private message content.
        </p>
      </div>

      <Alert tone="warning">
        <strong>Source transparency:</strong>{" "}
        {hasRemoteData
          ? "Database reports are user-submitted and labeled as pending or verified. Verified status indicates moderator review, not an independent threat-intelligence feed."
          : "Supabase is not configured, so the items below are explicitly labeled synthetic demo content plus your own locally saved submissions — not live intelligence."}
      </Alert>

      <div className="grid gap-6 xl:grid-cols-[1.5fr_1fr]">
        <Card>
          <CardContent className="p-5 sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <Users className="h-5 w-5 text-emerald-300" />
                <h2 className="text-lg font-semibold text-white">{t("reports.reportedPatterns")}</h2>
              </div>
              <div className="flex flex-wrap gap-1.5">
                <button
                  type="button"
                  aria-pressed={filter === "all"}
                  onClick={() => setFilter("all")}
                  className={`rounded-lg px-2.5 py-1 text-xs ${filter === "all" ? "bg-emerald-400/15 text-emerald-200" : "text-slate-400 hover:text-white"}`}
                >
                  {t("reports.all")}
                </button>
                {CATEGORIES.slice(0, 5).map((c) => (
                  <button
                    key={c.value}
                    type="button"
                    aria-pressed={filter === c.value}
                    onClick={() => setFilter(c.value)}
                    className={`rounded-lg px-2.5 py-1 text-xs ${filter === c.value ? "bg-emerald-400/15 text-emerald-200" : "text-slate-400 hover:text-white"}`}
                  >
                    {c.label}
                  </button>
                ))}
              </div>
            </div>

            {loading ? (
              <div className="mt-6 space-y-3">{[1, 2, 3].map((i) => <div key={i} className="h-24 animate-pulse rounded-xl bg-white/5" />)}</div>
            ) : filtered.length === 0 ? (
              <div className="mt-6">
                <EmptyState title="No reports in this category" description="Try another category or submit a new report." />
              </div>
            ) : (
              <div className="mt-6 space-y-3">
                {filtered.map((report) => (
                  <div key={report.id} className="rounded-xl border border-white/8 bg-white/[0.02] p-4">
                    <div className="flex flex-wrap items-center gap-2">
                      {statusBadge(report.status)}
                      <Badge tone="default">{CATEGORIES.find((c) => c.value === report.category)?.label || report.category}</Badge>
                      {report.id.startsWith("demo") && <Badge tone="info">Synthetic demo</Badge>}
                      {report.id.startsWith("local") && <Badge tone="info">Local submission</Badge>}
                      <span className="ml-auto text-xs text-slate-500">{formatDate(report.created_at)}</span>
                    </div>
                    <h3 className="mt-3 font-semibold text-white">{report.title}</h3>
                    <p className="mt-1.5 text-sm leading-6 text-slate-400">{report.description}</p>
                    {report.domain && (
                      <p className="mt-2 text-xs text-slate-500">Reported domain: <span className="font-mono text-slate-300">{report.domain}</span></p>
                    )}
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        <Card className="h-fit">
          <CardContent className="p-5 sm:p-6">
            <div className="flex items-center gap-2">
              <Flag className="h-5 w-5 text-emerald-300" />
              <h2 className="text-lg font-semibold text-white">{t("reports.submit")}</h2>
            </div>
            <p className="mt-2 text-sm leading-6 text-slate-400">
              Describe the scam pattern in general terms. Never include OTPs, passwords, phone numbers, or private conversations.
            </p>

            <form onSubmit={handleSubmit} className="mt-5 space-y-4">
              <div className="space-y-1.5">
                <Label htmlFor="report-title">Title</Label>
                <Input
                  id="report-title"
                  placeholder="e.g. Fake internship offer asking for fee"
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  maxLength={120}
                  required
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="report-category">Category</Label>
                <select
                  id="report-category"
                  value={form.category}
                  onChange={(e) => setForm({ ...form, category: e.target.value })}
                  className="flex h-11 w-full rounded-xl border border-white/10 bg-[#0b1220] px-4 text-sm text-white focus:outline-none focus:ring-2 focus:ring-emerald-400/50"
                >
                  {CATEGORIES.map((c) => <option key={c.value} value={c.value}>{c.label}</option>)}
                </select>
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="report-domain">Domain (optional)</Label>
                <Input
                  id="report-domain"
                  placeholder="suspicious-site.example"
                  value={form.domain}
                  onChange={(e) => setForm({ ...form, domain: e.target.value })}
                  maxLength={253}
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="report-desc">Description</Label>
                <Textarea
                  id="report-desc"
                  placeholder="Summarize what happened or what the message claimed, without personal data..."
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  className="min-h-[130px]"
                  maxLength={1500}
                  required
                />
              </div>

              {error && <Alert tone="danger"><AlertCircle className="mr-1 inline h-4 w-4" />{error}</Alert>}
              {notice && <Alert tone="success">{notice}</Alert>}

              <Button type="submit" loading={submitting} className="w-full">
                <Plus className="h-4 w-4" /> Submit report
              </Button>
              <p className="text-xs text-slate-500">
                {hasRemoteData
                  ? "Reports require a signed-in account and are reviewed before publication."
                  : "Demo mode: reports are validated and stored only in your browser, not shared."}
              </p>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
