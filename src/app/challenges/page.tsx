"use client";

import React, { useMemo, useState } from "react";
import {
  Award,
  Bug,
  CheckCircle2,
  Clock,
  HelpCircle,
  Sparkles,
  Trophy,
} from "lucide-react";
import { BADGES, DAILY_CHALLENGES, RANKS } from "@/data/curriculum/challenges";
import { useProgress } from "@/lib/progress/store";
import { WorkbenchSplitPane } from "@/components/workbench/WorkbenchSplitPane";
import type { ProjectLesson } from "@/types/arduino";

export default function ChallengesPage() {
  const { progress, completeChallenge } = useProgress();
  const [selectedId, setSelectedId] = useState(DAILY_CHALLENGES[0].id);
  const [showHint, setShowHint] = useState(false);
  const [justSolved, setJustSolved] = useState(false);

  const challenge =
    DAILY_CHALLENGES.find((c) => c.id === selectedId) ?? DAILY_CHALLENGES[0];

  const syntheticProject: ProjectLesson = useMemo(
    () => ({
      slug: challenge.id,
      tier: "beginner",
      order: 1,
      title: challenge.title,
      subtitle: challenge.symptom,
      xp: challenge.xp,
      durationMin: challenge.timeLimitMin,
      concepts: [challenge.difficulty],
      guidanceMode: "diagnostic-checker",
      starterDiagram: challenge.brokenDiagram,
      starterCode: challenge.brokenCode,
      solutionDiagram: challenge.brokenDiagram,
      solutionCode: challenge.brokenCode,
      checks: challenge.checks,
    }),
    [challenge]
  );

  const isSolved =
    justSolved || progress.completedChallenges.includes(challenge.id);

  return (
    <div className="mx-auto max-w-[1600px] px-4 py-6 sm:px-6 space-y-8">
      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="space-y-1.5">
          <div className="inline-flex items-center gap-2 rounded-full bg-amber-500/15 px-3 py-1 text-xs font-semibold text-amber-600 dark:text-amber-400">
            <Bug className="h-3.5 w-3.5" /> Daily Debug Arena
          </div>
          <h1 className="text-3xl font-extrabold tracking-tight">
            Diagnose &amp; Fix Broken Circuits
          </h1>
          <p className="text-sm" style={{ color: "var(--text-muted)" }}>
            Each challenge gives you a real-world symptom, a broken circuit, and buggy firmware.
            Fix both and run the live checker to earn XP!
          </p>
        </div>

        <div className="text-xs font-semibold" style={{ color: "var(--text-muted)" }}>
          {progress.completedChallenges.length} / {DAILY_CHALLENGES.length} Challenges Solved
        </div>
      </div>

      {/* Challenge Selector */}
      <div className="flex flex-wrap gap-2">
        {DAILY_CHALLENGES.map((c) => {
          const solved = progress.completedChallenges.includes(c.id);
          const active = c.id === challenge.id;
          return (
            <button
              key={c.id}
              type="button"
              onClick={() => {
                setSelectedId(c.id);
                setShowHint(false);
                setJustSolved(false);
              }}
              className={`inline-flex items-center gap-2 rounded-xl border px-3.5 py-2 text-xs font-semibold transition-colors ${
                active
                  ? "border-[#00979d] bg-[#00979d]/12 text-[#00979d] dark:text-[#14b8a6]"
                  : "hover:bg-black/5 dark:hover:bg-white/5"
              }`}
              style={
                active
                  ? undefined
                  : {
                      backgroundColor: "var(--bg-surface)",
                      borderColor: "var(--border-subtle)",
                    }
              }
            >
              {solved && <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500" />}
              <span>{c.title}</span>
              <span className="opacity-70 font-mono">+{c.xp} XP</span>
            </button>
          );
        })}
      </div>

      {/* Active Challenge Symptom + Hint */}
      <div
        className="rounded-2xl border p-5 space-y-3"
        style={{
          backgroundColor: "var(--bg-surface)",
          borderColor: "var(--border-subtle)",
        }}
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <span className="rounded-lg bg-amber-500/15 px-2.5 py-1 text-xs font-bold text-amber-600 dark:text-amber-400">
              {challenge.difficulty}
            </span>
            <h2 className="text-lg font-bold">{challenge.title}</h2>
            <span className="inline-flex items-center gap-1 text-xs" style={{ color: "var(--text-muted)" }}>
              <Clock className="h-3.5 w-3.5" /> {challenge.timeLimitMin}m
            </span>
          </div>

          <div className="flex items-center gap-2">
            {isSolved && (
              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 px-3 py-1 text-xs font-bold text-emerald-500">
                <CheckCircle2 className="h-4 w-4" /> Solved (+{challenge.xp} XP)
              </span>
            )}
            <button
              type="button"
              onClick={() => setShowHint((h) => !h)}
              className="inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-semibold hover:bg-black/5 dark:hover:bg-white/5"
              style={{ borderColor: "var(--border-subtle)" }}
            >
              <HelpCircle className="h-3.5 w-3.5 text-amber-500" />
              {showHint ? "Hide Hint" : "Show Hint"}
            </button>
          </div>
        </div>

        <p className="text-sm">
          <strong>Symptom:</strong> {challenge.symptom}
        </p>

        {showHint && (
          <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 p-3 text-xs text-amber-700 dark:text-amber-300">
            <strong>Hint:</strong> {challenge.hint}
          </div>
        )}

        {isSolved && (
          <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-3 text-xs text-emerald-700 dark:text-emerald-300 flex items-start gap-2">
            <Sparkles className="h-4 w-4 shrink-0 mt-0.5" />
            <span>
              <strong>Why it works:</strong> {challenge.fixExplanation}
            </span>
          </div>
        )}
      </div>

      {/* Embedded Debug Workbench */}
      <WorkbenchSplitPane
        key={challenge.id}
        initialCode={challenge.brokenCode}
        initialDiagram={challenge.brokenDiagram}
        project={syntheticProject}
        title={`Debug: ${challenge.title}`}
        subtitle="Fix the wiring or code, then click Run"
        heightClassName="h-[580px]"
        onPassCheck={(res) => {
          if (res.passed) {
            setJustSolved(true);
            completeChallenge(challenge.id, challenge.xp);
          }
        }}
      />

      {/* Ranks & Badges Showcase */}
      <div className="grid gap-6 lg:grid-cols-2">
        <section
          className="rounded-2xl border p-6 space-y-4"
          style={{
            backgroundColor: "var(--bg-surface)",
            borderColor: "var(--border-subtle)",
          }}
        >
          <h3 className="text-lg font-bold flex items-center gap-2">
            <Trophy className="h-5 w-5 text-amber-500" /> Progression Ranks
          </h3>
          <div className="space-y-2.5">
            {RANKS.map((r) => {
              const unlocked = progress.xp >= r.minXp;
              return (
                <div
                  key={r.id}
                  className={`rounded-xl border p-3 flex items-center justify-between gap-3 ${
                    unlocked ? "border-emerald-500/35 bg-emerald-500/5" : "opacity-70"
                  }`}
                  style={unlocked ? undefined : { borderColor: "var(--border-subtle)" }}
                >
                  <div>
                    <div className="font-bold text-sm">{r.name}</div>
                    <div className="text-xs" style={{ color: "var(--text-muted)" }}>
                      {r.perks}
                    </div>
                  </div>
                  <span className="font-mono text-xs font-bold shrink-0">
                    {r.minXp} XP
                  </span>
                </div>
              );
            })}
          </div>
        </section>

        <section
          className="rounded-2xl border p-6 space-y-4"
          style={{
            backgroundColor: "var(--bg-surface)",
            borderColor: "var(--border-subtle)",
          }}
        >
          <h3 className="text-lg font-bold flex items-center gap-2">
            <Award className="h-5 w-5 text-[#00979d]" /> Achievement Badges
          </h3>
          <div className="grid gap-3 sm:grid-cols-2">
            {BADGES.map((b) => {
              const earned = progress.badges.includes(b.id);
              return (
                <div
                  key={b.id}
                  className={`rounded-xl border p-3 space-y-1 ${
                    earned ? "border-emerald-500/40 bg-emerald-500/10" : "opacity-65"
                  }`}
                  style={earned ? undefined : { borderColor: "var(--border-subtle)" }}
                >
                  <div className="flex items-center justify-between text-xs font-bold">
                    <span>{b.name}</span>
                    {earned && <CheckCircle2 className="h-4 w-4 text-emerald-500" />}
                  </div>
                  <p className="text-[11px]" style={{ color: "var(--text-muted)" }}>
                    {b.description}
                  </p>
                  <div className="text-[10px] font-mono opacity-80">{b.criteria}</div>
                </div>
              );
            })}
          </div>
        </section>
      </div>
    </div>
  );
}
