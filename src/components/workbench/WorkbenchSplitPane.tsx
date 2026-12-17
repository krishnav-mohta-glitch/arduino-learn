"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import dynamic from "next/dynamic";
import { cpp } from "@codemirror/lang-cpp";
import { oneDark } from "@codemirror/theme-one-dark";
import {
  Activity,
  AlertCircle,
  AlertTriangle,
  Bot,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Code2,
  Cpu,
  FileJson,
  Lightbulb,
  Pause,
  Play,
  Plus,
  RotateCcw,
  Save,
  Search,
  Send,
  Sliders,
  Square,
  StepForward,
  Terminal,
  Trash2,
  X,
} from "lucide-react";
import { COMPONENT_CATALOG } from "@/lib/components/catalog";
import { useProgress } from "@/lib/progress/store";
import {
  ArduinoInterpreter,
  type SimEnvironment,
  type SimSnapshot,
} from "@/lib/simulator/cpp-interpreter";
import { analyzeCircuit } from "@/lib/simulator/netlist-analyzer";
import type {
  CircuitDiagram,
  ComponentCategory,
  ProjectLesson,
  SimDiagnostic,
} from "@/types/arduino";
import { CircuitCanvas } from "./CircuitCanvas";

const CodeMirror = dynamic(() => import("@uiw/react-codemirror"), {
  ssr: false,
  loading: () => (
    <div className="flex h-full items-center justify-center text-xs text-slate-400">
      Loading C++ Editor...
    </div>
  ),
});

export interface WorkbenchSplitPaneProps {
  initialCode: string;
  initialDiagram: CircuitDiagram;
  project?: ProjectLesson;
  title?: string;
  subtitle?: string;
  heightClassName?: string;
  onPassCheck?: (result: { passed: boolean; diagnostics: SimDiagnostic[] }) => void;
  onDiagramChange?: (diagram: CircuitDiagram) => void;
  onCodeChange?: (code: string) => void;
  readOnlyParts?: boolean;
}

const CATEGORIES: ComponentCategory[] = [
  "Boards",
  "Breadboards & Power",
  "Basic & Passives",
  "Inputs",
  "Displays",
  "Sensors",
  "Actuators & Drivers",
  "Logic & ICs",
  "Modules",
];

type LeftTab = "code" | "diagram" | "debugger" | "mentor";

function formatElapsed(ms: number): string {
  const totalSec = ms / 1000;
  const mins = Math.floor(totalSec / 60);
  const secs = (totalSec % 60).toFixed(1).padStart(4, "0");
  return `${String(mins).padStart(2, "0")}:${secs}`;
}

