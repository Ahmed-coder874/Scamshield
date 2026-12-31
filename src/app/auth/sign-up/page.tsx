"use client";

import { useState } from "react";
import Link from "next/link";
import { Shield, UserPlus, ArrowLeft, AlertTriangle, CheckCircle2 } from "lucide-react";
import { Card, CardContent, Button, Input, Label, Alert } from "@/components/ui";
import { createClient } from "@/lib/supabase/client";
import { isSupabaseConfigured } from "@/lib/supabase/config";

export default function SignUpPage() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSuccess(null);
    if (!isSupabaseConfigured()) {
      setError("Supabase is not configured. See the setup instructions below.");
      return;
    }
    if (password.length < 8) {
      setError("Password must be at least 8 characters.");
      return;
    }
    setLoading(true);
    try {
      const supabase = createClient();
      const { error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: { display_name: name },
          emailRedirectTo: `${window.location.origin}/auth/callback`,
        },
      });
      if (error) throw error;
      setSuccess("Account created. If email confirmation is enabled, check your inbox, then sign in.");
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Sign-up failed.");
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
          <h1 className="text-2xl font-bold text-white">Create your account</h1>
          <p className="mt-2 text-sm text-slate-400">Keep your scan history and report scams with the community.</p>

          {!isSupabaseConfigured() && (
            <Alert tone="warning" className="mt-5">
              <div className="flex items-start gap-2">
                <AlertTriangle className="mt-0.5 h-4 w-4 flex-none" />
                <div>
                  <p className="font-semibold">Demo mode — authentication unavailable</p>
                  <p className="mt-1 text-xs leading-6">
                    Set <code className="text-emerald-200">NEXT_PUBLIC_SUPABASE_URL</code> and{" "}
                    <code className="text-emerald-200">NEXT_PUBLIC_SUPABASE_ANON_KEY</code> in{" "}
                    <code>.env.local</code>. See README.md for setup.
                  </p>
                </div>
              </div>
            </Alert>
          )}

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="name">Name (optional)</Label>
              <Input id="name" autoComplete="name" value={name} onChange={(e) => setName(e.target.value)} />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="email">Email</Label>
              <Input id="email" type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="password">Password (min 8 characters)</Label>
              <Input id="password" type="password" autoComplete="new-password" value={password} onChange={(e) => setPassword(e.target.value)} required minLength={8} />
            </div>
            {error && <Alert tone="danger">{error}</Alert>}
            {success && <Alert tone="success"><CheckCircle2 className="mr-1 inline h-4 w-4" />{success}</Alert>}
            <Button type="submit" loading={loading} disabled={!isSupabaseConfigured()} className="w-full">
              <UserPlus className="h-4 w-4" /> Create account
            </Button>
          </form>

          <div className="mt-6 flex items-center justify-between text-sm">
            <Link href="/scan" className="inline-flex items-center gap-1 text-slate-400 hover:text-white">
              <ArrowLeft className="h-4 w-4" /> Continue as guest
            </Link>
            <Link href="/auth/sign-in" className="text-emerald-300 hover:text-emerald-200">
              Sign in
            </Link>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
