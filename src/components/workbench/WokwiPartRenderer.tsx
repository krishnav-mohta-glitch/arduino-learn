"use client";

import React, { useEffect, useRef, useState } from "react";
import { getComponentByType } from "@/lib/components/catalog";
import type { SimSnapshot } from "@/lib/simulator/cpp-interpreter";
import type { CircuitDiagram, CircuitPart, PartPin, PinRole } from "@/types/arduino";
import { CustomSvgParts } from "./CustomSvgParts";

let wokwiLoadedPromise: Promise<void> | null = null;

function ensureWokwiElementsLoaded(): Promise<void> {
  if (typeof window === "undefined") return Promise.resolve();
  if (!wokwiLoadedPromise) {
    wokwiLoadedPromise = import("@wokwi/elements").then(() => undefined);
  }
  return wokwiLoadedPromise;
}

export interface PartPreviewProps {
  type: string;
  attrs?: Record<string, string | number | boolean>;
  snapshot?: SimSnapshot;
  partId?: string;
  onInteractiveEvent?: (eventName: string, payload: unknown) => void;
}

export interface WokwiPartRendererProps {
  part: CircuitPart;
  snapshot?: SimSnapshot;
  diagram?: CircuitDiagram;
  isSimRunning?: boolean;
  onInteractiveEvent?: (partId: string, eventName: string, payload: unknown) => void;
  onPinsResolved?: (partId: string, pins: PartPin[]) => void;
}

interface WokwiElementPinInfo {
  name: string;
  x: number;
  y: number;
  signals?: { type?: string }[];
}

function inferPinRole(name: string, catalogPins?: PartPin[]): PinRole {
  const existing = catalogPins?.find((p) => p.name === name);
  if (existing) return existing.role;
  const upper = name.toUpperCase();
  if (upper.includes("GND") || upper === "VSS" || upper === "C") return "gnd";
  if (upper === "5V" || upper === "3.3V" || upper === "3V3" || upper === "VCC" || upper === "VIN" || upper === "V+") {
    return "power";
  }
  if (upper.startsWith("A") && /^A\d/.test(upper)) return "analog";
  if (upper === "SDA" || upper === "SCL") return "i2c";
  if (upper === "TX" || upper === "RX") return "uart";
  return "digital";
}

function findConnectedBoardPin(
  partId: string,
  targetPinName: string,
  diagram?: CircuitDiagram
): string | null {
  if (!diagram) return null;
  const fullRef = `${partId}:${targetPinName}`;
  const visited = new Set<string>([fullRef]);
  const queue: string[] = [fullRef];

  while (queue.length > 0) {
    const cur = queue.shift()!;
    for (const conn of diagram.connections) {
      let next: string | null = null;
      if (conn.from === cur) next = conn.to;
      else if (conn.to === cur) next = conn.from;
      if (!next || visited.has(next)) continue;

      const [nextPartId, nextPin] = next.split(":");
      const nextPart = diagram.parts.find((p) => p.id === nextPartId);
      if (nextPart && (nextPart.type.includes("arduino") || nextPart.type.includes("esp32"))) {
        return nextPin;
      }
      visited.add(next);
      queue.push(next);

      // Traverse across resistors so LEDs behind a 220Ω resistor still light up!
      if (nextPart?.type === "wokwi-resistor") {
        const otherPin = nextPin === "1" ? `${nextPartId}:2` : `${nextPartId}:1`;
        if (!visited.has(otherPin)) {
          visited.add(otherPin);
          queue.push(otherPin);
        }
      }
    }
  }
  return null;
}

