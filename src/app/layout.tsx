import type { Metadata } from "next";
import localFont from "next/font/local";
import "./globals.css";
import { LanguageProvider } from "@/lib/i18n";
import { ToastProvider } from "@/components/toast";

const geistSans = localFont({
  src: "./fonts/GeistVF.woff",
  variable: "--font-geist-sans",
  weight: "100 900",
});
const geistMono = localFont({
  src: "./fonts/GeistMonoVF.woff",
  variable: "--font-geist-mono",
  weight: "100 900",
});

export const metadata: Metadata = {
  title: "ScamShield AI — Don't trust it. Verify it.",
  description:
    "ScamShield AI helps you detect scams, phishing, fraudulent messages, suspicious URLs, and social engineering before you act.",
  applicationName: "ScamShield AI",
  keywords: [
    "scam detection",
    "phishing",
    "fraud detection",
    "cybersecurity",
    "UPI fraud",
    "fake jobs",
    "scholarship scam",
  ],
  openGraph: {
    title: "ScamShield AI — Don't trust it. Verify it.",
    description:
      "Identify online scams, phishing, and fraud attempts with explainable AI-assisted analysis.",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="scroll-smooth">
      <body className={`${geistSans.variable} ${geistMono.variable} antialiased min-h-screen bg-background text-foreground`}>
        <LanguageProvider>
          <ToastProvider>{children}</ToastProvider>
        </LanguageProvider>
      </body>
    </html>
  );
}
