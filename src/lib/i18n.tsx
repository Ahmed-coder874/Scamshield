"use client";

import React, { createContext, useContext, useEffect, useMemo, useState } from "react";

export type Locale = "en" | "hi";

type Dict = Record<string, string>;

const en: Dict = {
  "nav.home": "Home",
  "nav.features": "Features",
  "nav.scan": "Scan",
  "nav.dashboard": "Dashboard",
  "nav.reports": "Community Reports",
  "nav.learn": "Learn",
  "nav.emergency": "Emergency Help",
  "nav.signIn": "Sign in",
  "nav.signUp": "Get started",
  "nav.signOut": "Sign out",
  "nav.scanNow": "Scan now",
  "nav.overview": "Overview",
  "nav.history": "Scan history",
  "nav.settings": "Settings",
  "hero.kicker": "AI-powered scam protection",
  "hero.title": "One suspicious message can cost you everything.",
  "hero.subtitle": "ScamShield AI helps you detect scams, phishing, and fraud attempts before you click, pay, or reply. Get clear, explainable risk signals in seconds.",
  "hero.cta.primary": "Scan Something Suspicious",
  "hero.cta.secondary": "Explore Protection",
  "scan.kicker": "Scam scanner",
  "scan.title": "Scan for scams",
  "scan.subtitle": "Paste a message, URL, or email. We'll flag red flags and tell you what to do next.",
  "scan.disclaimer": "AI-assisted estimate. Not definitive proof of safety or fraud.",
  "scan.demoTitle": "Guided demo mode",
  "scan.demoLabel": "Labeled samples",
  "scan.demoDescription": "Load a realistic sample to see how ScamShield explains risk. These are synthetic demo messages, not real incidents.",
  "scan.tabMessage": "Message",
  "scan.tabUrl": "URL",
  "scan.tabEmail": "Email",
  "scan.tabScreenshot": "Screenshot",
  "scan.submit": "Analyze risk",
  "scan.analyzing": "Analyzing...",
  "scan.resultsHere": "Results will appear here",
  "dashboard.kicker": "ScamShield dashboard",
  "dashboard.title": "Stay one step ahead of scams.",
  "dashboard.subtitle": "Review your recent scans, spot patterns, and take action before fraudsters do.",
  "dashboard.newScan": "New scan",
  "dashboard.totalScans": "Total scans",
  "dashboard.dangerous": "Dangerous flagged",
  "dashboard.suspicious": "Suspicious",
  "dashboard.avgScore": "Average risk score",
  "dashboard.recentActivity": "Recent activity",
  "dashboard.riskDistribution": "Risk distribution",
  "dashboard.quickActions": "Quick actions",
  "dashboard.protectionTips": "Protection tips",
  "reports.kicker": "Community intelligence",
  "reports.title": "Scam reports",
  "reports.reportedPatterns": "Reported patterns",
  "reports.submit": "Submit a report",
  "reports.all": "All",
  "learn.kicker": "Security education",
  "learn.title": "Learn to spot a scam.",
  "learn.quizTitle": "Quick knowledge check",
  "learn.checkAnswers": "Check answers",
  "learn.tryAgain": "Try again",
  "emergency.kicker": "Emergency guidance",
  "emergency.title": "I've been scammed",
  "emergency.subtitle": "Act fast. These steps can help limit damage.",
  "emergency.recoveryWarning": "Beware of \"money recovery\" scams",
  "settings.kicker": "Preferences & status",
  "settings.title": "Settings",
  "settings.language": "Language",
  "settings.account": "Account & storage",
  "settings.engine": "Analysis engine",
  "settings.privacy": "Privacy & consent",
  "footer.tagline": "Don't trust it. Verify it.",
  "footer.product": "Product",
  "footer.resources": "Resources",
  "footer.scanMessage": "Scan a message",
  "footer.dashboard": "Dashboard",
  "footer.communityReports": "Community reports",
  "footer.learn": "Learn",
  "footer.emergencyHelp": "Emergency help",
  "footer.privacy": "Privacy policy",
  "footer.terms": "Terms of use",
  "footer.staySafe": "Stay skeptical. Stay safe.",
  "common.loading": "Analyzing...",
  "common.submit": "Analyze",
  "common.safe": "No strong indicators detected",
  "common.suspicious": "Suspicious",
  "common.dangerous": "Dangerous",
};

