"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  ClipboardCheck,
  Sparkles,
} from "lucide-react";
import { WorkbenchSplitPane } from "@/components/workbench/WorkbenchSplitPane";
import { getProject, getProjectsByTier, TIER_META } from "@/data/curriculum/projects";
import { useProgress } from "@/lib/progress/store";
import type { TierId } from "@/types/arduino";

export default function ProjectWorkspacePage() {
  const params = useParams<{ tier: string; slug: string }>();
  const tier = (params?.tier ?? "beginner") as TierId;
  const slug = params?.slug ?? "";

  const project = getProject(tier, slug);
  const { progress, completeProject } = useProgress();
  const [justPassed, setJustPassed] = useState(false);

  const nextProject = useMemo(() => {
    if (!project) return null;
    const tierList = getProjectsByTier(project.tier).sort((a, b) => a.order - b.order);
    const idx = tierList.findIndex((p) => p.slug === project.slug);
    return idx >= 0 && idx < tierList.length - 1 ? tierList[idx + 1] : null;
  }, [project]);

  if (!project) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 text-center space-y-4">
        <h1 className="text-2xl font-bold">Project Not Found</h1>
        <p className="text-sm" style={{ color: "var(--text-muted)" }}>
          We couldn&apos;t find a project matching <code>{tier}/{slug}</code>.
        </p>
        <Link
          href="/tracks"
          className="inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold text-white"
          style={{ backgroundColor: "var(--accent-teal)" }}
        >
          <ArrowLeft className="h-4 w-4" /> Back to 6-Tier Tracks
        </Link>
      </div>
    );
  }

  const tierMeta = TIER_META[project.tier];
  const isCompleted =
    justPassed || progress.completedProjects.includes(`${project.tier}/${project.slug}`);

  return (
    <div className="mx-auto max-w-[1600px] px-4 py-4 sm:px-6 space-y-3">
      {/* Top Breadcrumb & Completion Bar */}
      <div
        className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border px-4 py-3"
        style={{
          backgroundColor: "var(--bg-surface)",
          borderColor: "var(--border-subtle)",
        }}
      >
        <div className="flex flex-wrap items-center gap-3">
          <Link
            href={`/tracks/${project.tier}`}
            className="inline-flex items-center gap-1.5 text-xs font-semibold hover:underline"
            style={{ color: "var(--accent-teal)" }}
          >
            <ArrowLeft className="h-3.5 w-3.5" /> {tierMeta?.name ?? project.tier}
          </Link>
          <span className="opacity-30">/</span>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-base font-bold leading-tight">{project.title}</h1>
              <span className="rounded-full bg-[#00979d]/12 px-2 py-0.5 text-[11px] font-semibold text-[#00979d] dark:text-[#14b8a6]">
                +{project.xp} XP
              </span>
              {isCompleted && (
                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-[11px] font-bold text-emerald-500">
                  <CheckCircle2 className="h-3.5 w-3.5" /> Passed
                </span>
              )}
            </div>
            <p className="text-xs" style={{ color: "var(--text-muted)" }}>
              {project.subtitle}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {nextProject ? (
            <Link
              href={`/projects/${nextProject.tier}/${nextProject.slug}`}
              className="inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-semibold hover:bg-black/5 dark:hover:bg-white/5"
              style={{ borderColor: "var(--border-subtle)" }}
            >
              Next: {nextProject.title} <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          ) : (
            <Link
              href={`/tests/${project.tier}`}
              className="inline-flex items-center gap-1.5 rounded-xl px-3.5 py-1.5 text-xs font-semibold text-white hover:opacity-90"
              style={{ backgroundColor: "var(--accent-teal)" }}
            >
              <ClipboardCheck className="h-3.5 w-3.5" /> Take {tierMeta?.name} Understanding Test
            </Link>
          )}
        </div>
      </div>

      {justPassed && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-emerald-500/40 bg-emerald-500/10 px-4 py-3 text-xs text-emerald-700 dark:text-emerald-300">
          <div className="flex items-center gap-2 font-semibold">
            <Sparkles className="h-4 w-4 shrink-0" />
            <span>
              Awesome build! All diagnostic checks passed and +{project.xp} XP was awarded.
            </span>
          </div>
          <div className="flex items-center gap-2">
            {nextProject ? (
              <Link
                href={`/projects/${nextProject.tier}/${nextProject.slug}`}
                className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-3 py-1.5 font-semibold text-white hover:bg-emerald-700"
              >
                Continue to {nextProject.title} <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            ) : (
              <Link
                href={`/tests/${project.tier}`}
                className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-3 py-1.5 font-semibold text-white hover:bg-emerald-700"
              >
                Prove Mastery in {tierMeta?.name} Test <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            )}
          </div>
        </div>
      )}

      <WorkbenchSplitPane
        key={`${project.tier}/${project.slug}`}
        initialCode={project.starterCode}
        initialDiagram={project.starterDiagram}
        project={project}
        title={project.title}
        subtitle={
          project.guidanceMode === "step-by-step"
            ? "Step-by-step guided project"
            : "Diagnostic-guided build"
        }
        heightClassName="h-[calc(100vh-13rem)] min-h-[620px]"
        onPassCheck={(res) => {
          if (res.passed) {
            setJustPassed(true);
            completeProject(project.tier, project.slug, project.xp);
          }
        }}
      />
    </div>
  );
}
