"use client";

import React from "react";
import Link from "next/link";
import {
  ArrowRight,
  CheckCircle2,
  ClipboardCheck,
  Layers,
  ShieldCheck,
} from "lucide-react";
import { PROJECTS, TIER_META } from "@/data/curriculum/projects";
import { useProgress } from "@/lib/progress/store";
import type { TierId } from "@/types/arduino";

const TIER_ORDER: TierId[] = [
  "beginner",
  "amateur",
  "average",
  "pro",
  "elite",
  "master",
];

export default function TracksHubPage() {
  const { progress } = useProgress();

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 space-y-8">
      <div className="space-y-2 max-w-2xl">
        <div className="inline-flex items-center gap-2 rounded-full bg-[#00979d]/12 px-3 py-1 text-xs font-semibold text-[#00979d] dark:text-[#14b8a6]">
          <Layers className="h-3.5 w-3.5" /> 6-Tier Progressive Curriculum
        </div>
        <h1 className="text-3xl font-extrabold tracking-tight">
          Project Tracks: Beginner to Master
        </h1>
        <p className="text-sm" style={{ color: "var(--text-muted)" }}>
          22 hands-on builds across 6 tiers. Beginner projects include step-by-step guidance;
          Amateur through Master challenge you with live diagnostic checkers and end-of-tier
          Understanding Tests.
        </p>
      </div>

      <div className="space-y-5">
        {TIER_ORDER.map((tierId, idx) => {
          const meta = TIER_META[tierId];
          const tierProjects = PROJECTS.filter((p) => p.tier === tierId).sort(
            (a, b) => a.order - b.order
          );
          const doneCount = tierProjects.filter((p) =>
            progress.completedProjects.includes(`${p.tier}/${p.slug}`)
          ).length;
          const mastered = progress.masteredTests.includes(tierId);

          return (
            <section
              key={tierId}
              className="rounded-2xl border p-6 space-y-4"
              style={{
                backgroundColor: "var(--bg-surface)",
                borderColor: "var(--border-subtle)",
              }}
            >
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="rounded-full bg-[#00979d]/12 px-2.5 py-0.5 text-xs font-bold text-[#00979d] dark:text-[#14b8a6]">
                      Tier {idx + 1} • {meta.name}
                    </span>
                    <span className="text-xs font-semibold" style={{ color: "var(--text-muted)" }}>
                      {doneCount}/{tierProjects.length} Completed
                    </span>
                    {mastered && (
                      <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-500">
                        <ShieldCheck className="h-4 w-4" /> Understanding Mastered
                      </span>
                    )}
                  </div>
                  <h2 className="text-xl font-bold">{meta.tagline}</h2>
                  <p className="text-xs max-w-2xl" style={{ color: "var(--text-muted)" }}>
                    {meta.description}
                  </p>
                </div>

                <div className="flex flex-wrap gap-2">
                  <Link
                    href={`/tracks/${tierId}`}
                    className="inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-semibold hover:bg-black/5 dark:hover:bg-white/5"
                    style={{ borderColor: "var(--border-subtle)" }}
                  >
                    View Tier <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                  <Link
                    href={`/tests/${tierId}`}
                    className="inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold text-white hover:opacity-90"
                    style={{ backgroundColor: "var(--accent-teal)" }}
                  >
                    <ClipboardCheck className="h-3.5 w-3.5" />
                    {mastered ? "Review Test" : "Understanding Test"}
                  </Link>
                </div>
              </div>

              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {tierProjects.map((proj) => {
                  const isDone = progress.completedProjects.includes(`${proj.tier}/${proj.slug}`);
                  return (
                    <Link
                      key={proj.slug}
                      href={`/projects/${proj.tier}/${proj.slug}`}
                      className="rounded-xl border p-4 transition-colors hover:border-[#00979d]/60 flex flex-col justify-between gap-3"
                      style={{
                        backgroundColor: "var(--bg-elevated)",
                        borderColor: "var(--border-subtle)",
                      }}
                    >
                      <div className="space-y-1">
                        <div className="flex items-center justify-between gap-2 text-xs">
                          <span className="font-mono font-semibold" style={{ color: "var(--text-muted)" }}>
                            #{proj.order} • {proj.durationMin}m • +{proj.xp} XP
                          </span>
                          {isDone && <CheckCircle2 className="h-4 w-4 text-emerald-500" />}
                        </div>
                        <h3 className="font-bold text-sm">{proj.title}</h3>
                        <p className="text-xs line-clamp-2" style={{ color: "var(--text-muted)" }}>
                          {proj.subtitle}
                        </p>
                      </div>
                      <div className="flex items-center justify-between text-[11px]">
                        <span
                          className={`rounded px-2 py-0.5 font-semibold ${
                            proj.guidanceMode === "step-by-step"
                              ? "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400"
                              : "bg-amber-500/15 text-amber-600 dark:text-amber-400"
                          }`}
                        >
                          {proj.guidanceMode === "step-by-step"
                            ? "Step-by-Step"
                            : "Diagnostic Checker"}
                        </span>
                        <span className="font-semibold text-[#00979d] dark:text-[#14b8a6]">
                          Build →
                        </span>
                      </div>
                    </Link>
                  );
                })}
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
}
