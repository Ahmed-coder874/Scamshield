"use client";

import { useState } from "react";
import { BookOpen, AlertTriangle, ShieldCheck, CheckCircle2, XCircle, ChevronRight } from "lucide-react";
import { Card, CardContent, Badge, Button } from "@/components/ui";
import { LESSONS, type Lesson } from "@/lib/lessons";
import { cn } from "@/lib/utils";
import { useLanguage } from "@/lib/i18n";

function Quiz({ lesson }: { lesson: Lesson }) {
  const { t } = useLanguage();
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [submitted, setSubmitted] = useState(false);

  const correctCount = lesson.quiz.reduce((count, q, i) => count + (answers[i] === q.correctIndex ? 1 : 0), 0);

  return (
    <div className="rounded-2xl border border-emerald-400/20 bg-emerald-400/5 p-5 sm:p-6">
      <div className="flex items-center gap-2">
        <CheckCircle2 className="h-5 w-5 text-emerald-300" />
        <h3 className="text-lg font-semibold text-white">{t("learn.quizTitle")}</h3>
      </div>
      <div className="mt-5 space-y-6">
        {lesson.quiz.map((q, qi) => (
          <div key={qi}>
            <p className="text-sm font-medium text-white">{qi + 1}. {q.question}</p>
            <div className="mt-3 space-y-2">
              {q.options.map((opt, oi) => {
                const chosen = answers[qi] === oi;
                const isCorrect = q.correctIndex === oi;
                let styles = "border-white/10 bg-white/[0.02] hover:bg-white/[0.06] text-slate-200";
                if (submitted && isCorrect) styles = "border-emerald-400/40 bg-emerald-400/10 text-emerald-100";
                else if (submitted && chosen && !isCorrect) styles = "border-red-400/40 bg-red-400/10 text-red-100";
                else if (chosen) styles = "border-emerald-400/30 bg-emerald-400/10 text-emerald-100";
                return (
                  <button
                    key={oi}
                    type="button"
                    aria-pressed={chosen}
                    disabled={submitted}
                    onClick={() => setAnswers((prev) => ({ ...prev, [qi]: oi }))}
                    className={cn("flex w-full items-center gap-3 rounded-xl border px-4 py-3 text-left text-sm transition", styles)}
                  >
                    <span className="flex h-5 w-5 flex-none items-center justify-center rounded-full border border-current text-xs">
                      {String.fromCharCode(65 + oi)}
                    </span>
                    <span>{opt}</span>
                    {submitted && isCorrect && <CheckCircle2 className="ml-auto h-4 w-4 text-emerald-300" />}
                    {submitted && chosen && !isCorrect && <XCircle className="ml-auto h-4 w-4 text-red-300" />}
                  </button>
                );
              })}
            </div>
            {submitted && (
              <p className="mt-3 text-sm leading-6 text-slate-300">
                <span className="font-semibold text-emerald-200">Why: </span>{q.explanation}
              </p>
            )}
          </div>
        ))}
      </div>
      <div className="mt-5 flex items-center gap-3">
        {!submitted ? (
          <Button
            onClick={() => setSubmitted(true)}
            disabled={Object.keys(answers).length < lesson.quiz.length}
            size="sm"
          >
            {t("learn.checkAnswers")}
          </Button>
        ) : (
          <>
            <Badge tone={correctCount === lesson.quiz.length ? "safe" : "warning"}>
              {correctCount}/{lesson.quiz.length} correct
            </Badge>
            <Button
              variant="secondary"
              size="sm"
              onClick={() => { setAnswers({}); setSubmitted(false); }}
            >
              {t("learn.tryAgain")}
            </Button>
          </>
        )}
      </div>
    </div>
  );
}

export default function LearnPage() {
  const { t } = useLanguage();
  const [activeId, setActiveId] = useState(LESSONS[0].id);
  const lesson = LESSONS.find((l) => l.id === activeId) || LESSONS[0];

  return (
    <div className="space-y-8">
      <div>
        <p className="text-sm font-medium text-emerald-300">{t("learn.kicker")}</p>
        <h1 className="mt-2 text-3xl font-bold tracking-tight text-white">{t("learn.title")}</h1>
        <p className="mt-2 max-w-2xl text-sm leading-7 text-slate-400">
          Practical lessons with realistic examples, warning signs, prevention steps, and short quizzes. Knowledge is your strongest defense.
        </p>
      </div>

      <div className="grid gap-6 xl:grid-cols-[300px_1fr]">
        {/* Lesson list */}
        <div className="space-y-2">
          {LESSONS.map((l) => (
            <button
              key={l.id}
              type="button"
              aria-pressed={activeId === l.id}
              onClick={() => { setActiveId(l.id); window.scrollTo({ top: 0, behavior: "smooth" }); }}
              className={cn(
                "flex w-full items-center justify-between gap-3 rounded-xl border px-4 py-3 text-left transition",
                activeId === l.id
                  ? "border-emerald-400/25 bg-emerald-400/10 text-white"
                  : "border-white/8 bg-white/[0.02] text-slate-300 hover:bg-white/[0.05]"
              )}
            >
              <div>
                <p className="text-sm font-medium">{l.title}</p>
                <p className="mt-0.5 text-xs text-slate-500">{l.category} · {l.readTime}</p>
              </div>
              <ChevronRight className="h-4 w-4 flex-none text-slate-500" />
            </button>
          ))}
        </div>

        {/* Lesson content */}
        <Card>
          <CardContent className="space-y-6 p-6 sm:p-8">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <Badge tone="info">{lesson.category}</Badge>
                <Badge tone="default"><BookOpen className="h-3 w-3" /> {lesson.readTime} read</Badge>
              </div>
              <h2 className="mt-4 text-2xl font-bold text-white sm:text-3xl">{lesson.title}</h2>
              <p className="mt-3 text-sm leading-7 text-slate-300 sm:text-base">{lesson.summary}</p>
            </div>

            <div className="rounded-2xl border border-amber-400/20 bg-amber-400/5 p-5">
              <div className="flex items-center gap-2 text-sm font-semibold text-amber-200">
                <AlertTriangle className="h-4 w-4" />
                Realistic example
              </div>
              <p className="mt-3 text-sm leading-7 text-slate-200">{lesson.example}</p>
            </div>

            <div className="grid gap-5 md:grid-cols-2">
              <div>
                <h3 className="flex items-center gap-2 font-semibold text-white">
                  <AlertTriangle className="h-4 w-4 text-red-300" /> Warning signs
                </h3>
                <ul className="mt-3 space-y-2.5">
                  {lesson.warningSigns.map((s) => (
                    <li key={s} className="flex items-start gap-2.5 text-sm leading-6 text-slate-300">
                      <span className="mt-2 h-1.5 w-1.5 flex-none rounded-full bg-red-400" />
                      {s}
                    </li>
                  ))}
                </ul>
              </div>
              <div>
                <h3 className="flex items-center gap-2 font-semibold text-white">
                  <ShieldCheck className="h-4 w-4 text-emerald-300" /> Prevention steps
                </h3>
                <ul className="mt-3 space-y-2.5">
                  {lesson.prevention.map((s) => (
                    <li key={s} className="flex items-start gap-2.5 text-sm leading-6 text-slate-300">
                      <span className="mt-2 h-1.5 w-1.5 flex-none rounded-full bg-emerald-400" />
                      {s}
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <Quiz key={lesson.id} lesson={lesson} />
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
