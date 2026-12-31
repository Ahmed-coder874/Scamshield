import { describe, it, expect } from "vitest";
import {
  analyzeUrlHeuristics,
  mergeUrlRiskWithReputation,
  normalizeUrlInput,
} from "@/lib/url-scanner";

describe("URL parsing and heuristics", () => {
  it("normalizes bare domains to https", () => {
    expect(normalizeUrlInput("example.com/login")).toBe("https://example.com/login");
    expect(normalizeUrlInput("http://example.com")).toBe("http://example.com");
  });

  it("handles invalid URLs gracefully", () => {
    const res = analyzeUrlHeuristics("not a valid url");
    expect(res.isValid).toBe(false);
    expect(res.findings[0].label).toBe("Invalid URL");
  });

  it("flags IP-based hosts and HTTP scheme", () => {
    const res = analyzeUrlHeuristics("http://192.168.1.10/verify");
    expect(res.isValid).toBe(true);
    const labels = res.findings.map((f) => f.label);
    expect(labels).toContain("IP address used as host");
    expect(labels).toContain("Local or private address");
    expect(labels).toContain("No HTTPS encryption");
    expect(res.riskScore).toBeGreaterThanOrEqual(65);
  });

  it("flags punycode lookalike domains", () => {
    const res = analyzeUrlHeuristics("https://xn--pple-43d.com/login");
    expect(res.findings.map((f) => f.label)).toContain("Punycode / lookalike characters");
  });

  it("flags brand impersonation in lookalike domains", () => {
    const res = analyzeUrlHeuristics("https://paypal-secure-loginxyz.top/verify");
    expect(res.findings.map((f) => f.label)).toContain("Possible brand impersonation");
    expect(res.findings.map((f) => f.label)).toContain("High-abuse TLD");
  });

  it("flags embedded credentials and redirect params", () => {
    const res = analyzeUrlHeuristics("https://trusted.com@evil.example/login?redirect=https://evil.example");
    const labels = res.findings.map((f) => f.label);
    expect(labels).toContain("'@' symbol in URL authority");
    expect(labels).toContain("Redirect parameter present");
  });

  it("does not declare unknown URLs safe just because no indicators matched", () => {
    const res = analyzeUrlHeuristics("https://example.org/hello");
    expect(res.notes.join(" ").toLowerCase()).toContain("cannot guarantee");
  });

  it("raises risk when reputation provider reports a threat", () => {
    const base = analyzeUrlHeuristics("https://example.org/hello");
    const merged = mergeUrlRiskWithReputation(base, {
      provider: "google_safe_browsing",
      status: "threat",
      details: "Flagged for social engineering",
    });
    expect(merged.riskCategory).toBe("Dangerous");
    expect(merged.riskScore).toBeGreaterThanOrEqual(90);
  });
});
