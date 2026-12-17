"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  CheckCircle2,
  Cpu,
  ShieldAlert,
  Sliders,
  ToggleLeft,
} from "lucide-react";
import { CIRCUIT_MODULES } from "@/data/curriculum/academy";
import { useProgress } from "@/lib/progress/store";

const DIGIT_COLORS = [
  { name: "Black", value: 0, hex: "#1e293b" },
  { name: "Brown", value: 1, hex: "#78350f" },
  { name: "Red", value: 2, hex: "#dc2626" },
  { name: "Orange", value: 3, hex: "#ea580c" },
  { name: "Yellow", value: 4, hex: "#eab308" },
  { name: "Green", value: 5, hex: "#16a34a" },
  { name: "Blue", value: 6, hex: "#2563eb" },
  { name: "Violet", value: 7, hex: "#7c3aed" },
  { name: "Grey", value: 8, hex: "#64748b" },
  { name: "White", value: 9, hex: "#f8fafc" },
];

const MULTIPLIERS = [
  { name: "Black (×1 Ω)", mult: 1, hex: "#1e293b" },
  { name: "Brown (×10 Ω)", mult: 10, hex: "#78350f" },
  { name: "Red (×100 Ω)", mult: 100, hex: "#dc2626" },
  { name: "Orange (×1 kΩ)", mult: 1000, hex: "#ea580c" },
  { name: "Yellow (×10 kΩ)", mult: 10000, hex: "#eab308" },
  { name: "Green (×100 kΩ)", mult: 100000, hex: "#16a34a" },
  { name: "Blue (×1 MΩ)", mult: 1000000, hex: "#2563eb" },
];

function formatOhms(ohms: number): string {
  if (ohms >= 1_000_000) return `${(ohms / 1_000_000).toFixed(2).replace(/\.00$/, "")} MΩ`;
  if (ohms >= 1_000) return `${(ohms / 1_000).toFixed(2).replace(/\.00$/, "")} kΩ`;
  return `${ohms} Ω`;
}

