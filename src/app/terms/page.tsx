import Link from "next/link";
import { Scale, ArrowLeft } from "lucide-react";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";

export default function TermsPage() {
  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <main className="container-shell py-12 sm:py-16">
        <div className="mx-auto max-w-3xl">
          <Link href="/" className="inline-flex items-center gap-1.5 text-sm text-slate-400 hover:text-white">
            <ArrowLeft className="h-4 w-4" /> Back home
          </Link>
          <div className="mt-6 flex items-center gap-3">
            <Scale className="h-7 w-7 text-emerald-300" />
            <h1 className="text-3xl font-bold text-white sm:text-4xl">Terms of use</h1>
          </div>
          <p className="mt-3 text-sm text-slate-400">Last updated: December 2026</p>

          <div className="mt-10 space-y-8 text-sm leading-8 text-slate-300">
            <section>
              <h2 className="text-xl font-semibold text-white">1. Informational purpose</h2>
              <p className="mt-2">
                ScamShield AI is an educational and protective tool built for HACKMAS 2026. It provides automated risk estimates and safety guidance, not professional legal, financial, or cybersecurity advice.
              </p>
            </section>
            <section>
              <h2 className="text-xl font-semibold text-white">2. No guarantee of detection</h2>
              <p className="mt-2">
                We do not guarantee detection of all scams, phishing, malware, or fraud. A low risk score or "no strong indicators detected" result is not proof of safety. Always verify independently using official channels.
              </p>
            </section>
            <section>
              <h2 className="text-xl font-semibold text-white">3. Acceptable use</h2>
              <p className="mt-2">
                Do not use ScamShield to harass others, submit false community reports, attempt to bypass rate limits, or develop fraudulent content. Community reports must not contain personal information, phone numbers, or private message content.
              </p>
            </section>
            <section>
              <h2 className="text-xl font-semibold text-white">4. Emergency situations</h2>
              <p className="mt-2">
                If you believe you have been defrauded, contact your bank/payment provider and appropriate law-enforcement or cybercrime authorities immediately. In India, call 1930 or visit cybercrime.gov.in. ScamShield cannot recover funds.
              </p>
            </section>
            <section>
              <h2 className="text-xl font-semibold text-white">5. Third-party providers</h2>
              <p className="mt-2">
                Optional AI and URL reputation features rely on third-party APIs subject to their own availability and terms. ScamShield may fall back to clearly labeled local heuristics when those services are unavailable.
              </p>
            </section>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
