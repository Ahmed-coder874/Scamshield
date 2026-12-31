import { NextResponse } from "next/server";
import { urlScanSchema } from "@/lib/validation";
import { analyzeUrlHeuristics, mergeUrlRiskWithReputation, normalizeUrlInput } from "@/lib/url-scanner";
import { analyzeContent } from "@/lib/analysis";
import { getClientIp, rateLimit } from "@/lib/rate-limit";
import type { UrlScanResult } from "@/lib/types";

async function checkGoogleSafeBrowsing(url: string): Promise<UrlScanResult["reputation"]> {
  const key = process.env.GOOGLE_SAFE_BROWSING_API_KEY;
  if (!key) {
    return { provider: "none", status: "not_configured" };
  }

  const endpoint = `https://safebrowsing.googleapis.com/v4/threatMatches:find?key=${encodeURIComponent(key)}`;
  const body = {
    client: { clientId: "scamshield-ai", clientVersion: "1.0.0" },
    threatInfo: {
      threatTypes: [
        "MALWARE",
        "SOCIAL_ENGINEERING",
        "UNWANTED_SOFTWARE",
        "POTENTIALLY_HARMFUL_APPLICATION",
      ],
      platformTypes: ["ANY_PLATFORM"],
      threatEntryTypes: ["URL"],
      threatEntries: [{ url }],
    },
  };

  try {
    const res = await fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
      cache: "no-store",
    });

    if (!res.ok) {
      const text = await res.text().catch(() => "");
      return {
        provider: "google_safe_browsing",
        status: "error",
        details: `Safe Browsing lookup failed (${res.status}). ${text.slice(0, 120)}`.trim(),
      };
    }

    const data = (await res.json()) as { matches?: Array<{ threatType?: string }> };
    const matches = data.matches || [];
    if (matches.length > 0) {
      const types = Array.from(new Set(matches.map((m) => m.threatType).filter(Boolean))).join(", ");
      return {
        provider: "google_safe_browsing",
        status: "threat",
        details: `Google Safe Browsing flagged this URL (${types || "threat match"}).`,
      };
    }

    return {
      provider: "google_safe_browsing",
      status: "safe",
      details: "Google Safe Browsing returned no threat match for this exact URL.",
    };
  } catch (err) {
    return {
      provider: "google_safe_browsing",
      status: "error",
      details: err instanceof Error ? err.message.slice(0, 160) : "Safe Browsing lookup error.",
    };
  }
}

export async function POST(request: Request) {
  const ip = getClientIp(request.headers);
  const rl = rateLimit({ key: `url-scan:${ip}`, limit: 20, windowMs: 60_000 });
  if (!rl.ok) {
    return NextResponse.json(
      { error: "Too many requests. Please wait a moment and try again." },
      { status: 429, headers: { "Retry-After": "60" } },
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const parsed = urlScanSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid request.", details: parsed.error.flatten().fieldErrors },
      { status: 400 },
    );
  }

  const rawUrl = parsed.data.url;
  const normalized = normalizeUrlInput(rawUrl);
  const heuristic = analyzeUrlHeuristics(normalized);

  // SSRF guard: we do NOT fetch the user URL. Only call reputation API for public http(s) URLs.
  let reputation: UrlScanResult["reputation"] = { provider: "none", status: "unknown" };
  if (heuristic.isValid) {
    try {
      const u = new URL(heuristic.normalizedUrl);
      const hostname = u.hostname.toLowerCase();
      const isLocal =
        hostname === "localhost" ||
        hostname.endsWith(".local") ||
        /^127\./.test(hostname) ||
        /^10\./.test(hostname) ||
        /^192\.168\./.test(hostname) ||
        /^172\.(1[6-9]|2\d|3[0-1])\./.test(hostname) ||
        hostname === "::1";
      const schemeOk = u.protocol === "http:" || u.protocol === "https:";
      if (schemeOk && !isLocal) {
        reputation = await checkGoogleSafeBrowsing(heuristic.normalizedUrl);
      } else {
        reputation = { provider: "none", status: "unknown", details: "Reputation lookup skipped for non-public or non-http(s) URLs." };
      }
    } catch {
      reputation = { provider: "none", status: "unknown" };
    }
  }

  let result = mergeUrlRiskWithReputation(heuristic, reputation);

  // Also run content analysis on the URL string itself for extra context (heuristic/AI)
  try {
    const urlContext = `URL: ${result.normalizedUrl}\nHostname: ${result.hostname}\nFindings: ${result.findings.map((f) => f.label).join("; ")}`;
    const analysis = await analyzeContent(urlContext, "url");
    // combine conservatively: take max risk but don't inflate too much
    const combinedScore = Math.max(result.riskScore, Math.round(analysis.riskScore * 0.7));
    result = {
      ...result,
      riskScore: combinedScore,
      riskCategory: combinedScore >= 65 ? "Dangerous" : combinedScore >= 30 ? "Suspicious" : "Safe",
      analysis,
    };
  } catch {
    // ignore analysis enrichment failure
  }

  return NextResponse.json({ ok: true, result });
}
