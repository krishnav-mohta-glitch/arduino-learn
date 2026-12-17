import { describe, expect, it } from "vitest";
import { COMPONENT_CATALOG, getComponentByType } from "../../components/catalog";
import { PROJECTS } from "../../../data/curriculum/projects";
import { ArduinoInterpreter } from "../cpp-interpreter";
import { analyzeCircuit } from "../netlist-analyzer";
import type { CircuitDiagram, ComponentCategory } from "../../../types/arduino";

describe("Component Catalog", () => {
  it("contains at least 50 components across all 9 categories", () => {
    expect(COMPONENT_CATALOG.length).toBeGreaterThanOrEqual(50);

    const expectedCategories: ComponentCategory[] = [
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
    const present = new Set(COMPONENT_CATALOG.map((c) => c.category));
    for (const cat of expectedCategories) {
      expect(present.has(cat)).toBe(true);
    }
  });

  it("looks up components by type and Wokwi tag", () => {
    const uno = getComponentByType("wokwi-arduino-uno");
    expect(uno).toBeDefined();
    expect(uno?.pins.some((p) => p.name === "13")).toBe(true);
    expect(uno?.pins.some((p) => p.name === "GND.1")).toBe(true);

    const ring = getComponentByType("wokwi-neopixel-ring");
    expect(ring).toBeDefined();
    expect(getComponentByType("wokwi-led-ring")).toBeDefined();
  });
});

describe("ArduinoInterpreter", () => {
  it("executes Blink with non-blocking virtual delay", () => {
    const interp = new ArduinoInterpreter();
    const code = `
      void setup() {
        pinMode(13, OUTPUT);
      }
      void loop() {
        digitalWrite(13, HIGH);
        delay(500);
        digitalWrite(13, LOW);
        delay(500);
      }
    `;
    const res = interp.compile(code);
    expect(res.ok).toBe(true);
    expect(res.errors).toHaveLength(0);

    // After 100ms: pin 13 should be HIGH (still in first 500ms delay)
    const t1 = interp.runTicks(100);
    expect(t1.snapshot.pins["13"].digital).toBe(1);
    expect(t1.snapshot.pins["13"].voltage).toBe(5);

    // Advance another 450ms (total 550ms): should now be LOW
    const t2 = interp.runTicks(450);
    expect(t2.snapshot.pins["13"].digital).toBe(0);
    expect(t2.snapshot.pins["13"].voltage).toBe(0);

    // Advance another 500ms: should toggle HIGH again
    const t3 = interp.runTicks(500);
    expect(t3.snapshot.pins["13"].digital).toBe(1);
    expect(t3.snapshot.pinTransitions["13"]).toBeGreaterThanOrEqual(3);
  });

  it("supports analogWrite PWM duty cycle and voltage", () => {
    const interp = new ArduinoInterpreter();
    const code = `
      void setup() {
        pinMode(9, OUTPUT);
      }
      void loop() {
        analogWrite(9, 128);
        delay(100);
      }
    `;
    expect(interp.compile(code).ok).toBe(true);
    const snap = interp.runTicks(50).snapshot;
    expect(snap.pins["9"].pwm).toBe(128);
    expect(snap.pins["9"].voltage).toBeCloseTo(2.51, 1);
  });

  it("supports Servo attach and write", () => {
    const interp = new ArduinoInterpreter();
    const code = `
      #include <Servo.h>
      Servo s;
      void setup() {
        s.attach(9);
        s.write(135);
      }
      void loop() {
        delay(100);
      }
    `;
    expect(interp.compile(code).ok).toBe(true);
    const snap = interp.runTicks(50).snapshot;
    expect(snap.servoAngles["9"]).toBe(135);
  });

  it("supports Serial output and input", () => {
    const interp = new ArduinoInterpreter();
    const code = `
      void setup() {
        Serial.begin(9600);
        Serial.print("Val=");
        Serial.println(42);
      }
      void loop() {
        if (Serial.available() > 0) {
          int x = Serial.parseInt();
          Serial.println(x * 2);
        }
        delay(50);
      }
    `;
    expect(interp.compile(code).ok).toBe(true);
    let snap = interp.runTicks(20).snapshot;
    expect(snap.serialLines).toContain("Val=42");

    interp.pushSerialInput("21\n");
    snap = interp.runTicks(60).snapshot;
    expect(snap.serialLines).toContain("42");
  });

  it("supports LiquidCrystal_I2C", () => {
    const interp = new ArduinoInterpreter();
    const code = `
      #include <LiquidCrystal_I2C.h>
      LiquidCrystal_I2C lcd(0x27, 16, 2);
      void setup() {
        lcd.init();
        lcd.backlight();
        lcd.setCursor(0, 0);
        lcd.print("Temp: 24C");
        lcd.setCursor(0, 1);
        lcd.print("OK");
      }
      void loop() { delay(100); }
    `;
    expect(interp.compile(code).ok).toBe(true);
    const snap = interp.runTicks(20).snapshot;
    expect(snap.lcdText[0].trim()).toBe("Temp: 24C");
    expect(snap.lcdText[1].trim()).toBe("OK");
  });

  it("reports syntax errors with line numbers", () => {
    const interp = new ArduinoInterpreter();
    const badCode = `
      void setup() {
        pinMode(13, OUTPUT)
      }
      void loop() {}
    `;
    const res = interp.compile(badCode);
    expect(res.ok).toBe(false);
    expect(res.errors.length).toBeGreaterThan(0);
    expect(res.errors[0].severity).toBe("error");
    expect(res.errors[0].line).toBeGreaterThan(0);
  });
});

describe("Netlist Analyzer", () => {
  it("detects direct 5V-to-GND short circuits", () => {
    const diagram: CircuitDiagram = {
      parts: [{ id: "uno", type: "wokwi-arduino-uno", top: 0, left: 0 }],
      connections: [{ id: "c1", from: "uno:5V", to: "uno:GND.1", color: "red" }],
    };
    const res = analyzeCircuit(diagram, "void setup(){} void loop(){}");
    expect(res.diagnostics.some((d) => d.severity === "error" && d.message.toLowerCase().includes("short"))).toBe(true);
  });

  it("detects LED without a series resistor", () => {
    const diagram: CircuitDiagram = {
      parts: [
        { id: "uno", type: "wokwi-arduino-uno", top: 0, left: 0 },
        { id: "led1", type: "wokwi-led", top: 200, left: 100 },
      ],
      connections: [
        { id: "c1", from: "uno:13", to: "led1:A", color: "green" },
        { id: "c2", from: "led1:C", to: "uno:GND.1", color: "black" },
      ],
    };
    const res = analyzeCircuit(diagram, "void setup(){ pinMode(13, OUTPUT); } void loop(){ digitalWrite(13, HIGH); }");
    expect(res.diagnostics.some((d) => d.severity === "error" && d.message.toLowerCase().includes("resistor"))).toBe(true);
  });

  it("passes valid LED + 220 ohm resistor circuit across breadboard strips", () => {
    const diagram: CircuitDiagram = {
      parts: [
        { id: "uno", type: "wokwi-arduino-uno", top: 0, left: 0 },
        { id: "bb", type: "breadboard-half", top: 220, left: 0 },
        { id: "r1", type: "wokwi-resistor", top: 240, left: 40, attrs: { value: "220" } },
        { id: "led1", type: "wokwi-led", top: 240, left: 120 },
      ],
      connections: [
        { id: "c1", from: "uno:13", to: "bb:1t.a", color: "green" },
        { id: "c2", from: "bb:1t.e", to: "r1:1", color: "green" },
        { id: "c3", from: "r1:2", to: "led1:A", color: "green" },
        { id: "c4", from: "led1:C", to: "bb:tp-", color: "black" },
        { id: "c5", from: "bb:tp-", to: "uno:GND.1", color: "black" },
      ],
    };
    const code = `void setup(){ pinMode(13, OUTPUT); } void loop(){ digitalWrite(13, HIGH); delay(500); }`;
    const res = analyzeCircuit(diagram, code, undefined, [
      { id: "r-short", description: "No short", kind: "no-short", fixHint: "Fix short" },
      { id: "r-res", description: "Has resistor", kind: "led-has-resistor", fixHint: "Add resistor" },
      { id: "r-conn", description: "Connected", kind: "pin-connected", pinA: "uno:13", pinB: "led1:A", fixHint: "Wire it" },
    ]);
    expect(res.diagnostics.filter((d) => d.severity === "error")).toHaveLength(0);
    expect(res.passedRules).toEqual(["r-short", "r-res", "r-conn"]);
    expect(res.failedRules).toHaveLength(0);
  });
});

describe("Curriculum End-to-End Integrity", () => {
  it("compiles all 22 project starter and solution sketches and passes solution checks", () => {
    expect(PROJECTS.length).toBe(22);
    for (const proj of PROJECTS) {
      const interpStarter = new ArduinoInterpreter();
      const sRes = interpStarter.compile(proj.starterCode);
      expect(sRes.ok, `Starter failed in ${proj.tier}/${proj.slug}: ${sRes.errors[0]?.message}`).toBe(true);

      const interpSol = new ArduinoInterpreter();
      const solRes = interpSol.compile(proj.solutionCode);
      expect(solRes.ok, `Solution failed in ${proj.tier}/${proj.slug}: ${solRes.errors[0]?.message}`).toBe(true);

      const snap = interpSol.runTicks(5000).snapshot;
      const analysis = analyzeCircuit(proj.solutionDiagram, proj.solutionCode, snap, proj.checks);
      expect(
        analysis.failedRules,
        `Solution failed rules in ${proj.tier}/${proj.slug}: ${analysis.failedRules.join(",")}`
      ).toHaveLength(0);
    }
  });
});
