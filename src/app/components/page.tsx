"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight, Grid, Play, Search } from "lucide-react";
import { COMPONENT_CATALOG } from "@/lib/components/catalog";
import { PartPreview } from "@/components/workbench/WokwiPartRenderer";
import type { ComponentCategory } from "@/types/arduino";

const CATEGORIES: Array<"All" | ComponentCategory> = [
  "All",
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

export default function ComponentsEncyclopediaPage() {
  const [query, setQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<"All" | ComponentCategory>("All");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return COMPONENT_CATALOG.filter((item) => {
      if (selectedCategory !== "All" && item.category !== selectedCategory) return false;
      if (!q) return true;
      return (
        item.name.toLowerCase().includes(q) ||
        item.type.toLowerCase().includes(q) ||
        item.summary.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q)
      );
    });
  }, [query, selectedCategory]);

  const grouped = useMemo(() => {
    const map = new Map<ComponentCategory, typeof filtered>();
    for (const item of filtered) {
      const list = map.get(item.category) ?? [];
      list.push(item);
      map.set(item.category, list);
    }
    return Array.from(map.entries());
  }, [filtered]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="space-y-2 max-w-2xl">
          <div className="inline-flex items-center gap-2 rounded-full bg-[#00979d]/12 px-3 py-1 text-xs font-semibold text-[#00979d] dark:text-[#14b8a6]">
            <Grid className="h-3.5 w-3.5" /> {COMPONENT_CATALOG.length}+ Parts Across 9 Categories
          </div>
          <h1 className="text-3xl font-extrabold tracking-tight">
            Component Encyclopedia
          </h1>
          <p className="text-sm" style={{ color: "var(--text-muted)" }}>
            Inspect pinouts, electrical behavior, common beginner mistakes, and launch any part
            directly inside the Playground.
          </p>
        </div>
      </div>

      {/* Search & Category Pills */}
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
            placeholder="Search components (e.g. ultrasonic, servo, OLED, shift register, DHT22)..."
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
              onClick={() => setSelectedCategory(cat)}
              className={`rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors ${
                selectedCategory === cat
                  ? "bg-[#00979d] text-white border-[#00979d]"
                  : "hover:bg-black/5 dark:hover:bg-white/5"
              }`}
              style={
                selectedCategory === cat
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

      {/* Grouped Cards */}
      <div className="space-y-8">
        {grouped.map(([category, items]) => (
          <section key={category} className="space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold tracking-tight">{category}</h2>
              <span className="text-xs font-semibold" style={{ color: "var(--text-muted)" }}>
                {items.length} parts
              </span>
            </div>

            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {items.map((item) => (
                <div
                  key={item.type}
                  className="rounded-2xl border p-4 flex flex-col justify-between gap-4 transition-all hover:border-[#00979d]/60"
                  style={{
                    backgroundColor: "var(--bg-surface)",
                    borderColor: "var(--border-subtle)",
                  }}
                >
                  <div className="space-y-3">
                    <div
                      className="flex h-28 items-center justify-center rounded-xl border overflow-hidden p-2"
                      style={{
                        backgroundColor: "var(--bg-elevated)",
                        borderColor: "var(--border-subtle)",
                      }}
                    >
                      <PartPreview type={item.type} attrs={item.defaultAttrs} />
                    </div>

                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <h3 className="font-bold text-sm">{item.name}</h3>
                        <span className="text-[11px] font-mono" style={{ color: "var(--text-muted)" }}>
                          {item.pins.length} pins
                        </span>
                      </div>
                      <p className="mt-1 text-xs line-clamp-2" style={{ color: "var(--text-muted)" }}>
                        {item.summary}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center justify-between gap-2 pt-1 border-t" style={{ borderColor: "var(--border-subtle)" }}>
                    <Link
                      href={`/components/${encodeURIComponent(item.type)}`}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-[#00979d] dark:text-[#14b8a6] hover:underline"
                    >
                      Specs &amp; Pinout <ArrowRight className="h-3.5 w-3.5" />
                    </Link>

                    <Link
                      href={`/playground?part=${encodeURIComponent(item.type)}`}
                      className="inline-flex items-center gap-1 rounded-lg border px-2.5 py-1 text-[11px] font-semibold hover:bg-black/5 dark:hover:bg-white/5"
                      style={{ borderColor: "var(--border-subtle)" }}
                    >
                      <Play className="h-3 w-3 text-[#00979d]" /> Playground
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          </section>
        ))}
      </div>

      {filtered.length === 0 && (
        <div
          className="rounded-2xl border p-10 text-center text-sm"
          style={{
            backgroundColor: "var(--bg-surface)",
            borderColor: "var(--border-subtle)",
            color: "var(--text-muted)",
          }}
        >
          No components matched &ldquo;{query}&rdquo;.
        </div>
      )}
    </div>
  );
}
