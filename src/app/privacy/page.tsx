import Link from "next/link";
import { Shield, ArrowLeft } from "lucide-react";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";

export default function PrivacyPage() {
  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <main className="container-shell py-12 sm:py-16">
        <div className="mx-auto max-w-3xl">
          <Link href="/" className="inline-flex items-center gap-1.5 text-sm text-slate-400 hover:text-white">
            <ArrowLeft className="h-4 w-4" /> Back home
          </Link>
          <div className="mt-6 flex items-center gap-3">
            <Shield className="h-7 w-7 text-emerald-300" />
            <h1 className="text-3xl font-bold text-white sm:text-4xl">Privacy policy</h1>
          </div>
          <p className="mt-3 text-sm text-slate-400">Last updated: December 2026</p>

          <div className="mt-10 space-y-8 text-sm leading-8 text-slate-300">
            <section>
              <h2 className="text-xl font-semibold text-white">1. What we process</h2>
              <p className="mt-2">
                ScamShield AI processes content you choose to submit for analysis: message text, URLs, email subject/body, and text extracted from screenshots via browser-based OCR. We also process account details if you create an account through Supabase.
              </p>
            </section>
            <section>
              <h2 className="text-xl font-semibold text-white">2. Sensitive information</h2>
              <p className="mt-2">
                Never submit real passwords, OTPs, UPI PINs, card numbers, or identity document numbers. Our server applies pattern-based redaction before sending content to external AI providers where feasible, but redaction is not guaranteed to catch every format. You remain responsible for what you submit.
              </p>
            </section>
            <section>
              <h2 className="text-xl font-semibold text-white">3. Third-party services</h2>
              <p className="mt-2">
                When configured, ScamShield may send redacted content to a third-party AI provider (Gemini or OpenAI) and/or submit URLs to Google Safe Browsing for reputation checks. By submitting content, you consent to this limited processing for scam detection. API keys are stored only on the server and never exposed to client-side code.
              </p>
            </section>
            <section>
              <h2 className="text-xl font-semibold text-white">4. Storage & demo mode</h2>
              <p className="mt-2">
                Without Supabase configuration, scan history and local reports are stored only in your browser's local storage on your device. You can clear them from the History page. Screenshots are processed in your browser for OCR; the original image is not uploaded or stored.
              </p>
              <p className="mt-3">
                With Supabase configured, user-specific scan history and community reports are stored under Row Level Security policies defined in the database migrations.
              </p>
            </section>
            <section>
              <h2 className="text-xl font-semibold text-white">5. Limitations</h2>
              <p className="mt-2">
                ScamShield provides automated estimates, not guaranties of safety or proof of fraud. Absence of detected indicators or absence from a threat database does not prove a message, site, or sender is safe.
              </p>
            </section>
            <section>
              <h2 className="text-xl font-semibold text-white">6. Contact & deletion</h2>
              <p className="mt-2">
                For questions about this hackathon demonstration or to request deletion of local data, clear your browser storage for this site or contact the project maintainers through the event repository.
              </p>
            </section>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
