"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import {
  ArrowLeft,
  Brain,
  CheckCircle2,
  HelpCircle,
  Loader2,
  ShieldCheck,
  Sparkles,
  Wrench,
} from "lucide-react";
import { MASTERY_TESTS } from "@/data/curriculum/tests";
import { TIER_META } from "@/data/curriculum/projects";
import { useProgress } from "@/lib/progress/store";
import { WorkbenchSplitPane } from "@/components/workbench/WorkbenchSplitPane";
import type { TierId, UnderstandingQuestion } from "@/types/arduino";
import type { AssessResponseBody } from "@/app/api/assess/route";

const VALID_TIERS: TierId[] = [
  "beginner",
  "amateur",
  "average",
  "pro",
  "elite",
  "master",
];

export default function MasteryTestPage() {
  const params = useParams<{ tier: string }>();
  const tierRaw = params?.tier ?? "beginner";
  const tier = (VALID_TIERS.includes(tierRaw as TierId) ? tierRaw : "beginner") as TierId;

  const test = MASTERY_TESTS[tier];
  const tierMeta = TIER_META[tier];
  const { progress, masterTest } = useProgress();

  const [understoodIds, setUnderstoodIds] = useState<Record<string, boolean>>({});
  const [selectedOptions, setSelectedOptions] = useState<Record<string, string>>({});
  const [feynmanAnswers, setFeynmanAnswers] = useState<Record<string, string>>({});
  const [feynmanFeedback, setFeynmanFeedback] = useState<Record<string, AssessResponseBody>>({});
  const [assessingId, setAssessingId] = useState<string | null>(null);
  const [assessError, setAssessError] = useState<Record<string, string>>({});

  const markUnderstood = (qId: string) => {
    setUnderstoodIds((prev) => {
      const next = { ...prev, [qId]: true };
      const allDone = test.questions.every((q) => next[q.id]);
      if (allDone) {
        masterTest(tier, 120);
      }
      return next;
    });
  };

  const handleOptionSelect = (q: UnderstandingQuestion, optId: string) => {
    setSelectedOptions((prev) => ({ ...prev, [q.id]: optId }));
    if (optId === q.correctOptionId) {
      markUnderstood(q.id);
    }
  };

  const handleFeynmanSubmit = async (q: UnderstandingQuestion) => {
    const answer = (feynmanAnswers[q.id] ?? "").trim();
    setAssessingId(q.id);
    setAssessError((prev) => ({ ...prev, [q.id]: "" }));
    try {
      const res = await fetch("/api/assess", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          questionPrompt: q.prompt,
          userAnswer: answer,
          requiredConcepts: q.requiredConcepts ?? [],
          misconceptionTriggers: q.misconceptionTriggers ?? [],
          modelExplanation: q.modelExplanation,
          userApiKey: progress.customGeminiKey,
        }),
      });
      if (!res.ok) {
        throw new Error(`Assessment request failed (${res.status})`);
      }
      const data = (await res.json()) as AssessResponseBody;
      setFeynmanFeedback((prev) => ({ ...prev, [q.id]: data }));
      if (data.mastered) {
        markUnderstood(q.id);
      }
    } catch (err) {
      setAssessError((prev) => ({
        ...prev,
        [q.id]: err instanceof Error ? err.message : "Failed to assess explanation.",
      }));
    } finally {
      setAssessingId(null);
    }
  };

  const understoodCount = test.questions.filter((q) => understoodIds[q.id]).length;
  const alreadyMastered = progress.masteredTests.includes(tier);

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 space-y-8">
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="space-y-2 max-w-2xl">
          <Link
            href={`/tracks/${tier}`}
            className="inline-flex items-center gap-1.5 text-xs font-semibold hover:underline"
            style={{ color: "var(--accent-teal)" }}
          >
            <ArrowLeft className="h-3.5 w-3.5" /> Back to {tierMeta.name} Track
          </Link>
          <div className="flex items-center gap-2">
            <h1 className="text-3xl font-extrabold tracking-tight">{test.title}</h1>
          </div>
          <p className="text-sm" style={{ color: "var(--text-muted)" }}>
            {test.subtitle}
          </p>
          <p className="text-xs font-semibold text-[#00979d] dark:text-[#14b8a6]">
            {test.passingCriteria}
          </p>
        </div>

        <div
          className="rounded-2xl border px-4 py-3 text-right space-y-1"
          style={{
            backgroundColor: "var(--bg-surface)",
            borderColor: "var(--border-subtle)",
          }}
        >
          <div className="text-xs font-medium" style={{ color: "var(--text-muted)" }}>
            Mental-Model Progress
          </div>
          <div className="text-lg font-extrabold">
            {understoodCount} / {test.questions.length} Understood
          </div>
          {alreadyMastered && (
            <div className="inline-flex items-center gap-1 text-xs font-bold text-emerald-500">
              <ShieldCheck className="h-4 w-4" /> Tier Mastery Badge Earned
            </div>
          )}
        </div>
      </div>

      {/* Questions */}
      <div className="space-y-6">
        {test.questions.map((q, idx) => {
          const isUnderstood = Boolean(understoodIds[q.id]);
          const chosenId = selectedOptions[q.id];
          const feedback = feynmanFeedback[q.id];

          return (
            <section
              key={q.id}
              className="rounded-2xl border p-6 space-y-4"
              style={{
                backgroundColor: "var(--bg-surface)",
                borderColor: isUnderstood ? "rgb(16 185 129 / 0.45)" : "var(--border-subtle)",
              }}
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span
                    className="rounded-lg px-2.5 py-1 text-xs font-bold uppercase tracking-wider"
                    style={{
                      backgroundColor: "var(--bg-elevated)",
                      color: "var(--accent-teal)",
                    }}
                  >
                    Q{idx + 1} • {q.kind.replace("-", " ")}
                  </span>
                  <h2 className="text-lg font-bold">{q.title}</h2>
                </div>
                {isUnderstood && (
                  <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-500">
                    <CheckCircle2 className="h-4 w-4" /> Understood
                  </span>
                )}
              </div>

              <p className="text-sm leading-relaxed">{q.prompt}</p>

              {q.codeSnippet && (
                <pre
                  className="overflow-x-auto rounded-xl p-4 text-xs font-mono leading-relaxed"
                  style={{ backgroundColor: "#0f172a", color: "#e2e8f0" }}
                >
                  <code>{q.codeSnippet}</code>
                </pre>
              )}

              {/* Embedded Live Fault Lab Workbench */}
              {q.kind === "fault-lab" && q.brokenDiagram && (
                <div className="space-y-2">
                  <div className="flex items-center gap-2 text-xs font-bold text-amber-500">
                    <Wrench className="h-4 w-4" />
                    Interactive Fault Lab: Inspect or fix the live circuit &amp; code below
                  </div>
                  <WorkbenchSplitPane
                    key={q.id}
                    initialCode={q.brokenCode ?? ""}
                    initialDiagram={q.brokenDiagram}
                    title={`Fault Lab: ${q.title}`}
                    subtitle="Diagnose the circuit and code"
                    heightClassName="h-[520px]"
                  />
                </div>
              )}

              {/* Multiple-choice Conceptual Options (trace-predict, fault-lab, counterfactual) */}
              {q.options && q.options.length > 0 && (
                <div className="space-y-2.5">
                  {q.options.map((opt) => {
                    const selected = chosenId === opt.id;
                    const isCorrect = opt.id === q.correctOptionId;
                    let borderStyle = "var(--border-subtle)";
                    let bgClass = "hover:bg-black/5 dark:hover:bg-white/5";
                    if (selected && isCorrect) {
                      borderStyle = "rgb(16 185 129)";
                      bgClass = "bg-emerald-500/10";
                    } else if (selected && !isCorrect) {
                      borderStyle = "rgb(244 63 94)";
                      bgClass = "bg-rose-500/10";
                    }
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => handleOptionSelect(q, opt.id)}
                        className={`w-full text-left rounded-xl border p-3.5 text-sm transition-colors ${bgClass}`}
                        style={{ borderColor: borderStyle }}
                      >
                        <div className="font-medium">
                          <span className="font-mono font-bold mr-2 uppercase">{opt.id}.</span>
                          {opt.label}
                        </div>
                        {selected && !isCorrect && opt.misconceptionNote && (
                          <div className="mt-2 text-xs text-rose-600 dark:text-rose-300 flex items-start gap-1.5">
                            <HelpCircle className="h-4 w-4 shrink-0 mt-0.5" />
                            <span>{opt.misconceptionNote}</span>
                          </div>
                        )}
                      </button>
                    );
                  })}
                </div>
              )}

              {/* Feynman Open-Ended Explanation */}
              {q.kind === "feynman" && (
                <div className="space-y-3">
                  <textarea
                    rows={4}
                    value={feynmanAnswers[q.id] ?? ""}
                    onChange={(e) =>
                      setFeynmanAnswers((prev) => ({ ...prev, [q.id]: e.target.value }))
                    }
                    placeholder="Explain the underlying physics / electronics / code behavior in your own words (1–4 sentences)..."
                    className="w-full rounded-xl border p-3.5 text-sm outline-none focus:border-[#00979d]"
                    style={{
                      backgroundColor: "var(--bg-elevated)",
                      borderColor: "var(--border-subtle)",
                    }}
                  />

                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-xs" style={{ color: "var(--text-muted)" }}>
                      Unlimited revisions — focus on explaining <em>why</em>, not memorizing keywords.
                    </span>
                    <button
                      type="button"
                      onClick={() => handleFeynmanSubmit(q)}
                      disabled={assessingId === q.id}
                      className="inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-semibold text-white hover:opacity-90 disabled:opacity-60"
                      style={{ backgroundColor: "var(--accent-teal)" }}
                    >
                      {assessingId === q.id ? (
                        <>
                          <Loader2 className="h-3.5 w-3.5 animate-spin" /> Evaluating...
                        </>
                      ) : (
                        <>
                          <Brain className="h-3.5 w-3.5" /> Check Understanding
                        </>
                      )}
                    </button>
                  </div>

                  {assessError[q.id] && (
                    <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 p-3 text-xs text-rose-600 dark:text-rose-300">
                      {assessError[q.id]}
                    </div>
                  )}

                  {feedback && (
                    <div
                      className={`rounded-xl border p-4 space-y-2 text-xs ${
                        feedback.mastered
                          ? "border-emerald-500/35 bg-emerald-500/10"
                          : "border-amber-500/35 bg-amber-500/10"
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2 font-bold">
                        <span>
                          {feedback.mastered ? "✅ Concept Mastered" : "🔍 Needs Deeper Reflection"}
                        </span>
                        <span className="opacity-75 font-mono">
                          Mode: {feedback.mode}
                        </span>
                      </div>
                      <p>{feedback.understandingSummary}</p>
                      {feedback.misconceptionsFound.length > 0 && (
                        <ul className="list-disc pl-4 space-y-1 text-rose-600 dark:text-rose-300">
                          {feedback.misconceptionsFound.map((m, i) => (
                            <li key={i}>{m}</li>
                          ))}
                        </ul>
                      )}
                      {!feedback.mastered && feedback.nextReflectionHint && (
                        <p className="font-semibold">
                          Reflection Hint: {feedback.nextReflectionHint}
                        </p>
                      )}
                    </div>
                  )}
                </div>
              )}

              {/* Model Explanation revealed once understood */}
              {isUnderstood && (
                <div
                  className="rounded-xl border p-3.5 text-xs space-y-1"
                  style={{
                    backgroundColor: "var(--bg-elevated)",
                    borderColor: "var(--border-subtle)",
                  }}
                >
                  <div className="font-bold text-emerald-500 flex items-center gap-1.5">
                    <Sparkles className="h-3.5 w-3.5" /> Core Mental Model
                  </div>
                  <p style={{ color: "var(--text-muted)" }}>{q.modelExplanation}</p>
                </div>
              )}
            </section>
          );
        })}
      </div>

      {/* Completion Banner */}
      {alreadyMastered && (
        <div className="rounded-2xl border border-emerald-500/40 bg-emerald-500/10 p-6 flex flex-wrap items-center justify-between gap-4">
          <div className="space-y-1">
            <h3 className="text-lg font-bold text-emerald-600 dark:text-emerald-400">
              {tierMeta.name} Tier Mastery Unlocked!
            </h3>
            <p className="text-xs" style={{ color: "var(--text-muted)" }}>
              You&apos;ve demonstrated genuine conceptual understanding across all {test.questions.length}{" "}
              scenarios.
            </p>
          </div>
          <Link
            href="/tracks"
            className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-700"
          >
            Explore Next Tier <ArrowLeft className="h-3.5 w-3.5 rotate-180" />
          </Link>
        </div>
      )}
    </div>
  );
}
