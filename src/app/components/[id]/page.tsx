"use client";

import React from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { AlertTriangle, ArrowLeft, Cpu, Play } from "lucide-react";
import { getComponentByType } from "@/lib/components/catalog";
import { PartPreview } from "@/components/workbench/WokwiPartRenderer";

export default function ComponentDetailPage() {
  const params = useParams<{ id: string }>();
  const rawId = decodeURIComponent(params?.id ?? "");
  const item = getComponentByType(rawId);

  if (!item) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 text-center space-y-4">
        <h1 className="text-2xl font-bold">Component Not Found</h1>
        <p className="text-sm" style={{ color: "var(--text-muted)" }}>
          Could not find component <code>{rawId}</code> in the catalog.
        </p>
        <Link
          href="/components"
          className="inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold text-white"
          style={{ backgroundColor: "var(--accent-teal)" }}
        >
          <ArrowLeft className="h-4 w-4" /> Back to Encyclopedia
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 space-y-8">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="space-y-2">
          <Link
            href="/components"
            className="inline-flex items-center gap-1.5 text-xs font-semibold hover:underline"
            style={{ color: "var(--accent-teal)" }}
          >
            <ArrowLeft className="h-3.5 w-3.5" /> Component Encyclopedia
          </Link>
          <div className="flex items-center gap-2.5">
            <h1 className="text-3xl font-extrabold tracking-tight">{item.name}</h1>
            <span
              className="rounded-full border px-2.5 py-0.5 text-xs font-semibold"
              style={{
                backgroundColor: "var(--bg-surface)",
                borderColor: "var(--border-subtle)",
              }}
            >
              {item.category}
            </span>
          </div>
          <p className="text-sm max-w-2xl" style={{ color: "var(--text-muted)" }}>
            {item.summary}
          </p>
        </div>

        <Link
          href={`/playground?part=${encodeURIComponent(item.type)}`}
          className="inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:opacity-90"
          style={{ backgroundColor: "var(--accent-teal)" }}
        >
          <Play className="h-4 w-4" /> Open in Playground
        </Link>
      </div>

      {/* Preview + How It Works */}
      <div className="grid gap-6 md:grid-cols-12 items-start">
        <div
          className="md:col-span-5 rounded-2xl border p-6 flex flex-col items-center justify-center gap-3 min-h-[220px]"
          style={{
            backgroundColor: "var(--bg-surface)",
            borderColor: "var(--border-subtle)",
          }}
        >
          <PartPreview type={item.type} attrs={item.defaultAttrs} />
          <span className="text-xs font-mono" style={{ color: "var(--text-muted)" }}>
            {item.type}
          </span>
        </div>

        <div
          className="md:col-span-7 rounded-2xl border p-6 space-y-4"
          style={{
            backgroundColor: "var(--bg-surface)",
            borderColor: "var(--border-subtle)",
          }}
        >
          <h2 className="text-lg font-bold flex items-center gap-2">
            <Cpu className="h-5 w-5 text-[#00979d]" /> How It Works
          </h2>
          <p className="text-sm leading-relaxed" style={{ color: "var(--text-muted)" }}>
            {item.howItWorks}
          </p>

          <div className="space-y-2 pt-2">
            <h3 className="text-sm font-bold text-amber-500 flex items-center gap-1.5">
              <AlertTriangle className="h-4 w-4" /> Common Mistakes to Avoid
            </h3>
            <ul className="list-disc pl-5 space-y-1 text-xs" style={{ color: "var(--text-muted)" }}>
              {item.commonMistakes.map((m, i) => (
                <li key={i}>{m}</li>
              ))}
            </ul>
          </div>
        </div>
      </div>

      {/* Pinout Table */}
      <section
        className="rounded-2xl border overflow-hidden"
        style={{
          backgroundColor: "var(--bg-surface)",
          borderColor: "var(--border-subtle)",
        }}
      >
        <div
          className="border-b px-5 py-3.5 font-bold text-sm"
          style={{
            backgroundColor: "var(--bg-elevated)",
            borderColor: "var(--border-subtle)",
          }}
        >
          Pinout Reference ({item.pins.length} pins)
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b" style={{ borderColor: "var(--border-subtle)" }}>
                <th className="px-5 py-3 font-bold">Pin</th>
                <th className="px-5 py-3 font-bold">Role</th>
                <th className="px-5 py-3 font-bold">Description</th>
              </tr>
            </thead>
            <tbody>
              {item.pins.map((p) => (
                <tr
                  key={p.name}
                  className="border-b last:border-b-0"
                  style={{ borderColor: "var(--border-subtle)" }}
                >
                  <td className="px-5 py-2.5 font-mono font-bold text-[#00979d] dark:text-[#14b8a6]">
                    {p.name}
                  </td>
                  <td className="px-5 py-2.5">
                    <span
                      className="rounded px-2 py-0.5 text-[11px] font-semibold uppercase"
                      style={{ backgroundColor: "var(--bg-elevated)" }}
                    >
                      {p.role}
                    </span>
                  </td>
                  <td className="px-5 py-2.5" style={{ color: "var(--text-muted)" }}>
                    {p.description ?? "—"}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Starter Sketch */}
      <section
        className="rounded-2xl border overflow-hidden"
        style={{
          backgroundColor: "var(--bg-surface)",
          borderColor: "var(--border-subtle)",
        }}
      >
        <div
          className="border-b px-5 py-3.5 font-bold text-sm"
          style={{
            backgroundColor: "var(--bg-elevated)",
            borderColor: "var(--border-subtle)",
          }}
        >
          Starter Arduino Sketch
        </div>
        <pre className="overflow-x-auto p-5 text-xs font-mono bg-[#0f172a] text-slate-100 leading-relaxed">
          <code>{item.starterCode}</code>
        </pre>
      </section>
    </div>
  );
}
