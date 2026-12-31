export function getPublicConfig() {
  return {
    supabaseConfigured: Boolean(
      process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
    ),
    aiConfigured: Boolean(
      process.env.NEXT_PUBLIC_AI_CONFIGURED === "true",
    ),
  };
}
