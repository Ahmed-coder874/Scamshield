import {
  Shield,
  ArrowRight,
  ScanSearch,
  Link2,
  Mail,
  ImageIcon,
  BrainCircuit,
  ShieldAlert,
  Lock,
  Users,
  BookOpen,
  AlertTriangle,
  CheckCircle2,
  MessageSquareWarning,
  BadgeCheck,
  Sparkles,
  PhoneCall,
} from "lucide-react";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { LinkButton, Card, CardContent, SectionHeading, Badge } from "@/components/ui";
import { T } from "@/lib/i18n";

const features = [
  {
    icon: BrainCircuit,
    title: "Explainable AI analysis",
    description:
      "Get a risk score, detected red flags, and plain-language reasoning — not just a black-box verdict.",
  },
  {
    icon: Link2,
    title: "Suspicious URL checks",
    description:
      "Spot lookalike domains, punycode tricks, risky URL patterns, and reputation signals when configured.",
  },
  {
    icon: ImageIcon,
    title: "Screenshot OCR scanning",
    description:
      "Upload a screenshot, extract the text with OCR, review it, and scan it for scam indicators.",
  },
  {
    icon: Mail,
    title: "Email scam analyzer",
    description:
      "Paste suspicious emails to detect impersonation, urgency, credential theft, and payment fraud cues.",
  },
  {
    icon: Users,
    title: "Community scam reports",
    description:
      "See scam patterns reported by the community and help others avoid the same traps.",
  },
  {
    icon: Lock,
    title: "Privacy-first by design",
    description:
      "Sensitive values are redacted before AI analysis when possible. You stay in control of what you submit.",
  },
];

const steps = [
  {
    number: "01",
    title: "Paste or upload what's suspicious",
    description:
      "Drop in a message, link, email, or screenshot. ScamShield accepts the formats scammers actually use.",
    icon: ScanSearch,
  },
  {
    number: "02",
    title: "We analyze the red flags",
    description:
      "Our analysis engine checks for urgency, impersonation, payment traps, credential requests, and risky links.",
    icon: ShieldAlert,
  },
  {
    number: "03",
    title: "Know what to do next",
    description:
      "Get a clear risk score and practical next steps so you can block, report, or verify safely.",
    icon: BadgeCheck,
  },
];

const categories = [
  { name: "Phishing links", icon: Link2, color: "text-cyan-300" },
  { name: "UPI & payment fraud", icon: AlertTriangle, color: "text-amber-300" },
  { name: "Fake jobs & internships", icon: MessageSquareWarning, color: "text-rose-300" },
  { name: "Scholarship scams", icon: BookOpen, color: "text-emerald-300" },
  { name: "OTP & credential theft", icon: Lock, color: "text-violet-300" },
  { name: "Impersonation", icon: Users, color: "text-sky-300" },
];

const faqs = [
  {
    q: "Can ScamShield guarantee something is safe?",
    a: "No. ScamShield provides an evidence-based risk estimate. A 'no strong indicators detected' result does not prove a message or link is safe. Always verify through official channels.",
  },
  {
    q: "Do you store my messages?",
    a: "Scan history is designed to store minimal previews and results for signed-in users. You should avoid submitting secrets like passwords, OTPs, or card numbers. Sensitive patterns are redacted before external AI analysis when possible.",
  },
  {
    q: "Which scans are supported?",
    a: "You can scan plain text messages, suspicious URLs, email content (subject + body), and screenshots (via OCR text extraction).",
  },
  {
    q: "Does it work without AI API keys?",
    a: "Yes. If no AI provider key is configured, ScamShield uses a clearly labeled local heuristic engine so the app remains functional in demo mode.",
  },
  {
    q: "What should I do if I already got scammed?",
    a: "Go to the Emergency Help page immediately. Contact your bank/payment provider using official channels, preserve evidence, and report the incident. In India, you can also contact 1930 or cybercrime.gov.in.",
  },
];

