import { Siren, PhoneCall, ShieldAlert, FileCheck2, Ban, ExternalLink, AlertTriangle, ArrowLeft } from "lucide-react";
import { Card, CardContent, Alert, LinkButton } from "@/components/ui";
import { T } from "@/lib/i18n";

const steps = [
  {
    icon: Ban,
    title: "1. Stop communicating immediately",
    description:
      "Block the suspected scammer and do not reply to further calls, messages, or emails. Do not send more money, even if they promise a refund.",
  },
  {
    icon: PhoneCall,
    title: "2. Contact your bank or payment provider right away",
    description:
      "Use only official contact channels — the number on your card, the official app, or the bank's verified website. Report the transaction and ask what protective steps are available.",
  },
  {
    icon: FileCheck2,
    title: "3. Preserve relevant evidence",
    description:
      "Keep screenshots of messages, transaction IDs, dates, phone numbers, email headers, and URLs. Avoid deleting chats. Share evidence only with official authorities or your bank.",
  },
  {
    icon: ShieldAlert,
    title: "4. Report the incident",
    description:
      "File a report with your local cybercrime authority. In India, call the national cybercrime helpline 1930 or report online at cybercrime.gov.in.",
  },
];

export default function EmergencyPage() {
  return (
    <div className="space-y-8">
      <div className="rounded-3xl border border-red-400/30 bg-gradient-to-br from-red-500/15 via-red-500/5 to-transparent p-6 sm:p-10">
        <div className="flex items-center gap-3">
          <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-red-500/20 text-red-200 ring-1 ring-red-400/30">
            <Siren className="h-6 w-6" />
          </span>
          <span className="text-sm font-semibold uppercase tracking-[0.2em] text-red-200"><T k="emergency.kicker" /></span>
        </div>
        <h1 className="mt-5 text-3xl font-bold tracking-tight text-white sm:text-4xl">
          <T k="emergency.title" />
        </h1>
        <p className="mt-3 max-w-2xl text-base leading-8 text-slate-200">
          <T k="emergency.subtitle" /> Act quickly, stay calm, and use official channels only. These steps do not guarantee recovery of lost money.
        </p>
      </div>

      <Alert tone="danger">
        <div className="flex items-start gap-3">
          <AlertTriangle className="mt-0.5 h-5 w-5 flex-none text-red-300" />
          <div>
            <p className="font-semibold text-red-100"><T k="emergency.recoveryWarning" /></p>
            <p className="mt-1 text-red-100/90">
              Do <strong>not</strong> share OTPs, UPI PINs, passwords, or pay "recovery fees" to anyone who claims they can get your money back. Scammers specifically target victims a second time.
            </p>
          </div>
        </div>
      </Alert>

      <div className="grid gap-4 md:grid-cols-2">
        {steps.map((step) => (
          <Card key={step.title}>
            <CardContent className="p-6">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-red-400/10 text-red-200 ring-1 ring-red-400/20">
                <step.icon className="h-5 w-5" />
              </div>
              <h2 className="mt-4 text-lg font-semibold text-white">{step.title}</h2>
              <p className="mt-2 text-sm leading-7 text-slate-300">{step.description}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      <Card className="border-cyan-400/20 bg-cyan-400/5">
        <CardContent className="p-6 sm:p-8">
          <h2 className="text-xl font-bold text-white">India-specific reporting</h2>
          <p className="mt-2 text-sm leading-7 text-slate-300">
            If you are in India, report cyber fraud immediately through official government channels:
          </p>
          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            <div className="rounded-2xl border border-white/10 bg-[#0b1220]/80 p-5">
              <p className="text-xs font-semibold uppercase tracking-wider text-cyan-300">National cybercrime helpline</p>
              <p className="mt-2 text-3xl font-bold tracking-tight text-white">1930</p>
              <p className="mt-2 text-sm text-slate-400">Call from India to report financial cyber fraud promptly.</p>
            </div>
            <div className="rounded-2xl border border-white/10 bg-[#0b1220]/80 p-5">
              <p className="text-xs font-semibold uppercase tracking-wider text-cyan-300">Online reporting portal</p>
              <LinkButton
                href="https://cybercrime.gov.in/"
                external
                variant="secondary"
                className="mt-2 w-full sm:w-auto"
              >
                cybercrime.gov.in
                <ExternalLink className="h-4 w-4" />
              </LinkButton>
              <p className="mt-3 text-sm text-slate-400">Official National Cyber Crime Reporting Portal.</p>
            </div>
          </div>
          <p className="mt-5 text-xs leading-6 text-slate-400">
            ScamShield AI is not a government agency and cannot recover funds or guarantee any outcome. Always use official bank and law-enforcement channels.
          </p>
        </CardContent>
      </Card>

      <div className="flex flex-wrap gap-3">
        <LinkButton href="/scan" variant="primary">
          Scan another suspicious message
        </LinkButton>
        <LinkButton href="/learn" variant="secondary">
          <ArrowLeft className="h-4 w-4" /> Learn prevention
        </LinkButton>
      </div>
    </div>
  );
}
