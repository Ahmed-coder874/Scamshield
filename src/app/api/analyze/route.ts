import { NextResponse } from "next/server";
import { analyzeRequestSchema } from "@/lib/validation";
import { analyzeContent } from "@/lib/analysis";
import { getClientIp, rateLimit } from "@/lib/rate-limit";

export async function POST(request: Request) {
  const ip = getClientIp(request.headers);
  const rl = rateLimit({ key: `analyze:${ip}`, limit: 20, windowMs: 60_000 });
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

  const parsed = analyzeRequestSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid request.", details: parsed.error.flatten().fieldErrors },
      { status: 400 },
    );
  }

  const input = parsed.data;
  try {
    let content: string;
    let context: "message" | "email" | "screenshot" | "url";

    if (input.type === "message") {
      content = input.content;
      context = "message";
    } else if (input.type === "email") {
      const senderLine = input.sender ? `From: ${input.sender}\n` : "";
      content = `${senderLine}Subject: ${input.subject}\n\n${input.body}`;
      context = "email";
    } else {
      content = input.extractedText;
      context = "screenshot";
    }

    const result = await analyzeContent(content, context);

    return NextResponse.json({
      ok: true,
      result,
      meta: {
        type: input.type,
        analyzedAt: result.analyzedAt,
        source: result.source,
      },
    });
  } catch (err) {
    // Avoid logging submitted content or provider response bodies.
    console.error("Analyze API error:", err instanceof Error ? err.name : "unknown");
    return NextResponse.json(
      { error: "Analysis failed. Please try again." },
      { status: 500 },
    );
  }
}
