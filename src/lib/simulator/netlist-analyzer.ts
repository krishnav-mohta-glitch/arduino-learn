import type {
  CircuitDiagram,
  ProjectCheckRule,
  SimDiagnostic,
} from "@/types/arduino";
import type { SimSnapshot } from "./cpp-interpreter";

class UnionFind {
  private parent = new Map<string, string>();

  find(x: string): string {
    let cur = x;
    if (!this.parent.has(cur)) {
      this.parent.set(cur, cur);
      return cur;
    }
    while (this.parent.get(cur) !== cur) {
      const p = this.parent.get(cur)!;
      const gp = this.parent.get(p) ?? p;
      this.parent.set(cur, gp);
      cur = p;
    }
    return cur;
  }

  union(a: string, b: string): void {
    const ra = this.find(a);
    const rb = this.find(b);
    if (ra !== rb) {
      this.parent.set(rb, ra);
    }
  }

  keys(): IterableIterator<string> {
    return this.parent.keys();
  }
}

const UNO_PWM_PINS = new Set(["3", "5", "6", "9", "10", "11"]);

function parseBreadboardStrip(pinRef: string): string | null {
  const colonIdx = pinRef.indexOf(":");
  if (colonIdx === -1) return null;
  const partId = pinRef.slice(0, colonIdx);
  const pinName = pinRef.slice(colonIdx + 1);

  if (pinName === "tp+" || pinName.startsWith("tp+")) return `${partId}:__rail_tp+`;
  if (pinName === "tp-" || pinName.startsWith("tp-")) return `${partId}:__rail_tp-`;
  if (pinName === "bp+" || pinName.startsWith("bp+")) return `${partId}:__rail_bp+`;
  if (pinName === "bp-" || pinName.startsWith("bp-")) return `${partId}:__rail_bp-`;

  const mTop = pinName.match(/^(\d+t)\.[a-e]$/);
  if (mTop) return `${partId}:__strip_${mTop[1]}`;

  const mBot = pinName.match(/^(\d+b)\.[f-j]$/);
  if (mBot) return `${partId}:__strip_${mBot[1]}`;

  return null;
}

function parseResistorOhms(val: unknown): number {
  if (typeof val === "number") return val;
  if (typeof val !== "string") return 220;
  const s = val.trim().toLowerCase();
  if (s.endsWith("k")) return parseFloat(s) * 1000;
  if (s.endsWith("m")) return parseFloat(s) * 1_000_000;
  const n = parseFloat(s);
  return Number.isNaN(n) ? 220 : n;
}

function extractConstMap(code: string): Record<string, string> {
  const map: Record<string, string> = { LED_BUILTIN: "13" };
  const defineRe = /^\s*#define\s+([A-Za-z_]\w*)\s+([^\s/]+)/gm;
  let m: RegExpExecArray | null;
  while ((m = defineRe.exec(code)) !== null) {
    map[m[1]] = m[2];
  }
  const constRe = /\b(?:const\s+)?(?:int|byte|uint8_t)\s+([A-Za-z_]\w*)\s*=\s*([A-Za-z0-9_]+)\s*;/g;
  while ((m = constRe.exec(code)) !== null) {
    map[m[1]] = m[2];
  }
  return map;
}

