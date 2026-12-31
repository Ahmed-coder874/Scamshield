"use client";

import { useState } from "react";
import Link from "next/link";
import { Shield, LogIn, ArrowLeft, AlertTriangle } from "lucide-react";
import { Card, CardContent, Button, Input, Label, Alert } from "@/components/ui";
import { createClient } from "@/lib/supabase/client";
import { isSupabaseConfigured } from "@/lib/supabase/config";

export default function SignInPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (!isSupabaseConfigured()) {
      setError("Supabase is not configured. See the setup instructions below.");
      return;
    }
    setLoading(true);
    try {
      const supabase = createClient();
      const { error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) throw error;
      window.location.href = "/dashboard";
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Sign-in failed.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex min-h-screen flex-col items-center justify-center px-4 py-12">
      <Link href="/" className="mb-8 flex items-center gap-2.5 font-semibold text-white">
        <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-400/15 text-emerald-300 ring-1 ring-emerald-400/25">
          <Shield className="h-5 w-5" />
        </span>
        <span className="text-lg tracking-tight">ScamShield <span className="text-emerald-300">AI</span></span>
      </Link>

      <Card className="w-full max-w-md">
        <CardContent className="p-6 sm:p-8">
          <h1 className="text-2xl font-bold text-white">Welcome back</h1>
          <p className="mt-2 text-sm text-slate-400">Sign in to access your scan history and community reports.</p>

          {!isSupabaseConfigured() && (
            <Alert tone="warning" className="mt-5">
              <div className="flex items-start gap-2">
                <AlertTriangle className="mt-0.5 h-4 w-4 flex-none" />
                <div>
                  <p className="font-semibold">Demo mode — authentication unavailable</p>
                  <p className="mt-1 text-xs leading-6">
                    Set <code className="text-emerald-200">NEXT_PUBLIC_SUPABASE_URL</code> and{" "}
                    <code className="text-emerald-200">NEXT_PUBLIC_SUPABASE_ANON_KEY</code> in{" "}
                    <code>.env.local</code> to enable accounts. See README.md for exact steps.
                  </p>
                </div>
              </div>
            </Alert>
          )}

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="email">Email</Label>
              <Input id="email" type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="password">Password</Label>
              <Input id="password" type="password" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} required />
            </div>
            {error && <Alert tone="danger">{error}</Alert>}
            <Button type="submit" loading={loading} disabled={!isSupabaseConfigured()} className="w-full">
              <LogIn className="h-4 w-4" /> Sign in
            </Button>
          </form>

          <div className="mt-6 flex items-center justify-between text-sm">
            <Link href="/scan" className="inline-flex items-center gap-1 text-slate-400 hover:text-white">
              <ArrowLeft className="h-4 w-4" /> Continue as guest
            </Link>
            <Link href="/auth/sign-up" className="text-emerald-300 hover:text-emerald-200">
              Create account
            </Link>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
