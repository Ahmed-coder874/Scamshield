"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Shield, Globe, Database, Cpu, LogIn, LogOut, LockKeyhole } from "lucide-react";
import { Card, CardContent, Badge, Alert, Button } from "@/components/ui";
import { LanguageToggle, useLanguage } from "@/lib/i18n";
import { createClient } from "@/lib/supabase/client";
import { isSupabaseConfigured } from "@/lib/supabase/config";

export default function SettingsPage() {
  const { locale, t } = useLanguage();
  const [userEmail, setUserEmail] = useState<string | null>(null);
  const [aiConfigured, setAiConfigured] = useState(false);
  const [loadingUser, setLoadingUser] = useState(true);

  useEffect(() => {
    async function load() {
      const res = await fetch("/api/config").catch(() => null);
      if (res?.ok) {
        const data = await res.json();
        setAiConfigured(Boolean(data?.aiConfigured));
      }
      if (isSupabaseConfigured()) {
        try {
          const supabase = createClient();
          const { data } = await supabase.auth.getUser();
          setUserEmail(data.user?.email || null);
        } catch {
          setUserEmail(null);
        }
      }
      setLoadingUser(false);
    }
    void load();
  }, []);

  async function handleSignOut() {
    const supabase = createClient();
    await supabase.auth.signOut();
    window.location.href = "/";
  }

  return (
    <div className="space-y-8">
      <div>
        <p className="text-sm font-medium text-emerald-300">{t("settings.kicker")}</p>
        <h1 className="mt-2 text-3xl font-bold tracking-tight text-white">{t("settings.title")}</h1>
        <p className="mt-2 text-sm text-slate-400">
          Manage your language, account, and view how ScamShield is configured right now.
        </p>
      </div>

      <div className="grid gap-5 lg:grid-cols-2">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-2">
              <Globe className="h-5 w-5 text-emerald-300" />
              <h2 className="text-lg font-semibold text-white">{t("settings.language")}</h2>
            </div>
            <p className="mt-2 text-sm text-slate-400">Choose English or Hindi for the interface.</p>
            <div className="mt-5 flex items-center gap-3">
              <LanguageToggle />
              <span className="text-sm text-slate-400">Current: {locale === "hi" ? "हिंदी" : "English"}</span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-2">
              <Database className="h-5 w-5 text-emerald-300" />
              <h2 className="text-lg font-semibold text-white">{t("settings.account")}</h2>
            </div>
            {loadingUser ? (
              <p className="mt-4 text-sm text-slate-400">Checking account...</p>
            ) : !isSupabaseConfigured() ? (
              <div className="mt-4 space-y-3">
                <Badge tone="warning">Demo mode</Badge>
                <p className="text-sm leading-6 text-slate-400">
                  Supabase is not configured. Scans are saved locally in this browser only. Community report submission is local-only.
                </p>
                <Link href="/auth/sign-in" className="inline-flex items-center gap-2 text-sm text-emerald-300 hover:text-emerald-200">
                  <LogIn className="h-4 w-4" /> Setup instructions
                </Link>
              </div>
            ) : userEmail ? (
              <div className="mt-4 space-y-4">
                <Badge tone="safe">Signed in</Badge>
                <p className="text-sm text-slate-300">{userEmail}</p>
                <Button variant="secondary" onClick={handleSignOut}>
                  <LogOut className="h-4 w-4" /> Sign out
                </Button>
              </div>
            ) : (
              <div className="mt-4 space-y-4">
                <Badge tone="default">Guest</Badge>
                <p className="text-sm leading-6 text-slate-400">
                  Sign in to save your scan history and submit community reports.
                </p>
                <Link href="/auth/sign-in" className="inline-flex items-center gap-2 text-sm text-emerald-300 hover:text-emerald-200">
                  <LogIn className="h-4 w-4" /> Sign in
                </Link>
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-2">
              <Cpu className="h-5 w-5 text-emerald-300" />
              <h2 className="text-lg font-semibold text-white">{t("settings.engine")}</h2>
            </div>
            <div className="mt-4">
              {aiConfigured ? <Badge tone="safe">AI provider configured</Badge> : <Badge tone="warning">Local heuristic fallback</Badge>}
            </div>
            <p className="mt-3 text-sm leading-6 text-slate-400">
              {aiConfigured
                ? "An AI provider key is configured server-side. Sensitive values are redacted before external analysis when possible."
                : "No external AI key is configured. Results come from a clearly labeled local heuristic engine, not an AI model."}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-2">
              <LockKeyhole className="h-5 w-5 text-emerald-300" />
              <h2 className="text-lg font-semibold text-white">{t("settings.privacy")}</h2>
            </div>
            <Alert tone="info" className="mt-4">
              By submitting content for analysis, you consent to local processing and, when configured, redacted content being sent to the configured third-party AI and/or URL reputation provider for the purpose of scam detection.
            </Alert>
            <div className="mt-4 flex flex-wrap gap-4 text-sm text-emerald-300">
              <Link href="/privacy" className="hover:underline">Privacy policy</Link>
              <Link href="/terms" className="hover:underline">Terms of use</Link>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardContent className="flex items-start gap-3 p-5">
          <Shield className="mt-0.5 h-5 w-5 flex-none text-emerald-300" />
          <p className="text-sm leading-6 text-slate-400">
            <span className="font-semibold text-white">Remember:</span> Never enter real passwords, OTPs, UPI PINs, or card numbers into any scanner, including ScamShield AI.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
