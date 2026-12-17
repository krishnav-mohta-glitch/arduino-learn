"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Cpu,
  Droplets,
  Grid,
  ShieldAlert,
  Sparkles,
  Zap,
} from "lucide-react";
import { START_HERE_ZONES } from "@/data/curriculum/academy";
import { useProgress } from "@/lib/progress/store";

type SectionTab = "water" | "breadboard" | "uno" | "safety";

const TABS: { id: SectionTab; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: "water", label: "1. Water Analogy & Ohm's Law", icon: Droplets },
  { id: "breadboard", label: "2. Breadboard Explorer", icon: Grid },
  { id: "uno", label: "3. Arduino Uno Anatomy", icon: Cpu },
  { id: "safety", label: "4. Golden Safety Rules", icon: ShieldAlert },
];

type HoleGroup =
  | { kind: "rail"; rail: "top+" | "top-" | "bot+" | "bot-"; label: string }
  | { kind: "strip"; col: number; half: "top" | "bot"; label: string };

const BB_COLS = 15;
const TOP_ROWS = ["e", "d", "c", "b", "a"];
const BOT_ROWS = ["f", "g", "h", "i", "j"];

export default function StartHerePage() {
  const { completeAcademy, progress } = useProgress();
  const [activeTab, setActiveTab] = useState<SectionTab>("water");

  // Water Analogy / Ohm's Law state
  const [voltage, setVoltage] = useState(5);
  const [resistance, setResistance] = useState(220);

  const currentMa = useMemo(() => (voltage / resistance) * 1000, [voltage, resistance]);
  const ledSafe = currentMa <= 20;
  const unoPinSafe = currentMa <= 40;

  // Breadboard Explorer state
  const [selectedHole, setSelectedHole] = useState<HoleGroup>({
    kind: "strip",
    col: 5,
    half: "top",
    label: "Terminal Strip Column 5 (a–e)",
  });

  // Uno Anatomy state
  const [selectedZoneId, setSelectedZoneId] = useState<string>(
    START_HERE_ZONES[0]?.id ?? "usb-port"
  );
  const selectedZone =
    START_HERE_ZONES.find((z) => z.id === selectedZoneId) ?? START_HERE_ZONES[0];

  const isCompleted = progress.completedAcademyIds.includes("start-here-orientation");

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 space-y-8">
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="space-y-2 max-w-2xl">
          <div className="inline-flex items-center gap-2 rounded-full bg-[#00979d]/12 px-3 py-1 text-xs font-semibold text-[#00979d] dark:text-[#14b8a6]">
            <Sparkles className="h-3.5 w-3.5" /> Zero-Experience Orientation
          </div>
          <h1 className="text-3xl font-extrabold tracking-tight">
            Start Here: Electronics &amp; Arduino Demystified
          </h1>
          <p className="text-sm" style={{ color: "var(--text-muted)" }}>
            Never touched a circuit before? Master the four core mental models in 5 minutes before
            building your first project.
          </p>
        </div>

        <button
          type="button"
          onClick={() => completeAcademy("start-here-orientation", 40)}
          disabled={isCompleted}
          className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition-colors ${
            isCompleted
              ? "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 cursor-default"
              : "text-white shadow-sm hover:opacity-90"
          }`}
          style={isCompleted ? undefined : { backgroundColor: "var(--accent-teal)" }}
        >
          <CheckCircle2 className="h-4 w-4" />
          {isCompleted ? "Orientation Completed (+40 XP)" : "Mark Orientation Complete (+40 XP)"}
        </button>
      </div>

      {/* Section Tabs */}
      <div className="flex flex-wrap gap-2">
        {TABS.map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`inline-flex items-center gap-2 rounded-xl border px-4 py-2.5 text-sm font-semibold transition-colors ${
                active
                  ? "border-[#00979d] bg-[#00979d]/12 text-[#00979d] dark:border-[#14b8a6] dark:text-[#14b8a6]"
                  : "hover:bg-black/5 dark:hover:bg-white/5"
              }`}
              style={
                active
                  ? undefined
                  : {
                      backgroundColor: "var(--bg-surface)",
                      borderColor: "var(--border-subtle)",
                      color: "var(--text-muted)",
                    }
              }
            >
              <Icon className="h-4 w-4" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Tab 1: Water Analogy & Ohm's Law */}
      {activeTab === "water" && (
        <section
          className="rounded-2xl border p-6 space-y-6"
          style={{
            backgroundColor: "var(--bg-surface)",
            borderColor: "var(--border-subtle)",
          }}
        >
          <div className="grid gap-4 md:grid-cols-3">
            {[
              {
                title: "Voltage (V) = Water Pressure",
                desc: "How strongly electrons are pushed through the wire. An Arduino Uno's digital pins push at 5 Volts (5V).",
                badge: "5V Push",
                color: "text-rose-500",
              },
              {
                title: "Current (I) = Water Flow Rate",
                desc: "How many electrons flow per second, measured in Amps or milliamps (mA). An LED wants ~10–20 mA.",
                badge: "mA Flow",
                color: "text-sky-500",
              },
              {
                title: "Resistance (R) = Pipe Width",
                desc: "A narrow bottleneck (measured in Ohms Ω) that slows current down so delicate LEDs don't burn out.",
                badge: "Ω Squeeze",
                color: "text-amber-500",
              },
            ].map((item) => (
              <div
                key={item.title}
                className="rounded-xl border p-4 space-y-2"
                style={{
                  backgroundColor: "var(--bg-elevated)",
                  borderColor: "var(--border-subtle)",
                }}
              >
                <span className={`text-xs font-bold uppercase tracking-wider ${item.color}`}>
                  {item.badge}
                </span>
                <h3 className="font-bold text-sm">{item.title}</h3>
                <p className="text-xs leading-relaxed" style={{ color: "var(--text-muted)" }}>
                  {item.desc}
                </p>
              </div>
            ))}
          </div>

          {/* Live Ohm's Law Simulator */}
          <div
            className="rounded-xl border p-5 grid gap-6 md:grid-cols-2 items-center"
            style={{
              backgroundColor: "var(--bg-elevated)",
              borderColor: "var(--border-subtle)",
            }}
          >
            <div className="space-y-4">
              <h3 className="font-bold text-base flex items-center gap-2">
                <Zap className="h-4 w-4 text-[#00979d]" />
                Interactive Ohm&apos;s Law Lab: I = V / R
              </h3>

              <div className="space-y-1.5">
                <div className="flex justify-between text-xs font-semibold">
                  <span>Voltage (Pressure)</span>
                  <span className="font-mono">{voltage.toFixed(1)} V</span>
                </div>
                <input
                  type="range"
                  min={1}
                  max={12}
                  step={0.5}
                  value={voltage}
                  onChange={(e) => setVoltage(Number(e.target.value))}
                  className="w-full accent-[#00979d]"
                  aria-label="Voltage in Volts"
                />
              </div>

              <div className="space-y-1.5">
                <div className="flex justify-between text-xs font-semibold">
                  <span>Resistance (Pipe Narrowing)</span>
                  <span className="font-mono">{resistance} Ω</span>
                </div>
                <input
                  type="range"
                  min={47}
                  max={2200}
                  step={10}
                  value={resistance}
                  onChange={(e) => setResistance(Number(e.target.value))}
                  className="w-full accent-amber-500"
                  aria-label="Resistance in Ohms"
                />
              </div>
            </div>

            <div className="space-y-3">
              <div
                className="rounded-xl border p-4 text-center space-y-1"
                style={{
                  backgroundColor: "var(--bg-surface)",
                  borderColor: "var(--border-subtle)",
                }}
              >
                <div className="text-xs font-medium" style={{ color: "var(--text-muted)" }}>
                  Resulting Current (I = {voltage.toFixed(1)}V / {resistance}Ω)
                </div>
                <div className="text-3xl font-extrabold font-mono text-[#00979d] dark:text-[#14b8a6]">
                  {currentMa.toFixed(1)} mA
                </div>
              </div>

              <div
                className={`rounded-xl border p-3 text-xs flex items-start gap-2 ${
                  ledSafe
                    ? "bg-emerald-500/10 border-emerald-500/30 text-emerald-700 dark:text-emerald-300"
                    : unoPinSafe
                    ? "bg-amber-500/10 border-amber-500/30 text-amber-700 dark:text-amber-300"
                    : "bg-rose-500/10 border-rose-500/30 text-rose-700 dark:text-rose-300"
                }`}
              >
                {ledSafe ? (
                  <CheckCircle2 className="h-4 w-4 shrink-0 mt-0.5" />
                ) : (
                  <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5" />
                )}
                <span>
                  {ledSafe
                    ? "Safe for an LED! Standard 5mm LEDs love 5–20 mA."
                    : unoPinSafe
                    ? "Too bright for most 5mm LEDs (>20 mA). Increase resistance to 220 Ω+."
                    : "Danger! Exceeds Arduino Uno's 40 mA absolute max pin rating."}
                </span>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Tab 2: Interactive Breadboard Explorer */}
      {activeTab === "breadboard" && (
        <section
          className="rounded-2xl border p-6 space-y-5"
          style={{
            backgroundColor: "var(--bg-surface)",
            borderColor: "var(--border-subtle)",
          }}
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-bold">Interactive Breadboard Explorer</h2>
              <p className="text-xs" style={{ color: "var(--text-muted)" }}>
                Click any hole below to see which hidden copper strips connect underneath the plastic.
              </p>
            </div>
            <div
              className="rounded-xl border px-3 py-1.5 text-xs font-semibold text-[#00979d] dark:text-[#14b8a6]"
              style={{
                backgroundColor: "var(--bg-elevated)",
                borderColor: "var(--border-subtle)",
              }}
            >
              Connected: {selectedHole.label}
            </div>
          </div>

          <div
            className="overflow-x-auto rounded-xl border p-4"
            style={{
              backgroundColor: "var(--bg-elevated)",
              borderColor: "var(--border-subtle)",
            }}
          >
            <svg
              viewBox="0 0 680 310"
              className="w-full max-w-3xl mx-auto select-none"
              role="img"
              aria-label="Interactive Breadboard"
            >
              <rect x="10" y="10" width="660" height="290" rx="14" fill="#f8fafc" stroke="#cbd5e1" strokeWidth="2" />

              {/* Top + and - Power Rails */}
              {(["top+", "top-"] as const).map((rail, rIdx) => {
                const y = rIdx === 0 ? 32 : 52;
                const isSelected = selectedHole.kind === "rail" && selectedHole.rail === rail;
                return (
                  <g key={rail}>
                    <line
                      x1="45"
                      y1={y}
                      x2="635"
                      y2={y}
                      stroke={rail === "top+" ? "#ef4444" : "#3b82f6"}
                      strokeWidth={isSelected ? 4 : 1.5}
                      strokeOpacity={isSelected ? 0.85 : 0.4}
                    />
                    <text x="24" y={y + 4} fontSize="12" fontWeight="bold" fill={rail === "top+" ? "#ef4444" : "#3b82f6"}>
                      {rail === "top+" ? "+" : "−"}
                    </text>
                    {Array.from({ length: BB_COLS }, (_, col) => {
                      const cx = 60 + col * 40;
                      return (
                        <circle
                          key={col}
                          cx={cx}
                          cy={y}
                          r={isSelected ? 6 : 5}
                          fill={isSelected ? "#14b8a6" : "#1e293b"}
                          className="cursor-pointer"
                          onClick={() =>
                            setSelectedHole({
                              kind: "rail",
                              rail,
                              label:
                                rail === "top+"
                                  ? "Top Positive (+) Power Rail (Horizontal)"
                                  : "Top Ground (−) Power Rail (Horizontal)",
                            })
                          }
                        />
                      );
                    })}
                  </g>
                );
              })}

              {/* Top Half Terminal Strips (a-e) */}
              {TOP_ROWS.map((rowName, rIdx) => {
                const y = 84 + rIdx * 18;
                return (
                  <g key={rowName}>
                    <text x="24" y={y + 4} fontSize="11" fill="#64748b" fontFamily="monospace">
                      {rowName}
                    </text>
                    {Array.from({ length: BB_COLS }, (_, col) => {
                      const cx = 60 + col * 40;
                      const isSel =
                        selectedHole.kind === "strip" &&
                        selectedHole.half === "top" &&
                        selectedHole.col === col;
                      return (
                        <g key={col}>
                          {rIdx === 0 && isSel && (
                            <rect
                              x={cx - 8}
                              y={74}
                              width={16}
                              height={92}
                              rx={6}
                              fill="#14b8a6"
                              fillOpacity={0.22}
                              stroke="#14b8a6"
                              strokeWidth={1.5}
                            />
                          )}
                          <rect
                            x={cx - 4.5}
                            y={y - 4.5}
                            width={9}
                            height={9}
                            rx={2}
                            fill={isSel ? "#00979d" : "#1e293b"}
                            className="cursor-pointer"
                            onClick={() =>
                              setSelectedHole({
                                kind: "strip",
                                col,
                                half: "top",
                                label: `Terminal Strip Column ${col + 1} (rows a–e)`,
                              })
                            }
                          />
                        </g>
                      );
                    })}
                  </g>
                );
              })}

              {/* Center Ravine */}
              <rect x="40" y="172" width="600" height="14" rx="4" fill="#e2e8f0" />
              <text x="340" y="182" textAnchor="middle" fontSize="9" fill="#64748b" fontWeight="bold">
                CENTER INSULATING RAVINE (TOP &amp; BOTTOM ARE SEPARATE)
              </text>

              {/* Bottom Half Terminal Strips (f-j) */}
              {BOT_ROWS.map((rowName, rIdx) => {
                const y = 198 + rIdx * 18;
                return (
                  <g key={rowName}>
                    <text x="24" y={y + 4} fontSize="11" fill="#64748b" fontFamily="monospace">
                      {rowName}
                    </text>
                    {Array.from({ length: BB_COLS }, (_, col) => {
                      const cx = 60 + col * 40;
                      const isSel =
                        selectedHole.kind === "strip" &&
                        selectedHole.half === "bot" &&
                        selectedHole.col === col;
                      return (
                        <g key={col}>
                          {rIdx === 0 && isSel && (
                            <rect
                              x={cx - 8}
                              y={188}
                              width={16}
                              height={92}
                              rx={6}
                              fill="#14b8a6"
                              fillOpacity={0.22}
                              stroke="#14b8a6"
                              strokeWidth={1.5}
                            />
                          )}
                          <rect
                            x={cx - 4.5}
                            y={y - 4.5}
                            width={9}
                            height={9}
                            rx={2}
                            fill={isSel ? "#00979d" : "#1e293b"}
                            className="cursor-pointer"
                            onClick={() =>
                              setSelectedHole({
                                kind: "strip",
                                col,
                                half: "bot",
                                label: `Terminal Strip Column ${col + 1} (rows f–j)`,
                              })
                            }
                          />
                        </g>
                      );
                    })}
                  </g>
                );
              })}

              {/* Column Numbers */}
              {Array.from({ length: BB_COLS }, (_, col) => (
                <text
                  key={col}
                  x={60 + col * 40}
                  y={292}
                  textAnchor="middle"
                  fontSize="10"
                  fill="#64748b"
                  fontFamily="monospace"
                >
                  {col + 1}
                </text>
              ))}
            </svg>
          </div>

          <div className="grid gap-3 sm:grid-cols-2 text-xs">
            <div
              className="rounded-xl border p-3"
              style={{ backgroundColor: "var(--bg-elevated)", borderColor: "var(--border-subtle)" }}
            >
              <strong>Power Rails (+ / −):</strong> Run <em>horizontally</em> along the top and
              bottom edges to distribute 5V and GND to the whole board.
            </div>
            <div
              className="rounded-xl border p-3"
              style={{ backgroundColor: "var(--bg-elevated)", borderColor: "var(--border-subtle)" }}
            >
              <strong>Terminal Strips (a–e, f–j):</strong> Run <em>vertically</em> in groups of 5
              holes, separated by the center gap so IC chips don&apos;t short out!
            </div>
          </div>
        </section>
      )}

      {/* Tab 3: Arduino Uno Anatomy */}
      {activeTab === "uno" && (
        <section
          className="rounded-2xl border p-6 grid gap-6 lg:grid-cols-12 items-start"
          style={{
            backgroundColor: "var(--bg-surface)",
            borderColor: "var(--border-subtle)",
          }}
        >
          <div className="lg:col-span-7 space-y-3">
            <h2 className="text-lg font-bold">Interactive Arduino Uno Anatomy</h2>
            <p className="text-xs" style={{ color: "var(--text-muted)" }}>
              Click any glowing hotspot on the Uno board to learn what it does.
            </p>

            {/* Interactive Board Canvas */}
            <div className="relative w-full aspect-[16/10] rounded-2xl bg-[#006e73] border-2 border-[#004f53] shadow-inner overflow-hidden select-none">
              {/* Decorative Uno outlines */}
              <div className="absolute left-[2%] top-[24%] h-[22%] w-[14%] rounded bg-slate-300 border border-slate-400 flex items-center justify-center text-[10px] font-bold text-slate-700">
                USB-B
              </div>
              <div className="absolute left-[2%] top-[66%] h-[20%] w-[15%] rounded bg-slate-900 border border-slate-700 flex items-center justify-center text-[10px] font-bold text-slate-300">
                7-12V DC
              </div>
              <div className="absolute left-[38%] top-[44%] h-[24%] w-[44%] rounded bg-slate-900 border border-slate-700 flex items-center justify-center text-xs font-mono text-slate-300">
                ATmega328P
              </div>
              <div className="absolute left-[36%] top-[6%] h-[10%] w-[56%] rounded bg-slate-900/90 border border-slate-600 flex items-center justify-center text-[10px] font-mono text-slate-200">
                DIGITAL I/O (0–13) &amp; PWM (~)
              </div>
              <div className="absolute left-[36%] top-[83%] h-[10%] w-[56%] rounded bg-slate-900/90 border border-slate-600 flex items-center justify-center text-[10px] font-mono text-slate-200">
                POWER (5V, GND) &nbsp;|&nbsp; ANALOG IN (A0–A5)
              </div>

              {/* Hotspots */}
              {START_HERE_ZONES.map((zone, idx) => {
                const active = zone.id === selectedZone.id;
                return (
                  <button
                    key={zone.id}
                    type="button"
                    onClick={() => setSelectedZoneId(zone.id)}
                    style={{ left: `${zone.x}%`, top: `${zone.y}%` }}
                    aria-label={zone.title}
                    className={`absolute -translate-x-1/2 -translate-y-1/2 flex h-7 w-7 items-center justify-center rounded-full text-xs font-bold transition-transform ${
                      active
                        ? "scale-125 bg-amber-400 text-slate-950 ring-4 ring-amber-300/60 z-10"
                        : "bg-white text-slate-900 hover:scale-110 shadow"
                    }`}
                  >
                    {idx + 1}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Zone Detail Panel */}
          <div
            className="lg:col-span-5 rounded-xl border p-5 space-y-4"
            style={{
              backgroundColor: "var(--bg-elevated)",
              borderColor: "var(--border-subtle)",
            }}
          >
            <div className="text-xs font-bold uppercase tracking-wider text-[#00979d] dark:text-[#14b8a6]">
              Zone Details
            </div>
            <h3 className="text-lg font-bold">{selectedZone.title}</h3>
            <p className="text-sm leading-relaxed">{selectedZone.role}</p>
            <div
              className="rounded-xl border p-3.5 text-xs space-y-1"
              style={{
                backgroundColor: "var(--bg-surface)",
                borderColor: "var(--border-subtle)",
              }}
            >
              <div className="font-bold text-amber-500">Beginner Tip</div>
              <p style={{ color: "var(--text-muted)" }}>{selectedZone.beginnerTip}</p>
            </div>

            <div className="flex flex-wrap gap-1.5 pt-2">
              {START_HERE_ZONES.map((z, idx) => (
                <button
                  key={z.id}
                  type="button"
                  onClick={() => setSelectedZoneId(z.id)}
                  className={`rounded-lg px-2.5 py-1 text-xs font-semibold border transition-colors ${
                    z.id === selectedZone.id
                      ? "bg-[#00979d] text-white border-[#00979d]"
                      : "hover:bg-black/5 dark:hover:bg-white/5"
                  }`}
                  style={z.id === selectedZone.id ? undefined : { borderColor: "var(--border-subtle)" }}
                >
                  {idx + 1}. {z.title.split("(")[0].trim()}
                </button>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Tab 4: Golden Safety Rules + CTA */}
      {activeTab === "safety" && (
        <section
          className="rounded-2xl border p-6 space-y-6"
          style={{
            backgroundColor: "var(--bg-surface)",
            borderColor: "var(--border-subtle)",
          }}
        >
          <h2 className="text-lg font-bold">4 Golden Safety Rules (Never Fry Your Board)</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            {[
              {
                title: "1. Always Use a Resistor with LEDs",
                body: "An LED has almost zero internal resistance once turned on. Put a 220 Ω – 1 kΩ resistor in series so current stays safely under 20 mA.",
              },
              {
                title: "2. Never Short 5V Directly to GND",
                body: "Connecting 5V straight to GND with no load creates a dead short that trips your USB port or overheats the voltage regulator.",
              },
              {
                title: "3. Respect the 20 mA / 40 mA Pin Limit",
                body: "Digital pins are logic signals, not motor power supplies. Use a transistor, MOSFET, or L298N driver for motors and relays.",
              },
              {
                title: "4. Unplug Power Before Rewiring",
                body: "Always disconnect USB or battery power before moving wires on a real breadboard to avoid accidental short circuits.",
              },
            ].map((rule) => (
              <div
                key={rule.title}
                className="rounded-xl border p-4 space-y-1.5"
                style={{
                  backgroundColor: "var(--bg-elevated)",
                  borderColor: "var(--border-subtle)",
                }}
              >
                <h3 className="font-bold text-sm">{rule.title}</h3>
                <p className="text-xs leading-relaxed" style={{ color: "var(--text-muted)" }}>
                  {rule.body}
                </p>
              </div>
            ))}
          </div>

          <div
            className="flex flex-wrap items-center justify-between gap-4 rounded-xl border p-5"
            style={{
              backgroundColor: "var(--bg-elevated)",
              borderColor: "var(--border-subtle)",
            }}
          >
            <div>
              <h3 className="font-bold text-base">Ready for Your First Real Build?</h3>
              <p className="text-xs" style={{ color: "var(--text-muted)" }}>
                Jump into Beginner Project 1: Onboard LED Blink with step-by-step guidance.
              </p>
            </div>
            <Link
              href="/projects/beginner/onboard-blink"
              className="inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-sm font-semibold text-white shadow-sm hover:opacity-90"
              style={{ backgroundColor: "var(--accent-teal)" }}
            >
              Start Beginner Project 1 <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </section>
      )}
    </div>
  );
}
