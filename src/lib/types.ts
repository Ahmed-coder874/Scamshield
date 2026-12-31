export type RiskCategory = "Safe" | "Suspicious" | "Dangerous";

export type ScanType = "message" | "url" | "email" | "screenshot";

export type AnalysisSource = "ai" | "heuristic";

export interface AnalysisIndicator {
  label: string;
  severity: "low" | "medium" | "high";
  detail: string;
  evidence?: string[];
}

export interface AnalysisResult {
  riskScore: number; // 0-100
  riskCategory: RiskCategory;
  confidence: number; // 0-100
  summary: string;
  indicators: AnalysisIndicator[];
  recommendations: string[];
  source: AnalysisSource;
  model?: string;
  analyzedAt: string;
  redacted: boolean;
  notes?: string[];
}

export interface UrlFinding {
  label: string;
  severity: "low" | "medium" | "high" | "info";
  detail: string;
}

export interface UrlScanResult {
  normalizedUrl: string;
  hostname: string;
  isValid: boolean;
  riskScore: number;
  riskCategory: RiskCategory;
  findings: UrlFinding[];
  reputation: {
    provider: "google_safe_browsing" | "none";
    status: "safe" | "threat" | "unknown" | "not_configured" | "error";
    details?: string;
  };
  analysis?: AnalysisResult;
  notes: string[];
}

export interface ScanHistoryItem {
  id: string;
  scan_type: ScanType;
  input_preview: string;
  risk_score: number;
  risk_category: RiskCategory;
  summary: string;
  created_at: string;
  result: AnalysisResult | UrlScanResult;
}

export interface ScamReport {
  id: string;
  title: string;
  category: string;
  description: string;
  domain?: string | null;
  status: "pending" | "verified" | "rejected";
  created_at: string;
  user_id?: string;
}

export interface Profile {
  id: string;
  display_name: string | null;
  created_at: string;
}
