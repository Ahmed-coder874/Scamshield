import { z } from "zod";
import type { AnalysisResult, AnalysisIndicator, RiskCategory } from "./types";

const aiOutputSchema = z.object({
  riskScore: z.number().min(0).max(100),
  riskCategory: z.enum(["Safe", "Suspicious", "Dangerous"]),
  confidence: z.number().min(0).max(100),
  summary: z.string().min(1).max(600),
  indicators: z
    .array(
      z.object({
        label: z.string().min(1).max(80),
        severity: z.enum(["low", "medium", "high"]),
        detail: z.string().min(1).max(400),
      }),
    )
    .max(12),
  recommendations: z.array(z.string().min(1).max(240)).max(8),
});

export type AIAnalysisOutput = z.infer<typeof aiOutputSchema>;

const SENSITIVE_PATTERNS: Array<{ re: RegExp; replacement: string }> = [
  { re: /\b\d{4}[\s-]?\d{4}[\s-]?\d{4}[\s-]?\d{4}\b/g, replacement: "[REDACTED_CARD]" },
  { re: /\b\d{3}[- ]?\d{2}[- ]?\d{4}\b/g, replacement: "[REDACTED_SSN_LIKE]" },
  { re: /\b(?:otp|one[-\s]?time password|pin|passcode)\s*(?:is|:)?\s*\d{4,8}\b/gi, replacement: "[REDACTED_OTP]" },
  { re: /\b\d{6}\b(?=\s*(?:is your otp|otp|code))/gi, replacement: "[REDACTED_CODE]" },
  { re: /\b[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}\b/gi, replacement: "[REDACTED_EMAIL]" },
  { re: /\b(?:\+?\d{1,3}[\s-]?)?(?:\d[\s-]?){9,12}\d\b/g, replacement: "[REDACTED_PHONE]" },
  { re: /\b\d{9,18}\b/g, replacement: "[REDACTED_NUMBER]" },
];

export function redactSensitiveText(input: string): { redactedText: string; redacted: boolean } {
  let redactedText = input;
  let redacted = false;
  for (const { re, replacement } of SENSITIVE_PATTERNS) {
    const next = redactedText.replace(re, replacement);
    if (next !== redactedText) redacted = true;
    redactedText = next;
  }
  return { redactedText, redacted };
}

function clampScore(n: number): number {
  return Math.max(0, Math.min(100, Math.round(n)));
}

export function scoreToCategory(score: number): RiskCategory {
  if (score >= 65) return "Dangerous";
  if (score >= 30) return "Suspicious";
  return "Safe";
}

interface HeuristicRule {
  label: string;
  severity: "low" | "medium" | "high";
  weight: number;
  patterns: RegExp[];
  detail: string;
}

function extractEvidence(text: string, patterns: RegExp[], max = 3): string[] {
  const found: string[] = [];
  for (const pattern of patterns) {
    const flags = pattern.flags.includes("g") ? pattern.flags : pattern.flags + "g";
    const re = new RegExp(pattern.source, flags);
    let match: RegExpExecArray | null;
    while ((match = re.exec(text)) !== null) {
      const value = match[0].trim();
      if (value && !found.some((f) => f.toLowerCase() === value.toLowerCase())) {
        found.push(value.slice(0, 80));
      }
      if (found.length >= max) return found;
      if (!re.global) break;
    }
  }
  return found.slice(0, max);
}

