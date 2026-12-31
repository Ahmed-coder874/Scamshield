"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  Shield,
  MessageSquareWarning,
  Link2,
  Mail,
  ImageIcon,
  Upload,
  AlertTriangle,
  CheckCircle2,
  XCircle,
  Info,
  Loader2,
  Sparkles,
  ChevronRight,
} from "lucide-react";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { Button, Card, CardContent, Badge, Textarea, Input, Alert, Label } from "@/components/ui";
import { cn, truncate } from "@/lib/utils";
import { useLanguage } from "@/lib/i18n";
import { saveScanRecord } from "@/lib/history-service";
import type { AnalysisResult, UrlScanResult } from "@/lib/types";

type ScanTab = "message" | "url" | "email" | "screenshot";

const tabs: { id: ScanTab; label: string; icon: React.ComponentType<{ className?: string }>; hint: string }[] = [
  { id: "message", label: "Message", icon: MessageSquareWarning, hint: "Paste a WhatsApp/SMS/social message" },
  { id: "url", label: "URL", icon: Link2, hint: "Check a suspicious link" },
  { id: "email", label: "Email", icon: Mail, hint: "Analyze an email subject & body" },
  { id: "screenshot", label: "Screenshot", icon: ImageIcon, hint: "Extract text from an image (OCR)" },
];

const DEMO_SAMPLES: Array<
  | { id: string; label: string; tab: "message"; content: string; note: string }
  | { id: string; label: string; tab: "url"; content: string; note: string }
  | { id: string; label: string; tab: "email"; content: string; subject: string; sender: string; note: string }
> = [
  {
    id: "phishing",
    label: "Phishing (bank KYC)",
    tab: "message",
    content:
      "URGENT: Your SBI account will be suspended in 30 minutes. Complete KYC immediately at http://sbi-kyc-verify.xyz/login or share your OTP to avoid account closure.",
    note: "Labeled demo sample",
  },
  {
    id: "scholarship",
    label: "Scholarship fraud",
    tab: "message",
    content:
      "Congratulations! You have been selected for the National Scholarship 2026. To release your ₹25,000 grant, pay a refundable processing fee of ₹499 today. Reply with your Aadhaar and bank details to proceed.",
    note: "Labeled demo sample",
  },
  {
    id: "job",
    label: "Fake internship",
    tab: "email",
    sender: "hr@global-careers-hiring.com",
    subject: "Selection Confirmed - Work From Home Internship",
    content:
      "Dear candidate, your selection is confirmed for our remote internship paying ₹45,000/week. No experience needed. To activate your offer, pay a one-time registration fee of ₹1,999 and share your bank details for salary setup. Keep this confidential and contact us on WhatsApp only.",
    note: "Labeled demo sample",
  },
  {
    id: "upi",
    label: "UPI impersonation",
    tab: "message",
    content:
      "Hello, I am calling from PhonePe support. A wrong transaction of ₹5,000 was sent to your UPI. To receive the refund, approve the collect request or enter your UPI PIN now. Do not tell anyone.",
    note: "Labeled demo sample",
  },
  {
    id: "legit",
    label: "Legitimate message",
    tab: "message",
    content:
      "Hi Ananya, reminder that our team meeting is tomorrow at 10:30 AM in the office conference room. Please bring the project notes. Thanks!",
    note: "Labeled demo sample",
  },
];

function riskTone(category?: string) {
  if (category === "Dangerous") return "danger" as const;
  if (category === "Suspicious") return "warning" as const;
  if (category === "Safe") return "safe" as const;
  return "info" as const;
}

function riskIcon(category?: string) {
  if (category === "Dangerous") return XCircle;
  if (category === "Suspicious") return AlertTriangle;
  return CheckCircle2;
}

function scoreColor(score: number) {
  if (score >= 65) return "text-red-300";
  if (score >= 30) return "text-amber-300";
  return "text-emerald-300";
}

function scoreBar(score: number) {
  if (score >= 65) return "from-amber-400 to-red-500";
  if (score >= 30) return "from-emerald-400 to-amber-400";
  return "from-emerald-400 to-cyan-400";
}

