import type { AnalysisResult, ScanType, UrlScanResult } from "./types";
import { redactSensitiveText } from "./analysis";

export interface LocalScanRecord {
  id: string;
  scanType: ScanType;
  inputPreview: string;
  riskScore: number;
  riskCategory: "Safe" | "Suspicious" | "Dangerous";
  summary: string;
  createdAt: string;
  result: AnalysisResult | UrlScanResult;
}

const KEY = "scamshield_scan_history_v1";
const MAX_ITEMS = 30;

export function getLocalHistory(): LocalScanRecord[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed as LocalScanRecord[];
  } catch {
    return [];
  }
}

function redactResultEvidence(result: AnalysisResult | UrlScanResult): AnalysisResult | UrlScanResult {
  if ("indicators" in result) {
    return {
      ...result,
      indicators: result.indicators.map((ind) => ({
        ...ind,
        evidence: ind.evidence?.map((e) => redactSensitiveText(e).redactedText),
      })),
    };
  }
  return result.analysis
    ? { ...result, analysis: redactResultEvidence(result.analysis) as AnalysisResult }
    : result;
}

export function addLocalHistory(record: Omit<LocalScanRecord, "id" | "createdAt">): LocalScanRecord {
  const safePreview = redactSensitiveText(record.inputPreview).redactedText;
  const safeSummary = redactSensitiveText(record.summary).redactedText;
  const item: LocalScanRecord = {
    ...record,
    inputPreview: safePreview,
    summary: safeSummary,
    result: redactResultEvidence(record.result),
    id: crypto.randomUUID ? crypto.randomUUID() : `scan_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
    createdAt: new Date().toISOString(),
  };
  const existing = getLocalHistory();
  const next = [item, ...existing].slice(0, MAX_ITEMS);
  window.localStorage.setItem(KEY, JSON.stringify(next));
  return item;
}

export function clearLocalHistory() {
  if (typeof window === "undefined") return;
  window.localStorage.removeItem(KEY);
}

export function getHistoryStats(items: LocalScanRecord[]) {
  const total = items.length;
  const dangerous = items.filter((i) => i.riskCategory === "Dangerous").length;
  const suspicious = items.filter((i) => i.riskCategory === "Suspicious").length;
  const safe = items.filter((i) => i.riskCategory === "Safe").length;
  const avgScore = total === 0 ? 0 : Math.round(items.reduce((s, i) => s + i.riskScore, 0) / total);
  return { total, dangerous, suspicious, safe, avgScore };
}