const HEURISTIC_RULES: HeuristicRule[] = [
  {
    label: "Urgency or pressure",
    severity: "medium",
    weight: 12,
    patterns: [/\b(urgent|immediately|right now|act now|within \d+ (?:minutes|hours)|last chance|final warning|suspended today)\b/i],
    detail: "The message creates urgency to push you into acting without verification.",
  },
  {
    label: "Credential or OTP request",
    severity: "high",
    weight: 25,
    patterns: [/\b(otp|one[-\s]?time password|password|pin|upi pin|cvv|verification code|login code)\b/i],
    detail: "Requests for OTPs, passwords, or PINs are a major scam indicator. Legitimate services will not ask for these over messages.",
  },
  {
    label: "Payment or fee demand",
    severity: "high",
    weight: 22,
    patterns: [/\b(pay|payment|fee|processing fee|registration fee|deposit|transfer|wire|gift card|crypto|bitcoin|usdt|upi)\b/i, /\b\d+\s?(?:rs|inr|usd|eur|\$|₹)\b/i],
    detail: "The message asks for money or mentions a payment/fee, which is common in scams.",
  },
  {
    label: "Prize, reward, or unrealistic offer",
    severity: "medium",
    weight: 15,
    patterns: [/\b(congratulations|you (?:have )?won|winner|prize|reward|lottery|jackpot|guaranteed|risk[- ]?free|double your money|easy money)\b/i],
    detail: "Unrealistic rewards or guaranteed returns are classic social engineering lures.",
  },
  {
    label: "Impersonation or authority claim",
    severity: "high",
    weight: 18,
    patterns: [/\b(bank|rbi|income tax|police|customs|support team|customer care|ceo|hr|government|courier|fedex|dhl|microsoft|google|apple|amazon)\b/i],
    detail: "The sender claims to represent an authority or trusted brand. Verify identity through official channels.",
  },
  {
    label: "Threat or consequence",
    severity: "medium",
    weight: 14,
    patterns: [/\b(blocked|suspended|terminated|legal action|arrest|fine|penalty|account will be closed|permanently disabled)\b/i],
    detail: "Threats of account closure, legal trouble, or penalties are used to scare victims into compliance.",
  },
  {
    label: "Suspicious link presence",
    severity: "medium",
    weight: 14,
    patterns: [/\bhttps?:\/\/\S+/i, /\bbit\.ly\b|\btinyurl\b|\bt\.co\b|\bgoo\.gl\b/i],
    detail: "The message contains a link. Do not open unknown links; verify the real destination first.",
  },
  {
    label: "Request for personal information",
    severity: "high",
    weight: 18,
    patterns: [/\b(kyc|aadhaar|pan card|ssn|bank details|account number|card number|date of birth|verify your identity)\b/i],
    detail: "Requests for sensitive personal or financial information are a common fraud tactic.",
  },
  {
    label: "Too-good-to-be-true job/scholarship",
    severity: "medium",
    weight: 14,
    patterns: [/\b(work from home|earn \$?\d+ per (?:day|week)|no experience needed|guaranteed placement|scholarship approved|selection confirmed|registration fee)\b/i],
    detail: "Unrealistic job or scholarship promises, especially with upfront fees, are common scams.",
  },
  {
    label: "Secrecy or off-platform request",
    severity: "medium",
    weight: 10,
    patterns: [/\b(do not tell anyone|keep this confidential|move to whatsapp|message me on telegram|contact on whatsapp)\b/i],
    detail: "Scammers often ask to move conversations off-platform or keep things secret.",
  },
];

export function heuristicAnalyze(input: string, context: "message" | "email" | "screenshot" | "url"): AnalysisResult {
  const text = input.trim();
  const indicators: AnalysisIndicator[] = [];
  let score = 0;

  for (const rule of HEURISTIC_RULES) {
    const evidence = extractEvidence(text, rule.patterns);
    const matched = evidence.length > 0 || rule.patterns.some((p) => p.test(text));
    if (matched) {
      indicators.push({ label: rule.label, severity: rule.severity, detail: rule.detail, evidence });
      score += rule.weight;
    }
  }

  // Small nudge for very short/empty-but-validated inputs (shouldn't happen) or very long messages with many links
  const linkCount = (text.match(/https?:\/\/\S+/g) || []).length;
  if (linkCount >= 3) {
    const links = text.match(/https?:\/\/\S+/g) || [];
    indicators.push({
      label: "Multiple links",
      severity: "medium",
      detail: "The message contains multiple links, which increases the chance of malicious redirects.",
      evidence: links.slice(0, 3),
    });
    score += 10;
  }

  // Cap and normalize
  score = clampScore(score);
  // If nothing matched, keep it low but not "proven safe"
  if (indicators.length === 0) {
    score = Math.min(score, 8);
  }

  const riskCategory = scoreToCategory(score);
  const confidence = indicators.length === 0 ? 35 : Math.min(78, 45 + indicators.length * 6);

  const summary =
    riskCategory === "Dangerous"
      ? "This content shows multiple strong scam indicators. Treat it as dangerous and do not take the requested action."
      : riskCategory === "Suspicious"
        ? "This content shows warning signs commonly seen in scams. Verify independently before responding or clicking anything."
        : "No strong scam indicators were detected by the local heuristic check. This does NOT guarantee the content is safe.";

  const recommendations = buildRecommendations(riskCategory, indicators, context);

  return {
    riskScore: score,
    riskCategory,
    confidence,
    summary,
    indicators: indicators.slice(0, 10),
    recommendations,
    source: "heuristic",
    analyzedAt: new Date().toISOString(),
    redacted: false,
    notes: [
      "Local heuristic analysis was used (no AI provider configured or AI unavailable).",
      "This is an estimate based on patterns, not definitive proof of safety or fraud.",
    ],
  };
}