function escapeRegExp(value: string) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function HighlightedText({ text, phrases }: { text: string; phrases: string[] }) {
  const unique = Array.from(new Set(phrases.map((p) => p.trim()).filter((p) => p.length >= 3))).slice(0, 20);
  if (unique.length === 0) return <>{text}</>;
  const pattern = new RegExp(`(${unique.map(escapeRegExp).join("|")})`, "gi");
  const parts = text.split(pattern);
  return (
    <>
      {parts.map((part, i) => {
        const isMatch = unique.some((p) => p.toLowerCase() === part.toLowerCase());
        return isMatch ? (
          <mark key={i} className="rounded bg-amber-300/25 px-0.5 text-amber-100 ring-1 ring-amber-300/30">
            {part}
          </mark>
        ) : (
          <span key={i}>{part}</span>
        );
      })}
    </>
  );
}

function ResultPanel({
  result,
  urlResult,
  scannedText,
}: {
  result?: AnalysisResult | null;
  urlResult?: UrlScanResult | null;
  scannedText?: string;
}) {
  const category = urlResult ? urlResult.riskCategory : result?.riskCategory;
  const score = urlResult ? urlResult.riskScore : result?.riskScore ?? 0;
  const Icon = riskIcon(category);
  const tone = riskTone(category);

  return (
    <Card className="overflow-hidden">
      <div className={cn(
        "border-b px-5 py-4 sm:px-6",
        category === "Dangerous" ? "border-red-400/20 bg-red-400/5" :
        category === "Suspicious" ? "border-amber-400/20 bg-amber-400/5" :
        "border-emerald-400/20 bg-emerald-400/5"
      )}>
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="flex items-start gap-3">
            <div className={cn(
              "mt-0.5 flex h-10 w-10 items-center justify-center rounded-xl",
              category === "Dangerous" ? "bg-red-400/15 text-red-300" :
              category === "Suspicious" ? "bg-amber-400/15 text-amber-300" :
              "bg-emerald-400/15 text-emerald-300"
            )}>
              <Icon className="h-5 w-5" />
            </div>
            <div>
              <p className="text-sm text-slate-400">Assessment result</p>
              <h3 className="mt-1 text-xl font-bold text-white">
                {category === "Safe" ? "No strong indicators detected" : category}
              </h3>
            </div>
          </div>
          <div className="text-right">
            <p className="text-xs uppercase tracking-wider text-slate-400">Risk score</p>
            <p className={cn("mt-1 font-mono text-3xl font-bold", scoreColor(score))}>
              {score}<span className="text-base text-slate-500">/100</span>
            </p>
          </div>
        </div>
        <div className="mt-4 h-2.5 overflow-hidden rounded-full bg-white/10">
          <div className={cn("h-full rounded-full bg-gradient-to-r transition-all duration-700", scoreBar(score))} style={{ width: `${Math.max(3, score)}%` }} />
        </div>
        <div className="mt-3 flex flex-wrap gap-2 text-xs">
          <Badge tone={tone}>{category}</Badge>
          {result && <Badge tone="info">Confidence: {result.confidence}%</Badge>}
          {result && <Badge tone="default">Source: {result.source === "ai" ? "AI analysis" : "Heuristic analysis"}</Badge>}
          {urlResult?.reputation?.status && (
            <Badge tone={urlResult.reputation.status === "threat" ? "danger" : urlResult.reputation.status === "safe" ? "safe" : "default"}>
              Reputation: {urlResult.reputation.status.replace("_", " ")}
            </Badge>
          )}
        </div>
      </div>

      <CardContent className="space-y-6">
        {result?.summary && (
          <div>
            <h4 className="text-sm font-semibold text-white">Summary</h4>
            <p className="mt-2 text-sm leading-7 text-slate-300">{result.summary}</p>
          </div>
        )}

        {scannedText && result?.indicators && result.indicators.some((i) => i.evidence && i.evidence.length > 0) && (
          <div>
            <h4 className="text-sm font-semibold text-white">Highlighted suspicious phrases</h4>
            <p className="mt-1 text-xs text-slate-500">Phrases mapped to detected indicators are highlighted below.</p>
            <div className="mt-3 rounded-xl border border-white/8 bg-black/20 p-4 text-sm leading-7 text-slate-200 whitespace-pre-wrap">
              <HighlightedText
                text={scannedText}
                phrases={result.indicators.flatMap((i) => i.evidence || [])}
              />
            </div>
          </div>
        )}

        {urlResult && (
          <div>
            <h4 className="text-sm font-semibold text-white">URL details</h4>
            <div className="mt-2 rounded-xl border border-white/8 bg-black/20 p-3 text-sm">
              <p className="text-slate-400">Normalized URL</p>
              <p className="mt-1 break-all font-mono text-xs text-slate-200">{urlResult.normalizedUrl}</p>
              {urlResult.hostname && <p className="mt-2 text-slate-400">Host: <span className="text-slate-200">{urlResult.hostname}</span></p>}
            </div>
          </div>
        )}

        {urlResult?.findings && urlResult.findings.length > 0 && (
          <div>
            <h4 className="text-sm font-semibold text-white">URL findings</h4>
            <div className="mt-3 space-y-3">
              {urlResult.findings.map((f, i) => (
                <div key={i} className="flex gap-3 rounded-xl border border-white/8 bg-white/[0.02] p-3">
                  <span className={cn(
                    "mt-0.5 h-2 w-2 flex-none rounded-full",
                    f.severity === "high" ? "bg-red-400" : f.severity === "medium" ? "bg-amber-400" : f.severity === "low" ? "bg-cyan-400" : "bg-slate-400"
                  )} />
                  <div>
                    <p className="text-sm font-medium text-slate-100">{f.label} <span className="ml-2 text-xs uppercase text-slate-500">{f.severity}</span></p>
                    <p className="mt-1 text-sm leading-6 text-slate-400">{f.detail}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {result?.indicators && result.indicators.length > 0 && (
          <div>
            <h4 className="text-sm font-semibold text-white">Detected indicators</h4>
            <p className="mt-1 text-xs text-slate-500">Each indicator is mapped to evidence found in the submitted content.</p>
            <div className="mt-3 space-y-3">
              {result.indicators.map((ind, i) => (
                <div key={i} className="flex gap-3 rounded-xl border border-white/8 bg-white/[0.02] p-3">
                  <span className={cn(
                    "mt-0.5 h-2 w-2 flex-none rounded-full",
                    ind.severity === "high" ? "bg-red-400" : ind.severity === "medium" ? "bg-amber-400" : "bg-cyan-400"
                  )} />
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-slate-100">{ind.label} <span className="ml-2 text-xs uppercase text-slate-500">{ind.severity}</span></p>
                    <p className="mt-1 text-sm leading-6 text-slate-400">{ind.detail}</p>
                    {ind.evidence && ind.evidence.length > 0 && (
                      <div className="mt-2 flex flex-wrap gap-1.5">
                        {ind.evidence.map((ev, j) => (
                          <span key={j} className="rounded-md border border-amber-300/20 bg-amber-300/10 px-2 py-0.5 text-[11px] text-amber-100">
                            "{ev}"
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {result?.recommendations && result.recommendations.length > 0 && (
          <div>
            <h4 className="text-sm font-semibold text-white">What to do next</h4>
            <ul className="mt-3 space-y-2">
              {result.recommendations.map((rec, i) => (
                <li key={i} className="flex items-start gap-2.5 text-sm leading-6 text-slate-300">
                  <ChevronRight className="mt-0.5 h-4 w-4 flex-none text-emerald-300" />
                  <span>{rec}</span>
                </li>
              ))}
            </ul>
          </div>
        )}

        {(result?.notes?.length || urlResult?.notes?.length) ? (
          <div className="rounded-xl border border-white/8 bg-white/[0.02] p-4">
            <div className="flex items-center gap-2 text-sm font-medium text-slate-200">
              <Info className="h-4 w-4 text-cyan-300" />
              Important notes
            </div>
            <ul className="mt-3 space-y-2 text-xs leading-6 text-slate-400">
              {(urlResult?.notes || []).map((n, i) => <li key={`u-${i}`}>• {n}</li>)}
              {(result?.notes || []).map((n, i) => <li key={`r-${i}`}>• {n}</li>)}
            </ul>
          </div>
        ) : null}

        <Alert tone="warning">
          <strong>Disclaimer:</strong> This is an automated risk estimate, not definitive proof. Never share OTPs, passwords, UPI PINs, or card details. When in doubt, verify through official channels.
        </Alert>
      </CardContent>
    </Card>
  );
}

export default function ScanPage() {
  const { t } = useLanguage();
  const [tab, setTab] = useState<ScanTab>("message");
  const [message, setMessage] = useState("");
  const [url, setUrl] = useState("");
  const [emailSubject, setEmailSubject] = useState("");
  const [emailSender, setEmailSender] = useState("");
  const [emailBody, setEmailBody] = useState("");
  const [extractedText, setExtractedText] = useState("");
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [ocrProgress, setOcrProgress] = useState<number | null>(null);
  const [ocrStatus, setOcrStatus] = useState<string>("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [urlResult, setUrlResult] = useState<UrlScanResult | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const requested = new URLSearchParams(window.location.search).get("tab");
    if (requested === "message" || requested === "url" || requested === "email" || requested === "screenshot") {
      setTab(requested);
    }
  }, []);

  useEffect(() => {
    // reset per-tab errors when switching
    setError(null);
  }, [tab]);

  useEffect(() => {
    return () => {
      if (imagePreview) URL.revokeObjectURL(imagePreview);
    };
  }, [imagePreview]);

  const canSubmit = useMemo(() => {
    if (loading) return false;
    if (tab === "message") return message.trim().length >= 5;
    if (tab === "url") return url.trim().length >= 4;
    if (tab === "email") return emailBody.trim().length >= 10 && emailSubject.trim().length >= 2;
    if (tab === "screenshot") return extractedText.trim().length >= 5;
    return false;
  }, [tab, message, url, emailBody, emailSubject, extractedText, loading]);

  async function handleOcr(file: File) {
    setError(null);
    setExtractedText("");
    setOcrProgress(0);
    setOcrStatus("Loading OCR engine...");

    const allowed = ["image/png", "image/jpeg", "image/jpg", "image/webp"];
    if (!allowed.includes(file.type)) {
      setError("Unsupported file type. Please upload a PNG, JPG, or WEBP image.");
      setOcrProgress(null);
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setError("File is too large. Maximum size is 5 MB.");
      setOcrProgress(null);
      return;
    }

    const previewUrl = URL.createObjectURL(file);
    setImagePreview((prev) => {
      if (prev) URL.revokeObjectURL(prev);
      return previewUrl;
    });

    try {
      const Tesseract = await import("tesseract.js");
      setOcrStatus("Extracting text from screenshot...");
      const { data } = await Tesseract.recognize(file, "eng", {
        logger: (m: { status?: string; progress?: number }) => {
          if (m?.status === "recognizing text" && typeof m.progress === "number") {
            setOcrProgress(Math.round(m.progress * 100));
            setOcrStatus("Extracting text...");
          }
        },
      });
      const text = (data?.text || "").trim();
      if (!text) {
        setError("No readable text was found in the image. Try a clearer screenshot.");
      }
      setExtractedText(text);
      setOcrStatus("Text extracted. Review it below, then scan.");
      setOcrProgress(100);
    } catch {
      setError("OCR failed. You can still paste the message text manually in the Message tab.");
      setOcrStatus("");
      setOcrProgress(null);
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setResult(null);
    setUrlResult(null);
    setLoading(true);

    try {
      if (tab === "url") {
        const res = await fetch("/api/url-scan", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ type: "url", url: url.trim() }),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data?.error || "URL scan failed.");
        const scanResult = data.result as UrlScanResult;
        setUrlResult(scanResult);
        setResult(scanResult.analysis || null);
        void saveScanRecord({
          scanType: "url",
          inputPreview: truncate(url.trim(), 120),
          riskScore: scanResult.riskScore,
          riskCategory: scanResult.riskCategory,
          summary: scanResult.analysis?.summary || `URL scan: ${scanResult.riskCategory}`,
          result: scanResult,
        });
      } else {
        const payload =
          tab === "message"
            ? { type: "message", content: message.trim() }
            : tab === "email"
              ? { type: "email", subject: emailSubject.trim(), body: emailBody.trim(), sender: emailSender.trim() }
              : { type: "screenshot", extractedText: extractedText.trim() };

        const res = await fetch("/api/analyze", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data?.error || "Analysis failed.");
        const analysis = data.result as AnalysisResult;
        setResult(analysis);

        const preview =
          tab === "message"
            ? message.trim()
            : tab === "email"
              ? `${emailSubject.trim()} — ${emailBody.trim()}`
              : extractedText.trim();

        void saveScanRecord({
          scanType: tab,
          inputPreview: truncate(preview, 120),
          riskScore: analysis.riskScore,
          riskCategory: analysis.riskCategory,
          summary: analysis.summary,
          result: analysis,
        });
      }
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <main className="container-shell py-10 sm:py-14">
        <div className="mx-auto max-w-6xl">
          <div className="max-w-3xl">
            <span className="section-kicker">
              <Shield className="h-3.5 w-3.5" />
              {t("scan.kicker")}
            </span>
            <h1 className="mt-4 text-3xl font-bold tracking-tight text-white sm:text-4xl">
              {t("scan.title")}
            </h1>
            <p className="mt-3 text-slate-300 leading-7">
              {t("scan.subtitle")}
            </p>
          </div>

          <div className="mt-8 rounded-2xl border border-cyan-400/20 bg-cyan-400/5 p-4 sm:p-5">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="text-sm font-semibold text-white">{t("scan.demoTitle")} <span className="ml-2 rounded-full border border-cyan-300/20 bg-cyan-300/10 px-2 py-0.5 text-[11px] text-cyan-100">{t("scan.demoLabel")}</span></p>
                <p className="mt-1 text-xs leading-6 text-slate-400">{t("scan.demoDescription")}</p>
              </div>
            </div>
            <div className="mt-4 flex flex-wrap gap-2">
              {DEMO_SAMPLES.map((sample) => (
                <button
                  key={sample.id}
                  type="button"
                  title={sample.note}
                  aria-label={`${sample.note}: ${sample.label}`}
                  onClick={() => {
                    setError(null);
                    setResult(null);
                    setUrlResult(null);
                    setTab(sample.tab);
                    if (sample.tab === "message") {
                      setMessage(sample.content);
                    } else if (sample.tab === "url") {
                      setUrl(sample.content);
                    } else {
                      setEmailSender(sample.sender);
                      setEmailSubject(sample.subject);
                      setEmailBody(sample.content);
                    }
                  }}
                  className="rounded-xl border border-white/10 bg-white/[0.04] px-3 py-2 text-xs font-medium text-slate-200 transition hover:border-cyan-300/30 hover:bg-cyan-300/10 hover:text-white"
                >
                  {sample.label}
                </button>
              ))}
            </div>
          </div>

          <div className="mt-6 grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
            <Card>
              <CardContent>
                <div className="flex flex-wrap gap-2">
                  {tabs.map((tabItem) => {
                    const Icon = tabItem.icon;
                    const active = tab === tabItem.id;
                    return (
                      <button
                        key={tabItem.id}
                        type="button"
                        aria-pressed={active}
                        onClick={() => setTab(tabItem.id)}
                        className={cn(
                          "inline-flex items-center gap-2 rounded-xl border px-3.5 py-2.5 text-sm font-medium transition",
                          active
                            ? "border-emerald-400/30 bg-emerald-400/10 text-emerald-100"
                            : "border-white/10 bg-white/[0.03] text-slate-300 hover:bg-white/[0.06] hover:text-white"
                        )}
                      >
                        <Icon className="h-4 w-4" />
                        {t(`scan.tab${tabItem.id.charAt(0).toUpperCase()}${tabItem.id.slice(1)}`)}
                      </button>
                    );
                  })}
                </div>
                <p className="mt-4 text-sm text-slate-400">{tabs.find((tabItem) => tabItem.id === tab)?.hint}</p>

                <form onSubmit={handleSubmit} className="mt-6 space-y-5">
                  {tab === "message" && (
                    <div className="space-y-2">
                      <Label htmlFor="message">Suspicious message</Label>
                      <Textarea
                        id="message"
                        placeholder="Paste the message here... (e.g. 'Your account will be blocked, click this link and share OTP')"
                        value={message}
                        onChange={(e) => setMessage(e.target.value)}
                        className="min-h-[220px]"
                        maxLength={8000}
                      />
                      <div className="flex justify-between text-xs text-slate-500">
                        <span>Don't include real passwords, OTPs, or card numbers.</span>
                        <span>{message.length}/8000</span>
                      </div>
                    </div>
                  )}

                  {tab === "url" && (
                    <div className="space-y-2">
                      <Label htmlFor="url">Suspicious URL</Label>
                      <Input
                        id="url"
                        type="text"
                        placeholder="https://example.com/login-verify"
                        value={url}
                        onChange={(e) => setUrl(e.target.value)}
                        maxLength={2048}
                      />
                      <p className="text-xs text-slate-500">
                        We check the URL structure and reputation signals. We do <span className="text-slate-300">not</span> open the link for you.
                      </p>
                    </div>
                  )}

                  {tab === "email" && (
                    <div className="space-y-4">
                      <div className="space-y-2">
                        <Label htmlFor="sender">Sender (optional)</Label>
                        <Input id="sender" placeholder="e.g. support@bank-secure.example" value={emailSender} onChange={(e) => setEmailSender(e.target.value)} />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="subject">Subject</Label>
                        <Input id="subject" placeholder="Email subject" value={emailSubject} onChange={(e) => setEmailSubject(e.target.value)} maxLength={300} />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="body">Email body</Label>
                        <Textarea id="body" placeholder="Paste the email body here..." value={emailBody} onChange={(e) => setEmailBody(e.target.value)} className="min-h-[200px]" maxLength={12000} />
                        <div className="flex justify-end text-xs text-slate-500">{emailBody.length}/12000</div>
                      </div>
                    </div>
                  )}

                  {tab === "screenshot" && (
                    <div className="space-y-4">
                      <div className="space-y-2">
                        <Label>Upload screenshot (PNG/JPG/WEBP, max 5 MB)</Label>
                        <div
                          className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-white/15 bg-white/[0.02] px-6 py-10 text-center"
                          onDragOver={(e) => e.preventDefault()}
                          onDrop={(e) => {
                            e.preventDefault();
                            const f = e.dataTransfer.files?.[0];
                            if (f) void handleOcr(f);
                          }}
                        >
                          <Upload className="h-8 w-8 text-slate-400" />
                          <p className="mt-3 text-sm text-slate-300">Drag & drop a screenshot here, or choose a file</p>
                          <p className="mt-1 text-xs text-slate-500">Text is extracted locally in your browser using OCR.</p>
                          <div className="mt-4 flex flex-wrap items-center justify-center gap-3">
                            <input
                              ref={fileRef}
                              type="file"
                              accept="image/png,image/jpeg,image/jpg,image/webp"
                              className="hidden"
                              onChange={(e) => {
                                const f = e.target.files?.[0];
                                if (f) void handleOcr(f);
                              }}
                            />
                            <Button type="button" variant="secondary" onClick={() => fileRef.current?.click()}>
                              Choose image
                            </Button>
                            {imagePreview && (
                              <Button type="button" variant="ghost" onClick={() => { setImagePreview(null); setExtractedText(""); setOcrProgress(null); setOcrStatus(""); if (fileRef.current) fileRef.current.value = ""; }}>
                                Clear
                              </Button>
                            )}
                          </div>
                        </div>
                      </div>

                      {imagePreview && (
                        <div className="rounded-xl border border-white/10 bg-black/20 p-3">
                          <p className="mb-2 text-xs font-medium text-slate-400">Preview</p>
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img src={imagePreview} alt="Uploaded screenshot preview" className="max-h-64 rounded-lg border border-white/10 object-contain" />
                        </div>
                      )}

                      {ocrProgress !== null && (
                        <div className="space-y-2">
                          <div className="flex items-center justify-between text-xs text-slate-400">
                            <span className="flex items-center gap-2">
                              {ocrProgress < 100 && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                              {ocrStatus}
                            </span>
                            <span>{ocrProgress}%</span>
                          </div>
                          <div className="h-1.5 overflow-hidden rounded-full bg-white/10">
                            <div className="h-full bg-emerald-400 transition-all" style={{ width: `${ocrProgress}%` }} />
                          </div>
                        </div>
                      )}

                      <div className="space-y-2">
                        <Label htmlFor="extracted">Extracted text (review & edit before scanning)</Label>
                        <Textarea
                          id="extracted"
                          placeholder="Extracted text will appear here. You can also paste/edit it manually."
                          value={extractedText}
                          onChange={(e) => setExtractedText(e.target.value)}
                          className="min-h-[160px]"
                          maxLength={8000}
                        />
                        <div className="flex justify-between text-xs text-slate-500">
                          <span>Review the text before scanning. Remove any secrets.</span>
                          <span>{extractedText.length}/8000</span>
                        </div>
                      </div>
                    </div>
                  )}

                  {error && <Alert tone="danger">{error}</Alert>}

                  <div className="flex flex-wrap items-center gap-3">
                    <Button type="submit" loading={loading} disabled={!canSubmit}>
                      <Sparkles className="h-4 w-4" />
                      {loading ? t("scan.analyzing") : t("scan.submit")}
                    </Button>
                    <p className="text-xs text-slate-500">
                      {t("scan.disclaimer")}
                    </p>
                  </div>
                </form>
              </CardContent>
            </Card>

            <div className="space-y-6">
              {!result && !urlResult && !loading && (
                <Card className="h-full">
                  <CardContent className="flex h-full min-h-[320px] flex-col items-center justify-center text-center">
                    <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-400/10 text-emerald-300 ring-1 ring-emerald-400/20">
                      <Shield className="h-7 w-7" />
                    </div>
                    <h3 className="mt-5 text-lg font-semibold text-white">{t("scan.resultsHere")}</h3>
                    <p className="mt-2 max-w-sm text-sm leading-7 text-slate-400">
                      You'll see a risk score, detected indicators, and practical next steps. We never claim 100% certainty.
                    </p>
                    <div className="mt-6 grid w-full max-w-sm gap-2 text-left text-xs text-slate-400">
                      {["Risk score from 0–100", "Red flags explained in plain language", "Safe next-step recommendations"].map((item) => (
                        <div key={item} className="flex items-center gap-2">
                          <CheckCircle2 className="h-3.5 w-3.5 text-emerald-300" />
                          {item}
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              )}

              {loading && (
                <Card>
                  <CardContent className="py-12 text-center">
                    <Loader2 className="mx-auto h-8 w-8 animate-spin text-emerald-300" />
                    <p className="mt-4 font-medium text-white">Analyzing for scam indicators...</p>
                    <p className="mt-2 text-sm text-slate-400">Checking patterns, urgency, impersonation, and risky requests.</p>
                  </CardContent>
                </Card>
              )}

              {!loading && (result || urlResult) && (
                <ResultPanel
                  result={result}
                  urlResult={urlResult}
                  scannedText={
                    tab === "url" ? url : tab === "email" ? `From: ${emailSender}\nSubject: ${emailSubject}\n\n${emailBody}` : tab === "screenshot" ? extractedText : message
                  }
                />
              )}
            </div>
          </div>

          <div className="mt-8 grid gap-4 md:grid-cols-3">
            {[
              { title: "Don't share secrets", desc: "Never enter real OTPs, passwords, UPI PINs, or card numbers into any scanner." },
              { title: "Verify independently", desc: "Contact the bank/company using official channels, not the message's links or phone numbers." },
              { title: "Act fast if exposed", desc: "If you already paid or shared details, use our Emergency Help guide immediately." },
            ].map((tip) => (
              <div key={tip.title} className="rounded-2xl border border-white/8 bg-white/[0.02] p-5">
                <p className="font-medium text-white">{tip.title}</p>
                <p className="mt-2 text-sm leading-6 text-slate-400">{tip.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
