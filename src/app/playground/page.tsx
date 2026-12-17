"use client";

import React, { Suspense, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { Play, FolderOpen, Sparkles } from "lucide-react";
import { WorkbenchSplitPane } from "@/components/workbench/WorkbenchSplitPane";
import { getComponentByType } from "@/lib/components/catalog";
import { PROJECTS } from "@/data/curriculum/projects";
import { useProgress } from "@/lib/progress/store";
import type { CircuitDiagram } from "@/types/arduino";

const STARTER_DIAGRAM: CircuitDiagram = {
  parts: [
    { id: "uno", type: "wokwi-arduino-uno", top: 40, left: 40 },
    { id: "r1", type: "wokwi-resistor", top: 90, left: 370, attrs: { value: "220" } },
    { id: "led1", type: "wokwi-led", top: 80, left: 470, attrs: { color: "red" } },
  ],
  connections: [
    { id: "w1", from: "uno:9", to: "r1:1", color: "red" },
    { id: "w2", from: "r1:2", to: "led1:A", color: "red" },
    { id: "w3", from: "led1:C", to: "uno:GND.1", color: "black" },
  ],
};

const STARTER_CODE = `const int LED_PIN = 9;

void setup() {
  pinMode(LED_PIN, OUTPUT);
  Serial.begin(9600);
  Serial.println("Playground ready!");
}

void loop() {
  digitalWrite(LED_PIN, HIGH);
  delay(500);
  digitalWrite(LED_PIN, LOW);
  delay(500);
}
`;

function PlaygroundInner() {
  const searchParams = useSearchParams();
  const partParam = searchParams.get("part");
  const { progress } = useProgress();

  const initialFromPart = useMemo(() => {
    if (!partParam) return null;
    const item = getComponentByType(partParam);
    if (!item) return null;
    return {
      key: `part:${item.type}`,
      title: `${item.name} Sandbox`,
      code: item.starterCode,
      diagram: item.starterDiagram,
    };
  }, [partParam]);

  const [selectedSourceKey, setSelectedSourceKey] = useState<string>(
    initialFromPart ? initialFromPart.key : "starter:default"
  );

  const activeConfig = useMemo(() => {
    if (initialFromPart && selectedSourceKey === initialFromPart.key) {
      return initialFromPart;
    }
    if (selectedSourceKey.startsWith("sketch:")) {
      const id = selectedSourceKey.slice("sketch:".length);
      const found = progress.savedSketches.find((s) => s.id === id);
      if (found) {
        return {
          key: selectedSourceKey,
          title: found.title,
          code: found.code,
          diagram: found.diagram,
        };
      }
    }
    if (selectedSourceKey.startsWith("project:")) {
      const slug = selectedSourceKey.slice("project:".length);
      const proj = PROJECTS.find((p) => `${p.tier}/${p.slug}` === slug);
      if (proj) {
        return {
          key: selectedSourceKey,
          title: `${proj.title} (Template)`,
          code: proj.solutionCode,
          diagram: proj.solutionDiagram,
        };
      }
    }
    return {
      key: "starter:default",
      title: "Uno + LED + 220 Ω Resistor",
      code: STARTER_CODE,
      diagram: STARTER_DIAGRAM,
    };
  }, [selectedSourceKey, initialFromPart, progress.savedSketches]);

  return (
    <div className="mx-auto max-w-[1600px] px-4 py-4 sm:px-6 space-y-3">
      {/* Toolbar */}
      <div
        className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border px-4 py-3"
        style={{
          backgroundColor: "var(--bg-surface)",
          borderColor: "var(--border-subtle)",
        }}
      >
        <div className="flex items-center gap-2.5">
          <Play className="h-5 w-5 text-[#00979d] dark:text-[#14b8a6]" />
          <div>
            <h1 className="text-base font-bold leading-tight">Arduino Playground</h1>
            <p className="text-xs" style={{ color: "var(--text-muted)" }}>
              Free-build circuit &amp; C++ sandbox — wire any component and run live simulations.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {/* Load Template */}
          <label className="flex items-center gap-2 text-xs font-semibold">
            <Sparkles className="h-3.5 w-3.5 text-amber-500" />
            <span>Template:</span>
            <select
              value={selectedSourceKey}
              onChange={(e) => setSelectedSourceKey(e.target.value)}
              className="rounded-lg border px-2.5 py-1.5 text-xs font-medium"
              style={{
                backgroundColor: "var(--bg-elevated)",
                borderColor: "var(--border-subtle)",
              }}
            >
              {initialFromPart && (
                <option value={initialFromPart.key}>{initialFromPart.title}</option>
              )}
              <option value="starter:default">Starter: Uno + LED + 220Ω</option>
              <optgroup label="Project Templates">
                {PROJECTS.slice(0, 12).map((p) => (
                  <option key={`${p.tier}/${p.slug}`} value={`project:${p.tier}/${p.slug}`}>
                    [{p.tier.toUpperCase()}] {p.title}
                  </option>
                ))}
              </optgroup>
              {progress.savedSketches.length > 0 && (
                <optgroup label="My Saved Sketches">
                  {progress.savedSketches.map((s) => (
                    <option key={s.id} value={`sketch:${s.id}`}>
                      {s.title}
                    </option>
                  ))}
                </optgroup>
              )}
            </select>
          </label>

          {progress.savedSketches.length > 0 && (
            <span className="inline-flex items-center gap-1 text-xs" style={{ color: "var(--text-muted)" }}>
              <FolderOpen className="h-3.5 w-3.5" /> {progress.savedSketches.length} saved
            </span>
          )}
        </div>
      </div>

      {/* Workbench */}
      <WorkbenchSplitPane
        key={activeConfig.key}
        initialCode={activeConfig.code}
        initialDiagram={activeConfig.diagram}
        title={activeConfig.title}
        subtitle="Edit code, add parts, wire pins, and click Run"
        heightClassName="h-[calc(100vh-13rem)] min-h-[620px]"
      />
    </div>
  );
}

export default function PlaygroundPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-7xl px-4 py-12 text-sm" style={{ color: "var(--text-muted)" }}>
          Loading Playground...
        </div>
      }
    >
      <PlaygroundInner />
    </Suspense>
  );
}
