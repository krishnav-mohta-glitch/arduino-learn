"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Compass,
  Cpu,
  Flame,
  Grid,
  Layers,
  Play,
  Pause,
  ShieldCheck,
  Sparkles,
  Trophy,
  Zap,
} from "lucide-react";
import { useProgress } from "@/lib/progress/store";
import { PROJECTS, TIER_META } from "@/data/curriculum/projects";
import type { TierId } from "@/types/arduino";

const TIER_ORDER: TierId[] = [
  "beginner",
  "amateur",
  "average",
  "pro",
  "elite",
  "master",
];

const TIER_BADGE_CLASSES: Record<string, string> = {
  emerald: "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border-emerald-500/30",
  sky: "bg-sky-500/15 text-sky-600 dark:text-sky-400 border-sky-500/30",
  violet: "bg-violet-500/15 text-violet-600 dark:text-violet-400 border-violet-500/30",
  amber: "bg-amber-500/15 text-amber-600 dark:text-amber-400 border-amber-500/30",
  rose: "bg-rose-500/15 text-rose-600 dark:text-rose-400 border-rose-500/30",
  indigo: "bg-indigo-500/15 text-indigo-600 dark:text-indigo-400 border-indigo-500/30",
};

export default function HomePage() {
  const { progress, currentRank, nextRank } = useProgress();
  const [blinkRunning, setBlinkRunning] = useState(true);
  const [blinkDelayMs, setBlinkDelayMs] = useState(500);
  const [ledOn, setLedOn] = useState(true);

  useEffect(() => {
    if (!blinkRunning) return;
    const id = window.setInterval(() => {
      setLedOn((prev) => !prev);
    }, blinkDelayMs);
    return () => window.clearInterval(id);
  }, [blinkRunning, blinkDelayMs]);

  const rankProgressPct = useMemo(() => {
    if (!nextRank) return 100;
    const span = Math.max(1, nextRank.minXp - currentRank.minXp);
    return Math.min(100, Math.max(0, Math.round(((progress.xp - currentRank.minXp) / span) * 100)));
  }, [progress.xp, currentRank, nextRank]);

  const totalProjects = PROJECTS.length;
  const completedCount = progress.completedProjects.length;

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:py-12 space-y-12">
      {/* Hero + Interactive Blink Preview */}
      <section className="grid gap-8 lg:grid-cols-12 items-center">
        <div className="lg:col-span-7 space-y-6">
          <div
            className="inline-flex items-center gap-2 rounded-full border px-3.5 py-1.5 text-xs font-semibold"
            style={{
              backgroundColor: "var(--bg-surface)",
              borderColor: "var(--border-subtle)",
              color: "var(--accent-teal)",
            }}
          >
            <Sparkles className="h-3.5 w-3.5" />
            <span>Zero Experience Needed • Real C++ &amp; Interactive Circuits</span>
          </div>

          <h1 className="text-4xl font-extrabold tracking-tight sm:text-5xl leading-tight">
            Learn Arduino from{" "}
            <span style={{ color: "var(--accent-teal)" }}>First Spark</span> to{" "}
            <span className="text-amber-500">Embedded Master</span>.
          </h1>

          <p className="text-base sm:text-lg max-w-2xl" style={{ color: "var(--text-muted)" }}>
            Wire circuits on an interactive breadboard, write real Arduino C++, inspect live
            voltages &amp; pin states, and prove true mental-model mastery across 6 progressive tiers.
          </p>

          <div className="flex flex-wrap gap-3">
            <Link
              href="/start-here"
              className="inline-flex items-center gap-2 rounded-xl px-5 py-3 text-sm font-semibold text-white shadow-sm transition-transform hover:-translate-y-0.5"
              style={{ backgroundColor: "var(--accent-teal)" }}
            >
              <Compass className="h-4 w-4" />
              <span>Start From Zero</span>
              <ArrowRight className="h-4 w-4" />
            </Link>

            <Link
              href="/playground"
              className="inline-flex items-center gap-2 rounded-xl border px-5 py-3 text-sm font-semibold transition-colors hover:bg-black/5 dark:hover:bg-white/5"
              style={{
                backgroundColor: "var(--bg-surface)",
                borderColor: "var(--border-subtle)",
              }}
            >
              <Play className="h-4 w-4 text-[#00979d] dark:text-[#14b8a6]" />
              <span>Open Playground</span>
            </Link>

            <Link
              href="/tracks"
              className="inline-flex items-center gap-2 rounded-xl border px-5 py-3 text-sm font-semibold transition-colors hover:bg-black/5 dark:hover:bg-white/5"
              style={{
                backgroundColor: "var(--bg-surface)",
                borderColor: "var(--border-subtle)",
              }}
            >
              <Layers className="h-4 w-4 text-amber-500" />
              <span>Explore 6-Tier Tracks</span>
            </Link>
          </div>
        </div>

        {/* Interactive Blink Preview Card */}
        <div
          className="lg:col-span-5 rounded-2xl border p-5 shadow-sm space-y-4"
          style={{
            backgroundColor: "var(--bg-surface)",
            borderColor: "var(--border-subtle)",
          }}
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Cpu className="h-5 w-5" style={{ color: "var(--accent-teal)" }} />
              <h2 className="font-bold text-sm">Live Blink Preview (Pin 13)</h2>
            </div>
            <button
              type="button"
              onClick={() => setBlinkRunning((r) => !r)}
              className="inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs font-semibold transition-colors hover:bg-black/5 dark:hover:bg-white/5"
              style={{ borderColor: "var(--border-subtle)" }}
            >
              {blinkRunning ? (
                <>
                  <Pause className="h-3.5 w-3.5" /> Pause
                </>
              ) : (
                <>
                  <Play className="h-3.5 w-3.5" /> Run
                </>
              )}
            </button>
          </div>

          {/* Mini Uno Board Visual */}
          <div
            className="relative flex items-center justify-between rounded-xl border p-4"
            style={{
              backgroundColor: "var(--bg-elevated)",
              borderColor: "var(--border-subtle)",
            }}
          >
            <div className="flex items-center gap-3">
              <div className="flex h-14 w-20 flex-col items-center justify-center rounded-lg bg-[#006e73] text-white shadow-inner border border-white/20">
                <span className="text-[10px] font-bold tracking-wider uppercase opacity-80">
                  UNO R3
                </span>
                <span className="text-xs font-mono font-bold">PIN 13</span>
              </div>
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span
                    className={`h-4 w-4 rounded-full transition-all duration-150 ${
                      ledOn
                        ? "bg-amber-400 shadow-[0_0_16px_4px_rgba(251,191,36,0.75)]"
                        : "bg-slate-400/40 dark:bg-slate-600"
                    }`}
                  />
                  <span className="text-xs font-mono font-semibold">
                    L LED: {ledOn ? "HIGH (5.0V)" : "LOW (0.0V)"}
                  </span>
                </div>
                <p className="text-xs" style={{ color: "var(--text-muted)" }}>
                  Toggling every {blinkDelayMs} ms
                </p>
              </div>
            </div>
          </div>

          {/* Code Snippet */}
          <pre
            className="overflow-x-auto rounded-xl p-3 text-xs font-mono leading-relaxed"
            style={{
              backgroundColor: "#0f172a",
              color: "#e2e8f0",
            }}
          >
            <code>{`void setup() {
  pinMode(13, OUTPUT);
}
void loop() {
  digitalWrite(13, ${ledOn ? "HIGH" : "LOW"}); // ${ledOn ? "5V ON" : "0V OFF"}
  delay(${blinkDelayMs});
}`}</code>
          </pre>

          {/* Speed Slider */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-xs">
              <span className="font-medium" style={{ color: "var(--text-muted)" }}>
                Blink Interval (delay)
              </span>
              <span className="font-mono font-semibold">{blinkDelayMs} ms</span>
            </div>
            <input
              type="range"
              min={150}
              max={1500}
              step={50}
              value={blinkDelayMs}
              onChange={(e) => setBlinkDelayMs(Number(e.target.value))}
              className="w-full accent-[#00979d]"
              aria-label="Blink interval in milliseconds"
            />
          </div>
        </div>
      </section>

      {/* XP / Streak / Rank Progress Card */}
      <section
        className="rounded-2xl border p-6 shadow-sm"
        style={{
          backgroundColor: "var(--bg-surface)",
          borderColor: "var(--border-subtle)",
        }}
      >
        <div className="grid gap-6 md:grid-cols-4 items-center">
          <div className="flex items-center gap-3">
            <div
              className="flex h-12 w-12 items-center justify-center rounded-2xl text-2xl"
              style={{ backgroundColor: "var(--bg-elevated)" }}
            >
              {currentRank.badge}
            </div>
            <div>
              <div className="text-xs font-medium" style={{ color: "var(--text-muted)" }}>
                Current Rank
              </div>
              <div className="text-lg font-bold">{currentRank.name}</div>
            </div>
          </div>

          <div className="space-y-1.5 md:col-span-2">
            <div className="flex items-center justify-between text-xs font-semibold">
              <span className="flex items-center gap-1 text-[#00979d] dark:text-[#14b8a6]">
                <Zap className="h-3.5 w-3.5" /> {progress.xp} XP Earned
              </span>
              <span style={{ color: "var(--text-muted)" }}>
                {nextRank
                  ? `${nextRank.minXp - progress.xp} XP to ${nextRank.name}`
                  : "Max Rank Achieved!"}
              </span>
            </div>
            <div className="h-2.5 w-full overflow-hidden rounded-full bg-black/10 dark:bg-white/10">
              <div
                className="h-full rounded-full transition-all duration-500"
                style={{
                  width: `${rankProgressPct}%`,
                  backgroundColor: currentRank.color,
                }}
              />
            </div>
          </div>

          <div className="flex items-center justify-between md:justify-end gap-6">
            <div className="text-center">
              <div className="flex items-center justify-center gap-1 text-amber-500 font-bold text-lg">
                <Flame className="h-4 w-4" /> {progress.streakDays}d
              </div>
              <div className="text-xs" style={{ color: "var(--text-muted)" }}>
                Streak
              </div>
            </div>
            <div className="text-center">
              <div className="flex items-center justify-center gap-1 font-bold text-lg">
                <CheckCircle2 className="h-4 w-4 text-emerald-500" />
                {completedCount}/{totalProjects}
              </div>
              <div className="text-xs" style={{ color: "var(--text-muted)" }}>
                Projects
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 6-Tier Skill Tree Path Cards */}
      <section className="space-y-5">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 className="text-2xl font-bold tracking-tight">6-Tier Skill Tree</h2>
            <p className="text-sm" style={{ color: "var(--text-muted)" }}>
              Progress from your first Pin 13 blink to full-stack multi-sensor embedded systems.
            </p>
          </div>
          <Link
            href="/tracks"
            className="text-sm font-semibold text-[#00979d] dark:text-[#14b8a6] hover:underline inline-flex items-center gap-1"
          >
            View All 22 Projects <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {TIER_ORDER.map((tierId, idx) => {
            const meta = TIER_META[tierId];
            const tierProjects = PROJECTS.filter((p) => p.tier === tierId);
            const doneInTier = tierProjects.filter((p) =>
              progress.completedProjects.includes(`${p.tier}/${p.slug}`)
            ).length;
            const mastered = progress.masteredTests.includes(tierId);
            const badgeClass = TIER_BADGE_CLASSES[meta.badgeColor] ?? TIER_BADGE_CLASSES.emerald;

            return (
              <Link
                key={tierId}
                href={`/tracks/${tierId}`}
                className="group rounded-2xl border p-5 transition-all hover:-translate-y-0.5 hover:shadow-md flex flex-col justify-between gap-4"
                style={{
                  backgroundColor: "var(--bg-surface)",
                  borderColor: "var(--border-subtle)",
                }}
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-semibold ${badgeClass}`}
                    >
                      Tier {idx + 1} • {meta.name}
                    </span>
                    {mastered && (
                      <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-500">
                        <ShieldCheck className="h-3.5 w-3.5" /> Mastered
                      </span>
                    )}
                  </div>

                  <div>
                    <h3 className="font-bold text-base group-hover:text-[#00979d] dark:group-hover:text-[#14b8a6] transition-colors">
                      {meta.tagline}
                    </h3>
                    <p className="mt-1 text-xs line-clamp-2" style={{ color: "var(--text-muted)" }}>
                      {meta.description}
                    </p>
                  </div>
                </div>

                <div className="space-y-2">
                  <div className="flex items-center justify-between text-xs">
                    <span style={{ color: "var(--text-muted)" }}>
                      {doneInTier} / {tierProjects.length} projects
                    </span>
                    <span className="font-semibold text-[#00979d] dark:text-[#14b8a6] inline-flex items-center gap-1">
                      Open <ArrowRight className="h-3.5 w-3.5" />
                    </span>
                  </div>
                  <div className="h-1.5 w-full overflow-hidden rounded-full bg-black/10 dark:bg-white/10">
                    <div
                      className="h-full rounded-full bg-[#00979d] dark:bg-[#14b8a6] transition-all"
                      style={{
                        width: `${
                          tierProjects.length > 0
                            ? Math.round((doneInTier / tierProjects.length) * 100)
                            : 0
                        }%`,
                      }}
                    />
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Quick Feature Overview */}
      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          {
            href: "/start-here",
            icon: Compass,
            title: "Start Here Orientation",
            desc: "Water-analogy Ohm's Law, clickable breadboard rails, and Uno pin anatomy.",
          },
          {
            href: "/learn",
            icon: BookOpen,
            title: "Coding & Circuit Academy",
            desc: "10 live C++ modules, 8 circuit safety lessons, and a searchable reference.",
          },
          {
            href: "/components",
            icon: Grid,
            title: "Component Encyclopedia",
            desc: "50+ parts with live previews, pinout tables, and common wiring mistakes.",
          },
          {
            href: "/challenges",
            icon: Trophy,
            title: "Daily Debug Arena",
            desc: "Fix broken circuits & buggy sketches under realistic diagnostic checks.",
          },
        ].map((card) => {
          const Icon = card.icon;
          return (
            <Link
              key={card.href}
              href={card.href}
              className="rounded-2xl border p-5 transition-colors hover:border-[#00979d]/60"
              style={{
                backgroundColor: "var(--bg-surface)",
                borderColor: "var(--border-subtle)",
              }}
            >
              <Icon className="h-6 w-6 mb-3" style={{ color: "var(--accent-teal)" }} />
              <h3 className="font-bold text-sm mb-1">{card.title}</h3>
              <p className="text-xs leading-relaxed" style={{ color: "var(--text-muted)" }}>
                {card.desc}
              </p>
            </Link>
          );
        })}
      </section>
    </div>
  );
}
