"use client";

import React from "react";
import Link from "next/link";
import {
  Award,
  CheckCircle2,
  Flame,
  FolderCode,
  Settings,
  ShieldCheck,
  Trash2,
  Zap,
} from "lucide-react";
import { useProgress } from "@/lib/progress/store";
import { PROJECTS, TIER_META } from "@/data/curriculum/projects";
import { BADGES } from "@/data/curriculum/challenges";
import type { TierId } from "@/types/arduino";

const TIER_ORDER: TierId[] = [
  "beginner",
  "amateur",
  "average",
  "pro",
  "elite",
  "master",
];

export default function ProfilePage() {
  const { progress, currentRank, nextRank, deleteSketch } = useProgress();

  const rankPct = nextRank
    ? Math.min(
        100,
        Math.max(
          0,
          Math.round(
            ((progress.xp - currentRank.minXp) /
              Math.max(1, nextRank.minXp - currentRank.minXp)) *
              100
          )
        )
      )
    : 100;

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 space-y-8">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div
            className="flex h-16 w-16 items-center justify-center rounded-2xl text-3xl border"
            style={{
              backgroundColor: "var(--bg-surface)",
              borderColor: "var(--border-subtle)",
            }}
          >
            {currentRank.badge}
          </div>
          <div>
            <h1 className="text-2xl font-extrabold tracking-tight">
              Learner Portfolio • {currentRank.name}
            </h1>
            <p className="text-xs" style={{ color: "var(--text-muted)" }}>
              {nextRank
                ? `${progress.xp} / ${nextRank.minXp} XP to ${nextRank.name}`
                : `Max Rank Achieved • ${progress.xp} XP`}
            </p>
          </div>
        </div>

        <Link
          href="/settings"
          className="inline-flex items-center gap-2 rounded-xl border px-4 py-2 text-xs font-semibold hover:bg-black/5 dark:hover:bg-white/5"
          style={{
            backgroundColor: "var(--bg-surface)",
            borderColor: "var(--border-subtle)",
          }}
        >
          <Settings className="h-4 w-4" /> Settings &amp; Backup
        </Link>
      </div>

      {/* Stats Summary */}
      <div className="grid gap-4 sm:grid-cols-4">
        {[
          { label: "Total XP", value: `${progress.xp} XP`, icon: Zap, color: "text-[#00979d]" },
          { label: "Daily Streak", value: `${progress.streakDays} days`, icon: Flame, color: "text-amber-500" },
          {
            label: "Projects Passed",
            value: `${progress.completedProjects.length} / ${PROJECTS.length}`,
            icon: CheckCircle2,
            color: "text-emerald-500",
          },
          {
            label: "Tests Mastered",
            value: `${progress.masteredTests.length} / 6`,
            icon: ShieldCheck,
            color: "text-violet-500",
          },
        ].map((stat) => {
          const Icon = stat.icon;
          return (
            <div
              key={stat.label}
              className="rounded-2xl border p-4 space-y-1"
              style={{
                backgroundColor: "var(--bg-surface)",
                borderColor: "var(--border-subtle)",
              }}
            >
              <div className="flex items-center justify-between text-xs" style={{ color: "var(--text-muted)" }}>
                <span>{stat.label}</span>
                <Icon className={`h-4 w-4 ${stat.color}`} />
              </div>
              <div className="text-xl font-extrabold">{stat.value}</div>
            </div>
          );
        })}
      </div>

      {/* Rank Bar */}
      <div
        className="rounded-2xl border p-5 space-y-2"
        style={{
          backgroundColor: "var(--bg-surface)",
          borderColor: "var(--border-subtle)",
        }}
      >
        <div className="flex justify-between text-xs font-semibold">
          <span>Rank Progress: {currentRank.name}</span>
          <span>{rankPct}%</span>
        </div>
        <div className="h-2.5 w-full overflow-hidden rounded-full bg-black/10 dark:bg-white/10">
          <div
            className="h-full rounded-full transition-all"
            style={{ width: `${rankPct}%`, backgroundColor: currentRank.color }}
          />
        </div>
      </div>

      {/* Concept Mastery Matrix */}
      <section
        className="rounded-2xl border p-6 space-y-4"
        style={{
          backgroundColor: "var(--bg-surface)",
          borderColor: "var(--border-subtle)",
        }}
      >
        <h2 className="text-lg font-bold">Concept Mastery Matrix (6 Tiers)</h2>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {TIER_ORDER.map((tierId) => {
            const meta = TIER_META[tierId];
            const tierProjects = PROJECTS.filter((p) => p.tier === tierId);
            const done = tierProjects.filter((p) =>
              progress.completedProjects.includes(`${p.tier}/${p.slug}`)
            ).length;
            const mastered = progress.masteredTests.includes(tierId);

            return (
              <div
                key={tierId}
                className="rounded-xl border p-4 space-y-2"
                style={{
                  backgroundColor: "var(--bg-elevated)",
                  borderColor: "var(--border-subtle)",
                }}
              >
                <div className="flex items-center justify-between">
                  <Link href={`/tracks/${tierId}`} className="font-bold text-sm hover:underline">
                    {meta.name}
                  </Link>
                  {mastered ? (
                    <span className="text-xs font-bold text-emerald-500">Mastered</span>
                  ) : (
                    <Link
                      href={`/tests/${tierId}`}
                      className="text-xs font-semibold text-[#00979d] dark:text-[#14b8a6] hover:underline"
                    >
                      Take Test →
                    </Link>
                  )}
                </div>
                <div className="text-xs" style={{ color: "var(--text-muted)" }}>
                  {done} / {tierProjects.length} projects completed
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Saved Custom Sketches */}
      <section
        className="rounded-2xl border p-6 space-y-4"
        style={{
          backgroundColor: "var(--bg-surface)",
          borderColor: "var(--border-subtle)",
        }}
      >
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold flex items-center gap-2">
            <FolderCode className="h-5 w-5 text-[#00979d]" /> Saved Custom Sketches
          </h2>
          <Link
            href="/playground"
            className="text-xs font-semibold text-[#00979d] dark:text-[#14b8a6] hover:underline"
          >
            Open Playground →
          </Link>
        </div>

        {progress.savedSketches.length === 0 ? (
          <p className="text-xs" style={{ color: "var(--text-muted)" }}>
            No saved sketches yet. Build something in the Playground and click Save to store it here!
          </p>
        ) : (
          <div className="grid gap-3 sm:grid-cols-2">
            {progress.savedSketches.map((s) => (
              <div
                key={s.id}
                className="rounded-xl border p-4 flex items-center justify-between gap-3"
                style={{
                  backgroundColor: "var(--bg-elevated)",
                  borderColor: "var(--border-subtle)",
                }}
              >
                <div className="min-w-0">
                  <div className="font-bold text-sm truncate">{s.title}</div>
                  <div className="text-[11px]" style={{ color: "var(--text-muted)" }}>
                    Updated {new Date(s.updatedAt).toLocaleDateString()} • {s.diagram.parts.length} parts
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => deleteSketch(s.id)}
                  aria-label={`Delete ${s.title}`}
                  className="rounded-lg p-2 text-rose-500 hover:bg-rose-500/10"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Earned Badges */}
      <section
        className="rounded-2xl border p-6 space-y-4"
        style={{
          backgroundColor: "var(--bg-surface)",
          borderColor: "var(--border-subtle)",
        }}
      >
        <h2 className="text-lg font-bold flex items-center gap-2">
          <Award className="h-5 w-5 text-amber-500" /> Badges ({progress.badges.length})
        </h2>
        <div className="grid gap-3 sm:grid-cols-3">
          {BADGES.map((b) => {
            const earned = progress.badges.includes(b.id);
            return (
              <div
                key={b.id}
                className={`rounded-xl border p-3 text-xs space-y-1 ${
                  earned ? "border-emerald-500/40 bg-emerald-500/10" : "opacity-55"
                }`}
                style={earned ? undefined : { borderColor: "var(--border-subtle)" }}
              >
                <div className="font-bold flex items-center justify-between">
                  <span>{b.name}</span>
                  {earned && <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500" />}
                </div>
                <p style={{ color: "var(--text-muted)" }}>{b.description}</p>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