const hi: Dict = {
  "nav.home": "होम",
  "nav.features": "विशेषताएं",
  "nav.scan": "स्कैन",
  "nav.dashboard": "डैशबोर्ड",
  "nav.reports": "कम्युनिटी रिपोर्ट",
  "nav.learn": "सीखें",
  "nav.emergency": "आपात मदद",
  "nav.signIn": "साइन इन",
  "nav.signUp": "शुरू करें",
  "nav.signOut": "साइन आउट",
  "nav.scanNow": "अभी स्कैन करें",
  "nav.overview": "अवलोकन",
  "nav.history": "स्कैन इतिहास",
  "nav.settings": "सेटिंग्स",
  "hero.kicker": "AI से संचालित स्कैम सुरक्षा",
  "hero.title": "एक संदिग्ध संदेश आपको बहुत महंगा पड़ सकता है।",
  "hero.subtitle": "ScamShield AI आपको क्लिक, भुगतान या जवाब देने से पहले स्कैम, फ़िशिंग और धोखाधड़ी पहचानने में मदद करता है। कुछ ही सेकंड में स्पष्ट जोखिम संकेत पाएं।",
  "hero.cta.primary": "संदिग्ध चीज़ स्कैन करें",
  "hero.cta.secondary": "सुरक्षा देखें",
  "scan.kicker": "स्कैम स्कैनर",
  "scan.title": "स्कैम के लिए स्कैन करें",
  "scan.subtitle": "संदेश, URL या ईमेल पेस्ट करें। हम खतरे के संकेत बताएंगे और आगे क्या करें सुझाएंगे।",
  "scan.disclaimer": "AI-सहायता अनुमान। यह सुरक्षा या धोखाधड़ी का निश्चित प्रमाण नहीं है।",
  "scan.demoTitle": "निर्देशित डेमो मोड",
  "scan.demoLabel": "लेबल वाले नमूने",
  "scan.demoDescription": "यह देखने के लिए एक वास्तविक-जैसा नमूना लोड करें कि ScamShield जोखिम कैसे समझाता है। ये कृत्रिम डेमो संदेश हैं, वास्तविक घटनाएं नहीं।",
  "scan.tabMessage": "संदेश",
  "scan.tabUrl": "URL",
  "scan.tabEmail": "ईमेल",
  "scan.tabScreenshot": "स्क्रीनशॉट",
  "scan.submit": "जोखिम जांचें",
  "scan.analyzing": "जांच हो रही है...",
  "scan.resultsHere": "परिणाम यहाँ दिखाई देंगे",
  "dashboard.kicker": "ScamShield डैशबोर्ड",
  "dashboard.title": "स्कैम से एक कदम आगे रहें।",
  "dashboard.subtitle": "अपने हालिया स्कैन देखें, पैटर्न पहचानें और धोखाधड़ी से पहले कदम उठाएं।",
  "dashboard.newScan": "नया स्कैन",
  "dashboard.totalScans": "कुल स्कैन",
  "dashboard.dangerous": "खतरनाक पहचाने गए",
  "dashboard.suspicious": "संदिग्ध",
  "dashboard.avgScore": "औसत जोखिम स्कोर",
  "dashboard.recentActivity": "हालिया गतिविधि",
  "dashboard.riskDistribution": "जोखिम वितरण",
  "dashboard.quickActions": "त्वरित क्रियाएं",
  "dashboard.protectionTips": "सुरक्षा सुझाव",
  "reports.kicker": "कम्युनिटी जानकारी",
  "reports.title": "स्कैम रिपोर्ट",
  "reports.reportedPatterns": "रिपोर्ट किए गए पैटर्न",
  "reports.submit": "रिपोर्ट भेजें",
  "reports.all": "सभी",
  "learn.kicker": "सुरक्षा शिक्षा",
  "learn.title": "स्कैम पहचानना सीखें।",
  "learn.quizTitle": "त्वरित ज्ञान जांच",
  "learn.checkAnswers": "उत्तर जांचें",
  "learn.tryAgain": "फिर से प्रयास करें",
  "emergency.kicker": "आपात मार्गदर्शन",
  "emergency.title": "मैं धोखाधड़ी का शिकार हुआ/हुई हूँ",
  "emergency.subtitle": "तुरंत कदम उठाएं। ये कदम नुकसान कम करने में मदद कर सकते हैं।",
  "emergency.recoveryWarning": "\"पैसे वापस दिलाने\" वाले स्कैम से सावधान रहें",
  "settings.kicker": "प्राथमिकताएं और स्थिति",
  "settings.title": "सेटिंग्स",
  "settings.language": "भाषा",
  "settings.account": "खाता और संग्रहण",
  "settings.engine": "विश्लेषण इंजन",
  "settings.privacy": "गोपनीयता और सहमति",
  "footer.tagline": "भरोसा न करें। जांचें।",
  "footer.product": "उत्पाद",
  "footer.resources": "संसाधन",
  "footer.scanMessage": "संदेश स्कैन करें",
  "footer.dashboard": "डैशबोर्ड",
  "footer.communityReports": "कम्युनिटी रिपोर्ट",
  "footer.learn": "सीखें",
  "footer.emergencyHelp": "आपात मदद",
  "footer.privacy": "गोपनीयता नीति",
  "footer.terms": "उपयोग की शर्तें",
  "footer.staySafe": "संदिग्ध रहें। सुरक्षित रहें।",
  "common.loading": "जांच हो रही है...",
  "common.submit": "जांचें",
  "common.safe": "कोई मजबूत खतरा संकेत नहीं मिला",
  "common.suspicious": "संदिग्ध",
  "common.dangerous": "खतरनाक",
};

