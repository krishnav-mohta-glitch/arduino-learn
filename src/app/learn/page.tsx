"use client";

import React from "react";
import Link from "next/link";
import {
  ArrowRight,
  BookOpen,
  Code2,
  Compass,
  Cpu,
  FileCode2,
} from "lucide-react";
import {
  ARDUINO_REFERENCE,
  CIRCUIT_MODULES,
  CODING_MODULES,
} from "@/data/curriculum/academy";
import { useProgress } from "@/lib/progress/store";

export default function LearnHubPage() {
  const { progress } = useProgress();

  const codingDone = CODING_MODULES.filter((m) =>
    progress.completedAcademyIds.includes(m.id)
  ).length;
  const circuitDone = CIRCUIT_MODULES.filter((m) =>
    progress.completedAcademyIds.includes(m.id)
  ).length;

  const cards = [
    {
      href: "/learn/coding",
      icon: Code2,
      title: "Coding Academy (C++)",
      badge: `${codingDone}/${CODING_MODULES.length} Completed`,
      desc: "10 interactive C++ lessons with a live editable Arduino interpreter showing pin voltages and Serial Monitor output.",
      cta: "Open Coding Academy",
    },
    {
      href: "/learn/circuits",
      icon: Cpu,
      title: "Circuit Making Academy",
      badge: `${circuitDone}/${CIRCUIT_MODULES.length} Completed`,
      desc: "8 foundational hardware lessons plus a live Resistor Color Band Calculator and Pull-Up/Pull-Down switch lab.",
      cta: "Open Circuit Academy",
    },
    {
      href: "/learn/reference",
      icon: FileCode2,
      title: "Arduino C++ Reference",
      badge: `${ARDUINO_REFERENCE.length} Entries`,
      desc: "Searchable cheatsheet for Digital I/O, Analog I/O, Time, Math, Serial, Control, and common gotchas.",
      cta: "Browse Reference",
    },
    {
      href: "/start-here",
      icon: Compass,
      title: "Start Here Orientation",
      badge: "Zero Experience",
      desc: "Water-analogy Ohm's Law, clickable breadboard rails, and interactive Arduino Uno pin anatomy.",
      cta: "Go to Start Here",
    },
  ];

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 space-y-8">
      <div className="space-y-2 max-w-2xl">
        <div className="inline-flex items-center gap-2 rounded-full bg-[#00979d]/12 px-3 py-1 text-xs font-semibold text-[#00979d] dark:text-[#14b8a6]">
          <BookOpen className="h-3.5 w-3.5" /> Interactive Academy
        </div>
        <h1 className="text-3xl font-extrabold tracking-tight">
          Learn Arduino Coding &amp; Circuits
        </h1>
        <p className="text-sm" style={{ color: "var(--text-muted)" }}>
          Build rock-solid fundamentals in both C++ firmware and hardware wiring, with live
          interactive sandboxes inside every lesson.
        </p>
      </div>

      <div className="grid gap-5 md:grid-cols-2">
        {cards.map((c) => {
          const Icon = c.icon;
          return (
            <Link
              key={c.href}
              href={c.href}
              className="group rounded-2xl border p-6 flex flex-col justify-between gap-4 transition-all hover:-translate-y-0.5 hover:shadow-md"
              style={{
                backgroundColor: "var(--bg-surface)",
                borderColor: "var(--border-subtle)",
              }}
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <div
                    className="flex h-11 w-11 items-center justify-center rounded-xl text-[#00979d] dark:text-[#14b8a6]"
                    style={{ backgroundColor: "var(--bg-elevated)" }}
                  >
                    <Icon className="h-5 w-5" />
                  </div>
                  <span
                    className="rounded-full border px-2.5 py-0.5 text-xs font-semibold"
                    style={{
                      backgroundColor: "var(--bg-elevated)",
                      borderColor: "var(--border-subtle)",
                    }}
                  >
                    {c.badge}
                  </span>
                </div>
                <h2 className="text-lg font-bold group-hover:text-[#00979d] dark:group-hover:text-[#14b8a6] transition-colors">
                  {c.title}
                </h2>
                <p className="text-sm leading-relaxed" style={{ color: "var(--text-muted)" }}>
                  {c.desc}
                </p>
              </div>
              <div className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#00979d] dark:text-[#14b8a6]">
                {c.cta} <ArrowRight className="h-4 w-4" />
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
