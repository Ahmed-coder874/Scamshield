import { z } from "zod";

export const MAX_TEXT_LENGTH = 8000;
export const MAX_URL_LENGTH = 2048;
export const MAX_EMAIL_SUBJECT = 300;
export const MAX_EMAIL_BODY = 12000;

const trimmed = (max: number) =>
  z.string().trim().min(1, "This field is required.").max(max, `Maximum ${max} characters allowed.`);

export const messageScanSchema = z.object({
  type: z.literal("message"),
  content: trimmed(MAX_TEXT_LENGTH),
  locale: z.enum(["en", "hi"]).optional().default("en"),
});

export const urlScanSchema = z.object({
  type: z.literal("url"),
  url: trimmed(MAX_URL_LENGTH),
  locale: z.enum(["en", "hi"]).optional().default("en"),
});

export const emailScanSchema = z.object({
  type: z.literal("email"),
  subject: trimmed(MAX_EMAIL_SUBJECT),
  body: trimmed(MAX_EMAIL_BODY),
  sender: z.string().trim().max(320).optional().default(""),
  locale: z.enum(["en", "hi"]).optional().default("en"),
});

export const screenshotScanSchema = z.object({
  type: z.literal("screenshot"),
  extractedText: trimmed(MAX_TEXT_LENGTH),
  locale: z.enum(["en", "hi"]).optional().default("en"),
});

export const analyzeRequestSchema = z.discriminatedUnion("type", [
  messageScanSchema,
  emailScanSchema,
  screenshotScanSchema,
]);

export const reportSchema = z.object({
  title: z.string().trim().min(5, "Title is too short.").max(120),
  category: z.enum([
    "phishing",
    "upi_fraud",
    "fake_job",
    "scholarship_scam",
    "impersonation",
    "investment_scam",
    "fake_support",
    "other",
  ]),
  description: z.string().trim().min(20, "Please provide more detail.").max(1500),
  domain: z
    .string()
    .trim()
    .max(253)
    .optional()
    .transform((v) => (v ? v.toLowerCase() : v))
    .refine((v) => !v || /^[a-z0-9.-]+\.[a-z]{2,}$/.test(v), {
      message: "Enter a valid domain (example: suspicious-site.com).",
    }),
});

export type AnalyzeRequest = z.infer<typeof analyzeRequestSchema>;
export type UrlScanRequest = z.infer<typeof urlScanSchema>;
export type ReportInput = z.infer<typeof reportSchema>;