const dictionaries: Record<Locale, Dict> = { en, hi };

interface LanguageContextValue {
  locale: Locale;
  setLocale: (locale: Locale) => void;
  t: (key: string) => string;
}

const LanguageContext = createContext<LanguageContextValue | null>(null);

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [locale, setLocaleState] = useState<Locale>("en");

  useEffect(() => {
    const saved = window.localStorage.getItem("scamshield_locale");
    if (saved === "en" || saved === "hi") setLocaleState(saved);
  }, []);

  useEffect(() => {
    document.documentElement.lang = locale;
  }, [locale]);

  const setLocale = (next: Locale) => {
    setLocaleState(next);
    window.localStorage.setItem("scamshield_locale", next);
  };

  const value = useMemo<LanguageContextValue>(
    () => ({
      locale,
      setLocale,
      t: (key: string) => dictionaries[locale][key] ?? en[key] ?? key,
    }),
    [locale],
  );

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}

export function useLanguage() {
  const ctx = useContext(LanguageContext);
  if (!ctx) throw new Error("useLanguage must be used within LanguageProvider");
  return ctx;
}

/** Render a translated string inside server or client components. */
export function T({ k }: { k: string }) {
  const { t } = useLanguage();
  return <>{t(k)}</>;
}

export function LanguageToggle({ className = "" }: { className?: string }) {
  const { locale, setLocale } = useLanguage();
  return (
    <div className={`inline-flex items-center rounded-full border border-white/10 bg-white/5 p-0.5 text-xs ${className}`}>
      <button
        type="button"
        onClick={() => setLocale("en")}
        className={`rounded-full px-2.5 py-1 font-medium transition ${locale === "en" ? "bg-emerald-400/20 text-emerald-200" : "text-slate-400 hover:text-white"}`}
        aria-pressed={locale === "en"}
      >
        EN
      </button>
      <button
        type="button"
        onClick={() => setLocale("hi")}
        className={`rounded-full px-2.5 py-1 font-medium transition ${locale === "hi" ? "bg-emerald-400/20 text-emerald-200" : "text-slate-400 hover:text-white"}`}
        aria-pressed={locale === "hi"}
      >
        हिंदी
      </button>
    </div>
  );
}