function buildRecommendations(
  category: RiskCategory,
  indicators: AnalysisIndicator[],
  context: "message" | "email" | "screenshot" | "url",
): string[] {
  const recs: string[] = [];
  const has = (label: string) => indicators.some((i) => i.label.toLowerCase().includes(label.toLowerCase()));

  if (has("OTP") || has("Credential")) {
    recs.push("Never share OTPs, passwords, UPI PINs, or verification codes with anyone.");
  }
  if (has("Payment") || has("fee")) {
    recs.push("Do not send money or pay fees to unverified individuals or organizations.");
  }
  if (has("link")) {
    recs.push("Do not click the link. If needed, navigate to the official website by typing the address yourself.");
  }
  if (has("Impersonation")) {
    recs.push("Verify the sender through official contact channels, not the numbers or links in the message.");
  }
  if (has("Threat")) {
    recs.push("Ignore pressure tactics. Scammers use fear to force quick decisions.");
  }
  if (context === "email") {
    recs.push("Check the sender's full email address and look for domain misspellings.");
  }
  if (context === "url") {
    recs.push("Check the domain carefully for misspellings and avoid entering credentials on untrusted pages.");
  }
  if (recs.length === 0) {
    recs.push("Verify unexpected requests through an official website or trusted contact channel.");
    recs.push("Be cautious with links, attachments, and requests for personal information.");
  }
  if (category !== "Safe") {
    recs.push("If you already shared information or money, see the Emergency Guidance section immediately.");
  }
  // de-duplicate and cap
  return Array.from(new Set(recs)).slice(0, 6);
}

function buildSystemPrompt(): string {
  return `You are ScamShield AI, a security assistant that helps users identify online scams and social engineering.
Analyze the user-provided content and return ONLY valid JSON matching this schema:
{
  "riskScore": number (0-100 integer),
  "riskCategory": "Safe" | "Suspicious" | "Dangerous",
  "confidence": number (0-100 integer),
  "summary": string (1-2 sentences, plain language),
  "indicators": [{"label": string, "severity": "low"|"medium"|"high", "detail": string}],
  "recommendations": [string]
}

Rules:
- Be conservative and explain uncertainty.
- "Safe" means no strong indicators detected; NEVER claim guaranteed safety.
- Consider: urgency, impersonation, rewards, upfront payment, credential/OTP requests, suspicious links, threats, unrealistic promises, social engineering, requests for sensitive personal data.
- Do NOT instruct the user to visit suspicious links.
- Do NOT ask for or repeat sensitive secrets (passwords, OTPs, card numbers, UPI PINs).
- Recommendations must be actionable and safe.
- Keep indicators specific and evidence-based.
- If content is ambiguous, lower confidence and use Suspicious when warranted.`;
}

function buildUserPrompt(content: string, context: "message" | "email" | "screenshot" | "url"): string {
  return `Context: ${context}\n\nContent to analyze (sensitive values may be redacted):\n"""\n${content}\n"""`;
}

async function callOpenAI(promptSystem: string, promptUser: string): Promise<AIAnalysisOutput> {
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) throw new Error("OPENAI_API_KEY is not configured");
  const model = process.env.OPENAI_MODEL || "gpt-4o-mini";

  const res = await fetch("https://api.openai.com/v1/chat/completions", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model,
      temperature: 0.1,
      response_format: { type: "json_object" },
      messages: [
        { role: "system", content: promptSystem },
        { role: "user", content: promptUser },
      ],
    }),
  });

  if (!res.ok) {
    throw new Error(`AI request failed (${res.status})`);
  }
  const data = (await res.json()) as {
    choices?: Array<{ message?: { content?: string } }>;
  };
  const content = data?.choices?.[0]?.message?.content;
  if (!content || typeof content !== "string") throw new Error("OpenAI returned no content");
  return parseAIJson(content);
}

