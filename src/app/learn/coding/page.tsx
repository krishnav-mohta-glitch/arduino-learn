"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  CheckCircle2,
  Code2,
  Play,
  RotateCcw,
  Square,
  Terminal,
  AlertTriangle,
} from "lucide-react";
import { CODING_MODULES } from "@/data/curriculum/academy";
import { useProgress } from "@/lib/progress/store";
import {
  ArduinoInterpreter,
  type SimSnapshot,
} from "@/lib/simulator/cpp-interpreter";
import type { SimDiagnostic } from "@/types/arduino";

export default function CodingAcademyPage() {
  const { progress, completeAcademy } = useProgress();
  const [selectedId, setSelectedId] = useState(CODING_MODULES[0].id);
  const currentModule =
    CODING_MODULES.find((m) => m.id === selectedId) ?? CODING_MODULES[0];

  const [code, setCode] = useState(currentModule.starterCode);
  const [running, setRunning] = useState(false);
  const [errors, setErrors] = useState<SimDiagnostic[]>([]);
  const [snapshot, setSnapshot] = useState<SimSnapshot | null>(null);

  const interpRef = useRef<ArduinoInterpreter | null>(null);
  const timerRef = useRef<number | null>(null);

  const stopSim = () => {
    if (timerRef.current !== null) {
      window.clearInterval(timerRef.current);
      timerRef.current = null;
    }
    setRunning(false);
  };

  useEffect(() => {
    stopSim();
    setCode(currentModule.starterCode);
    setErrors([]);
    setSnapshot(null);
  }, [currentModule]);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) {
        window.clearInterval(timerRef.current);
      }
    };
  }, []);

  const handleRun = () => {
    stopSim();
    const interp = new ArduinoInterpreter();
    const res = interp.compile(code);
    if (!res.ok) {
      setErrors(res.errors);
      setSnapshot(null);
      return;
    }
    setErrors([]);
    interpRef.current = interp;
    const first = interp.runTicks(20);
    setSnapshot(first.snapshot);
    setRunning(true);

    timerRef.current = window.setInterval(() => {
      if (!interpRef.current) return;
      const tick = interpRef.current.runTicks(50);
      setSnapshot(tick.snapshot);
      if (tick.error) {
        setErrors([tick.error]);
        stopSim();
      } else if (tick.halted) {
        stopSim();
      }
    }, 50);
  };

  const handleReset = () => {
    stopSim();
    setCode(currentModule.starterCode);
    setErrors([]);
    setSnapshot(null);
  };

  const isDone = progress.completedAcademyIds.includes(currentModule.id);

  const activePins = snapshot
    ? Object.entries(snapshot.pins).filter(
        ([name, st]) =>
          st.mode === "OUTPUT" || st.digital === 1 || st.pwm > 0 || name === "13"
      )
    : [];

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 space-y-6">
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
            <Code2 className="h-6 w-6" style={{ color: "var(--accent-teal)" }} />
            Coding Academy: Arduino C++
          </h1>
        </div>
        <div className="text-xs font-semibold" style={{ color: "var(--text-muted)" }}>
          {CODING_MODULES.filter((m) => progress.completedAcademyIds.includes(m.id)).length} /{" "}
          {CODING_MODULES.length} Modules Completed
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-12 items-start">
        {/* Module List */}
        <aside
          className="lg:col-span-4 rounded-2xl border p-3 space-y-1.5"
          style={{
            backgroundColor: "var(--bg-surface)",
            borderColor: "var(--border-subtle)",
          }}
        >
          {CODING_MODULES.map((mod, idx) => {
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
                  <div className="text-[11px] font-semibold opacity-75">
                    Module {idx + 1} • {mod.level}
                  </div>
                  <div className="text-sm font-bold truncate">{mod.title}</div>
                </div>
                {done && <CheckCircle2 className="h-4 w-4 text-emerald-500 shrink-0" />}
              </button>
            );
          })}
        </aside>

        {/* Lesson & Live Code Runner */}
        <div className="lg:col-span-8 space-y-5">
          <div
            className="rounded-2xl border p-6 space-y-4"
            style={{
              backgroundColor: "var(--bg-surface)",
              borderColor: "var(--border-subtle)",
            }}
          >
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-[#00979d] dark:text-[#14b8a6]">
                  {currentModule.level}
                </span>
                <h2 className="text-xl font-bold">{currentModule.title}</h2>
              </div>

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

            <div
              className="rounded-xl border p-3.5 text-xs space-y-1"
              style={{
                backgroundColor: "var(--bg-elevated)",
                borderColor: "var(--border-subtle)",
              }}
            >
              <div className="font-bold text-amber-500">Key Takeaway</div>
              <p>{currentModule.keyTakeaway}</p>
            </div>

            <div className="rounded-xl border border-[#00979d]/30 bg-[#00979d]/8 p-3.5 text-xs">
              <strong className="text-[#00979d] dark:text-[#14b8a6]">Try It Yourself: </strong>
              {currentModule.tryPrompt}
            </div>
          </div>

          {/* Live C++ Sandbox */}
          <div
            className="rounded-2xl border overflow-hidden"
            style={{
              backgroundColor: "var(--bg-surface)",
              borderColor: "var(--border-subtle)",
            }}
          >
            <div
              className="flex flex-wrap items-center justify-between gap-2 border-b px-4 py-3"
              style={{
                backgroundColor: "var(--bg-elevated)",
                borderColor: "var(--border-subtle)",
              }}
            >
              <span className="text-xs font-bold uppercase tracking-wider">
                Live Sketch Runner
              </span>
              <div className="flex items-center gap-2">
                {running ? (
                  <button
                    type="button"
                    onClick={stopSim}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-rose-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-rose-700"
                  >
                    <Square className="h-3.5 w-3.5" /> Stop
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={handleRun}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-700"
                  >
                    <Play className="h-3.5 w-3.5" /> Run Code
                  </button>
                )}
                <button
                  type="button"
                  onClick={handleReset}
                  className="inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold hover:bg-black/5 dark:hover:bg-white/5"
                  style={{ borderColor: "var(--border-subtle)" }}
                >
                  <RotateCcw className="h-3.5 w-3.5" /> Reset
                </button>
              </div>
            </div>

            <div className="grid md:grid-cols-2">
              <textarea
                value={code}
                onChange={(e) => setCode(e.target.value)}
                spellCheck={false}
                rows={13}
                aria-label="Arduino C++ code editor"
                className="w-full resize-none p-4 font-mono text-xs leading-relaxed outline-none bg-[#0f172a] text-slate-100"
              />

              <div className="p-4 space-y-4 border-t md:border-t-0 md:border-l" style={{ borderColor: "var(--border-subtle)" }}>
                {errors.length > 0 && (
                  <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 p-3 text-xs text-rose-600 dark:text-rose-300 space-y-1">
                    {errors.map((err) => (
                      <div key={err.id} className="flex items-start gap-2">
                        <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5" />
                        <div>
                          <div className="font-bold">
                            Line {err.line ?? 1}: {err.message}
                          </div>
                          <div className="opacity-85">{err.howToFix}</div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {/* Serial Monitor */}
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs font-bold">
                    <span className="flex items-center gap-1.5">
                      <Terminal className="h-3.5 w-3.5 text-[#00979d]" /> Serial Monitor
                    </span>
                    {snapshot && (
                      <span className="font-mono text-[11px]" style={{ color: "var(--text-muted)" }}>
                        {snapshot.elapsedMs} ms
                      </span>
                    )}
                  </div>
                  <div
                    className="h-36 overflow-y-auto rounded-xl border p-2.5 font-mono text-xs space-y-0.5"
                    style={{
                      backgroundColor: "var(--bg-elevated)",
                      borderColor: "var(--border-subtle)",
                    }}
                  >
                    {snapshot && snapshot.serialLines.length > 0 ? (
                      snapshot.serialLines.slice(-30).map((line, i) => (
                        <div key={i} className="whitespace-pre-wrap">
                          {line}
                        </div>
                      ))
                    ) : (
                      <span style={{ color: "var(--text-muted)" }}>
                        Click &ldquo;Run Code&rdquo; to see Serial output...
                      </span>
                    )}
                  </div>
                </div>

                {/* Active Pin States */}
                <div className="space-y-1.5">
                  <div className="text-xs font-bold">Live Pin States</div>
                  <div className="flex flex-wrap gap-1.5">
                    {activePins.slice(0, 8).map(([name, st]) => (
                      <div
                        key={name}
                        className="rounded-lg border px-2 py-1 text-[11px] font-mono flex items-center gap-1.5"
                        style={{
                          backgroundColor: "var(--bg-elevated)",
                          borderColor: "var(--border-subtle)",
                        }}
                      >
                        <span
                          className={`h-2 w-2 rounded-full ${
                            st.digital === 1 || st.pwm > 0 ? "bg-emerald-500" : "bg-slate-400"
                          }`}
                        />
                        <span>
                          D{name}: {st.pwm > 0 ? `PWM ${st.pwm}` : st.digital ? "HIGH" : "LOW"}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
