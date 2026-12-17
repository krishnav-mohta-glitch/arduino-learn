"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowLeft, BookOpen, Search, AlertCircle } from "lucide-react";
import {
  ARDUINO_REFERENCE,
  type ArduinoReferenceItem,
} from "@/data/curriculum/academy";

const CATEGORIES: Array<"All" | ArduinoReferenceItem["category"]> = [
  "All",
  "Digital I/O",
  "Analog I/O",
  "Time",
  "Math",
  "Serial",
  "Control",
  "Interrupts",
  "Constants",
];

export default function ReferencePage() {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<"All" | ArduinoReferenceItem["category"]>("All");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return ARDUINO_REFERENCE.filter((item) => {
      const catOk = category === "All" || item.category === category;
      if (!catOk) return false;
      if (!q) return true;
      return (
        item.name.toLowerCase().includes(q) ||
        item.signature.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q) ||
        item.gotcha.toLowerCase().includes(q)
      );
    });
  }, [query, category]);

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 space-y-6">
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
            <BookOpen className="h-6 w-6" style={{ color: "var(--accent-teal)" }} />
            Arduino C++ Reference Cheatsheet
          </h1>
        </div>
      </div>

      {/* Search & Category Filter */}
      <div className="space-y-3">
        <div className="relative">
          <Search
            className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4"
            style={{ color: "var(--text-muted)" }}
          />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search functions, e.g. pinMode, analogWrite, millis, Serial..."
            className="w-full rounded-xl border pl-10 pr-4 py-2.5 text-sm outline-none focus:border-[#00979d]"
            style={{
              backgroundColor: "var(--bg-surface)",
              borderColor: "var(--border-subtle)",
            }}
          />
        </div>

        <div className="flex flex-wrap gap-1.5">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className={`rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors ${
                category === cat
                  ? "bg-[#00979d] text-white border-[#00979d]"
                  : "hover:bg-black/5 dark:hover:bg-white/5"
              }`}
              style={
                category === cat
                  ? undefined
                  : {
                      backgroundColor: "var(--bg-surface)",
                      borderColor: "var(--border-subtle)",
                      color: "var(--text-muted)",
                    }
              }
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Entries */}
      <div className="grid gap-4 md:grid-cols-2">
        {filtered.map((item) => (
          <div
            key={item.name}
            className="rounded-2xl border p-5 space-y-3"
            style={{
              backgroundColor: "var(--bg-surface)",
              borderColor: "var(--border-subtle)",
            }}
          >
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-bold text-base font-mono text-[#00979d] dark:text-[#14b8a6]">
                {item.name}
              </h2>
              <span
                className="rounded-full border px-2.5 py-0.5 text-[11px] font-semibold"
                style={{
                  backgroundColor: "var(--bg-elevated)",
                  borderColor: "var(--border-subtle)",
                }}
              >
                {item.category}
              </span>
            </div>

            <code
              className="block rounded-lg px-3 py-1.5 text-xs font-mono"
              style={{ backgroundColor: "var(--bg-elevated)" }}
            >
              {item.signature}
            </code>

            <p className="text-xs leading-relaxed" style={{ color: "var(--text-muted)" }}>
              {item.description}
            </p>

            <pre
              className="overflow-x-auto rounded-lg p-3 text-xs font-mono"
              style={{ backgroundColor: "#0f172a", color: "#e2e8f0" }}
            >
              <code>{item.example}</code>
            </pre>

            <div className="flex items-start gap-2 rounded-lg bg-amber-500/10 border border-amber-500/25 p-2.5 text-xs text-amber-700 dark:text-amber-300">
              <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
              <span>
                <strong>Gotcha:</strong> {item.gotcha}
              </span>
            </div>
          </div>
        ))}
      </div>

      {filtered.length === 0 && (
        <div
          className="rounded-2xl border p-8 text-center text-sm"
          style={{
            backgroundColor: "var(--bg-surface)",
            borderColor: "var(--border-subtle)",
            color: "var(--text-muted)",
          }}
        >
          No reference entries match &ldquo;{query}&rdquo;.
        </div>
      )}
    </div>
  );
}
