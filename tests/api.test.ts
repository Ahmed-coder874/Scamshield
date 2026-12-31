import { describe, it, expect, beforeEach } from "vitest";
import { POST as analyzePost } from "@/app/api/analyze/route";
import { POST as urlPost } from "@/app/api/url-scan/route";
import { GET as configGet } from "@/app/api/config/route";

function makeRequest(body: unknown, ip = "127.0.0.1"): Request {
  return new Request("http://localhost:3000/api/analyze", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-forwarded-for": `${ip}:${Math.floor(Math.random() * 100000)}`,
    },
    body: JSON.stringify(body),
  });
}

describe("analysis API integration", () => {
  beforeEach(() => {
    delete process.env.OPENAI_API_KEY;
    delete process.env.GEMINI_API_KEY;
    delete process.env.SCAMSHIELD_AI_PROVIDER;
    delete process.env.GOOGLE_SAFE_BROWSING_API_KEY;
  });

  it("returns a heuristic-labeled analysis for suspicious message", async () => {
    const res = await analyzePost(
      makeRequest({
        type: "message",
        content: "Urgent! Share your OTP now and pay a fee or your bank account will be suspended.",
      }),
    );
    expect(res.status).toBe(200);
    const data = await res.json();
    expect(data.ok).toBe(true);
    expect(data.result.source).toBe("heuristic");
    expect(data.result.riskCategory).toBe("Dangerous");
    expect(data.result.recommendations.length).toBeGreaterThan(0);
  });

  it("rejects invalid request bodies with 400", async () => {
    const res = await analyzePost(makeRequest({ type: "message", content: "" }));
    expect(res.status).toBe(400);
  });

  it("rejects invalid JSON with 400", async () => {
    const res = await analyzePost(
      new Request("http://localhost:3000/api/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: "{not json",
      }),
    );
    expect(res.status).toBe(400);
  });

  it("scans URLs with heuristic findings and transparent reputation status", async () => {
    const res = await urlPost(
      makeRequest({ type: "url", url: "http://paypal-verify-login.xyz/login?redirect=evil" }),
    );
    expect(res.status).toBe(200);
    const data = await res.json();
    expect(data.ok).toBe(true);
    expect(data.result.isValid).toBe(true);
    expect(data.result.findings.length).toBeGreaterThan(0);
    expect(data.result.reputation.status).toBe("not_configured");
    expect(data.result.riskScore).toBeGreaterThan(30);
  });

  it("exposes non-secret configuration status", async () => {
    const res = await configGet();
    expect(res.status).toBe(200);
    const data = await res.json();
    expect(data.aiProvider).toBe("heuristic");
    expect(typeof data.supabaseConfigured).toBe("boolean");
  });
});
