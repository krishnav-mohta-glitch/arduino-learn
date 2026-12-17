"use client";

import React from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  ClipboardCheck,
  ShieldCheck,
} from "lucide-react";
import { getProjectsByTier, TIER_META } from "@/data/curriculum/projects";
import { useProgress } from "@/lib/progress/store";
import type { TierId } from "@/types/arduino";

const VALID_TIERS: TierId[] = [
  "beginner",
  "amateur",
  "average",
  "pro",
  "elite",
  "master",
];

export default function TierDetailPage() {
  const params = useParams<{ tier: string }>();
  const tierRaw = params?.tier ?? "beginner";
  const tier = (VALID_TIERS.includes(tierRaw as TierId) ? tierRaw : "beginner") as TierId;

  const meta = TIER_META[tier];
  const projects = getProjectsByTier(tier).sort((a, b) => a.order - b.order);
  const { progress } = useProgress();
  const mastered = progress.masteredTests.includes(tier);

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 space-y-8">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="space-y-2">
          <Link
            href="/tracks"
            className="inline-flex items-center gap-1.5 text-xs font-semibold hover:underline"
            style={{ color: "var(--accent-teal)" }}
          >
            <ArrowLeft className="h-3.5 w-3.5" /> All 6 Tracks
          </Link>
          <div className="flex items-center gap-2.5">
            <h1 className="text-3xl font-extrabold tracking-tight">{meta.name} Track</h1>
            {mastered && (
              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 px-3 py-1 text-xs font-bold text-emerald-500">
                <ShieldCheck className="h-4 w-4" /> Tier Mastered
              </span>
            )}
          </div>
          <p className="text-sm max-w-2xl" style={{ color: "var(--text-muted)" }}>
            {meta.tagline} — {meta.description}
          </p>
        </div>

        <Link
          href={`/tests/${tier}`}
          className="inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:opacity-90"
          style={{ backgroundColor: "var(--accent-teal)" }}
        >
          <ClipboardCheck className="h-4 w-4" />
          {mastered ? "Review Understanding Test" : "Take Tier Understanding Test"}
        </Link>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        {projects.map((proj) => {
          const isDone = progress.completedProjects.includes(`${proj.tier}/${proj.slug}`);
          return (
            <Link
              key={proj.slug}
              href={`/projects/${proj.tier}/${proj.slug}`}
              className="group rounded-2xl border p-5 flex flex-col justify-between gap-4 transition-all hover:-translate-y-0.5 hover:shadow-md"
              style={{
                backgroundColor: "var(--bg-surface)",
                borderColor: "var(--border-subtle)",
              }}
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-mono font-bold text-[#00979d] dark:text-[#14b8a6]">
                    Project {proj.order} • +{proj.xp} XP • {proj.durationMin} min
                  </span>
                  {isDone ? (
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-500">
                      <CheckCircle2 className="h-4 w-4" /> Completed
                    </span>
                  ) : (
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                        proj.guidanceMode === "step-by-step"
                          ? "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400"
                          : "bg-amber-500/15 text-amber-600 dark:text-amber-400"
                      }`}
                    >
                      {proj.guidanceMode === "step-by-step"
                        ? "Step-by-Step Guided"
                        : "Diagnostic Checker"}
                    </span>
                  )}
                </div>

                <div>
                  <h2 className="text-lg font-bold group-hover:text-[#00979d] dark:group-hover:text-[#14b8a6] transition-colors">
                    {proj.title}
                  </h2>
                  <p className="mt-1 text-xs leading-relaxed" style={{ color: "var(--text-muted)" }}>
                    {proj.subtitle}
                  </p>
                </div>

                <div className="flex flex-wrap gap-1.5">
                  {proj.concepts.map((c) => (
                    <span
                      key={c}
                      className="rounded-md border px-2 py-0.5 text-[11px] font-mono"
                      style={{
                        backgroundColor: "var(--bg-elevated)",
                        borderColor: "var(--border-subtle)",
                      }}
                    >
                      {c}
                    </span>
                  ))}
                </div>
              </div>

              <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#00979d] dark:text-[#14b8a6]">
                Open Project Workspace <ArrowRight className="h-3.5 w-3.5" />
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
