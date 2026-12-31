import type { RiskCategory, UrlFinding, UrlScanResult } from "./types";

const SUSPICIOUS_TLDS = new Set([
  "zip",
  "mov",
  "top",
  "xyz",
  "click",
  "loan",
  "work",
  "gq",
  "tk",
  "ml",
  "cf",
  "ga",
  "country",
  "support",
  "help",
]);

const BRAND_KEYWORDS = [
  "google",
  "microsoft",
  "apple",
  "amazon",
  "paypal",
  "netflix",
  "facebook",
  "instagram",
  "whatsapp",
  "telegram",
  "sbi",
  "hdfc",
  "icici",
  "axis",
  "paytm",
  "phonepe",
  "binance",
  "coinbase",
];

const SHORTENERS = new Set([
  "bit.ly",
  "tinyurl.com",
  "t.co",
  "goo.gl",
  "ow.ly",
  "is.gd",
  "buff.ly",
  "rb.gy",
  "cutt.ly",
  "rebrand.ly",
  "shorturl.at",
]);

const PHISHING_PATH_WORDS = [
  "login",
  "signin",
  "verify",
  "verification",
  "secure",
  "account",
  "update",
  "password",
  "wallet",
  "unlock",
  "confirm",
  "billing",
  "refund",
  "kyc",
  "suspend",
];

function isPrivateOrLocalHost(hostname: string): boolean {
  const h = hostname.toLowerCase();
  if (h === "localhost" || h.endsWith(".localhost") || h.endsWith(".local")) return true;
  if (/^127\./.test(h) || h === "::1" || h === "0.0.0.0") return true;
  // Private IPv4 ranges
  const m = h.match(/^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/);
  if (m) {
    const [a, b] = [Number(m[1]), Number(m[2])];
    if (a === 10) return true;
    if (a === 172 && b >= 16 && b <= 31) return true;
    if (a === 192 && b === 168) return true;
    if (a === 169 && b === 254) return true;
  }
  return false;
}

function isIpHost(hostname: string): boolean {
  return /^(\d{1,3}\.){3}\d{1,3}$/.test(hostname) || hostname.includes(":");
}

function hasPunycode(hostname: string): boolean {
  return hostname.split(".").some((label) => label.startsWith("xn--"));
}

function looksLikeBrandImpersonation(hostname: string): { match: boolean; brand?: string } {
  const bare = hostname.toLowerCase();
  const labels = bare.split(".");
  const registrableish = labels.slice(-2).join(".");
  for (const brand of BRAND_KEYWORDS) {
    if (bare.includes(brand) && !registrableish.startsWith(brand + "." ) && registrableish !== `${brand}.com` && registrableish !== `${brand}.in` && registrableish !== `${brand}.org`) {
      // allow official-ish domains like google.com / google.co.in etc by simple heuristic
      const officialPatterns = [
        `${brand}.com`,
        `${brand}.co.in`,
        `${brand}.in`,
        `${brand}.org`,
        `${brand}.net`,
        `${brand}.io`,
      ];
      const isOfficial = officialPatterns.some((p) => bare === p || bare.endsWith("." + p));
      if (!isOfficial) return { match: true, brand };
    }
  }
  return { match: false };
}

function scoreToCategory(score: number): RiskCategory {
  if (score >= 65) return "Dangerous";
  if (score >= 30) return "Suspicious";
  return "Safe";
}

export function normalizeUrlInput(input: string): string {
  const trimmed = input.trim();
  if (!trimmed) return trimmed;
  if (/^[a-zA-Z][a-zA-Z0-9+.-]*:/.test(trimmed)) return trimmed;
  // If it looks like a domain/path, prepend https://
  if (/^[\w.-]+\.[a-z]{2,}(\/.*)?$/i.test(trimmed)) return `https://${trimmed}`;
  return trimmed;
}

