import { NextResponse } from "next/server";
import { reportSchema } from "@/lib/validation";
import { getClientIp, rateLimit } from "@/lib/rate-limit";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/config";

export async function GET() {
  if (!isSupabaseConfigured()) {
    return NextResponse.json({ ok: true, mode: "demo", reports: [] });
  }
  const supabase = await createClient();
  if (!supabase) return NextResponse.json({ ok: true, mode: "demo", reports: [] });
  const { data, error } = await supabase
    .from("scam_reports")
    .select("id,title,category,description,domain,status,created_at")
    .eq("status", "verified")
    .order("created_at", { ascending: false })
    .limit(50);
  if (error) {
    console.error("Report fetch error.");
    return NextResponse.json({ ok: true, mode: "demo", reports: [] });
  }
  return NextResponse.json({ ok: true, mode: "db", reports: data || [] });
}

export async function POST(request: Request) {
  const ip = getClientIp(request.headers);
  const rl = rateLimit({ key: `reports:${ip}`, limit: 10, windowMs: 60_000 });
  if (!rl.ok) {
    return NextResponse.json({ error: "Too many requests. Please slow down." }, { status: 429 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const parsed = reportSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid report.", details: parsed.error.flatten().fieldErrors }, { status: 400 });
  }

  // Basic moderation: reject reports containing obvious sensitive personal data patterns
  const text = `${parsed.data.title} ${parsed.data.description}`;
  if (/\b\d{10,}\b/.test(text) || /\b[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}\b/i.test(text)) {
    return NextResponse.json(
      { error: "Please remove phone numbers, email addresses, or other personal information from the report." },
      { status: 400 },
    );
  }

  if (!isSupabaseConfigured()) {
    return NextResponse.json({
      ok: true,
      stored: "local",
      message: "Demo mode: Supabase is not configured. The report was validated but not published to a shared database.",
      report: {
        id: `local_${Date.now()}`,
        ...parsed.data,
        status: "pending",
        created_at: new Date().toISOString(),
      },
    });
  }

  const supabase = await createClient();
  if (!supabase) {
    return NextResponse.json({ error: "Database unavailable." }, { status: 500 });
  }

  const { data: userData } = await supabase.auth.getUser();
  if (!userData.user) {
    return NextResponse.json({ error: "Sign in is required to submit community reports." }, { status: 401 });
  }

  // Simple duplicate check (same domain + similar title by same recent window) - best effort
  if (parsed.data.domain) {
    const { data: existing } = await supabase
      .from("scam_reports")
      .select("id")
      .eq("domain", parsed.data.domain)
      .eq("title", parsed.data.title)
      .limit(1);
    if (existing && existing.length > 0) {
      return NextResponse.json({ error: "A similar report for this domain/title already exists." }, { status: 409 });
    }
  }

  const { data, error } = await supabase
    .from("scam_reports")
    .insert({
      user_id: userData.user.id,
      title: parsed.data.title,
      category: parsed.data.category,
      description: parsed.data.description,
      domain: parsed.data.domain || null,
      status: "pending",
    })
    .select("id,title,category,description,domain,status,created_at")
    .single();

  if (error) {
    console.error("Report insert error.");
    return NextResponse.json({ error: "Could not save report." }, { status: 500 });
  }

  return NextResponse.json({ ok: true, stored: "db", report: data });
}