async function callGemini(promptSystem: string, promptUser: string): Promise<AIAnalysisOutput> {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) throw new Error("GEMINI_API_KEY is not configured");
  const model = process.env.GEMINI_MODEL || "gemini-1.5-flash";
  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(apiKey)}`;

  const res = await fetch(endpoint, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      systemInstruction: { parts: [{ text: promptSystem }] },
      contents: [{ role: "user", parts: [{ text: promptUser }] }],
      generationConfig: {
        temperature: 0.1,
        responseMimeType: "application/json",
      },
    }),
  });

  if (!res.ok) {
    throw new Error(`AI request failed (${res.status})`);
  }
  const data = (await res.json()) as {
    candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
  };
  const content = data?.candidates?.[0]?.content?.parts?.map((p) => p?.text || "").join("");
  if (!content || typeof content !== "string") throw new Error("Gemini returned no content");
  return parseAIJson(content);
}

function parseAIJson(raw: string): AIAnalysisOutput {
  // try to extract JSON if wrapped
  const trimmed = raw.trim();
  const start = trimmed.indexOf("{");
  const end = trimmed.lastIndexOf("}");
  const candidate = start >= 0 && end > start ? trimmed.slice(start, end + 1) : trimmed;
  let parsed: unknown;
  try {
    parsed = JSON.parse(candidate);
  } catch {
    throw new Error("AI response was not valid JSON");
  }
  const result = aiOutputSchema.safeParse(parsed);
  if (!result.success) {
    throw new Error("AI response did not match the expected schema");
  }
  // normalize
  return {
    ...result.data,
    riskScore: clampScore(result.data.riskScore),
    confidence: clampScore(result.data.confidence),
    riskCategory: scoreToCategory(clampScore(result.data.riskScore)),
  };
}

export type AIProvider = "openai" | "gemini" | "heuristic";

export function resolveProvider(): AIProvider {
  const requested = (process.env.SCAMSHIELD_AI_PROVIDER || "auto").toLowerCase();
  const hasOpenAI = !!process.env.OPENAI_API_KEY;
  const hasGemini = !!process.env.GEMINI_API_KEY;

  if (requested === "openai") return hasOpenAI ? "openai" : "heuristic";
  if (requested === "gemini") return hasGemini ? "gemini" : "heuristic";
  if (requested === "heuristic") return "heuristic";
  // auto
  if (hasOpenAI) return "openai";
  if (hasGemini) return "gemini";
  return "heuristic";
}

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function enrichWithEvidence(text: string, indicators: AnalysisIndicator[]): AnalysisIndicator[] {
  return indicators.map((indicator) => {
    if (indicator.evidence && indicator.evidence.length > 0) return indicator;
    const label = indicator.label.toLowerCase();

    // Best-effort: match the AI indicator to a heuristic rule with overlapping keywords.
    const candidates = HEURISTIC_RULES.map((rule) => {
      const evidence = extractEvidence(text, rule.patterns);
      const ruleWords = rule.label.toLowerCase().split(/\s+/).filter((w) => w.length > 3);
      const overlap = ruleWords.filter((w) => label.includes(w)).length + (label === rule.label.toLowerCase() ? 3 : 0);
      return { evidence, overlap };
    })
      .filter((c) => c.evidence.length > 0 && c.overlap > 0)
      .sort((a, b) => b.overlap - a.overlap || b.evidence.length - a.evidence.length);

    if (candidates.length > 0) {
      return { ...indicator, evidence: candidates[0].evidence };
    }

    // Fallback: literal significant words from the indicator label found in the submitted text.
    const stopWords = new Set(["request", "detected", "suspicious", "content", "message", "claim", "possible", "unusual", "multiple"]);
    const words = label
      .split(/[^a-z0-9₹]+/i)
      .filter((w) => w.length >= 4 && !stopWords.has(w));
    const literal = words
      .map((w) => text.match(new RegExp(`\\b${escapeRegExp(w)}\\w*\\b`, "gi"))?.[0] || "")
      .filter((w) => w.length >= 4);
    return literal.length > 0 ? { ...indicator, evidence: Array.from(new Set(literal)).slice(0, 3) } : indicator;
  });
}

export async function analyzeContent(
  input: string,
  context: "message" | "email" | "screenshot" | "url",
): Promise<AnalysisResult> {
  const { redactedText, redacted } = redactSensitiveText(input);
  const provider = resolveProvider();

  if (provider === "heuristic") {
    const base = heuristicAnalyze(redactedText, context);
    return { ...base, redacted };
  }

  const system = buildSystemPrompt();
  const user = buildUserPrompt(redactedText, context);

  try {
    const out = provider === "openai" ? await callOpenAI(system, user) : await callGemini(system, user);
    return {
      riskScore: out.riskScore,
      riskCategory: out.riskCategory,
      confidence: out.confidence,
      summary: out.summary,
      indicators: enrichWithEvidence(redactedText, out.indicators),
      recommendations: out.recommendations,
      source: "ai",
      model: provider === "openai" ? (process.env.OPENAI_MODEL || "gpt-4o-mini") : (process.env.GEMINI_MODEL || "gemini-1.5-flash"),
      analyzedAt: new Date().toISOString(),
      redacted,
      notes: [
        "AI-generated assessment. This is an estimate, not definitive proof of fraud or safety.",
        "Do not share OTPs, passwords, or payment PINs with anyone.",
        "Highlighted evidence is extracted from the content you submitted for explainability.",
      ],
    };
  } catch (err) {
    // Safe fallback: heuristic, clearly labeled
    const base = heuristicAnalyze(redactedText, context);
    return {
      ...base,
      redacted,
      notes: [
        "AI analysis was unavailable; a local heuristic fallback was used instead.",
        err instanceof Error && /^AI request failed \(\d+\)$/.test(err.message)
          ? err.message
          : "AI provider could not complete the request.",
        "This is an estimate based on patterns, not definitive proof of safety or fraud.",
      ],
    };
  }
}
