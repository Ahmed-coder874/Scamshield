import { NextResponse } from "next/server";
import { resolveProvider } from "@/lib/analysis";
import { isSupabaseConfigured } from "@/lib/supabase/config";

export async function GET() {
  const provider = resolveProvider();
  return NextResponse.json({
    ok: true,
    aiConfigured: provider !== "heuristic",
    aiProvider: provider === "heuristic" ? "heuristic" : provider,
    supabaseConfigured: isSupabaseConfigured(),
    safeBrowsingConfigured: Boolean(process.env.GOOGLE_SAFE_BROWSING_API_KEY),
  });
}