export default function CircuitAcademyPage() {
  const { progress, completeAcademy } = useProgress();
  const [selectedId, setSelectedId] = useState(CIRCUIT_MODULES[0].id);
  const currentModule =
    CIRCUIT_MODULES.find((m) => m.id === selectedId) ?? CIRCUIT_MODULES[0];

  // Resistor Color Code Calculator (default 220 Ω = Red, Red, Brown)
  const [band1, setBand1] = useState(2);
  const [band2, setBand2] = useState(2);
  const [multIdx, setMultIdx] = useState(1);

  const resistanceOhms = useMemo(
    () => (band1 * 10 + band2) * MULTIPLIERS[multIdx].mult,
    [band1, band2, multIdx]
  );

  // Pull-Up / Pull-Down Switch Demo
  const [wiringMode, setWiringMode] = useState<"floating" | "pulldown" | "pullup">("pullup");
  const [buttonPressed, setButtonPressed] = useState(false);

  const switchReading = useMemo(() => {
    if (wiringMode === "floating") {
      return buttonPressed
        ? { state: "HIGH (5V)", note: "Pressed connects to 5V, so it reads HIGH." }
        : {
            state: "FLOATING (0/1 jitter!)",
            note: "Not pressed = open antenna! Noise causes random HIGH/LOW flips.",
          };
    }
    if (wiringMode === "pulldown") {
      return buttonPressed
        ? { state: "HIGH (5V)", note: "Button connects Pin 2 to 5V -> reads HIGH." }
        : { state: "LOW (0V)", note: "10 kΩ pull-down resistor anchors Pin 2 safely to GND." };
    }
    // INPUT_PULLUP
    return buttonPressed
      ? { state: "LOW (0V)", note: "Button shorts Pin 2 to GND -> reads LOW (active-low!)." }
      : { state: "HIGH (5V)", note: "Internal ~30 kΩ pull-up holds Pin 2 at 5V when released." };
  }, [wiringMode, buttonPressed]);

  const isDone = progress.completedAcademyIds.includes(currentModule.id);

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 space-y-8">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="space-y-1">
          <Link
            href="/learn"
            className="inline-flex items-center gap-1.5 text-xs font-semibold hover:underline"
            style={{ color: "var(--accent-teal)" }}
          >
            <ArrowLeft className="h-3.5 w-3.5" /> Back to Academy
          </Link>
          <h1 className="text-2xl font-extrabold tracking-tight flex items-center gap-2">
            <Cpu className="h-6 w-6" style={{ color: "var(--accent-teal)" }} />
            Circuit Making Academy
          </h1>
        </div>
        <div className="text-xs font-semibold" style={{ color: "var(--text-muted)" }}>
          {CIRCUIT_MODULES.filter((m) => progress.completedAcademyIds.includes(m.id)).length} /{" "}
          {CIRCUIT_MODULES.length} Modules Completed
        </div>
      </div>

      {/* 8 Circuit Modules */}
      <div className="grid gap-6 lg:grid-cols-12 items-start">
        <aside
          className="lg:col-span-4 rounded-2xl border p-3 space-y-1.5"
          style={{
            backgroundColor: "var(--bg-surface)",
            borderColor: "var(--border-subtle)",
          }}
        >
          {CIRCUIT_MODULES.map((mod, idx) => {
            const done = progress.completedAcademyIds.includes(mod.id);
            const active = mod.id === currentModule.id;
            return (
              <button
                key={mod.id}
                type="button"
                onClick={() => setSelectedId(mod.id)}
                className={`w-full text-left rounded-xl px-3 py-2.5 transition-colors flex items-center justify-between gap-2 ${
                  active
                    ? "bg-[#00979d]/12 text-[#00979d] dark:text-[#14b8a6]"
                    : "hover:bg-black/5 dark:hover:bg-white/5"
                }`}
              >
                <div className="min-w-0">
                  <div className="text-[11px] font-semibold opacity-75">Lesson {idx + 1}</div>
                  <div className="text-sm font-bold truncate">{mod.title}</div>
                </div>
                {done && <CheckCircle2 className="h-4 w-4 text-emerald-500 shrink-0" />}
              </button>
            );
          })}
        </aside>

        <div
          className="lg:col-span-8 rounded-2xl border p-6 space-y-4"
          style={{
            backgroundColor: "var(--bg-surface)",
            borderColor: "var(--border-subtle)",
          }}
        >
          <div className="flex flex-wrap items-start justify-between gap-3">
            <h2 className="text-xl font-bold">{currentModule.title}</h2>
            <button
              type="button"
              onClick={() => completeAcademy(currentModule.id, 50)}
              disabled={isDone}
              className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold transition-colors ${
                isDone
                  ? "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 cursor-default"
                  : "text-white hover:opacity-90"
              }`}
              style={isDone ? undefined : { backgroundColor: "var(--accent-teal)" }}
            >
              <CheckCircle2 className="h-4 w-4" />
              {isDone ? "Completed (+50 XP)" : "Mark Module Complete (+50 XP)"}
            </button>
          </div>

          <p className="text-sm font-medium">{currentModule.summary}</p>
          <p className="text-sm leading-relaxed" style={{ color: "var(--text-muted)" }}>
            {currentModule.explanation}
          </p>

          <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 p-3.5 text-xs flex items-start gap-2 text-rose-700 dark:text-rose-300">
            <ShieldAlert className="h-4 w-4 shrink-0 mt-0.5" />
            <span>
              <strong>Safety Rule:</strong> {currentModule.safetyRule}
            </span>
          </div>

          <div
            className="rounded-xl border p-3.5 text-xs space-y-1"
            style={{
              backgroundColor: "var(--bg-elevated)",
              borderColor: "var(--border-subtle)",
            }}
          >
            <div className="font-bold text-[#00979d] dark:text-[#14b8a6]">Visual Mental Model</div>
            <p style={{ color: "var(--text-muted)" }}>{currentModule.visualTip}</p>
          </div>
        </div>
      </div>

      {/* Interactive Hardware Labs */}
      <div className="grid gap-6 lg:grid-cols-2">
        {/* Resistor Color Band Calculator */}
        <section
          className="rounded-2xl border p-6 space-y-5"
          style={{
            backgroundColor: "var(--bg-surface)",
            borderColor: "var(--border-subtle)",
          }}
        >
          <div className="flex items-center justify-between">
            <h3 className="font-bold text-base flex items-center gap-2">
              <Sliders className="h-4 w-4 text-[#00979d]" />
              Resistor Color Band Calculator
            </h3>
            <span className="font-mono text-lg font-extrabold text-[#00979d] dark:text-[#14b8a6]">
              {formatOhms(resistanceOhms)} ±5%
            </span>
          </div>

          {/* Visual Resistor SVG */}
          <div
            className="flex items-center justify-center rounded-xl border p-4"
            style={{
              backgroundColor: "var(--bg-elevated)",
              borderColor: "var(--border-subtle)",
            }}
          >
            <svg viewBox="0 0 320 70" className="w-full max-w-xs" role="img" aria-label="Resistor">
              <line x1="10" y1="35" x2="75" y2="35" stroke="#94a3b8" strokeWidth="5" />
              <line x1="245" y1="35" x2="310" y2="35" stroke="#94a3b8" strokeWidth="5" />
              <rect x="75" y="15" width="170" height="40" rx="14" fill="#e7cfa0" stroke="#b5945b" strokeWidth="2" />
              <rect x="100" y="15" width="14" height="40" fill={DIGIT_COLORS[band1].hex} />
              <rect x="130" y="15" width="14" height="40" fill={DIGIT_COLORS[band2].hex} />
              <rect x="160" y="15" width="14" height="40" fill={MULTIPLIERS[multIdx].hex} />
              <rect x="205" y="15" width="12" height="40" fill="#d4af37" />
            </svg>
          </div>

          <div className="grid gap-3 sm:grid-cols-3 text-xs">
            <label className="space-y-1">
              <span className="font-semibold">Band 1 (Tens)</span>
              <select
                value={band1}
                onChange={(e) => setBand1(Number(e.target.value))}
                className="w-full rounded-lg border px-2.5 py-2"
                style={{ backgroundColor: "var(--bg-elevated)", borderColor: "var(--border-subtle)" }}
              >
                {DIGIT_COLORS.map((c) => (
                  <option key={c.name} value={c.value}>
                    {c.name} ({c.value})
                  </option>
                ))}
              </select>
            </label>

            <label className="space-y-1">
              <span className="font-semibold">Band 2 (Ones)</span>
              <select
                value={band2}
                onChange={(e) => setBand2(Number(e.target.value))}
                className="w-full rounded-lg border px-2.5 py-2"
                style={{ backgroundColor: "var(--bg-elevated)", borderColor: "var(--border-subtle)" }}
              >
                {DIGIT_COLORS.map((c) => (
                  <option key={c.name} value={c.value}>
                    {c.name} ({c.value})
                  </option>
                ))}
              </select>
            </label>

            <label className="space-y-1">
              <span className="font-semibold">Multiplier</span>
              <select
                value={multIdx}
                onChange={(e) => setMultIdx(Number(e.target.value))}
                className="w-full rounded-lg border px-2.5 py-2"
                style={{ backgroundColor: "var(--bg-elevated)", borderColor: "var(--border-subtle)" }}
              >
                {MULTIPLIERS.map((m, i) => (
                  <option key={m.name} value={i}>
                    {m.name}
                  </option>
                ))}
              </select>
            </label>
          </div>
        </section>

        {/* Pull-Up / Pull-Down Interactive Switch Demo */}
        <section
          className="rounded-2xl border p-6 space-y-5"
          style={{
            backgroundColor: "var(--bg-surface)",
            borderColor: "var(--border-subtle)",
          }}
        >
          <h3 className="font-bold text-base flex items-center gap-2">
            <ToggleLeft className="h-4 w-4 text-[#00979d]" />
            Pull-Up / Pull-Down Switch Demo
          </h3>

          <div className="flex flex-wrap gap-2">
            {(
              [
                { id: "floating", label: "Floating INPUT (Bad)" },
                { id: "pulldown", label: "External Pull-Down" },
                { id: "pullup", label: "INPUT_PULLUP (Best)" },
              ] as const
            ).map((mode) => (
              <button
                key={mode.id}
                type="button"
                onClick={() => setWiringMode(mode.id)}
                className={`rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors ${
                  wiringMode === mode.id
                    ? "bg-[#00979d] text-white border-[#00979d]"
                    : "hover:bg-black/5 dark:hover:bg-white/5"
                }`}
                style={wiringMode === mode.id ? undefined : { borderColor: "var(--border-subtle)" }}
              >
                {mode.label}
              </button>
            ))}
          </div>

          <div
            className="rounded-xl border p-4 flex flex-wrap items-center justify-between gap-4"
            style={{
              backgroundColor: "var(--bg-elevated)",
              borderColor: "var(--border-subtle)",
            }}
          >
            <button
              type="button"
              onMouseDown={() => setButtonPressed(true)}
              onMouseUp={() => setButtonPressed(false)}
              onMouseLeave={() => setButtonPressed(false)}
              onClick={() => setButtonPressed((p) => !p)}
              className={`rounded-xl px-5 py-3 text-sm font-bold shadow-sm transition-transform active:scale-95 ${
                buttonPressed
                  ? "bg-amber-500 text-slate-950"
                  : "bg-slate-800 text-white dark:bg-slate-700"
              }`}
            >
              {buttonPressed ? "Button PRESSED (Click to Release)" : "Click to Press Button"}
            </button>

            <div className="text-right">
              <div className="text-xs" style={{ color: "var(--text-muted)" }}>
                digitalRead(2) reads:
              </div>
              <div
                className={`text-lg font-mono font-extrabold ${
                  wiringMode === "floating" && !buttonPressed
                    ? "text-rose-500"
                    : "text-[#00979d] dark:text-[#14b8a6]"
                }`}
              >
                {switchReading.state}
              </div>
            </div>
          </div>

          <p className="text-xs leading-relaxed" style={{ color: "var(--text-muted)" }}>
            {switchReading.note}
          </p>
        </section>
      </div>
    </div>
  );
}