export function analyzeUrlHeuristics(rawInput: string): UrlScanResult {
  const normalized = normalizeUrlInput(rawInput);
  const findings: UrlFinding[] = [];
  const notes: string[] = [
    "This check uses URL structure heuristics and optional reputation lookup. It cannot guarantee a URL is safe or malicious.",
    "Do not visit suspicious links or enter credentials, OTPs, or payment details.",
  ];

  let url: URL;
  try {
    url = new URL(normalized);
  } catch {
    return {
      normalizedUrl: rawInput.trim(),
      hostname: "",
      isValid: false,
      riskScore: 0,
      riskCategory: "Suspicious",
      findings: [
        {
          label: "Invalid URL",
          severity: "medium",
          detail: "The value could not be parsed as a valid URL. Check for typos or missing domain.",
        },
      ],
      reputation: { provider: "none", status: "unknown" },
      notes,
    };
  }

  const hostname = url.hostname.toLowerCase();
  // Strip embedded credentials and redact sensitive query values before displaying or storing the URL.
  const safeUrl = new URL(url.toString());
  safeUrl.username = "";
  safeUrl.password = "";
  for (const key of Array.from(safeUrl.searchParams.keys())) {
    if (/^(?:otp|pin|pass|password|token|secret|key|code|auth|cvv|card)$/i.test(key)) {
      safeUrl.searchParams.set(key, "[REDACTED]");
    }
  }
  const full = safeUrl.toString();
  let score = 0;

  if (!["http:", "https:"].includes(url.protocol)) {
    findings.push({
      label: "Unusual URL scheme",
      severity: "high",
      detail: `The URL uses the "${url.protocol.replace(":", "")}" scheme. Only http/https links are expected for normal websites.`,
    });
    score += 35;
  }

  if (url.protocol === "http:") {
    findings.push({
      label: "No HTTPS encryption",
      severity: "medium",
      detail: "The link uses plain HTTP. Legitimate sign-in or payment pages should use HTTPS.",
    });
    score += 15;
  }

  if (isPrivateOrLocalHost(hostname)) {
    findings.push({
      label: "Local or private address",
      severity: "high",
      detail: "This host points to a local/private network address. It is not a public website destination.",
    });
    score += 35;
  }

  if (isIpHost(hostname)) {
    findings.push({
      label: "IP address used as host",
      severity: "high",
      detail: "Legitimate brands rarely ask users to visit a raw IP address. This is a common phishing tactic.",
    });
    score += 30;
  }

  if (hasPunycode(hostname)) {
    findings.push({
      label: "Punycode / lookalike characters",
      severity: "high",
      detail: "The domain contains punycode (xn--), which can be used to mimic real brands with lookalike characters.",
    });
    score += 30;
  }

  if (url.username || url.password) {
    findings.push({
      label: "Embedded credentials in URL",
      severity: "high",
      detail: "The URL contains a username or password component. This is often used to confuse users about the real destination.",
    });
    score += 35;
  }

  if (hostname.split(".").length >= 5) {
    findings.push({
      label: "Excessive subdomains",
      severity: "medium",
      detail: "The domain has many subdomains, which can be used to make a fake URL look legitimate.",
    });
    score += 10;
  }

  const tld = hostname.split(".").pop() || "";
  if (SUSPICIOUS_TLDS.has(tld)) {
    findings.push({
      label: "High-abuse TLD",
      severity: "medium",
      detail: `The ".${tld}" TLD is frequently abused in scam campaigns. This is not proof of malicious intent, but it raises risk.`,
    });
    score += 10;
  }

  if (SHORTENERS.has(hostname)) {
    findings.push({
      label: "URL shortener",
      severity: "medium",
      detail: "Shortened links hide the real destination. Expand and verify the final site before taking action.",
    });
    score += 15;
  }

  const brand = looksLikeBrandImpersonation(hostname);
  if (brand.match) {
    findings.push({
      label: "Possible brand impersonation",
      severity: "high",
      detail: `The domain contains "${brand.brand}" but does not appear to be an official ${brand.brand} domain.`,
    });
    score += 30;
  }

  const pathLower = (url.pathname + " " + url.search).toLowerCase();
  const matchedPathWords = PHISHING_PATH_WORDS.filter((w) => pathLower.includes(w));
  if (matchedPathWords.length > 0) {
    findings.push({
      label: "Sensitive-action keywords in link",
      severity: matchedPathWords.length >= 2 ? "high" : "medium",
      detail: `The URL contains sensitive keywords (${matchedPathWords.slice(0, 4).join(", ")}), often seen in credential-harvesting pages.`,
    });
    score += Math.min(20, matchedPathWords.length * 8);
  }

  if (full.length > 180) {
    findings.push({
      label: "Unusually long URL",
      severity: "low",
      detail: "Very long URLs can be used to hide the true destination or tracking/redirect parameters.",
    });
    score += 5;
  }

  if (url.searchParams.has("redirect") || url.searchParams.has("url") || url.searchParams.has("next") || url.searchParams.has("continue")) {
    findings.push({
      label: "Redirect parameter present",
      severity: "medium",
      detail: "The URL includes a redirect-style parameter. It may send you to a different destination than expected.",
    });
    score += 10;
  }

  if (/@/.test(rawInput.split("/")[2] || "")) {
    findings.push({
      label: "'@' symbol in URL authority",
      severity: "high",
      detail: "An '@' in the URL authority can trick users into thinking they are on a trusted domain.",
    });
    score += 25;
  }

  if (findings.length === 0) {
    findings.push({
      label: "No obvious structural red flags detected",
      severity: "info",
      detail: "No common URL-based scam patterns were found. This does NOT prove the site is safe.",
    });
  }

  score = Math.max(0, Math.min(100, score));
  const riskCategory = scoreToCategory(score);

  return {
    normalizedUrl: full,
    hostname,
    isValid: true,
    riskScore: score,
    riskCategory,
    findings,
    reputation: { provider: "none", status: "unknown" },
    notes,
  };
}

export function mergeUrlRiskWithReputation(
  base: UrlScanResult,
  reputation: UrlScanResult["reputation"],
): UrlScanResult {
  const findings = [...base.findings];
  let score = base.riskScore;

  if (reputation.status === "threat") {
    findings.unshift({
      label: "Threat intelligence match",
      severity: "high",
      detail:
        reputation.details ||
        "A reputation provider flagged this URL as potentially unsafe. Treat it as dangerous.",
    });
    score = Math.max(score, 92);
  } else if (reputation.status === "safe") {
    findings.push({
      label: "No threat intelligence match",
      severity: "info",
      detail:
        reputation.details ||
        "The reputation provider did not flag this exact URL. This is not proof of safety.",
    });
    score = Math.max(0, score - 5);
  } else if (reputation.status === "error") {
    findings.push({
      label: "Reputation lookup unavailable",
      severity: "info",
      detail: reputation.details || "The reputation check could not be completed. Heuristic results are still shown.",
    });
  } else if (reputation.status === "not_configured") {
    findings.push({
      label: "Reputation lookup not configured",
      severity: "info",
      detail: "No URL reputation API key is configured. Showing heuristic analysis only.",
    });
  }

  return {
    ...base,
    riskScore: Math.max(0, Math.min(100, score)),
    riskCategory: scoreToCategory(Math.max(0, Math.min(100, score))),
    findings,
    reputation,
  };
}
