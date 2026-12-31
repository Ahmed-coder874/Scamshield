import { describe, it, expect } from "vitest";
import { analyzeRequestSchema, reportSchema, urlScanSchema, MAX_TEXT_LENGTH } from "@/lib/validation";

describe("input validation", () => {
  it("accepts valid message scans", () => {
    const res = analyzeRequestSchema.safeParse({ type: "message", content: "Suspicious OTP request" });
    expect(res.success).toBe(true);
  });

  it("rejects empty and oversized messages", () => {
    expect(analyzeRequestSchema.safeParse({ type: "message", content: "   " }).success).toBe(false);
    expect(analyzeRequestSchema.safeParse({ type: "message", content: "a".repeat(MAX_TEXT_LENGTH + 1) }).success).toBe(false);
  });

  it("validates email subject and body", () => {
    expect(analyzeRequestSchema.safeParse({ type: "email", subject: "Urgent", body: "Pay now" }).success).toBe(true);
    expect(analyzeRequestSchema.safeParse({ type: "email", subject: "", body: "Pay now" }).success).toBe(false);
  });

  it("validates URL length and non-empty value", () => {
    expect(urlScanSchema.safeParse({ type: "url", url: "https://example.com" }).success).toBe(true);
    expect(urlScanSchema.safeParse({ type: "url", url: "" }).success).toBe(false);
  });

  it("validates report categories and domains", () => {
    expect(
      reportSchema.safeParse({
        title: "Fake KYC message",
        category: "phishing",
        description: "A suspicious message asking for KYC details via a lookalike domain.",
        domain: "fake-bank.example.com",
      }).success,
    ).toBe(true);

    expect(
      reportSchema.safeParse({
        title: "Fake KYC message",
        category: "phishing",
        description: "A suspicious message asking for KYC details via a lookalike domain.",
        domain: "not a domain",
      }).success,
    ).toBe(false);
  });
});
