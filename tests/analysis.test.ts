import { describe, it, expect } from "vitest";
import {
  heuristicAnalyze,
  redactSensitiveText,
  resolveProvider,
  scoreToCategory,
  analyzeContent,
} from "@/lib/analysis";

describe("risk classification and scoring", () => {
  it("maps scores into risk categories", () => {
    expect(scoreToCategory(0)).toBe("Safe");
    expect(scoreToCategory(29)).toBe("Safe");
    expect(scoreToCategory(30)).toBe("Suspicious");
    expect(scoreToCategory(64)).toBe("Suspicious");
    expect(scoreToCategory(65)).toBe("Dangerous");
    expect(scoreToCategory(100)).toBe("Dangerous");
  });

  it("flags urgent OTP/payment scam content as dangerous", () => {
    const text =
      "URGENT: Your bank account will be suspended immediately. Share your OTP and pay a processing fee now at http://sbi-kyc-verify.xyz/login";
    const result = heuristicAnalyze(text, "message");
    expect(result.riskScore).toBeGreaterThanOrEqual(65);
    expect(result.riskCategory).toBe("Dangerous");
    expect(result.source).toBe("heuristic");
    expect(result.indicators.length).toBeGreaterThanOrEqual(4);
    expect(result.recommendations.length).toBeGreaterThan(0);
  });

  it("does not claim benign text is guaranteed safe", () => {
    const result = heuristicAnalyze("Hey, are we still on for lunch tomorrow?", "message");
    expect(result.riskCategory).toBe("Safe");
    expect(result.summary.toLowerCase()).toContain("does not guarantee");
  });

  it("redacts common sensitive values", () => {
    const { redactedText, redacted } = redactSensitiveText(
      "OTP is 482910. Email me at alice@example.com or call 9876543210. Card 4111 1111 1111 1111.",
    );
    expect(redacted).toBe(true);
    expect(redactedText).not.toContain("482910");
    expect(redactedText).not.toContain("alice@example.com");
    expect(redactedText).not.toContain("9876543210");
    expect(redactedText).not.toContain("4111 1111 1111 1111");
  });

  it("uses heuristic provider when no keys are set", () => {
    const prev = { ...process.env };
    delete process.env.OPENAI_API_KEY;
    delete process.env.GEMINI_API_KEY;
    delete process.env.SCAMSHIELD_AI_PROVIDER;
    expect(resolveProvider()).toBe("heuristic");
    process.env = prev;
  });

  it("returns clearly labeled heuristic fallback without API keys", async () => {
    const prev = { ...process.env };
    delete process.env.OPENAI_API_KEY;
    delete process.env.GEMINI_API_KEY;
    delete process.env.SCAMSHIELD_AI_PROVIDER;
    const res = await analyzeContent("Send your OTP immediately or your account will be blocked.", "message");
    expect(res.source).toBe("heuristic");
    expect((res.notes || []).join(" ").toLowerCase()).toContain("no ai provider configured");
    process.env = prev;
  });
});