export function WokwiPartRenderer({
  part,
  snapshot,
  diagram,
  isSimRunning = false,
  onInteractiveEvent,
  onPinsResolved,
}: WokwiPartRendererProps) {
  const catalogItem = getComponentByType(part.type);
  const tagName = catalogItem?.wokwiTag;
  const customKind = catalogItem?.customKind;

  const containerRef = useRef<HTMLDivElement>(null);
  const elRef = useRef<HTMLElement | null>(null);
  const [elementsReady, setElementsReady] = useState(false);

  useEffect(() => {
    let mounted = true;
    ensureWokwiElementsLoaded().then(() => {
      if (mounted) setElementsReady(true);
    });
    return () => {
      mounted = false;
    };
  }, []);

  // Create and mount the Wokwi custom element
  useEffect(() => {
    if (!elementsReady || !tagName || !containerRef.current) return;
    const container = containerRef.current;
    container.innerHTML = "";
    const el = document.createElement(tagName) as HTMLElement & {
      pinInfo?: WokwiElementPinInfo[];
    };
    elRef.current = el;

    // Apply default & part attributes
    const mergedAttrs = {
      ...(catalogItem?.defaultAttrs ?? {}),
      ...(part.attrs ?? {}),
    };
    for (const [k, v] of Object.entries(mergedAttrs)) {
      if (v === undefined || v === null || v === false) continue;
      if (v === true) {
        el.setAttribute(k, "");
      } else {
        el.setAttribute(k, String(v));
      }
    }

    container.appendChild(el);

    // Resolve live pinInfo after element upgrades/renders
    const resolvePins = () => {
      if (!onPinsResolved) return;
      const rawPins = (el as unknown as { pinInfo?: WokwiElementPinInfo[] }).pinInfo;
      if (Array.isArray(rawPins) && rawPins.length > 0) {
        const mapped: PartPin[] = rawPins.map((p) => ({
          name: p.name,
          x: p.x,
          y: p.y,
          role: inferPinRole(p.name, catalogItem?.pins),
        }));
        onPinsResolved(part.id, mapped);
      }
    };

    const rafId = requestAnimationFrame(resolvePins);
    const timerId = setTimeout(resolvePins, 60);

    // Attach interactive listeners
    const listeners: Array<[string, EventListener]> = [];
    const bind = (eventName: string, extract: (ev: Event) => unknown) => {
      const fn: EventListener = (ev) => {
        onInteractiveEvent?.(part.id, eventName, extract(ev));
      };
      el.addEventListener(eventName, fn);
      listeners.push([eventName, fn]);
    };

    bind("button-press", (ev) => (ev as CustomEvent).detail ?? true);
    bind("button-release", (ev) => (ev as CustomEvent).detail ?? false);
    bind("input", () => (el as unknown as { value?: number }).value ?? 0);
    bind("rotate-cw", () => 1);
    bind("rotate-ccw", () => -1);
    bind("switch-change", () => (el as unknown as { value?: unknown }).value);

    return () => {
      cancelAnimationFrame(rafId);
      clearTimeout(timerId);
      for (const [evName, fn] of listeners) {
        el.removeEventListener(evName, fn);
      }
      elRef.current = null;
      container.innerHTML = "";
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [elementsReady, tagName, part.id, JSON.stringify(part.attrs)]);

  // Bind live SimSnapshot state onto the Wokwi DOM element
  useEffect(() => {
    const el = elRef.current as (HTMLElement & Record<string, unknown>) | null;
    if (!el || !tagName) return;

    if (
      tagName === "wokwi-arduino-uno" ||
      tagName === "wokwi-arduino-nano" ||
      tagName === "wokwi-arduino-mega" ||
      tagName === "wokwi-esp32-devkit-v1"
    ) {
      el.ledPower = isSimRunning;
      const pin13 = snapshot?.pins["13"];
      el.led13 = Boolean(pin13 && (pin13.digital === 1 || pin13.pwm > 0));
      return;
    }

    if (tagName === "wokwi-led") {
      const boardPin = findConnectedBoardPin(part.id, "A", diagram) ?? "13";
      const st = snapshot?.pins[boardPin];
      const active = Boolean(st && (st.digital === 1 || st.pwm > 0));
      const brightness = st
        ? st.pwm > 0
          ? Math.min(1, st.pwm / 255)
          : st.digital === 1
            ? 1
            : 0
        : 0;
      el.value = active;
      el.brightness = brightness;
      return;
    }

    if (tagName === "wokwi-rgb-led") {
      const rPin = findConnectedBoardPin(part.id, "R", diagram) ?? "9";
      const gPin = findConnectedBoardPin(part.id, "G", diagram) ?? "10";
      const bPin = findConnectedBoardPin(part.id, "B", diagram) ?? "11";
      const toFrac = (pinName: string) => {
        const st = snapshot?.pins[pinName];
        if (!st) return 0;
        return st.pwm > 0 ? Math.min(1, st.pwm / 255) : st.digital === 1 ? 1 : 0;
      };
      el.ledRed = toFrac(rPin);
      el.ledGreen = toFrac(gPin);
      el.ledBlue = toFrac(bPin);
      return;
    }

    if (tagName === "wokwi-servo") {
      const pwmPin = findConnectedBoardPin(part.id, "PWM", diagram) ?? "9";
      const angle = snapshot?.servoAngles[pwmPin] ?? Object.values(snapshot?.servoAngles ?? {})[0];
      if (typeof angle === "number") {
        el.angle = angle;
      }
      return;
    }

    if (tagName === "wokwi-lcd1602" || tagName === "wokwi-lcd2004") {
      if (snapshot?.lcdText) {
        const row0 = (snapshot.lcdText[0] ?? "").padEnd(16, " ").slice(0, 16);
        const row1 = (snapshot.lcdText[1] ?? "").padEnd(16, " ").slice(0, 16);
        el.text = `${row0}${row1}`;
      }
      return;
    }

    if (tagName === "wokwi-buzzer") {
      const sigPin = findConnectedBoardPin(part.id, "1", diagram);
      const pinTone = sigPin ? (snapshot?.pins[sigPin]?.toneFreq ?? 0) : 0;
      el.hasSignal = Boolean((snapshot?.buzzerFreq ?? 0) > 0 || pinTone > 0);
      return;
    }

    if (tagName === "wokwi-led-bar-graph") {
      const vals: number[] = [];
      for (let i = 2; i <= 11; i++) {
        const st = snapshot?.pins[String(i)];
        vals.push(st && (st.digital === 1 || st.pwm > 0) ? 1 : 0);
      }
      el.values = vals;
      return;
    }

    if (tagName === "wokwi-7segment") {
      const segPins = ["A", "B", "C", "D", "E", "F", "G", "DP"];
      const vals = segPins.map((sp) => {
        const bp = findConnectedBoardPin(part.id, sp, diagram);
        const st = bp ? snapshot?.pins[bp] : undefined;
        return st && st.digital === 1 ? 1 : 0;
      });
      if (vals.some((v) => v === 1)) {
        el.values = vals;
      }
    }
  }, [snapshot, tagName, part.id, diagram, isSimRunning]);

  if (customKind) {
    return (
      <CustomSvgParts
        kind={customKind}
        attrs={part.attrs}
        snapshot={snapshot}
        width={catalogItem?.width}
        height={catalogItem?.height}
      />
    );
  }

  if (!tagName) {
    return (
      <div className="rounded-lg border border-slate-500/40 bg-slate-800/80 px-3 py-2 text-xs text-slate-200">
        {part.type}
      </div>
    );
  }

  return (
    <div
      ref={containerRef}
      style={{
        width: catalogItem?.width,
        height: catalogItem?.height,
        display: "inline-block",
      }}
    />
  );
}

export function PartPreview({
  type,
  attrs,
  snapshot,
  partId = "preview",
  onInteractiveEvent,
}: PartPreviewProps) {
  const catalogItem = getComponentByType(type);
  const part: CircuitPart = {
    id: partId,
    type,
    top: 0,
    left: 0,
    attrs: attrs ?? catalogItem?.defaultAttrs,
  };

  return (
    <div className="inline-flex items-center justify-center">
      <WokwiPartRenderer
        part={part}
        snapshot={snapshot}
        onInteractiveEvent={
          onInteractiveEvent
            ? (_pid, evName, payload) => onInteractiveEvent(evName, payload)
            : undefined
        }
      />
    </div>
  );
}