function resolveCodePin(raw: string, constMap: Record<string, string>): string | null {
  const cleaned = (constMap[raw.trim()] ?? raw.trim()).replace(/['"]/g, "");
  if (/^A[0-5]$/i.test(cleaned)) return cleaned.toUpperCase();
  if (/^\d+$/.test(cleaned)) return cleaned;
  return null;
}

function isGndPin(pinRef: string): boolean {
  const pin = pinRef.split(":")[1] ?? "";
  return pin === "GND" || pin.startsWith("GND.") || pin === "VSS";
}

function is5VPin(pinRef: string): boolean {
  const pin = pinRef.split(":")[1] ?? "";
  return pin === "5V" || pin.startsWith("5V.");
}

function is33VPin(pinRef: string): boolean {
  const pin = pinRef.split(":")[1] ?? "";
  return pin === "3.3V" || pin === "3V3";
}

function isSourceOrGpioPin(pinRef: string, diagram: CircuitDiagram): boolean {
  const [partId, pin = ""] = pinRef.split(":");
  const part = diagram.parts.find((p) => p.id === partId);
  if (!part) return false;
  if (is5VPin(pinRef) || is33VPin(pinRef)) return true;
  if (part.type.includes("arduino") || part.type.includes("esp32")) {
    return /^(\d+|A\d+|D\d+)$/.test(pin);
  }
  return false;
}

export function analyzeCircuit(
  diagram: CircuitDiagram,
  code: string,
  snapshot?: SimSnapshot,
  rules?: ProjectCheckRule[]
): {
  diagnostics: SimDiagnostic[];
  passedRules: string[];
  failedRules: string[];
  nodes: Map<string, string>;
} {
  const diagnostics: SimDiagnostic[] = [];
  const wireUF = new UnionFind();
  const fullUF = new UnionFind();

  const addBreadboardStrip = (uf: UnionFind, pinRef: string) => {
    uf.find(pinRef);
    const strip = parseBreadboardStrip(pinRef);
    if (strip) uf.union(pinRef, strip);
  };

  // Seed all part pins and breadboard strips
  for (const conn of diagram.connections) {
    addBreadboardStrip(wireUF, conn.from);
    addBreadboardStrip(wireUF, conn.to);
    wireUF.union(conn.from, conn.to);

    addBreadboardStrip(fullUF, conn.from);
    addBreadboardStrip(fullUF, conn.to);
    fullUF.union(conn.from, conn.to);
  }

  // Merge pushbutton internal pairs (1.l <-> 2.l, 1.r <-> 2.r)
  for (const part of diagram.parts) {
    if (part.type === "wokwi-pushbutton" || part.type === "wokwi-pushbutton-6mm") {
      wireUF.union(`${part.id}:1.l`, `${part.id}:2.l`);
      wireUF.union(`${part.id}:1.r`, `${part.id}:2.r`);
      fullUF.union(`${part.id}:1.l`, `${part.id}:2.l`);
      fullUF.union(`${part.id}:1.r`, `${part.id}:2.r`);
    }
    if (part.type === "wokwi-resistor") {
      fullUF.union(`${part.id}:1`, `${part.id}:2`);
    }
  }

  // Build final nodes map from fullUF
  const nodes = new Map<string, string>();
  for (const k of fullUF.keys()) {
    nodes.set(k, fullUF.find(k));
  }

  // Collect all known pin refs in wireUF
  const allWirePins = Array.from(wireUF.keys());
  const gndRoots = new Set(allWirePins.filter(isGndPin).map((p) => wireUF.find(p)));
  const p5vRoots = new Set(allWirePins.filter(is5VPin).map((p) => wireUF.find(p)));
  const p33vRoots = new Set(allWirePins.filter(is33VPin).map((p) => wireUF.find(p)));

  // 1. Short-circuit detection (5V <-> GND, 3.3V <-> GND)
  let hasShort = false;
  for (const r of p5vRoots) {
    if (gndRoots.has(r)) {
      hasShort = true;
      diagnostics.push({
        id: "short-5v-gnd",
        severity: "error",
        source: "circuit",
        message: "Direct short circuit between 5V and GND!",
        howToFix: "Remove the wire or breadboard bridge connecting 5V directly to GND.",
      });
      break;
    }
  }
  if (!hasShort) {
    for (const r of p33vRoots) {
      if (gndRoots.has(r)) {
        hasShort = true;
        diagnostics.push({
          id: "short-3v3-gnd",
          severity: "error",
          source: "circuit",
          message: "Direct short circuit between 3.3V and GND!",
          howToFix: "Remove the wire connecting 3.3V directly to GND.",
        });
        break;
      }
    }
  }

  // Helper: check if two wireUF nets are separated by at least one resistor >= 100 Ohm
  const resistors = diagram.parts.filter((p) => p.type === "wokwi-resistor");
  const validResistorPairs = resistors
    .filter((r) => parseResistorOhms(r.attrs?.value) >= 100)
    .map((r) => [wireUF.find(`${r.id}:1`), wireUF.find(`${r.id}:2`)] as const);

  const fullGndRoots = new Set(allWirePins.filter(isGndPin).map((p) => fullUF.find(p)));
  const fullSourceRoots = new Set(
    allWirePins.filter((p) => isSourceOrGpioPin(p, diagram)).map((p) => fullUF.find(p))
  );

  // 2. LED checks: missing series resistor (>= 100 Ohm) & reversed polarity
  let missingLedResistor = false;
  const sourceWireRoots = new Set(
    allWirePins.filter((p) => isSourceOrGpioPin(p, diagram)).map((p) => wireUF.find(p))
  );

  for (const part of diagram.parts) {
    if (part.type !== "wokwi-led") continue;
    const anode = `${part.id}:A`;
    const cathode = `${part.id}:C`;
    const aWire = wireUF.find(anode);
    const cWire = wireUF.find(cathode);
    const aFull = fullUF.find(anode);
    const cFull = fullUF.find(cathode);

    // Reversed polarity: Anode on GND and Cathode on Power/GPIO
    if (fullGndRoots.has(aFull) && fullSourceRoots.has(cFull) && !fullGndRoots.has(cFull)) {
      diagnostics.push({
        id: `led-reversed-${part.id}`,
        severity: "error",
        source: "circuit",
        partId: part.id,
        message: `LED '${part.id}' is wired in reverse polarity (Anode to GND, Cathode to positive/GPIO).`,
        howToFix: `Swap the connections on '${part.id}': connect Anode (A) toward the GPIO/5V source and Cathode (C) toward GND.`,
      });
      continue;
    }

    // Missing series resistor: direct wire path from A to source/GPIO AND C to GND
    // (or via a resistor < 100 Ohm with no >= 100 Ohm resistor in series)
    const directSourceToA = sourceWireRoots.has(aWire);
    const directGndToC = gndRoots.has(cWire);
    if (directSourceToA && directGndToC) {
      missingLedResistor = true;
      diagnostics.push({
        id: `led-no-resistor-${part.id}`,
        severity: "error",
        source: "circuit",
        partId: part.id,
        message: `LED '${part.id}' has no current-limiting series resistor (>= 100Ω).`,
        howToFix: `Place a 220Ω resistor in series with '${part.id}:A' or '${part.id}:C' to limit current.`,
      });
    } else if (fullSourceRoots.has(aFull) && fullGndRoots.has(cFull)) {
      // Check if there is at least one >= 100 Ohm resistor in the path
      const hasValidRes = validResistorPairs.some(
        ([r1, r2]) => r1 === aWire || r2 === aWire || r1 === cWire || r2 === cWire
      );
      if (!hasValidRes && resistors.length > 0) {
        missingLedResistor = true;
        diagnostics.push({
          id: `led-low-resistor-${part.id}`,
          severity: "error",
          source: "circuit",
          partId: part.id,
          message: `LED '${part.id}' series resistor is below 100Ω.`,
          howToFix: `Use at least a 100Ω (ideally 220Ω-330Ω) resistor in series with '${part.id}'.`,
        });
      }
    }
  }

  // 3. Static code + circuit checks
  const constMap = extractConstMap(code);
  const outputPins = new Set<string>();
  const inputModeByPin = new Map<string, "INPUT" | "INPUT_PULLUP">();

  const pinModeRe = /\bpinMode\s*\(\s*([^,)]+)\s*,\s*(OUTPUT|INPUT_PULLUP|INPUT)\s*\)/g;
  let m: RegExpExecArray | null;
  while ((m = pinModeRe.exec(code)) !== null) {
    const pin = resolveCodePin(m[1], constMap);
    if (!pin) continue;
    if (m[2] === "OUTPUT") outputPins.add(pin);
    else inputModeByPin.set(pin, m[2] as "INPUT" | "INPUT_PULLUP");
  }

  // Check analogWrite on non-PWM pins and missing pinMode(OUTPUT)
  const analogWriteRe = /\banalogWrite\s*\(\s*([^,)]+)\s*,/g;
  while ((m = analogWriteRe.exec(code)) !== null) {
    const pin = resolveCodePin(m[1], constMap);
    if (!pin) continue;
    if (!UNO_PWM_PINS.has(pin)) {
      diagnostics.push({
        id: `non-pwm-${pin}`,
        severity: "warning",
        source: "code",
        message: `Pin ${pin} is not a hardware PWM pin on Arduino Uno.`,
        howToFix: "Use a PWM-capable pin marked with ~ (3, 5, 6, 9, 10, or 11) for analogWrite().",
      });
    }
    if (!outputPins.has(pin)) {
      diagnostics.push({
        id: `missing-pinmode-${pin}`,
        severity: "warning",
        source: "code",
        message: `analogWrite(${pin}, ...) called without pinMode(${pin}, OUTPUT).`,
        howToFix: `Add pinMode(${pin}, OUTPUT); inside setup().`,
      });
    }
  }

  const digitalWriteRe = /\bdigitalWrite\s*\(\s*([^,)]+)\s*,/g;
  const warnedMissingOutput = new Set<string>();
  while ((m = digitalWriteRe.exec(code)) !== null) {
    const pin = resolveCodePin(m[1], constMap);
    if (!pin) continue;
    if (!outputPins.has(pin) && !warnedMissingOutput.has(pin)) {
      warnedMissingOutput.add(pin);
      diagnostics.push({
        id: `missing-pinmode-${pin}`,
        severity: "warning",
        source: "code",
        message: `digitalWrite(${pin}, ...) called without pinMode(${pin}, OUTPUT).`,
        howToFix: `Add pinMode(${pin}, OUTPUT); inside setup().`,
      });
    }
  }

  // Check floating digital inputs
  const digitalReadRe = /\bdigitalRead\s*\(\s*([^)]+)\s*\)/g;
  const checkedFloating = new Set<string>();
  while ((m = digitalReadRe.exec(code)) !== null) {
    const pin = resolveCodePin(m[1], constMap);
    if (!pin || checkedFloating.has(pin)) continue;
    checkedFloating.add(pin);
    const mode = inputModeByPin.get(pin);
    if (mode !== "INPUT_PULLUP") {
      // Check if pin is connected to a board pin in diagram, and whether it has a pull resistor or active driver
      const unoPin = `uno:${pin}`;
      const net = nodes.get(unoPin);
      if (!net) {
        diagnostics.push({
          id: `floating-input-${pin}`,
          severity: "warning",
          source: "circuit",
          message: `Digital input pin ${pin} is floating (not connected and not using INPUT_PULLUP).`,
          howToFix: `Connect pin ${pin} to a sensor/button with a pull-up/down resistor, or use pinMode(${pin}, INPUT_PULLUP).`,
        });
      }
    }
  }

  // 4. Evaluate ProjectCheckRule[]
  const passedRules: string[] = [];
  const failedRules: string[] = [];

  if (rules) {
    for (const rule of rules) {
      const ok = evaluateRule(rule, diagram, code, snapshot, nodes, hasShort, missingLedResistor);
      if (ok) passedRules.push(rule.id);
      else failedRules.push(rule.id);
    }
  }

  return { diagnostics, passedRules, failedRules, nodes };
}