export default function HomePage() {
  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      {/* Hero */}
      <section className="relative overflow-hidden border-b border-white/8">
        <div className="absolute inset-0 grid-bg opacity-40" aria-hidden="true" />
        <div className="absolute left-1/2 top-0 h-[500px] w-[800px] -translate-x-1/2 rounded-full bg-emerald-400/10 blur-[120px]" aria-hidden="true" />
        <div className="container-shell relative py-20 sm:py-28 lg:py-32">
          <div className="grid items-center gap-14 lg:grid-cols-2">
            <div className="animate-fade-up">
              <span className="section-kicker">
                <Sparkles className="h-3.5 w-3.5" />
                <T k="hero.kicker" />
              </span>
              <h1 className="mt-6 text-4xl font-bold tracking-tight text-white sm:text-5xl lg:text-6xl text-balance">
                <T k="hero.title" />
              </h1>
              <p className="mt-6 max-w-xl text-lg leading-8 text-slate-300">
                <T k="hero.subtitle" />
              </p>
              <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                <LinkButton href="/scan" size="lg">
                  <T k="hero.cta.primary" />
                  <ArrowRight className="h-4 w-4" />
                </LinkButton>
                <LinkButton href="#features" variant="secondary" size="lg">
                  <T k="hero.cta.secondary" />
                </LinkButton>
              </div>
              <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3 text-sm text-slate-400">
                <span className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-emerald-300" />
                  Free to use
                </span>
                <span className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-emerald-300" />
                  Explainable results
                </span>
                <span className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-emerald-300" />
                  Privacy-first
                </span>
              </div>
            </div>

            {/* Hero visual */}
            <div className="relative animate-fade-up [animation-delay:120ms]">
              <div className="absolute -inset-4 rounded-3xl bg-gradient-to-r from-emerald-400/20 to-cyan-400/20 blur-2xl" aria-hidden="true" />
              <div className="relative rounded-2xl border border-white/10 bg-[#0c1425]/90 p-5 shadow-2xl backdrop-blur">
                <div className="flex items-center justify-between border-b border-white/8 pb-4">
                  <div className="flex items-center gap-2">
                    <div className="h-2.5 w-2.5 rounded-full bg-red-400/70" />
                    <div className="h-2.5 w-2.5 rounded-full bg-amber-400/70" />
                    <div className="h-2.5 w-2.5 rounded-full bg-emerald-400/70" />
                    <span className="ml-3 text-xs text-slate-400 font-mono">Illustrative demo preview</span>
                  </div>
                  <Badge tone="danger">Illustrative example</Badge>
                </div>

                <div className="mt-5 space-y-4">
                  <div className="rounded-xl border border-white/8 bg-black/20 p-4">
                    <p className="text-xs font-medium uppercase tracking-wider text-slate-500 mb-2">Incoming message</p>
                    <p className="text-sm leading-6 text-slate-200">
                      "URGENT: Your bank account will be suspended in 30 minutes. Verify your KYC now at{" "}
                      <span className="text-red-300 underline decoration-red-300/40">http://sbi-kyc-verify.xyz/login</span>{" "}
                      or share your OTP to avoid blocking."
                    </p>
                  </div>

                  <div className="rounded-xl border border-red-400/20 bg-red-400/5 p-4">
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-semibold text-white">Risk score</span>
                      <span className="font-mono text-2xl font-bold text-red-300">92<span className="text-sm text-slate-400">/100</span></span>
                    </div>
                    <div className="mt-3 h-2 overflow-hidden rounded-full bg-white/10">
                      <div className="h-full w-[92%] rounded-full bg-gradient-to-r from-amber-400 to-red-400" />
                    </div>
                    <p className="mt-3 text-xs text-slate-300">Category: <span className="font-semibold text-red-200">Dangerous</span> · Illustrative values, actual scores vary</p>
                  </div>

                  <div className="space-y-2">
                    {[
                      "Urgency & threat pressure",
                      "Credential/OTP request detected",
                      "Suspicious lookalike URL",
                      "Bank impersonation pattern",
                    ].map((item) => (
                      <div key={item} className="flex items-center gap-2.5 text-sm text-slate-200">
                        <span className="flex h-5 w-5 items-center justify-center rounded-full bg-red-400/15 text-red-300">
                          <AlertTriangle className="h-3 w-3" />
                        </span>
                        {item}
                      </div>
                    ))}
                  </div>

                  <div className="rounded-lg bg-emerald-400/8 border border-emerald-400/15 px-3 py-2.5 text-xs text-emerald-100">
                    <span className="font-semibold">Recommended:</span> Do not click the link or share any OTP. Contact your bank using the official app or number.
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Trust bar */}
      <section className="border-b border-white/8 bg-white/[0.02]">
        <div className="container-shell py-6">
          <div className="flex flex-wrap items-center justify-center gap-x-8 gap-y-3 text-sm text-slate-400">
            <span className="flex items-center gap-2"><Shield className="h-4 w-4 text-emerald-300" />Built for everyday people</span>
            <span className="flex items-center gap-2"><Lock className="h-4 w-4 text-emerald-300" />Privacy-conscious</span>
            <span className="flex items-center gap-2"><BrainCircuit className="h-4 w-4 text-emerald-300" />AI + heuristic analysis</span>
            <span className="flex items-center gap-2"><BookOpen className="h-4 w-4 text-emerald-300" />Learn to spot scams</span>
          </div>
        </div>
      </section>

      {/* Features */}
      <section id="features" className="container-shell py-20 sm:py-24">
        <SectionHeading
          kicker="Protection that makes sense"
          title="Everything you need to verify before you trust."
          subtitle="ScamShield combines explainable analysis, URL checks, OCR, and safety education to help you make safer decisions online."
          align="center"
        />
        <div className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {features.map((feature) => (
            <Card key={feature.title} className="group transition duration-300 hover:border-emerald-400/25 hover:bg-white/[0.06]">
              <CardContent>
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-400/10 text-emerald-300 ring-1 ring-emerald-400/20 group-hover:bg-emerald-400/15">
                  <feature.icon className="h-5 w-5" />
                </div>
                <h3 className="mt-5 text-lg font-semibold text-white">{feature.title}</h3>
                <p className="mt-2 text-sm leading-7 text-slate-400">{feature.description}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>

      {/* How it works */}
      <section id="how-it-works" className="border-y border-white/8 bg-white/[0.02]">
        <div className="container-shell py-20 sm:py-24">
          <SectionHeading
            kicker="How it works"
            title="From suspicious to sure — in three steps."
            subtitle="No security expertise needed. Just paste what you received and get clear guidance."
            align="center"
          />
          <div className="mt-14 grid gap-6 lg:grid-cols-3">
            {steps.map((step) => (
              <div key={step.number} className="relative rounded-2xl border border-white/10 bg-[#0c1425]/60 p-6">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-cyan-400/10 text-cyan-300 ring-1 ring-cyan-400/20">
                    <step.icon className="h-5 w-5" />
                  </div>
                  <span className="font-mono text-sm text-slate-500">{step.number}</span>
                </div>
                <h3 className="mt-5 text-xl font-semibold text-white">{step.title}</h3>
                <p className="mt-3 text-sm leading-7 text-slate-400">{step.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Categories */}
      <section className="container-shell py-20 sm:py-24">
        <div className="grid gap-10 lg:grid-cols-2 lg:items-center">
          <div>
            <SectionHeading
              kicker="What we help detect"
              title="Built for the scams people actually face."
              subtitle="From phishing texts to fake job offers, ScamShield is tuned for real-world social engineering tactics."
            />
            <div className="mt-8 space-y-4">
              {[
                "Urgency and fear tactics that pressure you to act fast",
                "Requests for OTPs, passwords, UPI PINs, or banking details",
                "Fake payment requests, fees, and too-good-to-be-true offers",
                "Impersonation of banks, companies, government, or people you trust",
              ].map((item) => (
                <div key={item} className="flex items-start gap-3">
                  <CheckCircle2 className="mt-0.5 h-5 w-5 flex-none text-emerald-300" />
                  <p className="text-sm leading-7 text-slate-300">{item}</p>
                </div>
              ))}
            </div>
            <div className="mt-8">
              <LinkButton href="/learn" variant="secondary">
                Explore scam lessons
                <ArrowRight className="h-4 w-4" />
              </LinkButton>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            {categories.map((cat) => (
              <div
                key={cat.name}
                className="rounded-2xl border border-white/10 bg-white/[0.04] p-5 transition hover:bg-white/[0.07]"
              >
                <cat.icon className={`h-6 w-6 ${cat.color}`} />
                <p className="mt-4 text-sm font-semibold text-white leading-snug">{cat.name}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Privacy / trust */}
      <section className="border-y border-white/8 bg-[#0a1220]">
        <div className="container-shell py-20 sm:py-24">
          <div className="grid gap-10 lg:grid-cols-[1fr_1fr] lg:items-center">
            <div className="rounded-2xl border border-emerald-400/15 bg-emerald-400/5 p-8">
              <Lock className="h-8 w-8 text-emerald-300" />
              <h3 className="mt-5 text-2xl font-bold text-white">Privacy-first. Honest by design.</h3>
              <p className="mt-4 text-sm leading-7 text-slate-300">
                We never claim 100% detection. ScamShield explains what it found, what it couldn't verify,
                and what you should do next. Sensitive values like OTPs, card numbers, and emails are
                redacted before external AI analysis when possible.
              </p>
              <ul className="mt-6 space-y-3 text-sm text-slate-200">
                {[
                  "No fake \"100% safe\" verdicts",
                  "Sensitive data redaction before AI calls",
                  "Server-side API keys only",
                  "Clear distinction between AI, heuristic, and reputation signals",
                ].map((item) => (
                  <li key={item} className="flex items-start gap-2.5">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 flex-none text-emerald-300" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <SectionHeading
                kicker="When it matters most"
                title="Already clicked or paid? Get help fast."
                subtitle="ScamShield includes an emergency action guide with practical steps to limit damage and report fraud."
              />
              <div className="mt-8 flex flex-wrap gap-3">
                <LinkButton href="/emergency" variant="danger">
                  <PhoneCall className="h-4 w-4" />
                  Emergency guidance
                </LinkButton>
                <LinkButton href="/scan" variant="secondary">
                  Scan a suspicious message
                </LinkButton>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section id="faq" className="container-shell py-20 sm:py-24">
        <SectionHeading
          kicker="FAQ"
          title="Questions people ask before they trust us."
          subtitle="Good. You should ask questions."
          align="center"
        />
        <div className="mx-auto mt-12 max-w-3xl space-y-4">
          {faqs.map((faq) => (
            <details
              key={faq.q}
              className="group rounded-2xl border border-white/10 bg-white/[0.03] p-5 open:bg-white/[0.05]"
            >
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-medium text-white">
                <span>{faq.q}</span>
                <span className="text-slate-400 transition group-open:rotate-45 text-xl leading-none">+</span>
              </summary>
              <p className="mt-4 text-sm leading-7 text-slate-400 pr-6">{faq.a}</p>
            </details>
          ))}
        </div>
      </section>

      {/* Final CTA */}
      <section className="container-shell pb-20 sm:pb-28">
        <div className="relative overflow-hidden rounded-3xl border border-emerald-400/20 bg-gradient-to-r from-emerald-400/10 via-cyan-400/5 to-transparent p-8 sm:p-12">
          <div className="absolute right-0 top-0 h-64 w-64 rounded-full bg-emerald-400/10 blur-3xl" aria-hidden="true" />
          <div className="relative max-w-2xl">
            <p className="text-sm font-semibold uppercase tracking-[0.2em] text-emerald-200">Don't guess. Verify.</p>
            <h2 className="mt-4 text-3xl font-bold tracking-tight text-white sm:text-4xl">
              The next suspicious message doesn't have to win.
            </h2>
            <p className="mt-4 text-slate-300 leading-7">
              Scan it in seconds. Understand the risk. Take the safe next step.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <LinkButton href="/scan" size="lg">
                <T k="hero.cta.primary" />
                <ArrowRight className="h-4 w-4" />
              </LinkButton>
              <LinkButton href="/dashboard" variant="secondary" size="lg">
                Open dashboard
              </LinkButton>
            </div>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