export function WorkbenchSplitPane({
  initialCode,
  initialDiagram,
  project,
  title,
  subtitle,
  heightClassName = "h-[calc(100vh-5rem)] min-h-[620px]",
  onPassCheck,
  onDiagramChange,
  onCodeChange,
  readOnlyParts = false,
}: WorkbenchSplitPaneProps) {
  const { progress, saveSketch } = useProgress();

  const [code, setCode] = useState(initialCode);
  const [diagram, setDiagram] = useState<CircuitDiagram>(initialDiagram);
  const [diagramJsonText, setDiagramJsonText] = useState(() =>
    JSON.stringify(initialDiagram, null, 2)
  );
  const [diagramJsonError, setDiagramJsonError] = useState<string | null>(null);

  // Sync if initial props change (e.g. navigating between projects/templates)
  useEffect(() => {
    setCode(initialCode);
  }, [initialCode]);

  useEffect(() => {
    setDiagram(initialDiagram);
    setDiagramJsonText(JSON.stringify(initialDiagram, null, 2));
    setDiagramJsonError(null);
  }, [initialDiagram]);

  // Split pane state
  const splitContainerRef = useRef<HTMLDivElement>(null);
  const [leftPct, setLeftPct] = useState(46);
  const isResizingRef = useRef(false);

  // Left tabs
  const [leftTab, setLeftTab] = useState<LeftTab>("code");

  // Simulator state
  const interpreterRef = useRef<ArduinoInterpreter | null>(null);
  if (!interpreterRef.current) {
    interpreterRef.current = new ArduinoInterpreter();
  }
  const [simState, setSimState] = useState<"stopped" | "running" | "paused">("stopped");
  const [snapshot, setSnapshot] = useState<SimSnapshot>(() =>
    interpreterRef.current!.getSnapshot()
  );
  const [simErrors, setSimErrors] = useState<SimDiagnostic[]>([]);
  const [env, setEnv] = useState<SimEnvironment>({
    distanceCm: 42,
    temperatureC: 24,
    humidityPct: 50,
    lightPct: 65,
    gasPpm: 180,
    soilMoisturePct: 48,
    irCode: 0,
    keypadKey: "",
    mpuTiltX: 0,
  });

  // Serial monitor & plotter
  const [serialOpen, setSerialOpen] = useState(false);
  const [serialPlotterMode, setSerialPlotterMode] = useState(false);
  const [serialInput, setSerialInput] = useState("");
  const [autoScrollSerial, setAutoScrollSerial] = useState(true);
  const serialEndRef = useRef<HTMLDivElement>(null);

  // Part picker modal
  const [partModalOpen, setPartModalOpen] = useState(false);
  const [partSearch, setPartSearch] = useState("");
  const [activeCategory, setActiveCategory] = useState<ComponentCategory | "All">("All");

  // Save toast
  const [saveToast, setSaveToast] = useState<string | null>(null);

  // Project guidance state
  const [activeStepIdx, setActiveStepIdx] = useState(0);
  const [completedSteps, setCompletedSteps] = useState<Record<string, boolean>>({});
  const [showStepHint, setShowStepHint] = useState(false);
  const [checkResult, setCheckResult] = useState<{
    passed: boolean;
    diagnostics: SimDiagnostic[];
    passedCount: number;
    totalCount: number;
  } | null>(null);

  // AI Mentor state
  const [mentorQuestion, setMentorQuestion] = useState("");
  const [mentorLoading, setMentorLoading] = useState(false);
  const [mentorMessages, setMentorMessages] = useState<
    Array<{ role: "user" | "mentor"; text: string; focusArea?: string; nextStep?: string }>
  >([]);

  const handleCodeUpdate = useCallback(
    (nextCode: string) => {
      setCode(nextCode);
      onCodeChange?.(nextCode);
    },
    [onCodeChange]
  );

  const handleDiagramUpdate = useCallback(
    (nextDiagram: CircuitDiagram) => {
      setDiagram(nextDiagram);
      setDiagramJsonText(JSON.stringify(nextDiagram, null, 2));
      setDiagramJsonError(null);
      onDiagramChange?.(nextDiagram);
    },
    [onDiagramChange]
  );

  // Resizable split drag handlers
  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      if (!isResizingRef.current || !splitContainerRef.current) return;
      const rect = splitContainerRef.current.getBoundingClientRect();
      const pct = ((e.clientX - rect.left) / Math.max(1, rect.width)) * 100;
      setLeftPct(Math.min(72, Math.max(28, Math.round(pct))));
    };
    const onUp = () => {
      isResizingRef.current = false;
    };
    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
    return () => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
    };
  }, []);

  // Auto-open Serial Monitor when Serial.begin is present or output arrives
  useEffect(() => {
    if (
      (simState === "running" && code.includes("Serial.begin")) ||
      snapshot.serialLines.length > 0
    ) {
      setSerialOpen(true);
    }
  }, [simState, code, snapshot.serialLines.length]);

  useEffect(() => {
    if (autoScrollSerial && serialEndRef.current) {
      serialEndRef.current.scrollIntoView({ behavior: "smooth" });
    }
  }, [snapshot.serialLines.length, autoScrollSerial]);

  // Simulation loop
  useEffect(() => {
    if (simState !== "running") return;
    const interp = interpreterRef.current!;
    const timer = setInterval(() => {
      const res = interp.runTicks(40);
      setSnapshot(res.snapshot);
      if (res.error) {
        setSimErrors([res.error]);
        setSimState("paused");
      } else if (res.halted) {
        setSimState("paused");
      }
    }, 40);
    return () => clearInterval(timer);
  }, [simState]);

  const handleStartOrRestart = () => {
    const interp = interpreterRef.current!;
    const compiled = interp.compile(code);
    if (!compiled.ok) {
      setSimErrors(compiled.errors);
      setSimState("stopped");
      return;
    }
    interp.setEnvironment(env);
    setSimErrors([]);
    setSnapshot(interp.getSnapshot());
    setSimState("running");
  };

  const handlePause = () => {
    setSimState((s) => (s === "running" ? "paused" : "running"));
  };

  const handleStep = () => {
    const interp = interpreterRef.current!;
    if (simState === "stopped") {
      const compiled = interp.compile(code);
      if (!compiled.ok) {
        setSimErrors(compiled.errors);
        return;
      }
      interp.setEnvironment(env);
      setSimErrors([]);
    }
    const res = interp.step();
    setSnapshot(res.snapshot);
    setSimState("paused");
    if (res.error) {
      setSimErrors([res.error]);
    }
  };

  const handleStop = () => {
    const interp = interpreterRef.current!;
    interp.reset();
    setSnapshot(interp.getSnapshot());
    setSimErrors([]);
    setSimState("stopped");
  };

  const handleResetAll = () => {
    handleStop();
    handleCodeUpdate(initialCode);
    handleDiagramUpdate(initialDiagram);
    setCheckResult(null);
  };

  const handleSave = () => {
    const saved = saveSketch({
      title: title || project?.title || "Playground Sketch",
      code,
      diagram,
    });
    setSaveToast(`Saved "${saved.title}"`);
    setTimeout(() => setSaveToast(null), 2200);
  };

  const handleEnvChange = (patch: Partial<SimEnvironment>) => {
    const next = { ...env, ...patch };
    setEnv(next);
    interpreterRef.current?.setEnvironment(next);
  };

  // Interactive part events from Wokwi elements -> ArduinoInterpreter pins/env
  const handleInteractiveEvent = useCallback(
    (partId: string, eventName: string, payload: unknown) => {
      const interp = interpreterRef.current;
      if (!interp) return;

      // Find connected Arduino pin for this part
      const findPin = () => {
        for (const conn of diagram.connections) {
          const [pA, pinA] = conn.from.split(":");
          const [pB, pinB] = conn.to.split(":");
          if (pA === partId && pB === "uno") return pinA;
          if (pB === partId && pA === "uno") return pinB;
        }
        return null;
      };

      if (eventName === "button-press") {
        if (typeof payload === "string") {
          interp.setEnvironment({ keypadKey: payload });
        } else {
          const pin = findPin() ?? "2";
          interp.setExternalPin(pin, 0, 0);
        }
      } else if (eventName === "button-release") {
        const pin = findPin() ?? "2";
        interp.setExternalPin(pin, 1023, 1);
      } else if (eventName === "input") {
        const val = typeof payload === "number" ? payload : 512;
        const pin = findPin() ?? "A0";
        interp.setExternalPin(pin, val);
      }
    },
    [diagram.connections]
  );

  // Detect which environment sensors are on canvas
  const activeSensors = useMemo(() => {
    const types = new Set(diagram.parts.map((p) => p.type));
    return {
      ultrasonic: types.has("wokwi-hc-sr04"),
      dht: types.has("wokwi-dht22"),
      ldr: types.has("wokwi-photoresistor-sensor"),
      gas: types.has("wokwi-gas-sensor"),
      soil: types.has("soil-moisture"),
      mpu: types.has("wokwi-mpu6050"),
    };
  }, [diagram.parts]);

  const hasAnySensor = Object.values(activeSensors).some(Boolean);

  // Run Build Checker
  const handleRunBuildCheck = () => {
    const analysis = analyzeCircuit(diagram, code, snapshot, project?.checks);
    const hasErrors = analysis.diagnostics.some((d) => d.severity === "error");
    const total = project?.checks?.length ?? 0;
    const passedRulesCount = analysis.passedRules.length;
    const passed = !hasErrors && analysis.failedRules.length === 0;

    // Convert failed rules into helpful diagnostics
    const ruleDiagnostics: SimDiagnostic[] = (project?.checks ?? [])
      .filter((r) => analysis.failedRules.includes(r.id))
      .map((r) => ({
        id: `rule-${r.id}`,
        severity: "error",
        source: "goal",
        message: `Goal not yet met: ${r.description}`,
        howToFix: r.fixHint,
      }));

    const combined = [...analysis.diagnostics, ...ruleDiagnostics];
    setCheckResult({
      passed,
      diagnostics: combined,
      passedCount: passedRulesCount,
      totalCount: total,
    });
    onPassCheck?.({ passed, diagnostics: combined });
  };

  // Live circuit diagnostics for canvas fault badges
  const liveDiagnostics = useMemo(() => {
    const res = analyzeCircuit(diagram, code, snapshot);
    return [...simErrors, ...res.diagnostics];
  }, [diagram, code, snapshot, simErrors]);

  // Add part from catalog
  const handleAddPart = (type: string) => {
    const item = COMPONENT_CATALOG.find((c) => c.type === type);
    if (!item) return;
    const count = diagram.parts.filter((p) => p.type === type).length + 1;
    const shortPrefix = type.replace("wokwi-", "").split("-")[0] || "part";
    const id = `${shortPrefix}${count}`;
    const nextPart = {
      id,
      type,
      top: 180 + (diagram.parts.length % 5) * 30,
      left: 120 + (diagram.parts.length % 5) * 35,
      attrs: { ...item.defaultAttrs },
    };
    handleDiagramUpdate({
      ...diagram,
      parts: [...diagram.parts, nextPart],
    });
    setPartModalOpen(false);
  };

  const filteredCatalog = useMemo(() => {
    const q = partSearch.trim().toLowerCase();
    return COMPONENT_CATALOG.filter((item) => {
      if (activeCategory !== "All" && item.category !== activeCategory) return false;
      if (!q) return true;
      return (
        item.name.toLowerCase().includes(q) ||
        item.type.toLowerCase().includes(q) ||
        item.summary.toLowerCase().includes(q)
      );
    });
  }, [partSearch, activeCategory]);

  const askMentor = async (customQ?: string) => {
    const q = (customQ ?? mentorQuestion).trim();
    if (!q && mentorMessages.length > 0) return;
    const promptText = q || "Can you review my circuit and sketch and tell me what to check next?";
    setMentorMessages((prev) => [...prev, { role: "user", text: promptText }]);
    if (!customQ) setMentorQuestion("");
    setMentorLoading(true);

    try {
      const res = await fetch("/api/mentor", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          code,
          diagram,
          diagnostics: checkResult?.diagnostics ?? liveDiagnostics,
          question: promptText,
          tier: project?.tier,
          projectTitle: project?.title ?? title,
          userApiKey: progress.customGeminiKey,
        }),
      });
      const data = await res.json();
      setMentorMessages((prev) => [
        ...prev,
        {
          role: "mentor",
          text: data.reply || "No response received.",
          focusArea: data.focusArea,
          nextStep: data.suggestedNextStep,
        },
      ]);
    } catch {
      setMentorMessages((prev) => [
        ...prev,
        {
          role: "mentor",
          text: "Could not reach AI Mentor right now. Check your circuit diagnostics or try again.",
        },
      ]);
    } finally {
      setMentorLoading(false);
    }
  };

  const currentStep =
    project?.guidanceMode === "step-by-step" && project.steps
      ? project.steps[activeStepIdx]
      : undefined;

  const highlightPins = currentStep?.highlightPins ?? [];

  return (
    <div
      className={`flex flex-col rounded-2xl border overflow-hidden shadow-sm ${heightClassName}`}
      style={{
        backgroundColor: "var(--bg-surface)",
        borderColor: "var(--border-subtle)",
      }}
    >
      {/* Top Workbench Toolbar */}
      <div
        className="flex flex-wrap items-center justify-between gap-2 border-b px-3 py-2"
        style={{
          backgroundColor: "var(--bg-surface)",
          borderColor: "var(--border-subtle)",
        }}
      >
        <div className="flex items-center gap-2 min-w-0">
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={handleStartOrRestart}
              className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-500 transition-colors"
            >
              <Play className="h-3.5 w-3.5 fill-current" />
              <span>{simState === "running" ? "Restart" : "Start"}</span>
            </button>
            <button
              type="button"
              onClick={handlePause}
              disabled={simState === "stopped"}
              className="inline-flex items-center gap-1 rounded-lg border px-2.5 py-1.5 text-xs font-medium disabled:opacity-40 hover:bg-black/5 dark:hover:bg-white/10"
              style={{ borderColor: "var(--border-subtle)" }}
            >
              <Pause className="h-3.5 w-3.5" />
              <span>{simState === "paused" ? "Resume" : "Pause"}</span>
            </button>
            <button
              type="button"
              onClick={handleStep}
              className="inline-flex items-center gap-1 rounded-lg border px-2.5 py-1.5 text-xs font-medium hover:bg-black/5 dark:hover:bg-white/10"
              style={{ borderColor: "var(--border-subtle)" }}
              title="Execute 1 instruction"
            >
              <StepForward className="h-3.5 w-3.5" />
              <span>Step</span>
            </button>
            <button
              type="button"
              onClick={handleStop}
              disabled={simState === "stopped"}
              className="inline-flex items-center gap-1 rounded-lg border px-2.5 py-1.5 text-xs font-medium disabled:opacity-40 hover:bg-rose-500/10 hover:text-rose-500"
              style={{ borderColor: "var(--border-subtle)" }}
            >
              <Square className="h-3.5 w-3.5 fill-current" />
              <span>Stop</span>
            </button>
          </div>

          <span
            className="hidden sm:inline-flex items-center rounded-md px-2 py-1 text-xs font-mono"
            style={{ backgroundColor: "var(--bg-elevated)", color: "var(--text-muted)" }}
          >
            {formatElapsed(snapshot.elapsedMs)}
          </span>

          {(title || project?.title) && (
            <div className="hidden xl:flex flex-col pl-2 truncate">
              <span className="text-xs font-semibold truncate">{title ?? project?.title}</span>
              {(subtitle || project?.subtitle) && (
                <span className="text-[11px] truncate" style={{ color: "var(--text-muted)" }}>
                  {subtitle ?? project?.subtitle}
                </span>
              )}
            </div>
          )}
        </div>

        <div className="flex items-center gap-1.5">
          {saveToast && (
            <span className="text-xs font-medium text-emerald-500 px-2">{saveToast}</span>
          )}
          {!readOnlyParts && (
            <button
              type="button"
              onClick={() => setPartModalOpen(true)}
              className="inline-flex items-center gap-1 rounded-lg bg-teal-600 px-2.5 py-1.5 text-xs font-semibold text-white hover:bg-teal-500"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>Add Part</span>
            </button>
          )}
          <button
            type="button"
            onClick={handleSave}
            className="inline-flex items-center gap-1 rounded-lg border px-2.5 py-1.5 text-xs font-medium hover:bg-black/5 dark:hover:bg-white/10"
            style={{ borderColor: "var(--border-subtle)" }}
          >
            <Save className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Save</span>
          </button>
          <button
            type="button"
            onClick={handleResetAll}
            className="inline-flex items-center gap-1 rounded-lg border px-2.5 py-1.5 text-xs font-medium hover:bg-black/5 dark:hover:bg-white/10"
            style={{ borderColor: "var(--border-subtle)" }}
            title="Reset to starter code and circuit"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Reset</span>
          </button>
          <button
            type="button"
            onClick={() => setSerialOpen((v) => !v)}
            className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1.5 text-xs font-medium ${
              serialOpen ? "border-teal-500 text-teal-600 dark:text-teal-400" : ""
            }`}
            style={serialOpen ? undefined : { borderColor: "var(--border-subtle)" }}
          >
            <Terminal className="h-3.5 w-3.5" />
            <span className="hidden md:inline">Serial</span>
          </button>
        </div>
      </div>

      {/* Main Split Body */}
      <div ref={splitContainerRef} className="flex flex-1 min-h-0 flex-col lg:flex-row">
        {/* LEFT PANE: Code / Diagram / Debugger / AI Mentor */}
        <div
          className="flex flex-col min-h-[260px] lg:min-h-0 border-b lg:border-b-0"
          style={{
            width: undefined,
            flexBasis: `${leftPct}%`,
            borderColor: "var(--border-subtle)",
          }}
        >
          {/* Left Tabs */}
          <div
            className="flex items-center gap-1 border-b px-2 pt-1.5"
            style={{
              backgroundColor: "var(--bg-elevated)",
              borderColor: "var(--border-subtle)",
            }}
          >
            {[
              { id: "code" as const, label: "sketch.ino", icon: Code2 },
              { id: "diagram" as const, label: "diagram.json", icon: FileJson },
              { id: "debugger" as const, label: "Debugger", icon: Cpu },
              { id: "mentor" as const, label: "AI Mentor", icon: Bot },
            ].map((tab) => {
              const Icon = tab.icon;
              const active = leftTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setLeftTab(tab.id)}
                  className={`inline-flex items-center gap-1.5 rounded-t-lg px-3 py-1.5 text-xs font-medium transition-colors ${
                    active
                      ? "border border-b-0"
                      : "opacity-70 hover:opacity-100"
                  }`}
                  style={
                    active
                      ? {
                          backgroundColor: "var(--bg-surface)",
                          borderColor: "var(--border-subtle)",
                          color: "var(--accent-teal)",
                        }
                      : undefined
                  }
                >
                  <Icon className="h-3.5 w-3.5" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
            {simState !== "stopped" && (
              <span className="ml-auto pr-2 text-[11px] font-mono text-emerald-500">
                Line {snapshot.currentLine}
              </span>
            )}
          </div>

          {/* Compile / Runtime Error Banner */}
          {simErrors.length > 0 && (
            <div className="border-b border-rose-500/30 bg-rose-500/10 px-3 py-2 text-xs text-rose-700 dark:text-rose-300">
              <div className="flex items-start gap-2">
                <AlertCircle className="h-4 w-4 shrink-0 mt-0.5 text-rose-500" />
                <div>
                  <p className="font-semibold">
                    {simErrors[0].line ? `Line ${simErrors[0].line}: ` : ""}
                    {simErrors[0].message}
                  </p>
                  <p className="mt-0.5 opacity-90">{simErrors[0].howToFix}</p>
                </div>
              </div>
            </div>
          )}

          {/* Left Tab Content */}
          <div className="flex-1 min-h-0 overflow-hidden">
            {leftTab === "code" && (
              <div className="h-full overflow-auto">
                <CodeMirror
                  value={code}
                  height="100%"
                  extensions={[cpp()]}
                  theme={progress.theme === "dark" ? oneDark : "light"}
                  onChange={(val) => handleCodeUpdate(val)}
                  basicSetup={{
                    lineNumbers: true,
                    highlightActiveLine: true,
                    autocompletion: true,
                  }}
                />
              </div>
            )}

            {leftTab === "diagram" && (
              <div className="flex h-full flex-col">
                {diagramJsonError && (
                  <div className="bg-rose-500/10 px-3 py-1.5 text-xs text-rose-500">
                    Invalid JSON: {diagramJsonError}
                  </div>
                )}
                <textarea
                  value={diagramJsonText}
                  onChange={(e) => {
                    const txt = e.target.value;
                    setDiagramJsonText(txt);
                    try {
                      const parsed = JSON.parse(txt) as CircuitDiagram;
                      if (Array.isArray(parsed.parts) && Array.isArray(parsed.connections)) {
                        setDiagram(parsed);
                        setDiagramJsonError(null);
                        onDiagramChange?.(parsed);
                      } else {
                        setDiagramJsonError("JSON must include parts[] and connections[] arrays.");
                      }
                    } catch (err) {
                      setDiagramJsonError(err instanceof Error ? err.message : "Parse error");
                    }
                  }}
                  spellCheck={false}
                  className="flex-1 w-full resize-none p-3 font-mono text-xs focus:outline-none"
                  style={{
                    backgroundColor: "var(--bg-surface)",
                    color: "var(--text-primary)",
                  }}
                />
              </div>
            )}

            {leftTab === "debugger" && (
              <div className="h-full overflow-auto p-3">
                <div className="mb-2 flex items-center justify-between text-xs">
                  <span className="font-semibold">Live Pin States & Voltages</span>
                  <span className="font-mono" style={{ color: "var(--text-muted)" }}>
                    Exec Line: {snapshot.currentLine}
                  </span>
                </div>
                <table className="w-full text-left text-xs font-mono border-collapse">
                  <thead>
                    <tr className="border-b" style={{ borderColor: "var(--border-subtle)" }}>
                      <th className="py-1.5 pr-2">Pin</th>
                      <th className="py-1.5 pr-2">Mode</th>
                      <th className="py-1.5 pr-2">Digital</th>
                      <th className="py-1.5 pr-2">PWM</th>
                      <th className="py-1.5 pr-2">Voltage</th>
                      <th className="py-1.5">Edges</th>
                    </tr>
                  </thead>
                  <tbody>
                    {Object.entries(snapshot.pins).map(([pinName, st]) => (
                      <tr
                        key={pinName}
                        className="border-b last:border-b-0"
                        style={{ borderColor: "var(--border-subtle)" }}
                      >
                        <td className="py-1 pr-2 font-semibold">{pinName}</td>
                        <td className="py-1 pr-2 opacity-80">{st.mode}</td>
                        <td className="py-1 pr-2">
                          <span
                            className={`inline-block rounded px-1.5 py-0.5 text-[10px] ${
                              st.digital === 1
                                ? "bg-emerald-500/20 text-emerald-500"
                                : "bg-slate-500/15 text-slate-500"
                            }`}
                          >
                            {st.digital === 1 ? "HIGH" : "LOW"}
                          </span>
                        </td>
                        <td className="py-1 pr-2">{st.pwm}</td>
                        <td className="py-1 pr-2">{st.voltage.toFixed(2)}V</td>
                        <td className="py-1">{snapshot.pinTransitions[pinName] ?? 0}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {leftTab === "mentor" && (
              <div className="flex h-full flex-col p-3 gap-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold">AI Circuit & Code Mentor</span>
                  <button
                    type="button"
                    onClick={() => askMentor()}
                    disabled={mentorLoading}
                    className="rounded-lg bg-teal-600 px-2.5 py-1 text-xs font-medium text-white hover:bg-teal-500 disabled:opacity-50"
                  >
                    Diagnose My Build
                  </button>
                </div>
                <div
                  className="flex-1 overflow-auto rounded-xl border p-3 space-y-3 text-xs"
                  style={{
                    backgroundColor: "var(--bg-elevated)",
                    borderColor: "var(--border-subtle)",
                  }}
                >
                  {mentorMessages.length === 0 ? (
                    <p style={{ color: "var(--text-muted)" }}>
                      Ask a question about your wiring, pins, or C++ code—or click{" "}
                      <strong>Diagnose My Build</strong> for instant Socratic guidance.
                    </p>
                  ) : (
                    mentorMessages.map((msg, i) => (
                      <div
                        key={i}
                        className={`rounded-xl p-2.5 ${
                          msg.role === "user"
                            ? "ml-6 bg-teal-600 text-white"
                            : "mr-4 border"
                        }`}
                        style={
                          msg.role === "mentor"
                            ? {
                                backgroundColor: "var(--bg-surface)",
                                borderColor: "var(--border-subtle)",
                              }
                            : undefined
                        }
                      >
                        {msg.focusArea && (
                          <div className="mb-1 text-[10px] font-semibold uppercase tracking-wide text-teal-500">
                            {msg.focusArea}
                          </div>
                        )}
                        <p className="whitespace-pre-wrap leading-relaxed">{msg.text}</p>
                        {msg.nextStep && (
                          <div className="mt-2 rounded-lg bg-teal-500/10 px-2 py-1 text-[11px] text-teal-600 dark:text-teal-300">
                            <strong>Next step:</strong> {msg.nextStep}
                          </div>
                        )}
                      </div>
                    ))
                  )}
                  {mentorLoading && (
                    <div className="text-xs italic" style={{ color: "var(--text-muted)" }}>
                      Analyzing circuit & sketch...
                    </div>
                  )}
                </div>
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    askMentor();
                  }}
                  className="flex gap-1.5"
                >
                  <input
                    type="text"
                    value={mentorQuestion}
                    onChange={(e) => setMentorQuestion(e.target.value)}
                    placeholder="Ask why your LED isn't blinking or how PWM works..."
                    className="flex-1 rounded-lg border px-2.5 py-1.5 text-xs focus:outline-none"
                    style={{
                      backgroundColor: "var(--bg-surface)",
                      borderColor: "var(--border-subtle)",
                    }}
                  />
                  <button
                    type="submit"
                    disabled={mentorLoading}
                    className="inline-flex items-center gap-1 rounded-lg bg-teal-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-teal-500 disabled:opacity-50"
                  >
                    <Send className="h-3.5 w-3.5" />
                  </button>
                </form>
              </div>
            )}
          </div>
        </div>

        {/* Resizable Divider */}
        <div
          onPointerDown={() => {
            isResizingRef.current = true;
          }}
          className="hidden lg:flex w-1.5 cursor-col-resize items-center justify-center hover:bg-teal-500/30 transition-colors"
          style={{ backgroundColor: "var(--border-subtle)" }}
          title="Drag to resize panes"
        />

        {/* RIGHT PANE: Canvas + Environment Sliders + Project Drawer + Serial Monitor */}
        <div className="flex flex-1 flex-col min-h-[320px] min-w-0">
          {/* Environment Sensor Sliders Bar */}
          {hasAnySensor && (
            <div
              className="flex flex-wrap items-center gap-4 border-b px-3 py-1.5 text-xs"
              style={{
                backgroundColor: "var(--bg-surface)",
                borderColor: "var(--border-subtle)",
              }}
            >
              <span className="inline-flex items-center gap-1 font-semibold text-teal-600 dark:text-teal-400">
                <Sliders className="h-3.5 w-3.5" />
                Environment:
              </span>
              {activeSensors.ultrasonic && (
                <label className="flex items-center gap-2">
                  <span>Distance: {env.distanceCm}cm</span>
                  <input
                    type="range"
                    min={2}
                    max={400}
                    value={env.distanceCm}
                    onChange={(e) => handleEnvChange({ distanceCm: Number(e.target.value) })}
                    className="w-24 accent-teal-500"
                  />
                </label>
              )}
              {activeSensors.dht && (
                <>
                  <label className="flex items-center gap-2">
                    <span>Temp: {env.temperatureC}°C</span>
                    <input
                      type="range"
                      min={-10}
                      max={60}
                      value={env.temperatureC}
                      onChange={(e) => handleEnvChange({ temperatureC: Number(e.target.value) })}
                      className="w-20 accent-teal-500"
                    />
                  </label>
                  <label className="flex items-center gap-2">
                    <span>Humidity: {env.humidityPct}%</span>
                    <input
                      type="range"
                      min={0}
                      max={100}
                      value={env.humidityPct}
                      onChange={(e) => handleEnvChange({ humidityPct: Number(e.target.value) })}
                      className="w-20 accent-teal-500"
                    />
                  </label>
                </>
              )}
              {activeSensors.ldr && (
                <label className="flex items-center gap-2">
                  <span>Light: {env.lightPct}%</span>
                  <input
                    type="range"
                    min={0}
                    max={100}
                    value={env.lightPct}
                    onChange={(e) => handleEnvChange({ lightPct: Number(e.target.value) })}
                    className="w-20 accent-amber-500"
                  />
                </label>
              )}
              {activeSensors.gas && (
                <label className="flex items-center gap-2">
                  <span>Gas: {env.gasPpm}ppm</span>
                  <input
                    type="range"
                    min={50}
                    max={1000}
                    value={env.gasPpm}
                    onChange={(e) => handleEnvChange({ gasPpm: Number(e.target.value) })}
                    className="w-20 accent-rose-500"
                  />
                </label>
              )}
              {activeSensors.soil && (
                <label className="flex items-center gap-2">
                  <span>Soil: {env.soilMoisturePct}%</span>
                  <input
                    type="range"
                    min={0}
                    max={100}
                    value={env.soilMoisturePct}
                    onChange={(e) => handleEnvChange({ soilMoisturePct: Number(e.target.value) })}
                    className="w-20 accent-emerald-500"
                  />
                </label>
              )}
              {activeSensors.mpu && (
                <label className="flex items-center gap-2">
                  <span>Tilt X: {env.mpuTiltX}°</span>
                  <input
                    type="range"
                    min={-90}
                    max={90}
                    value={env.mpuTiltX}
                    onChange={(e) => handleEnvChange({ mpuTiltX: Number(e.target.value) })}
                    className="w-20 accent-sky-500"
                  />
                </label>
              )}
            </div>
          )}

          {/* Circuit Canvas */}
          <div className="relative flex-1 min-h-0">
            <CircuitCanvas
              diagram={diagram}
              onChange={handleDiagramUpdate}
              snapshot={snapshot}
              diagnostics={liveDiagnostics}
              highlightPins={highlightPins}
              isSimRunning={simState === "running"}
              readOnlyParts={readOnlyParts}
              onInteractiveEvent={handleInteractiveEvent}
            />
          </div>

          {/* Project Guidance Drawer */}
          {project && (
            <div
              className="border-t px-3 py-2.5 text-xs"
              style={{
                backgroundColor: "var(--bg-surface)",
                borderColor: "var(--border-subtle)",
              }}
            >
              {project.guidanceMode === "step-by-step" && project.steps ? (
                <div className="space-y-2">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="rounded-full bg-teal-500/15 px-2 py-0.5 text-[11px] font-semibold text-teal-600 dark:text-teal-400">
                        Step {activeStepIdx + 1} of {project.steps.length}
                      </span>
                      <span className="font-semibold">{currentStep?.title}</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      {currentStep?.codeHint && (
                        <button
                          type="button"
                          onClick={() => setShowStepHint((h) => !h)}
                          className="inline-flex items-center gap-1 rounded-lg border px-2 py-1 text-[11px] hover:bg-black/5 dark:hover:bg-white/10"
                          style={{ borderColor: "var(--border-subtle)" }}
                        >
                          <Lightbulb className="h-3 w-3 text-amber-500" />
                          <span>{showStepHint ? "Hide Hint" : "Show Hint"}</span>
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={handleRunBuildCheck}
                        className="inline-flex items-center gap-1 rounded-lg bg-teal-600 px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-teal-500"
                      >
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        <span>Verify Build</span>
                      </button>
                    </div>
                  </div>
                  <p style={{ color: "var(--text-muted)" }}>{currentStep?.instruction}</p>
                  {showStepHint && currentStep?.codeHint && (
                    <pre className="rounded-lg bg-slate-900 px-2.5 py-1.5 font-mono text-[11px] text-emerald-300 overflow-x-auto">
                      {currentStep.codeHint}
                    </pre>
                  )}
                  <div className="flex flex-wrap items-center gap-1.5 pt-1">
                    {project.steps.map((s, idx) => {
                      const done = Boolean(completedSteps[s.id]);
                      const active = idx === activeStepIdx;
                      return (
                        <button
                          key={s.id}
                          type="button"
                          onClick={() => {
                            setActiveStepIdx(idx);
                            setShowStepHint(false);
                          }}
                          className={`inline-flex items-center gap-1 rounded-md px-2 py-1 text-[11px] border ${
                            active
                              ? "border-teal-500 bg-teal-500/10 font-semibold"
                              : done
                                ? "border-emerald-500/40 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400"
                                : ""
                          }`}
                          style={
                            !active && !done ? { borderColor: "var(--border-subtle)" } : undefined
                          }
                        >
                          <input
                            type="checkbox"
                            checked={done}
                            onChange={(e) => {
                              e.stopPropagation();
                              setCompletedSteps((prev) => ({
                                ...prev,
                                [s.id]: !prev[s.id],
                              }));
                            }}
                            className="accent-emerald-500"
                          />
                          <span>{idx + 1}. {s.title}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              ) : (
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <span className="font-semibold">Independent Build Mode</span>
                    <span className="ml-2" style={{ color: "var(--text-muted)" }}>
                      Wire the circuit and write the firmware, then run the diagnostic checker.
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={handleRunBuildCheck}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-teal-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-teal-500"
                  >
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    <span>Check My Build</span>
                  </button>
                </div>
              )}

              {/* Build Check Results */}
              {checkResult && (
                <div className="mt-2.5 max-h-36 overflow-auto rounded-xl border p-2.5 space-y-1.5" style={{ borderColor: "var(--border-subtle)", backgroundColor: "var(--bg-elevated)" }}>
                  <div className="flex items-center justify-between">
                    <span
                      className={`font-semibold ${
                        checkResult.passed ? "text-emerald-500" : "text-amber-500"
                      }`}
                    >
                      {checkResult.passed
                        ? "All circuit & firmware checks passed!"
                        : `Passed ${checkResult.passedCount}/${checkResult.totalCount} checks — see diagnostics below`}
                    </span>
                    <button
                      type="button"
                      onClick={() => setCheckResult(null)}
                      className="opacity-60 hover:opacity-100"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  </div>
                  {checkResult.diagnostics.map((d) => (
                    <div
                      key={d.id}
                      className="flex items-start gap-2 rounded-lg px-2 py-1.5"
                      style={{ backgroundColor: "var(--bg-surface)" }}
                    >
                      {d.severity === "error" ? (
                        <AlertCircle className="h-3.5 w-3.5 shrink-0 text-rose-500 mt-0.5" />
                      ) : (
                        <AlertTriangle className="h-3.5 w-3.5 shrink-0 text-amber-500 mt-0.5" />
                      )}
                      <div>
                        <p className="font-medium">{d.message}</p>
                        <p style={{ color: "var(--text-muted)" }}>Fix: {d.howToFix}</p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Auto-docking Serial Monitor & Plotter */}
          {serialOpen && (
            <div
              className="flex flex-col border-t h-44"
              style={{
                backgroundColor: "#0f172a",
                borderColor: "var(--border-subtle)",
                color: "#e2e8f0",
              }}
            >
              <div className="flex items-center justify-between border-b border-slate-800 px-3 py-1 text-xs">
                <div className="flex items-center gap-2">
                  <Terminal className="h-3.5 w-3.5 text-teal-400" />
                  <span className="font-semibold">Serial Monitor (9600 baud)</span>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setSerialPlotterMode((m) => !m)}
                    className={`inline-flex items-center gap-1 rounded px-2 py-0.5 text-[11px] ${
                      serialPlotterMode ? "bg-teal-600 text-white" : "bg-slate-800 text-slate-300"
                    }`}
                  >
                    <Activity className="h-3 w-3" />
                    <span>Plotter</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setAutoScrollSerial((v) => !v)}
                    className={`rounded px-2 py-0.5 text-[11px] ${
                      autoScrollSerial ? "bg-slate-700 text-white" : "bg-slate-800 text-slate-400"
                    }`}
                  >
                    Auto-scroll
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      interpreterRef.current?.reset();
                      setSnapshot(interpreterRef.current!.getSnapshot());
                    }}
                    className="inline-flex items-center gap-1 rounded bg-slate-800 px-2 py-0.5 text-[11px] text-slate-300 hover:bg-slate-700"
                  >
                    <Trash2 className="h-3 w-3" />
                    <span>Clear</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setSerialOpen(false)}
                    className="text-slate-400 hover:text-white"
                  >
                    {serialOpen ? <ChevronDown className="h-4 w-4" /> : <ChevronUp className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              <div className="flex-1 overflow-auto p-2 font-mono text-xs">
                {serialPlotterMode ? (
                  <SerialPlotterSvg values={snapshot.plotterValues} />
                ) : snapshot.serialLines.length === 0 ? (
                  <div className="text-slate-500 italic">
                    Waiting for Serial.print() / Serial.println() output...
                  </div>
                ) : (
                  <div className="space-y-0.5">
                    {snapshot.serialLines.map((line, i) => (
                      <div key={i} className="whitespace-pre-wrap break-all">
                        {line}
                      </div>
                    ))}
                    <div ref={serialEndRef} />
                  </div>
                )}
              </div>

              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!serialInput) return;
                  interpreterRef.current?.pushSerialInput(`${serialInput}\n`);
                  setSerialInput("");
                }}
                className="flex border-t border-slate-800"
              >
                <input
                  type="text"
                  value={serialInput}
                  onChange={(e) => setSerialInput(e.target.value)}
                  placeholder="Send text to Arduino Serial.read()..."
                  className="flex-1 bg-slate-950 px-3 py-1 text-xs font-mono text-slate-100 focus:outline-none"
                />
                <button
                  type="submit"
                  className="bg-teal-600 px-3 py-1 text-xs font-semibold text-white hover:bg-teal-500"
                >
                  Send
                </button>
              </form>
            </div>
          )}
        </div>
      </div>

      {/* Add Part Modal */}
      {partModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs">
          <div
            className="flex max-h-[82vh] w-full max-w-3xl flex-col rounded-2xl border shadow-2xl overflow-hidden"
            style={{
              backgroundColor: "var(--bg-surface)",
              borderColor: "var(--border-subtle)",
            }}
          >
            <div
              className="flex items-center justify-between border-b px-4 py-3"
              style={{ borderColor: "var(--border-subtle)" }}
            >
              <h2 className="text-sm font-bold">Add Component to Canvas</h2>
              <button
                type="button"
                onClick={() => setPartModalOpen(false)}
                className="rounded-lg p-1 hover:bg-black/5 dark:hover:bg-white/10"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="border-b p-3 space-y-2.5" style={{ borderColor: "var(--border-subtle)" }}>
              <div className="relative">
                <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                <input
                  type="text"
                  value={partSearch}
                  onChange={(e) => setPartSearch(e.target.value)}
                  placeholder="Search 50+ parts (LED, Servo, HC-SR04, L298N, Breadboard...)"
                  className="w-full rounded-xl border py-2 pl-9 pr-3 text-xs focus:outline-none"
                  style={{
                    backgroundColor: "var(--bg-elevated)",
                    borderColor: "var(--border-subtle)",
                  }}
                />
              </div>
              <div className="flex flex-wrap gap-1.5">
                {(["All", ...CATEGORIES] as const).map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setActiveCategory(cat)}
                    className={`rounded-full px-2.5 py-1 text-[11px] font-medium transition-colors ${
                      activeCategory === cat
                        ? "bg-teal-600 text-white"
                        : "border hover:bg-black/5 dark:hover:bg-white/10"
                    }`}
                    style={
                      activeCategory === cat ? undefined : { borderColor: "var(--border-subtle)" }
                    }
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid flex-1 grid-cols-1 gap-2 overflow-auto p-3 sm:grid-cols-2 md:grid-cols-3">
              {filteredCatalog.map((item) => (
                <button
                  key={item.type}
                  type="button"
                  onClick={() => handleAddPart(item.type)}
                  className="flex flex-col items-start rounded-xl border p-3 text-left transition-all hover:border-teal-500 hover:shadow-sm"
                  style={{
                    backgroundColor: "var(--bg-elevated)",
                    borderColor: "var(--border-subtle)",
                  }}
                >
                  <span className="text-[10px] font-semibold uppercase tracking-wider text-teal-600 dark:text-teal-400">
                    {item.category}
                  </span>
                  <span className="mt-0.5 text-xs font-bold">{item.name}</span>
                  <span className="mt-1 line-clamp-2 text-[11px]" style={{ color: "var(--text-muted)" }}>
                    {item.summary}
                  </span>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function SerialPlotterSvg({ values }: { values: number[] }) {
  if (values.length === 0) {
    return (
      <div className="flex h-full items-center justify-center text-slate-500 italic">
        Print numeric values with Serial.println(val) to plot live waveforms.
      </div>
    );
  }
  const w = 520;
  const h = 92;
  const min = Math.min(...values);
  const max = Math.max(...values);
  const span = max - min || 1;
  const pts = values
    .map((v, i) => {
      const x = (i / Math.max(1, values.length - 1)) * w;
      const y = h - 8 - ((v - min) / span) * (h - 16);
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    })
    .join(" ");

  return (
    <div className="flex h-full items-center gap-3">
      <svg viewBox={`0 0 ${w} ${h}`} className="h-full w-full rounded bg-slate-950">
        <line x1={0} y1={h / 2} x2={w} y2={h / 2} stroke="#1e293b" strokeDasharray="4 4" />
        <polyline fill="none" stroke="#14b8a6" strokeWidth={2} points={pts} />
      </svg>
      <div className="shrink-0 text-[10px] text-slate-400 space-y-1">
        <div>Max: {max}</div>
        <div>Cur: {values[values.length - 1]}</div>
        <div>Min: {min}</div>
      </div>
    </div>
  );
}