function findPinNet(nodes: Map<string, string>, pinRef: string): string | undefined {
  if (nodes.has(pinRef)) return nodes.get(pinRef);
  // Support matching uno:GND against uno:GND.1 / uno:GND.2 / uno:GND.3
  for (const [k, v] of nodes.entries()) {
    if (k.startsWith(`${pinRef}.`)) return v;
  }
  return undefined;
}

function evaluateRule(
  rule: ProjectCheckRule,
  diagram: CircuitDiagram,
  code: string,
  snapshot: SimSnapshot | undefined,
  nodes: Map<string, string>,
  hasShort: boolean,
  missingLedResistor: boolean
): boolean {
  switch (rule.kind) {
    case "has-part":
      return diagram.parts.some((p) => p.type === rule.partType);
    case "pin-connected": {
      if (!rule.pinA || !rule.pinB) return false;
      const netA = findPinNet(nodes, rule.pinA);
      const netB = findPinNet(nodes, rule.pinB);
      return netA !== undefined && netA === netB;
    }
    case "no-short":
      return !hasShort;
    case "led-has-resistor":
      return !missingLedResistor;
    case "code-calls":
      return rule.fnName ? new RegExp(`\\b${rule.fnName}\\s*\\(`).test(code) : false;
    case "pin-activity": {
      if (!snapshot || !rule.pinA) return false;
      const pinKey = rule.pinA.includes(":") ? rule.pinA.split(":")[1] : rule.pinA;
      return (snapshot.pinTransitions[pinKey] ?? 0) >= (rule.minTransitions ?? 1);
    }
    case "serial-output": {
      if (!snapshot || snapshot.serialLines.length === 0) return false;
      if (rule.expectedText) {
        return snapshot.serialLines.some((l) => l.includes(rule.expectedText!));
      }
      return true;
    }
    case "servo-moved":
      return snapshot ? Object.keys(snapshot.servoAngles).length > 0 : false;
    case "lcd-printed": {
      if (!snapshot) return false;
      const hasText = snapshot.lcdText.some((l) => l.trim().length > 0);
      if (!hasText) return false;
      if (rule.expectedText) {
        return snapshot.lcdText.some((l) => l.includes(rule.expectedText!));
      }
      return true;
    }
  }
}
