import { describe, it, expect } from "vitest";
import { heuristicAnalyze, redactSensitiveText } from "@/lib/analysis";
import { analyzeUrlHeuristics } from "@/lib/url-scanner";
import { addLocalHistory, getLocalHistory } from "@/lib/local-history";

describe("submission-readiness guardrails", () => {
  const realisticCases = [
    {
      name: "phishing",
      text: "URGENT: Your SBI account will be suspended in 30 minutes. Complete KYC immediately at http://sbi-kyc-verify.xyz/login or share your OTP to avoid account closure.",
    },
    {
      name: "scholarship fraud",
      text: "Congratulations! You have been selected for the National Scholarship 2026. To release your ₹25,000 grant, pay a refundable processing fee of ₹499 today. Reply with your Aadhaar and bank details to proceed.",
    },
    {
      name: "fake internship",
      text: "Subject: Work From Home Internship. Your selection is confirmed, paying ₹45,000/week. No experience needed. Pay a registration fee of ₹1,999 and share bank details. Keep this confidential and contact us on WhatsApp only.",
    },
    {
      name: "UPI impersonation",
      text: "Hello, I am calling from PhonePe support. A wrong transaction of ₹5,000 was sent to your UPI. To receive the refund, approve the collect request or enter your UPI PIN now. Do not tell anyone.",
    },
  ];

  for (const sample of realisticCases) {
    it(`maps every detected indicator to evidence: ${sample.name}`, () => {
      const result = heuristicAnalyze(sample.text, "message");
      expect(result.riskCategory === "Dangerous" || result.riskCategory === "Suspicious").toBe(true);
      expect(result.indicators.length).toBeGreaterThan(0);
      for (const ind of result.indicators) {
        expect(ind.evidence && ind.evidence.length).toBeGreaterThan(0);
        for (const ev of ind.evidence || []) {
          expect(sample.text.toLowerCase()).toContain(ev.toLowerCase());
        }
      }
    });
  }

  it("does not label a legitimate message dangerous or claim certainty", () => {
    const result = heuristicAnalyze(
      "Hi Ananya, reminder that our team meeting is tomorrow at 10:30 AM in the office conference room. Please bring the project notes. Thanks!",
      "message",
    );
    expect(result.riskCategory).toBe("Safe");
    expect(result.indicators).toHaveLength(0);
    expect(result.summary.toLowerCase()).toContain("does not guarantee");
    expect(result.summary.toLowerCase()).not.toContain("100% safe");
  });

  it("strips embedded credentials and redacts sensitive query values in normalized URLs", () => {
    const res = analyzeUrlHeuristics("https://user:secretpass@evil.example/login?otp=482910&redirect=https://example.com");
    expect(res.isValid).toBe(true);
    expect(res.findings.map((f) => f.label)).toContain("Embedded credentials in URL");
    expect(res.normalizedUrl).not.toContain("secretpass");
    expect(res.normalizedUrl).not.toContain("482910");
    expect(new URL(res.normalizedUrl).searchParams.get("otp")).toBe("[REDACTED]");
  });

  it("redacts previews, summaries, and evidence before storing in local history", () => {
    const storage = new Map<string, string>();
    Object.defineProperty(globalThis, "window", {
      configurable: true,
      value: {
        localStorage: {
          getItem: (k: string) => storage.get(k) ?? null,
          setItem: (k: string, v: string) => storage.set(k, v),
          removeItem: (k: string) => storage.delete(k),
        },
      },
    });
    const text = "Your OTP is 482910. Contact alice@example.com or call 9876543210 urgently.";
    const { redactedText } = redactSensitiveText(text);
    const analysis = heuristicAnalyze(redactedText, "message");
    const saved = addLocalHistory({
      scanType: "message",
      inputPreview: text,
      riskScore: analysis.riskScore,
      riskCategory: analysis.riskCategory,
      summary: `Message about OTP 482910 from alice@example.com`,
      result: analysis,
    });
    expect(saved.inputPreview).not.toContain("482910");
    expect(saved.inputPreview).not.toContain("alice@example.com");
    expect(saved.summary).not.toContain("482910");
    expect(saved.summary).not.toContain("alice@example.com");
    expect(JSON.stringify(getLocalHistory())).not.toContain("9876543210");
  });
});
