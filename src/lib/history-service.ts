import { createClient } from "@/lib/supabase/client";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { addLocalHistory, getLocalHistory, type LocalScanRecord } from "@/lib/local-history";
import type { AnalysisResult, ScanType, UrlScanResult } from "@/lib/types";

export interface SaveScanInput {
  scanType: ScanType;
  inputPreview: string;
  riskScore: number;
  riskCategory: "Safe" | "Suspicious" | "Dangerous";
  summary: string;
  result: AnalysisResult | UrlScanResult;
}

export interface HistoryFetchResult {
  items: LocalScanRecord[];
  source: "local" | "cloud" | "mixed";
  userEmail: string | null;
}

export async function saveScanRecord(input: SaveScanInput): Promise<{ stored: "cloud" | "local" }> {
  const local = addLocalHistory(input);

  if (!isSupabaseConfigured()) return { stored: "local" };
  try {
    const supabase = createClient();
    const { data } = await supabase.auth.getUser();
    if (!data.user) return { stored: "local" };

    const { error } = await supabase.from("scan_history").insert({
      user_id: data.user.id,
      scan_type: local.scanType,
      input_preview: local.inputPreview.slice(0, 200),
      risk_score: local.riskScore,
      risk_category: local.riskCategory,
      summary: local.summary.slice(0, 600),
      result: local.result,
    });
    if (error) {
      console.error("Could not save cloud scan history:", error.message);
      return { stored: "local" };
    }
    return { stored: "cloud" };
  } catch {
    return { stored: "local" };
  }
}

export async function fetchHistory(): Promise<HistoryFetchResult> {
  const local = getLocalHistory();
  if (!isSupabaseConfigured()) return { items: local, source: "local", userEmail: null };

  try {
    const supabase = createClient();
    const { data: userData } = await supabase.auth.getUser();
    if (!userData.user) return { items: local, source: "local", userEmail: null };

    const { data, error } = await supabase
      .from("scan_history")
      .select("id,scan_type,input_preview,risk_score,risk_category,summary,created_at,result")
      .order("created_at", { ascending: false })
      .limit(40);

    if (error) {
      console.error("Could not load cloud scan history:", error.message);
      return { items: local, source: "local", userEmail: userData.user.email || null };
    }

    type CloudRow = {
      id: string;
      scan_type: ScanType;
      input_preview: string;
      risk_score: number;
      risk_category: "Safe" | "Suspicious" | "Dangerous";
      summary: string;
      created_at: string;
      result: AnalysisResult | UrlScanResult;
    };

    const cloud: LocalScanRecord[] = ((data || []) as CloudRow[]).map((row) => ({
      id: row.id,
      scanType: row.scan_type as ScanType,
      inputPreview: row.input_preview,
      riskScore: row.risk_score,
      riskCategory: row.risk_category,
      summary: row.summary,
      createdAt: row.created_at,
      result: row.result as AnalysisResult | UrlScanResult,
    }));

    // Merge by unique input preview + timestamp-ish if needed; cloud takes precedence
    const merged = [...cloud, ...local].slice(0, 40);
    return {
      items: merged,
      source: cloud.length > 0 ? (local.length > 0 ? "mixed" : "cloud") : "local",
      userEmail: userData.user.email || null,
    };
  } catch {
    return { items: local, source: "local", userEmail: null };
  }
}
