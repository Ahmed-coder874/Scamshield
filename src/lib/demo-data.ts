import type { ScamReport } from "./types";

/**
 * Explicitly labeled synthetic demo reports for offline/dev environments.
 * These are NOT independently verified intelligence.
 */
export const DEMO_REPORTS: ScamReport[] = [
  {
    id: "demo-1",
    title: "Fake bank KYC update SMS with lookalike domain",
    category: "phishing",
    description:
      "Synthetic example: Message claims bank account will be blocked unless KYC is completed at a non-official .xyz domain.",
    domain: "bank-kyc-update.example.xyz",
    status: "verified",
    created_at: "2026-11-18T10:00:00.000Z",
  },
  {
    id: "demo-2",
    title: "Work-from-home offer asking for registration fee",
    category: "fake_job",
    description:
      "Synthetic example: Unsolicited job offer promises high daily earnings and asks for an upfront registration fee via UPI.",
    status: "pending",
    created_at: "2026-12-02T12:30:00.000Z",
  },
  {
    id: "demo-3",
    title: "Scholarship approval message requesting processing fee",
    category: "scholarship_scam",
    description:
      "Synthetic example: Message claims scholarship is approved and asks for a small processing fee and bank credentials.",
    status: "verified",
    created_at: "2026-12-11T09:15:00.000Z",
  },
  {
    id: "demo-4",
    title: "Fake customer support call asking for OTP",
    category: "fake_support",
    description:
      "Synthetic example: Caller claims to be from a payment app support team and asks the victim to read out an OTP for 'account verification'.",
    status: "pending",
    created_at: "2026-12-20T15:45:00.000Z",
  },
];
