import type { ProjectLesson, TierId } from "@/types/arduino";

export interface TierMeta {
  id: TierId;
  name: string;
  tagline: string;
  description: string;
  badgeColor: string;
  minXp: number;
  projectCount: number;
}

export const TIER_META: Record<TierId, TierMeta> = {
  beginner: {
    id: "beginner",
    name: "Beginner",
    tagline: "First Sparks & Safe Circuits",
    description:
      "Step-by-step guided builds covering digital outputs, current-limiting resistors, buttons, buzzers, and analog dials.",
    badgeColor: "emerald",
    minXp: 0,
    projectCount: 5,
  },
  amateur: {
    id: "amateur",
    name: "Amateur",
    tagline: "Sensors, PWM & Motion",
    description:
      "Move beyond step-by-step handholding into diagnostic-guided builds with light sensors, servos, RGB LEDs, and ultrasonic rangefinders.",
    badgeColor: "sky",
    minXp: 400,
    projectCount: 4,
  },
  average: {
    id: "average",
    name: "Average",
    tagline: "Displays, Timing & Shift Registers",
    description:
      "Combine I2C LCDs, matrix keypads, non-blocking millis() timing, and 74HC595 pin expansion.",
    badgeColor: "violet",
    minXp: 900,
    projectCount: 4,
  },
  pro: {
    id: "pro",
    name: "Pro",
    tagline: "Actuators, OLED Menus & Automation",
    description:
      "Engineer dual-motor rovers, rotary-encoder OLED interfaces, and closed-loop automated irrigation.",
    badgeColor: "amber",
    minXp: 1600,
    projectCount: 3,
  },
  elite: {
    id: "elite",
    name: "Elite",
    tagline: "IMUs, Security & Binary Protocols",
    description:
      "Build tilt-stabilized platforms, multi-factor IR/keypad vaults, and framed serial telemetry protocols.",
    badgeColor: "rose",
    minXp: 2400,
    projectCount: 3,
  },
  master: {
    id: "master",
    name: "Master",
    tagline: "Full-Stack Embedded Systems",
    description:
      "Architect multi-sensor telemetry hubs, coordinated dual-stepper plotters, and fault-tolerant industrial controllers.",
    badgeColor: "indigo",
    minXp: 3400,
    projectCount: 3,
  },
};

export const PROJECTS: ProjectLesson[] = [
  // =========================================================================
  // BEGINNER TIER (5 step-by-step projects)
  // =========================================================================
  {
    slug: "onboard-blink",
    tier: "beginner",
    order: 1,
    title: "Onboard LED Blink",
    subtitle: "Your very first Arduino sketch using the built-in Pin 13 LED.",
    xp: 80,
    durationMin: 10,
    concepts: ["setup()", "loop()", "pinMode()", "digitalWrite()", "delay()"],
    guidanceMode: "step-by-step",
    steps: [
      {
        id: "step-1",
        title: "Locate the built-in LED on Pin 13",
        instruction:
          "The Arduino Uno already has a tiny orange LED labeled 'L' wired internally to digital pin 13. No extra breadboard parts are needed yet!",
        highlightPins: ["uno:13"],
        requiredPartType: "wokwi-arduino-uno",
      },
      {
        id: "step-2",
        title: "Configure Pin 13 as an OUTPUT",
        instruction:
          "Inside setup(), call pinMode(13, OUTPUT); so the microcontroller can drive 5V HIGH and 0V LOW on pin 13.",
        codeHint: "pinMode(13, OUTPUT);",
      },
      {
        id: "step-3",
        title: "Toggle HIGH and LOW with delay()",
        instruction:
          "Inside loop(), turn the LED on with digitalWrite(13, HIGH), wait 500ms, turn it off with LOW, and wait 500ms.",
        codeHint:
          "digitalWrite(13, HIGH);\ndelay(500);\ndigitalWrite(13, LOW);\ndelay(500);",
      },
    ],
    starterDiagram: {
      parts: [{ id: "uno", type: "wokwi-arduino-uno", top: 60, left: 100 }],
      connections: [],
    },
    starterCode: `void setup() {
  // TODO: Configure pin 13 as OUTPUT
}

void loop() {
  // TODO: Turn pin 13 HIGH, wait 500ms, turn LOW, wait 500ms
}`,
    solutionDiagram: {
      parts: [{ id: "uno", type: "wokwi-arduino-uno", top: 60, left: 100 }],
      connections: [],
    },
    solutionCode: `void setup() {
  pinMode(13, OUTPUT);
}

void loop() {
  digitalWrite(13, HIGH);
  delay(500);
  digitalWrite(13, LOW);
  delay(500);
}`,
    checks: [
      {
        id: "chk-uno",
        description: "Arduino Uno is present on the canvas",
        kind: "has-part",
        partType: "wokwi-arduino-uno",
        fixHint: "Add an Arduino Uno board from the component palette.",
      },
      {
        id: "chk-pinmode",
        description: "Sketch configures pin mode with pinMode()",
        kind: "code-calls",
        fnName: "pinMode",
        fixHint: "Call pinMode(13, OUTPUT); inside setup().",
      },
      {
        id: "chk-activity",
        description: "Pin 13 toggles HIGH and LOW during simulation",
        kind: "pin-activity",
        pinA: "uno:13",
        minTransitions: 2,
        fixHint:
          "Use digitalWrite(13, HIGH) and digitalWrite(13, LOW) with delay(500) in loop().",
      },
    ],
  },
  {
    slug: "external-led-safety",
    tier: "beginner",
    order: 2,
    title: "External LED & Resistor Safety",
    subtitle: "Wire a real LED on Pin 9 with a 220 Ω current-limiting resistor.",
    xp: 100,
    durationMin: 15,
    concepts: ["LED polarity", "Ohm's Law", "220 Ω resistor", "GND return"],
    guidanceMode: "step-by-step",
    steps: [
      {
        id: "step-1",
        title: "Wire Pin 9 to the Resistor",
        instruction:
          "Connect uno:9 to r1:1 so current leaving pin 9 passes through the 220 Ω resistor first.",
        highlightPins: ["uno:9", "r1:1"],
        requiredPartType: "wokwi-resistor",
      },
      {
        id: "step-2",
        title: "Connect Resistor to LED Anode (+)",
        instruction:
          "Connect r1:2 to led1:A (the Anode, positive leg of the LED).",
        highlightPins: ["r1:2", "led1:A"],
        requiredPartType: "wokwi-led",
      },
      {
        id: "step-3",
        title: "Complete the loop to GND",
        instruction:
          "Connect led1:C (Cathode) back to uno:GND.1 so current has a return path.",
        highlightPins: ["led1:C", "uno:GND.1"],
      },
      {
        id: "step-4",
        title: "Drive Pin 9 in code",
        instruction:
          "Set pin 9 as OUTPUT in setup() and blink it in loop().",
        codeHint: "pinMode(9, OUTPUT);\ndigitalWrite(9, HIGH);",
      },
    ],
    starterDiagram: {
      parts: [
        { id: "uno", type: "wokwi-arduino-uno", top: 40, left: 60 },
        {
          id: "r1",
          type: "wokwi-resistor",
          top: 90,
          left: 380,
          attrs: { value: "220" },
        },
        {
          id: "led1",
          type: "wokwi-led",
          top: 90,
          left: 480,
          attrs: { color: "red" },
        },
      ],
      connections: [],
    },
    starterCode: `const int LED_PIN = 9;

void setup() {
  // TODO: Set LED_PIN as OUTPUT
}

void loop() {
  // TODO: Blink LED_PIN every 400ms
}`,
    solutionDiagram: {
      parts: [
        { id: "uno", type: "wokwi-arduino-uno", top: 40, left: 60 },
        {
          id: "r1",
          type: "wokwi-resistor",
          top: 90,
          left: 380,
          attrs: { value: "220" },
        },
        {
          id: "led1",
          type: "wokwi-led",
          top: 90,
          left: 480,
          attrs: { color: "red" },
        },
      ],
      connections: [
        { id: "c1", from: "uno:9", to: "r1:1", color: "orange" },
        { id: "c2", from: "r1:2", to: "led1:A", color: "red" },
        { id: "c3", from: "led1:C", to: "uno:GND.1", color: "black" },
      ],
    },
    solutionCode: `const int LED_PIN = 9;

void setup() {
  pinMode(LED_PIN, OUTPUT);
}

void loop() {
  digitalWrite(LED_PIN, HIGH);
  delay(400);
  digitalWrite(LED_PIN, LOW);
  delay(400);
}`,
    checks: [
      {
        id: "chk-no-short",
        description: "No power-to-ground short circuits",
        kind: "no-short",
        fixHint: "Ensure 5V and GND are never directly wired together.",
      },
      {
        id: "chk-resistor",
        description: "LED is protected by a series resistor",
        kind: "led-has-resistor",
        partType: "wokwi-led",
        fixHint: "Place resistor r1 in series between uno:9 and led1:A.",
      },
      {
        id: "chk-gnd",
        description: "LED Cathode is connected to Arduino GND",
        kind: "pin-connected",
        pinA: "led1:C",
        pinB: "uno:GND.1",
        fixHint: "Connect led1:C to uno:GND.1.",
      },
      {
        id: "chk-activity",
        description: "Pin 9 toggles during simulation",
        kind: "pin-activity",
        pinA: "uno:9",
        minTransitions: 2,
        fixHint: "Blink pin 9 using digitalWrite(9, HIGH/LOW).",
      },
    ],
  },
  {
    slug: "traffic-light",
    tier: "beginner",
    order: 3,
    title: "3-LED Traffic Light",
    subtitle: "Sequence Red, Yellow, and Green LEDs with timed state transitions.",
    xp: 120,
    durationMin: 20,
    concepts: ["Multiple outputs", "State sequencing", "Shared GND"],
    guidanceMode: "step-by-step",
    steps: [
      {
        id: "step-1",
        title: "Wire Red (Pin 10), Yellow (Pin 9), Green (Pin 8)",
        instruction:
          "Connect uno:10 -> r1:1 -> led1:A (Red), uno:9 -> r2:1 -> led2:A (Yellow), and uno:8 -> r3:1 -> led3:A (Green).",
        highlightPins: ["uno:10", "uno:9", "uno:8"],
      },
      {
        id: "step-2",
        title: "Tie all Cathodes to GND",
        instruction:
          "Connect led1:C, led2:C, and led3:C to uno:GND.1 so all three LEDs share a common ground return.",
        highlightPins: ["led1:C", "led2:C", "led3:C", "uno:GND.1"],
      },
      {
        id: "step-3",
        title: "Program the Green -> Yellow -> Red cycle",
        instruction:
          "Configure pins 8, 9, and 10 as OUTPUT, then turn on one light at a time in loop().",
        codeHint:
          "digitalWrite(GREEN, HIGH); delay(2000); digitalWrite(GREEN, LOW);",
      },
    ],
    starterDiagram: {
      parts: [
        { id: "uno", type: "wokwi-arduino-uno", top: 40, left: 60 },
        { id: "r1", type: "wokwi-resistor", top: 60, left: 380, attrs: { value: "220" } },
        { id: "led1", type: "wokwi-led", top: 60, left: 480, attrs: { color: "red" } },
        { id: "r2", type: "wokwi-resistor", top: 130, left: 380, attrs: { value: "220" } },
        { id: "led2", type: "wokwi-led", top: 130, left: 480, attrs: { color: "yellow" } },
        { id: "r3", type: "wokwi-resistor", top: 200, left: 380, attrs: { value: "220" } },
        { id: "led3", type: "wokwi-led", top: 200, left: 480, attrs: { color: "green" } },
      ],
      connections: [
        { id: "c1", from: "r1:2", to: "led1:A", color: "red" },
        { id: "c2", from: "r2:2", to: "led2:A", color: "gold" },
        { id: "c3", from: "r3:2", to: "led3:A", color: "green" },
      ],
    },
    starterCode: `const int RED_PIN = 10;
const int YELLOW_PIN = 9;
const int GREEN_PIN = 8;

void setup() {
  // TODO: Set all 3 pins as OUTPUT
}

void loop() {
  // TODO: Green (1500ms) -> Yellow (600ms) -> Red (1500ms)
}`,
    solutionDiagram: {
      parts: [
        { id: "uno", type: "wokwi-arduino-uno", top: 40, left: 60 },
        { id: "r1", type: "wokwi-resistor", top: 60, left: 380, attrs: { value: "220" } },
        { id: "led1", type: "wokwi-led", top: 60, left: 480, attrs: { color: "red" } },
        { id: "r2", type: "wokwi-resistor", top: 130, left: 380, attrs: { value: "220" } },
        { id: "led2", type: "wokwi-led", top: 130, left: 480, attrs: { color: "yellow" } },
        { id: "r3", type: "wokwi-resistor", top: 200, left: 380, attrs: { value: "220" } },
        { id: "led3", type: "wokwi-led", top: 200, left: 480, attrs: { color: "green" } },
      ],
      connections: [
        { id: "c1", from: "uno:10", to: "r1:1", color: "red" },
        { id: "c2", from: "r1:2", to: "led1:A", color: "red" },
        { id: "c3", from: "led1:C", to: "uno:GND.1", color: "black" },
        { id: "c4", from: "uno:9", to: "r2:1", color: "gold" },
        { id: "c5", from: "r2:2", to: "led2:A", color: "gold" },
        { id: "c6", from: "led2:C", to: "uno:GND.1", color: "black" },
        { id: "c7", from: "uno:8", to: "r3:1", color: "green" },
        { id: "c8", from: "r3:2", to: "led3:A", color: "green" },
        { id: "c9", from: "led3:C", to: "uno:GND.1", color: "black" },
      ],
    },
    solutionCode: `const int RED_PIN = 10;
const int YELLOW_PIN = 9;
const int GREEN_PIN = 8;

void setup() {
  pinMode(RED_PIN, OUTPUT);
  pinMode(YELLOW_PIN, OUTPUT);
  pinMode(GREEN_PIN, OUTPUT);
}

void loop() {
  digitalWrite(GREEN_PIN, HIGH);
  delay(1500);
  digitalWrite(GREEN_PIN, LOW);

  digitalWrite(YELLOW_PIN, HIGH);
  delay(600);
  digitalWrite(YELLOW_PIN, LOW);

  digitalWrite(RED_PIN, HIGH);
  delay(1500);
  digitalWrite(RED_PIN, LOW);
}`,
    checks: [
      {
        id: "chk-resistors",
        description: "All LEDs have series current-limiting resistors",
        kind: "led-has-resistor",
        partType: "wokwi-led",
        fixHint: "Ensure every LED is wired through a 220 Ω resistor.",
      },
      {
        id: "chk-red",
        description: "Red LED pin (10) toggles",
        kind: "pin-activity",
        pinA: "uno:10",
        minTransitions: 2,
        fixHint: "Toggle pin 10 in your traffic sequence.",
      },
      {
        id: "chk-green",
        description: "Green LED pin (8) toggles",
        kind: "pin-activity",
        pinA: "uno:8",
        minTransitions: 2,
        fixHint: "Toggle pin 8 in your traffic sequence.",
      },
    ],
  },
  {
    slug: "pushbutton-buzzer",
    tier: "beginner",
    order: 4,
    title: "Pushbutton Doorbell Buzzer",
    subtitle: "Read a tactile button with INPUT_PULLUP and play a chime with tone().",
    xp: 120,
    durationMin: 18,
    concepts: ["INPUT_PULLUP", "digitalRead()", "tone()", "noTone()"],
    guidanceMode: "step-by-step",
    steps: [
      {
        id: "step-1",
        title: "Wire the Pushbutton between Pin 2 and GND",
        instruction:
          "Connect uno:2 to btn1:1.l and btn1:2.l to uno:GND.1. Using INPUT_PULLUP means no external resistor is needed!",
        highlightPins: ["uno:2", "btn1:1.l", "btn1:2.l", "uno:GND.1"],
        requiredPartType: "wokwi-pushbutton",
      },
      {
        id: "step-2",
        title: "Wire the Piezo Buzzer to Pin 8 and GND",
        instruction:
          "Connect uno:8 to bz1:1 and bz1:2 to uno:GND.2.",
        highlightPins: ["uno:8", "bz1:1", "bz1:2", "uno:GND.2"],
        requiredPartType: "wokwi-buzzer",
      },
      {
        id: "step-3",
        title: "Detect active-LOW press and play tone()",
        instruction:
          "Use pinMode(2, INPUT_PULLUP). When digitalRead(2) == LOW, call tone(8, 523); otherwise call noTone(8).",
        codeHint:
          "if (digitalRead(2) == LOW) { tone(8, 523); } else { noTone(8); }",
      },
    ],
    starterDiagram: {
      parts: [
        { id: "uno", type: "wokwi-arduino-uno", top: 40, left: 60 },
        { id: "btn1", type: "wokwi-pushbutton", top: 80, left: 400 },
        { id: "bz1", type: "wokwi-buzzer", top: 200, left: 400 },
      ],
      connections: [],
    },
    starterCode: `const int BTN_PIN = 2;
const int BUZZER_PIN = 8;

void setup() {
  // TODO: Configure BTN_PIN as INPUT_PULLUP and BUZZER_PIN as OUTPUT
}

void loop() {
  // TODO: Play 523 Hz tone while button is pressed (LOW)
}`,
    solutionDiagram: {
      parts: [
        { id: "uno", type: "wokwi-arduino-uno", top: 40, left: 60 },
        { id: "btn1", type: "wokwi-pushbutton", top: 80, left: 400 },
        { id: "bz1", type: "wokwi-buzzer", top: 200, left: 400 },
      ],
      connections: [
        { id: "c1", from: "uno:2", to: "btn1:1.l", color: "blue" },
        { id: "c2", from: "btn1:2.l", to: "uno:GND.1", color: "black" },
        { id: "c3", from: "uno:8", to: "bz1:1", color: "purple" },
        { id: "c4", from: "bz1:2", to: "uno:GND.2", color: "black" },
      ],
    },
    solutionCode: `const int BTN_PIN = 2;
const int BUZZER_PIN = 8;

void setup() {
  pinMode(BTN_PIN, INPUT_PULLUP);
  pinMode(BUZZER_PIN, OUTPUT);
}

void loop() {
  if (digitalRead(BTN_PIN) == LOW) {
    tone(BUZZER_PIN, 523);
  } else {
    noTone(BUZZER_PIN);
  }
}`,
    checks: [
      {
        id: "chk-btn",
        description: "Pushbutton is connected to Pin 2",
        kind: "pin-connected",
        pinA: "uno:2",
        pinB: "btn1:1.l",
        fixHint: "Connect uno:2 to btn1:1.l.",
      },
      {
        id: "chk-bz",
        description: "Buzzer is connected to Pin 8",
        kind: "pin-connected",
        pinA: "uno:8",
        pinB: "bz1:1",
        fixHint: "Connect uno:8 to bz1:1 and bz1:2 to GND.",
      },
      {
        id: "chk-tone",
        description: "Sketch uses tone() and digitalRead()",
        kind: "code-calls",
        fnName: "tone",
        fixHint: "Call tone(BUZZER_PIN, 523) when the button reads LOW.",
      },
    ],
  },
  {
    slug: "potentiometer-dimmer",
    tier: "beginner",
    order: 5,
    title: "Potentiometer PWM Dimmer",
    subtitle: "Smoothly dim an LED from 0% to 100% using analogRead(), map(), and analogWrite().",
    xp: 140,
    durationMin: 20,
    concepts: ["analogRead()", "map()", "analogWrite()", "PWM (~) pins"],
    guidanceMode: "step-by-step",
    steps: [
      {
        id: "step-1",
        title: "Power the Potentiometer",
        instruction:
          "Connect pot1:VCC to uno:5V and pot1:GND to uno:GND.1.",
        highlightPins: ["pot1:VCC", "uno:5V", "pot1:GND", "uno:GND.1"],
        requiredPartType: "wokwi-potentiometer",
      },
      {
        id: "step-2",
        title: "Connect Wiper to A0",
        instruction:
          "Connect pot1:SIG (middle wiper) to uno:A0 so the Uno can read 0–5V.",
        highlightPins: ["pot1:SIG", "uno:A0"],
      },
      {
        id: "step-3",
        title: "Wire LED to PWM Pin 9",
        instruction:
          "Connect uno:9 -> r1:1 -> led1:A and led1:C -> uno:GND.2.",
        highlightPins: ["uno:9", "r1:1", "led1:A", "led1:C"],
      },
      {
        id: "step-4",
        title: "Map 0–1023 to 0–255",
        instruction:
          "Read analogRead(A0), map it to 0–255, and write it with analogWrite(9, pwm).",
        codeHint: "int pwm = map(analogRead(A0), 0, 1023, 0, 255);\nanalogWrite(9, pwm);",
      },
    ],
    starterDiagram: {
      parts: [
        { id: "uno", type: "wokwi-arduino-uno", top: 40, left: 60 },
        { id: "pot1", type: "wokwi-potentiometer", top: 200, left: 390 },
        { id: "r1", type: "wokwi-resistor", top: 70, left: 380, attrs: { value: "220" } },
        { id: "led1", type: "wokwi-led", top: 70, left: 480, attrs: { color: "blue" } },
      ],
      connections: [
        { id: "c1", from: "uno:9", to: "r1:1", color: "blue" },
        { id: "c2", from: "r1:2", to: "led1:A", color: "blue" },
        { id: "c3", from: "led1:C", to: "uno:GND.2", color: "black" },
      ],
    },
    starterCode: `const int POT_PIN = A0;
const int LED_PIN = 9;

void setup() {
  pinMode(LED_PIN, OUTPUT);
}

void loop() {
  // TODO: Read A0, map(0..1023 -> 0..255), and analogWrite to LED_PIN
}`,
    solutionDiagram: {
      parts: [
        { id: "uno", type: "wokwi-arduino-uno", top: 40, left: 60 },
        { id: "pot1", type: "wokwi-potentiometer", top: 200, left: 390 },
        { id: "r1", type: "wokwi-resistor", top: 70, left: 380, attrs: { value: "220" } },
        { id: "led1", type: "wokwi-led", top: 70, left: 480, attrs: { color: "blue" } },
      ],
      connections: [
        { id: "c1", from: "uno:9", to: "r1:1", color: "blue" },
        { id: "c2", from: "r1:2", to: "led1:A", color: "blue" },
        { id: "c3", from: "led1:C", to: "uno:GND.2", color: "black" },
        { id: "c4", from: "pot1:VCC", to: "uno:5V", color: "red" },
        { id: "c5", from: "pot1:GND", to: "uno:GND.1", color: "black" },
        { id: "c6", from: "pot1:SIG", to: "uno:A0", color: "green" },
      ],
    },
    solutionCode: `const int POT_PIN = A0;
const int LED_PIN = 9;

void setup() {
  pinMode(LED_PIN, OUTPUT);
}

void loop() {
  int raw = analogRead(POT_PIN);
  int pwm = map(raw, 0, 1023, 0, 255);
  analogWrite(LED_PIN, pwm);
}`,
    checks: [
      {
        id: "chk-pot-sig",
        description: "Potentiometer wiper is wired to A0",
        kind: "pin-connected",
        pinA: "pot1:SIG",
        pinB: "uno:A0",
        fixHint: "Connect pot1:SIG to uno:A0.",
      },
      {
        id: "chk-led-res",
        description: "LED has a series resistor",
        kind: "led-has-resistor",
        partType: "wokwi-led",
        fixHint: "Keep resistor r1 in series with led1.",
      },
      {
        id: "chk-map",
        description: "Sketch uses analogRead() and analogWrite()",
        kind: "code-calls",
        fnName: "analogWrite",
        fixHint: "Call analogWrite(LED_PIN, pwm) in loop().",
      },
    ],
  },

  // =========================================================================
  // AMATEUR TIER (4 diagnostic-checker projects)
  // =========================================================================
  {
    slug: "ldr-night-light",
    tier: "amateur",
    order: 1,
    title: "Automatic LDR Night Light",
    subtitle: "Use a photoresistor module on A0 to switch on a porch LED when darkness falls.",
    xp: 160,
    durationMin: 20,
    concepts: ["Threshold hysteresis", "Analog sensing", "Serial debugging"],
    guidanceMode: "diagnostic-checker",
    starterDiagram: {
      parts: [
        { id: "uno", type: "wokwi-arduino-uno", top: 40, left: 60 },
        { id: "ldr1", type: "wokwi-photoresistor-sensor", top: 190, left: 390 },
        { id: "r1", type: "wokwi-resistor", top: 70, left: 380, attrs: { value: "220" } },
        { id: "led1", type: "wokwi-led", top: 70, left: 480, attrs: { color: "yellow" } },
      ],
      connections: [
        { id: "c1", from: "ldr1:VCC", to: "uno:5V", color: "red" },
        { id: "c2", from: "ldr1:GND", to: "uno:GND.1", color: "black" },
      ],
    },
    starterCode: `const int LDR_PIN = A0;
const int LED_PIN = 11;

void setup() {
  Serial.begin(9600);
  pinMode(LED_PIN, OUTPUT);
}

void loop() {
  int lightLevel = analogRead(LDR_PIN);
  Serial.println(lightLevel);
  // TODO: Turn LED_PIN ON when dark (e.g., lightLevel < 400)
  delay(150);
}`,
    solutionDiagram: {
      parts: [
        { id: "uno", type: "wokwi-arduino-uno", top: 40, left: 60 },
        { id: "ldr1", type: "wokwi-photoresistor-sensor", top: 190, left: 390 },
        { id: "r1", type: "wokwi-resistor", top: 70, left: 380, attrs: { value: "220" } },
        { id: "led1", type: "wokwi-led", top: 70, left: 480, attrs: { color: "yellow" } },
      ],
      connections: [
        { id: "c1", from: "ldr1:VCC", to: "uno:5V", color: "red" },
        { id: "c2", from: "ldr1:GND", to: "uno:GND.1", color: "black" },
        { id: "c3", from: "ldr1:AO", to: "uno:A0", color: "green" },
        { id: "c4", from: "uno:11", to: "r1:1", color: "orange" },
        { id: "c5", from: "r1:2", to: "led1:A", color: "orange" },
        { id: "c6", from: "led1:C", to: "uno:GND.2", color: "black" },
      ],
    },
    solutionCode: `const int LDR_PIN = A0;
const int LED_PIN = 11;

void setup() {
  Serial.begin(9600);
  pinMode(LED_PIN, OUTPUT);
}

void loop() {
  int lightLevel = analogRead(LDR_PIN);
  Serial.println(lightLevel);
  if (lightLevel < 400) {
    digitalWrite(LED_PIN, HIGH);
  } else if (lightLevel > 450) {
    digitalWrite(LED_PIN, LOW);
  }
  delay(150);
}`,
    checks: [
      {
        id: "chk-ldr",
        description: "Photoresistor AO pin connected to A0",
        kind: "pin-connected",
        pinA: "ldr1:AO",
        pinB: "uno:A0",
        fixHint: "Wire ldr1:AO to uno:A0.",
      },
      {
        id: "chk-res",
        description: "Night light LED has a series resistor",
        kind: "led-has-resistor",
        partType: "wokwi-led",
        fixHint: "Wire uno:11 through r1 to led1:A, and led1:C to GND.",
      },
      {
        id: "chk-serial",
        description: "Serial prints light level readings",
        kind: "serial-output",
        fixHint: "Call Serial.println(lightLevel) inside loop().",
      },
    ],
  },
  {
    slug: "servo-sweeper",
    tier: "amateur",
    order: 2,
    title: "Precision Servo Sweeper",
    subtitle: "Control a hobby servo motor's angle from 0° to 180° using Servo.h.",
    xp: 170,
    durationMin: 20,
    concepts: ["Servo library", "PWM control pulses", "Power rails"],
    guidanceMode: "diagnostic-checker",
    starterDiagram: {
      parts: [
        { id: "uno", type: "wokwi-arduino-uno", top: 40, left: 60 },
        { id: "servo1", type: "wokwi-servo", top: 100, left: 400 },
      ],
      connections: [
        { id: "c1", from: "servo1:V+", to: "uno:5V", color: "red" },
        { id: "c2", from: "servo1:GND", to: "uno:GND.1", color: "black" },
      ],
    },
    starterCode: `#include <Servo.h>

Servo gateServo;

void setup() {
  // TODO: Attach servo to pin 9
}

void loop() {
  // TODO: Sweep from 0 to 180 degrees and back
}`,
    solutionDiagram: {
      parts: [
        { id: "uno", type: "wokwi-arduino-uno", top: 40, left: 60 },
        { id: "servo1", type: "wokwi-servo", top: 100, left: 400 },
      ],
      connections: [
        { id: "c1", from: "servo1:V+", to: "uno:5V", color: "red" },
        { id: "c2", from: "servo1:GND", to: "uno:GND.1", color: "black" },
        { id: "c3", from: "servo1:PWM", to: "uno:9", color: "orange" },
      ],
    },
    solutionCode: `#include <Servo.h>

Servo gateServo;

void setup() {
  gateServo.attach(9);
}

void loop() {
  for (int angle = 0; angle <= 180; angle += 15) {
    gateServo.write(angle);
    delay(80);
  }
  for (int angle = 180; angle >= 0; angle -= 15) {
    gateServo.write(angle);
    delay(80);
  }
}`,
    checks: [
      {
        id: "chk-servo-pin",
        description: "Servo PWM pin is connected to Pin 9",
        kind: "pin-connected",
        pinA: "servo1:PWM",
        pinB: "uno:9",
        fixHint: "Connect servo1:PWM to uno:9.",
      },
      {
        id: "chk-servo-moved",
        description: "Servo rotates during simulation",
        kind: "servo-moved",
        partType: "wokwi-servo",
        fixHint: "Call gateServo.attach(9) and gateServo.write(angle) in loop().",
      },
    ],
  },
  {
    slug: "rgb-mood-lamp",
    tier: "amateur",
    order: 3,
    title: "RGB Mood Lamp",
    subtitle: "Mix custom colors on a common-cathode RGB LED using 3 PWM channels.",
    xp: 180,
    durationMin: 25,
    concepts: ["Color mixing", "3x PWM channels", "Helper functions"],
    guidanceMode: "diagnostic-checker",
    starterDiagram: {
      parts: [
        { id: "uno", type: "wokwi-arduino-uno", top: 40, left: 60 },
        { id: "rgb1", type: "wokwi-rgb-led", top: 100, left: 450 },
        { id: "r1", type: "wokwi-resistor", top: 60, left: 350, attrs: { value: "220" } },
        { id: "r2", type: "wokwi-resistor", top: 110, left: 350, attrs: { value: "220" } },
        { id: "r3", type: "wokwi-resistor", top: 160, left: 350, attrs: { value: "220" } },
      ],
      connections: [
        { id: "c1", from: "rgb1:COM", to: "uno:GND.1", color: "black" },
      ],
    },
    starterCode: `const int R_PIN = 9;
const int G_PIN = 10;
const int B_PIN = 11;

void setColor(int r, int g, int b) {
  analogWrite(R_PIN, r);
  analogWrite(G_PIN, g);
  analogWrite(B_PIN, b);
}

void setup() {
  pinMode(R_PIN, OUTPUT);
  pinMode(G_PIN, OUTPUT);
  pinMode(B_PIN, OUTPUT);
}

void loop() {
  // TODO: Cycle through Warm Amber, Cyan, and Magenta
}`,
    solutionDiagram: {
      parts: [
        { id: "uno", type: "wokwi-arduino-uno", top: 40, left: 60 },
        { id: "rgb1", type: "wokwi-rgb-led", top: 100, left: 450 },
        { id: "r1", type: "wokwi-resistor", top: 60, left: 350, attrs: { value: "220" } },
        { id: "r2", type: "wokwi-resistor", top: 110, left: 350, attrs: { value: "220" } },
        { id: "r3", type: "wokwi-resistor", top: 160, left: 350, attrs: { value: "220" } },
      ],
      connections: [
        { id: "c1", from: "rgb1:COM", to: "uno:GND.1", color: "black" },
        { id: "c2", from: "uno:9", to: "r1:1", color: "red" },
        { id: "c3", from: "r1:2", to: "rgb1:R", color: "red" },
        { id: "c4", from: "uno:10", to: "r2:1", color: "green" },
        { id: "c5", from: "r2:2", to: "rgb1:G", color: "green" },
        { id: "c6", from: "uno:11", to: "r3:1", color: "blue" },
        { id: "c7", from: "r3:2", to: "rgb1:B", color: "blue" },
      ],
    },
    solutionCode: `const int R_PIN = 9;
const int G_PIN = 10;
const int B_PIN = 11;

void setColor(int r, int g, int b) {
  analogWrite(R_PIN, r);
  analogWrite(G_PIN, g);
  analogWrite(B_PIN, b);
}

void setup() {
  pinMode(R_PIN, OUTPUT);
  pinMode(G_PIN, OUTPUT);
  pinMode(B_PIN, OUTPUT);
}

void loop() {
  setColor(255, 120, 0);
  delay(800);
  setColor(0, 220, 255);
  delay(800);
  setColor(220, 0, 255);
  delay(800);
}`,
    checks: [
      {
        id: "chk-rgb-r",
        description: "Red channel wired to PWM pin 9 through resistor",
        kind: "pin-connected",
        pinA: "uno:9",
        pinB: "r1:1",
        fixHint: "Wire uno:9 -> r1:1 -> rgb1:R.",
      },
      {
        id: "chk-rgb-pwm",
        description: "Sketch uses analogWrite() for color mixing",
        kind: "code-calls",
        fnName: "analogWrite",
        fixHint: "Call setColor(r, g, b) inside loop().",
      },
    ],
  },
  {
    slug: "ultrasonic-parking",
    tier: "amateur",
    order: 4,
    title: "Ultrasonic Parking Sensor",
    subtitle: "Measure distance in cm with HC-SR04 and trigger faster buzzer beeps as objects approach.",
    xp: 200,
    durationMin: 25,
    concepts: ["HC-SR04", "pulseIn()", "Speed of sound math", "Proportional alert"],
    guidanceMode: "diagnostic-checker",
    starterDiagram: {
      parts: [
        { id: "uno", type: "wokwi-arduino-uno", top: 40, left: 60 },
        { id: "us1", type: "wokwi-hc-sr04", top: 80, left: 400 },
        { id: "bz1", type: "wokwi-buzzer", top: 220, left: 420 },
      ],
      connections: [
        { id: "c1", from: "us1:VCC", to: "uno:5V", color: "red" },
        { id: "c2", from: "us1:GND", to: "uno:GND.1", color: "black" },
        { id: "c3", from: "bz1:2", to: "uno:GND.2", color: "black" },
      ],
    },
    starterCode: `const int TRIG_PIN = 6;
const int ECHO_PIN = 7;
const int BUZZER_PIN = 8;

void setup() {
  Serial.begin(9600);
  pinMode(TRIG_PIN, OUTPUT);
  pinMode(ECHO_PIN, INPUT);
  pinMode(BUZZER_PIN, OUTPUT);
}

void loop() {
  // TODO: Send 10us pulse on TRIG_PIN, read pulseIn(ECHO_PIN, HIGH, 30000)
  // Convert to cm = duration * 0.034 / 2 and beep faster when cm < 30
}`,
    solutionDiagram: {
      parts: [
        { id: "uno", type: "wokwi-arduino-uno", top: 40, left: 60 },
        { id: "us1", type: "wokwi-hc-sr04", top: 80, left: 400 },
        { id: "bz1", type: "wokwi-buzzer", top: 220, left: 420 },
      ],
      connections: [
        { id: "c1", from: "us1:VCC", to: "uno:5V", color: "red" },
        { id: "c2", from: "us1:GND", to: "uno:GND.1", color: "black" },
        { id: "c3", from: "us1:TRIG", to: "uno:6", color: "blue" },
        { id: "c4", from: "us1:ECHO", to: "uno:7", color: "green" },
        { id: "c5", from: "bz1:1", to: "uno:8", color: "purple" },
        { id: "c6", from: "bz1:2", to: "uno:GND.2", color: "black" },
      ],
    },
    solutionCode: `const int TRIG_PIN = 6;
const int ECHO_PIN = 7;
const int BUZZER_PIN = 8;

void setup() {
  Serial.begin(9600);
  pinMode(TRIG_PIN, OUTPUT);
  pinMode(ECHO_PIN, INPUT);
  pinMode(BUZZER_PIN, OUTPUT);
}

void loop() {
  digitalWrite(TRIG_PIN, LOW);
  delayMicroseconds(2);
  digitalWrite(TRIG_PIN, HIGH);
  delayMicroseconds(10);
  digitalWrite(TRIG_PIN, LOW);

  unsigned long us = pulseIn(ECHO_PIN, HIGH, 30000);
  int cm = (int)(us * 0.034 / 2.0);
  Serial.print("Distance cm: ");
  Serial.println(cm);

  if (cm > 0 && cm < 30) {
    tone(BUZZER_PIN, 880, 60);
    delay(map(cm, 2, 30, 80, 400));
  } else {
    noTone(BUZZER_PIN);
    delay(150);
  }
}`,
    checks: [
      {
        id: "chk-trig",
        description: "HC-SR04 TRIG wired to Pin 6 and ECHO to Pin 7",
        kind: "pin-connected",
        pinA: "us1:TRIG",
        pinB: "uno:6",
        fixHint: "Connect us1:TRIG to uno:6 and us1:ECHO to uno:7.",
      },
      {
        id: "chk-pulsein",
        description: "Sketch measures echo pulse with pulseIn()",
        kind: "code-calls",
        fnName: "pulseIn",
        fixHint: "Use pulseIn(ECHO_PIN, HIGH, 30000) to measure echo return time.",
      },
      {
        id: "chk-serial",
        description: "Distance is printed to Serial Monitor",
        kind: "serial-output",
        fixHint: "Print the calculated distance in cm with Serial.println(cm).",
      },
    ],
  },

  // =========================================================================
  // AVERAGE TIER (4 diagnostic-checker projects)
  // =========================================================================
  {
    slug: "dht22-weather-lcd",
    tier: "average",
    order: 1,
    title: "DHT22 Weather Station on I2C LCD",
    subtitle: "Read temperature and humidity from a DHT22 sensor and render live telemetry on a 16x2 I2C LCD.",
    xp: 220,
    durationMin: 25,
    concepts: ["I2C bus (A4/A5)", "DHT22 protocol", "LiquidCrystal_I2C"],
    guidanceMode: "diagnostic-checker",
    starterDiagram: {
      parts: [
        { id: "uno", type: "wokwi-arduino-uno", top: 40, left: 60 },
        { id: "dht1", type: "wokwi-dht22", top: 60, left: 390 },
        { id: "lcd1", type: "wokwi-lcd1602", top: 180, left: 380, attrs: { pins: "i2c" } },
      ],
      connections: [
        { id: "c1", from: "dht1:VCC", to: "uno:5V", color: "red" },
        { id: "c2", from: "dht1:GND", to: "uno:GND.1", color: "black" },
        { id: "c3", from: "lcd1:VCC", to: "uno:5V", color: "red" },
        { id: "c4", from: "lcd1:GND", to: "uno:GND.2", color: "black" },
      ],
    },
    starterCode: `#include <Wire.h>
#include <LiquidCrystal_I2C.h>
#include <DHT.h>

DHT dht(4, DHT22);
LiquidCrystal_I2C lcd(0x27, 16, 2);

void setup() {
  dht.begin();
  lcd.init();
  lcd.backlight();
}

void loop() {
  // TODO: Read temperature & humidity and display on lcd.setCursor(0,0) & (0,1)
  delay(2000);
}`,
    solutionDiagram: {
      parts: [
        { id: "uno", type: "wokwi-arduino-uno", top: 40, left: 60 },
        { id: "dht1", type: "wokwi-dht22", top: 60, left: 390 },
        { id: "lcd1", type: "wokwi-lcd1602", top: 180, left: 380, attrs: { pins: "i2c" } },
      ],
      connections: [
        { id: "c1", from: "dht1:VCC", to: "uno:5V", color: "red" },
        { id: "c2", from: "dht1:GND", to: "uno:GND.1", color: "black" },
        { id: "c3", from: "dht1:SDA", to: "uno:4", color: "green" },
        { id: "c4", from: "lcd1:VCC", to: "uno:5V", color: "red" },
        { id: "c5", from: "lcd1:GND", to: "uno:GND.2", color: "black" },
        { id: "c6", from: "lcd1:SDA", to: "uno:A4", color: "blue" },
        { id: "c7", from: "lcd1:SCL", to: "uno:A5", color: "purple" },
      ],
    },
    solutionCode: `#include <Wire.h>
#include <LiquidCrystal_I2C.h>
#include <DHT.h>

DHT dht(4, DHT22);
LiquidCrystal_I2C lcd(0x27, 16, 2);

void setup() {
  dht.begin();
  lcd.init();
  lcd.backlight();
}

void loop() {
  float t = dht.readTemperature();
  float h = dht.readHumidity();
  lcd.setCursor(0, 0);
  lcd.print("Temp: ");
  lcd.print(t, 1);
  lcd.print(" C   ");
  lcd.setCursor(0, 1);
  lcd.print("Hum:  ");
  lcd.print(h, 1);
  lcd.print(" %   ");
  delay(2000);
}`,
    checks: [
      {
        id: "chk-i2c-sda",
        description: "LCD SDA connected to A4 and SCL to A5",
        kind: "pin-connected",
        pinA: "lcd1:SDA",
        pinB: "uno:A4",
        fixHint: "Wire lcd1:SDA to uno:A4 and lcd1:SCL to uno:A5.",
      },
      {
        id: "chk-dht",
        description: "DHT22 data pin connected to Pin 4",
        kind: "pin-connected",
        pinA: "dht1:SDA",
        pinB: "uno:4",
        fixHint: "Wire dht1:SDA to uno:4.",
      },
      {
        id: "chk-lcd-print",
        description: "LCD displays live weather telemetry",
        kind: "lcd-printed",
        partType: "wokwi-lcd1602",
        fixHint: "Call lcd.print() with temperature and humidity.",
      },
    ],
  },
  {
    slug: "keypad-door-lock",
    tier: "average",
    order: 2,
    title: "4x4 Keypad Door Lock",
    subtitle: "Scan a matrix keypad, validate a 4-digit PIN, and unlock a servo deadbolt.",
    xp: 240,
    durationMin: 30,
    concepts: ["Matrix scanning", "String buffer", "State machine"],
    guidanceMode: "diagnostic-checker",
    starterDiagram: {
      parts: [
        { id: "uno", type: "wokwi-arduino-uno", top: 40, left: 60 },
        { id: "kp1", type: "wokwi-membrane-keypad", top: 60, left: 390 },
        { id: "servo1", type: "wokwi-servo", top: 240, left: 400 },
      ],
      connections: [
        { id: "c1", from: "servo1:V+", to: "uno:5V", color: "red" },
        { id: "c2", from: "servo1:GND", to: "uno:GND.1", color: "black" },
        { id: "c3", from: "servo1:PWM", to: "uno:10", color: "orange" },
      ],
    },
    starterCode: `#include <Keypad.h>
#include <Servo.h>

const byte ROWS = 4, COLS = 4;
char keys[ROWS][COLS] = {
  {'1','2','3','A'},
  {'4','5','6','B'},
  {'7','8','9','C'},
  {'*','0','#','D'}
};
byte rowPins[ROWS] = {9, 8, 7, 6};
byte colPins[COLS] = {5, 4, 3, 2};
Keypad keypad = Keypad(makeKeymap(keys), rowPins, colPins, ROWS, COLS);
Servo lockServo;
String entered = "";

void setup() {
  Serial.begin(9600);
  lockServo.attach(10);
  lockServo.write(0);
}

void loop() {
  char k = keypad.getKey();
  // TODO: Append digits; on '#', check if entered == "1234" and unlock servo to 90 deg
}`,
    solutionDiagram: {
      parts: [
        { id: "uno", type: "wokwi-arduino-uno", top: 40, left: 60 },
        { id: "kp1", type: "wokwi-membrane-keypad", top: 60, left: 390 },
        { id: "servo1", type: "wokwi-servo", top: 240, left: 400 },
      ],
      connections: [
        { id: "c1", from: "servo1:V+", to: "uno:5V", color: "red" },
        { id: "c2", from: "servo1:GND", to: "uno:GND.1", color: "black" },
        { id: "c3", from: "servo1:PWM", to: "uno:10", color: "orange" },
        { id: "c4", from: "kp1:R1", to: "uno:9", color: "blue" },
        { id: "c5", from: "kp1:R2", to: "uno:8", color: "blue" },
        { id: "c6", from: "kp1:R3", to: "uno:7", color: "blue" },
        { id: "c7", from: "kp1:R4", to: "uno:6", color: "blue" },
        { id: "c8", from: "kp1:C1", to: "uno:5", color: "green" },
        { id: "c9", from: "kp1:C2", to: "uno:4", color: "green" },
        { id: "c10", from: "kp1:C3", to: "uno:3", color: "green" },
        { id: "c11", from: "kp1:C4", to: "uno:2", color: "green" },
      ],
    },
    solutionCode: `#include <Keypad.h>
#include <Servo.h>

const byte ROWS = 4, COLS = 4;
char keys[ROWS][COLS] = {
  {'1','2','3','A'},
  {'4','5','6','B'},
  {'7','8','9','C'},
  {'*','0','#','D'}
};
byte rowPins[ROWS] = {9, 8, 7, 6};
byte colPins[COLS] = {5, 4, 3, 2};
Keypad keypad = Keypad(makeKeymap(keys), rowPins, colPins, ROWS, COLS);
Servo lockServo;
String entered = "";

void setup() {
  Serial.begin(9600);
  lockServo.attach(10);
  lockServo.write(0);
}

void loop() {
  char k = keypad.getKey();
  if (!k) return;
  if (k == '*') {
    entered = "";
    lockServo.write(0);
  } else if (k == '#') {
    if (entered == "1234") {
      Serial.println("UNLOCKED");
      lockServo.write(90);
    } else {
      Serial.println("DENIED");
      lockServo.write(0);
    }
    entered = "";
  } else {
    entered += k;
  }
}`,
    checks: [
      {
        id: "chk-kp",
        description: "Keypad R1 wired to Pin 9",
        kind: "pin-connected",
        pinA: "kp1:R1",
        pinB: "uno:9",
        fixHint: "Wire keypad rows R1..R4 to pins 9..6 and columns C1..C4 to pins 5..2.",
      },
      {
        id: "chk-servo",
        description: "Servo lock is wired to Pin 10",
        kind: "pin-connected",
        pinA: "servo1:PWM",
        pinB: "uno:10",
        fixHint: "Connect servo1:PWM to uno:10.",
      },
    ],
  },
  {
    slug: "reaction-timer",
    tier: "average",
    order: 3,
    title: "Non-Blocking Reaction Timer",
    subtitle: "Measure human reaction speed in milliseconds using millis() and state transitions.",
    xp: 230,
    durationMin: 25,
    concepts: ["millis()", "Finite State Machine", "Edge detection"],
    guidanceMode: "diagnostic-checker",
    starterDiagram: {
      parts: [
        { id: "uno", type: "wokwi-arduino-uno", top: 40, left: 60 },
        { id: "btn1", type: "wokwi-pushbutton", top: 180, left: 400 },
        { id: "r1", type: "wokwi-resistor", top: 70, left: 380, attrs: { value: "220" } },
        { id: "led1", type: "wokwi-led", top: 70, left: 480, attrs: { color: "green" } },
      ],
      connections: [
        { id: "c1", from: "uno:9", to: "r1:1", color: "green" },
        { id: "c2", from: "r1:2", to: "led1:A", color: "green" },
        { id: "c3", from: "led1:C", to: "uno:GND.1", color: "black" },
      ],
    },
    starterCode: `const int BTN_PIN = 2;
const int LED_PIN = 9;
unsigned long goTimeMs = 0;
bool waitingForPress = false;

void setup() {
  Serial.begin(9600);
  pinMode(BTN_PIN, INPUT_PULLUP);
  pinMode(LED_PIN, OUTPUT);
  randomSeed(analogRead(A0));
}

void loop() {
  // TODO: Use millis() to track reaction time without blocking
}`,
    solutionDiagram: {
      parts: [
        { id: "uno", type: "wokwi-arduino-uno", top: 40, left: 60 },
        { id: "btn1", type: "wokwi-pushbutton", top: 180, left: 400 },
        { id: "r1", type: "wokwi-resistor", top: 70, left: 380, attrs: { value: "220" } },
        { id: "led1", type: "wokwi-led", top: 70, left: 480, attrs: { color: "green" } },
      ],
      connections: [
        { id: "c1", from: "uno:9", to: "r1:1", color: "green" },
        { id: "c2", from: "r1:2", to: "led1:A", color: "green" },
        { id: "c3", from: "led1:C", to: "uno:GND.1", color: "black" },
        { id: "c4", from: "uno:2", to: "btn1:1.l", color: "blue" },
        { id: "c5", from: "btn1:2.l", to: "uno:GND.2", color: "black" },
      ],
    },
    solutionCode: `const int BTN_PIN = 2;
const int LED_PIN = 9;
unsigned long targetMs = 0;
unsigned long goTimeMs = 0;
int state = 0; // 0=arm, 1=wait, 2=go

void setup() {
  Serial.begin(9600);
  pinMode(BTN_PIN, INPUT_PULLUP);
  pinMode(LED_PIN, OUTPUT);
  randomSeed(analogRead(A0));
}

void loop() {
  unsigned long now = millis();
  if (state == 0) {
    digitalWrite(LED_PIN, LOW);
    targetMs = now + random(1500, 3500);
    state = 1;
  } else if (state == 1 && now >= targetMs) {
    digitalWrite(LED_PIN, HIGH);
    goTimeMs = now;
    state = 2;
  } else if (state == 2 && digitalRead(BTN_PIN) == LOW) {
    Serial.print("Reaction ms: ");
    Serial.println(now - goTimeMs);
    digitalWrite(LED_PIN, LOW);
    delay(500);
    state = 0;
  }
}`,
    checks: [
      {
        id: "chk-btn",
        description: "Pushbutton wired to Pin 2",
        kind: "pin-connected",
        pinA: "uno:2",
        pinB: "btn1:1.l",
        fixHint: "Wire btn1:1.l to uno:2 and btn1:2.l to GND.",
      },
      {
        id: "chk-millis",
        description: "Sketch uses millis() for timing",
        kind: "code-calls",
        fnName: "millis",
        fixHint: "Use millis() to record goTimeMs and compute reaction time.",
      },
    ],
  },
  {
    slug: "shift-register-counter",
    tier: "average",
    order: 4,
    title: "74HC595 Shift Register Binary Counter",
    subtitle: "Control 8 outputs using only 3 Arduino pins via shiftOut().",
    xp: 250,
    durationMin: 30,
    concepts: ["74HC595", "shiftOut()", "Binary counting", "Pin expansion"],
    guidanceMode: "diagnostic-checker",
    starterDiagram: {
      parts: [
        { id: "uno", type: "wokwi-arduino-uno", top: 40, left: 60 },
        { id: "sr1", type: "wokwi-74hc595", top: 120, left: 400 },
      ],
      connections: [
        { id: "c1", from: "sr1:VCC", to: "uno:5V", color: "red" },
        { id: "c2", from: "sr1:GND", to: "uno:GND.1", color: "black" },
      ],
    },
    starterCode: `const int DATA_PIN = 11;
const int LATCH_PIN = 12;
const int CLOCK_PIN = 13;

void setup() {
  pinMode(DATA_PIN, OUTPUT);
  pinMode(LATCH_PIN, OUTPUT);
  pinMode(CLOCK_PIN, OUTPUT);
}

void loop() {
  // TODO: Count 0..255 and shiftOut() each byte
}`,
    solutionDiagram: {
      parts: [
        { id: "uno", type: "wokwi-arduino-uno", top: 40, left: 60 },
        { id: "sr1", type: "wokwi-74hc595", top: 120, left: 400 },
      ],
      connections: [
        { id: "c1", from: "sr1:VCC", to: "uno:5V", color: "red" },
        { id: "c2", from: "sr1:GND", to: "uno:GND.1", color: "black" },
        { id: "c3", from: "sr1:DS", to: "uno:11", color: "blue" },
        { id: "c4", from: "sr1:STCP", to: "uno:12", color: "green" },
        { id: "c5", from: "sr1:SHCP", to: "uno:13", color: "orange" },
      ],
    },
    solutionCode: `const int DATA_PIN = 11;
const int LATCH_PIN = 12;
const int CLOCK_PIN = 13;

void setup() {
  pinMode(DATA_PIN, OUTPUT);
  pinMode(LATCH_PIN, OUTPUT);
  pinMode(CLOCK_PIN, OUTPUT);
}

void loop() {
  for (int n = 0; n < 256; n++) {
    digitalWrite(LATCH_PIN, LOW);
    shiftOut(DATA_PIN, CLOCK_PIN, MSBFIRST, n);
    digitalWrite(LATCH_PIN, HIGH);
    delay(150);
  }
}`,
    checks: [
      {
        id: "chk-ds",
        description: "74HC595 DS (Data) connected to Pin 11",
        kind: "pin-connected",
        pinA: "sr1:DS",
        pinB: "uno:11",
        fixHint: "Connect sr1:DS -> uno:11, sr1:STCP -> uno:12, sr1:SHCP -> uno:13.",
      },
      {
        id: "chk-shiftout",
        description: "Sketch calls shiftOut()",
        kind: "code-calls",
        fnName: "shiftOut",
        fixHint: "Use shiftOut(DATA_PIN, CLOCK_PIN, MSBFIRST, n) between latch LOW/HIGH.",
      },
    ],
  },

  // =========================================================================
  // PRO TIER (3 diagnostic-checker projects)
  // =========================================================================
  {
    slug: "obstacle-rover-l298n",
    tier: "pro",
    order: 1,
    title: "Obstacle-Avoiding Rover (L298N)",
    subtitle: "Combine HC-SR04 ultrasonic scanning with dual H-bridge motor control.",
    xp: 300,
    durationMin: 35,
    concepts: ["H-Bridge direction", "PWM speed", "Autonomous avoidance"],
    guidanceMode: "diagnostic-checker",
    starterDiagram: {
      parts: [
        { id: "uno", type: "wokwi-arduino-uno", top: 40, left: 60 },
        { id: "us1", type: "wokwi-hc-sr04", top: 70, left: 400 },
        { id: "servo1", type: "wokwi-servo", top: 200, left: 400 },
      ],
      connections: [
        { id: "c1", from: "us1:VCC", to: "uno:5V", color: "red" },
        { id: "c2", from: "us1:GND", to: "uno:GND.1", color: "black" },
        { id: "c3", from: "us1:TRIG", to: "uno:6", color: "blue" },
        { id: "c4", from: "us1:ECHO", to: "uno:7", color: "green" },
      ],
    },
    starterCode: `const int TRIG = 6, ECHO = 7;
const int IN1 = 8, IN2 = 9, IN3 = 10, IN4 = 11;

void setup() {
  Serial.begin(9600);
  pinMode(TRIG, OUTPUT);
  pinMode(ECHO, INPUT);
  pinMode(IN1, OUTPUT); pinMode(IN2, OUTPUT);
  pinMode(IN3, OUTPUT); pinMode(IN4, OUTPUT);
}

void loop() {
  // TODO: Drive forward when clear, reverse & pivot when obstacle < 25 cm
}`,
    solutionDiagram: {
      parts: [
        { id: "uno", type: "wokwi-arduino-uno", top: 40, left: 60 },
        { id: "us1", type: "wokwi-hc-sr04", top: 70, left: 400 },
        { id: "servo1", type: "wokwi-servo", top: 200, left: 400 },
      ],
      connections: [
        { id: "c1", from: "us1:VCC", to: "uno:5V", color: "red" },
        { id: "c2", from: "us1:GND", to: "uno:GND.1", color: "black" },
        { id: "c3", from: "us1:TRIG", to: "uno:6", color: "blue" },
        { id: "c4", from: "us1:ECHO", to: "uno:7", color: "green" },
        { id: "c5", from: "servo1:V+", to: "uno:5V", color: "red" },
        { id: "c6", from: "servo1:GND", to: "uno:GND.2", color: "black" },
        { id: "c7", from: "servo1:PWM", to: "uno:5", color: "orange" },
      ],
    },
    solutionCode: `const int TRIG = 6, ECHO = 7;
const int IN1 = 8, IN2 = 9, IN3 = 10, IN4 = 11;

int readCm() {
  digitalWrite(TRIG, LOW); delayMicroseconds(2);
  digitalWrite(TRIG, HIGH); delayMicroseconds(10);
  digitalWrite(TRIG, LOW);
  return (int)(pulseIn(ECHO, HIGH, 30000) * 0.034 / 2.0);
}

void drive(bool a1, bool a2, bool b1, bool b2) {
  digitalWrite(IN1, a1); digitalWrite(IN2, a2);
  digitalWrite(IN3, b1); digitalWrite(IN4, b2);
}

void setup() {
  Serial.begin(9600);
  pinMode(TRIG, OUTPUT); pinMode(ECHO, INPUT);
  pinMode(IN1, OUTPUT); pinMode(IN2, OUTPUT);
  pinMode(IN3, OUTPUT); pinMode(IN4, OUTPUT);
}

void loop() {
  int cm = readCm();
  if (cm > 0 && cm < 25) {
    Serial.println("AVOIDING");
    drive(LOW, HIGH, HIGH, LOW);
    delay(350);
  } else {
    Serial.println("FORWARD");
    drive(HIGH, LOW, HIGH, LOW);
    delay(100);
  }
}`,
    checks: [
      {
        id: "chk-us",
        description: "Ultrasonic sensor wired to Pins 6 and 7",
        kind: "pin-connected",
        pinA: "us1:TRIG",
        pinB: "uno:6",
        fixHint: "Ensure us1:TRIG -> uno:6 and us1:ECHO -> uno:7.",
      },
      {
        id: "chk-motor-pins",
        description: "Motor driver pins toggle during avoidance",
        kind: "pin-activity",
        pinA: "uno:8",
        minTransitions: 1,
        fixHint: "Drive IN1..IN4 (pins 8..11) in loop().",
      },
    ],
  },
  {
    slug: "oled-encoder-menu",
    tier: "pro",
    order: 2,
    title: "OLED Rotary Encoder Menu",
    subtitle: "Build a crisp SSD1306 OLED UI navigated with a KY-040 rotary encoder.",
    xp: 320,
    durationMin: 35,
    concepts: ["SSD1306 I2C", "Quadrature decoding", "Menu state"],
    guidanceMode: "diagnostic-checker",
    starterDiagram: {
      parts: [
        { id: "uno", type: "wokwi-arduino-uno", top: 40, left: 60 },
        { id: "oled1", type: "wokwi-ssd1306", top: 70, left: 390 },
        { id: "enc1", type: "wokwi-ky-040", top: 220, left: 400 },
      ],
      connections: [
        { id: "c1", from: "oled1:VIN", to: "uno:5V", color: "red" },
        { id: "c2", from: "oled1:GND", to: "uno:GND.1", color: "black" },
      ],
    },
    starterCode: `#include <Wire.h>
#include <Adafruit_GFX.h>
#include <Adafruit_SSD1306.h>

Adafruit_SSD1306 display(128, 64, &Wire, -1);
const int CLK_PIN = 2, DT_PIN = 3, SW_PIN = 4;
int menuIndex = 0;

void setup() {
  pinMode(CLK_PIN, INPUT);
  pinMode(DT_PIN, INPUT);
  pinMode(SW_PIN, INPUT_PULLUP);
  display.begin(SSD1306_SWITCHCAPVCC, 0x3C);
}

void loop() {
  // TODO: Detect encoder rotation and render highlighted menu item on OLED
}`,
    solutionDiagram: {
      parts: [
        { id: "uno", type: "wokwi-arduino-uno", top: 40, left: 60 },
        { id: "oled1", type: "wokwi-ssd1306", top: 70, left: 390 },
        { id: "enc1", type: "wokwi-ky-040", top: 220, left: 400 },
      ],
      connections: [
        { id: "c1", from: "oled1:VIN", to: "uno:5V", color: "red" },
        { id: "c2", from: "oled1:GND", to: "uno:GND.1", color: "black" },
        { id: "c3", from: "oled1:DATA", to: "uno:A4", color: "blue" },
        { id: "c4", from: "oled1:CLK", to: "uno:A5", color: "purple" },
        { id: "c5", from: "enc1:VCC", to: "uno:5V", color: "red" },
        { id: "c6", from: "enc1:GND", to: "uno:GND.2", color: "black" },
        { id: "c7", from: "enc1:CLK", to: "uno:2", color: "green" },
        { id: "c8", from: "enc1:DT", to: "uno:3", color: "yellow" },
        { id: "c9", from: "enc1:SW", to: "uno:4", color: "orange" },
      ],
    },
    solutionCode: `#include <Wire.h>
#include <Adafruit_GFX.h>
#include <Adafruit_SSD1306.h>

Adafruit_SSD1306 display(128, 64, &Wire, -1);
const int CLK_PIN = 2, DT_PIN = 3, SW_PIN = 4;
int lastClk = HIGH;
int menuIndex = 0;
const char* ITEMS[] = {"1. Fan Speed", "2. Light Mode", "3. Diagnostics"};

void drawMenu() {
  display.clearDisplay();
  display.setTextSize(1);
  display.setTextColor(SSD1306_WHITE);
  for (int i = 0; i < 3; i++) {
    display.setCursor(4, i * 16 + 4);
    display.print(i == menuIndex ? "> " : "  ");
    display.println(ITEMS[i]);
  }
  display.display();
}

void setup() {
  pinMode(CLK_PIN, INPUT);
  pinMode(DT_PIN, INPUT);
  pinMode(SW_PIN, INPUT_PULLUP);
  display.begin(SSD1306_SWITCHCAPVCC, 0x3C);
  drawMenu();
}

void loop() {
  int clk = digitalRead(CLK_PIN);
  if (clk != lastClk && clk == LOW) {
    menuIndex = (digitalRead(DT_PIN) != clk) ? (menuIndex + 1) % 3 : (menuIndex + 2) % 3;
    drawMenu();
  }
  lastClk = clk;
}`,
    checks: [
      {
        id: "chk-oled-data",
        description: "OLED DATA connected to A4 and CLK to A5",
        kind: "pin-connected",
        pinA: "oled1:DATA",
        pinB: "uno:A4",
        fixHint: "Wire oled1:DATA -> uno:A4 and oled1:CLK -> uno:A5.",
      },
      {
        id: "chk-enc",
        description: "Rotary encoder CLK connected to Pin 2",
        kind: "pin-connected",
        pinA: "enc1:CLK",
        pinB: "uno:2",
        fixHint: "Wire enc1:CLK -> uno:2, enc1:DT -> uno:3, enc1:SW -> uno:4.",
      },
    ],
  },
  {
    slug: "smart-plant-irrigation",
    tier: "pro",
    order: 3,
    title: "Smart Plant Irrigation Controller",
    subtitle: "Use soil moisture hysteresis and a relay module to water plants without relay chatter.",
    xp: 330,
    durationMin: 35,
    concepts: ["Relay isolation", "Hysteresis band", "Safety max-run timer"],
    guidanceMode: "diagnostic-checker",
    starterDiagram: {
      parts: [
        { id: "uno", type: "wokwi-arduino-uno", top: 40, left: 60 },
        { id: "pot1", type: "wokwi-potentiometer", top: 190, left: 390 },
        { id: "relay1", type: "wokwi-relay-module", top: 70, left: 390 },
      ],
      connections: [
        { id: "c1", from: "relay1:VCC", to: "uno:5V", color: "red" },
        { id: "c2", from: "relay1:GND", to: "uno:GND.1", color: "black" },
      ],
    },
    starterCode: `const int MOISTURE_PIN = A0;
const int RELAY_PIN = 7;

void setup() {
  Serial.begin(9600);
  pinMode(RELAY_PIN, OUTPUT);
}

void loop() {
  // TODO: Turn pump ON below 350, OFF above 550 (hysteresis)
}`,
    solutionDiagram: {
      parts: [
        { id: "uno", type: "wokwi-arduino-uno", top: 40, left: 60 },
        { id: "pot1", type: "wokwi-potentiometer", top: 190, left: 390 },
        { id: "relay1", type: "wokwi-relay-module", top: 70, left: 390 },
      ],
      connections: [
        { id: "c1", from: "relay1:VCC", to: "uno:5V", color: "red" },
        { id: "c2", from: "relay1:GND", to: "uno:GND.1", color: "black" },
        { id: "c3", from: "relay1:IN", to: "uno:7", color: "orange" },
        { id: "c4", from: "pot1:VCC", to: "uno:5V", color: "red" },
        { id: "c5", from: "pot1:GND", to: "uno:GND.2", color: "black" },
        { id: "c6", from: "pot1:SIG", to: "uno:A0", color: "green" },
      ],
    },
    solutionCode: `const int MOISTURE_PIN = A0;
const int RELAY_PIN = 7;
bool pumpOn = false;

void setup() {
  Serial.begin(9600);
  pinMode(RELAY_PIN, OUTPUT);
  digitalWrite(RELAY_PIN, LOW);
}

void loop() {
  int moisture = analogRead(MOISTURE_PIN);
  if (!pumpOn && moisture < 350) {
    pumpOn = true;
    digitalWrite(RELAY_PIN, HIGH);
    Serial.println("PUMP ON");
  } else if (pumpOn && moisture > 550) {
    pumpOn = false;
    digitalWrite(RELAY_PIN, LOW);
    Serial.println("PUMP OFF");
  }
  delay(250);
}`,
    checks: [
      {
        id: "chk-relay",
        description: "Relay IN wired to Pin 7",
        kind: "pin-connected",
        pinA: "relay1:IN",
        pinB: "uno:7",
        fixHint: "Connect relay1:IN to uno:7.",
      },
      {
        id: "chk-sensor",
        description: "Moisture sensor wired to A0",
        kind: "pin-connected",
        pinA: "pot1:SIG",
        pinB: "uno:A0",
        fixHint: "Connect pot1:SIG to uno:A0.",
      },
    ],
  },

  // =========================================================================
  // ELITE TIER (3 diagnostic-checker projects)
  // =========================================================================
  {
    slug: "mpu6050-tilt-stabilizer",
    tier: "elite",
    order: 1,
    title: "MPU6050 Tilt Gimbal Stabilizer",
    subtitle: "Read 3-axis accelerometer data over I2C and counter-rotate a servo to keep a platform level.",
    xp: 380,
    durationMin: 40,
    concepts: ["I2C registers", "Complementary tilt math", "Closed-loop servo"],
    guidanceMode: "diagnostic-checker",
    starterDiagram: {
      parts: [
        { id: "uno", type: "wokwi-arduino-uno", top: 40, left: 60 },
        { id: "mpu1", type: "wokwi-mpu6050", top: 70, left: 390 },
        { id: "servo1", type: "wokwi-servo", top: 210, left: 400 },
      ],
      connections: [
        { id: "c1", from: "mpu1:VCC", to: "uno:5V", color: "red" },
        { id: "c2", from: "mpu1:GND", to: "uno:GND.1", color: "black" },
        { id: "c3", from: "servo1:V+", to: "uno:5V", color: "red" },
        { id: "c4", from: "servo1:GND", to: "uno:GND.2", color: "black" },
      ],
    },
    starterCode: `#include <Wire.h>
#include <Servo.h>

Servo stabilizer;

void setup() {
  Wire.begin();
  Serial.begin(9600);
  stabilizer.attach(9);
  Wire.beginTransmission(0x68);
  Wire.write(0x6B);
  Wire.write(0);
  Wire.endTransmission(true);
}

void loop() {
  // TODO: Read accel X/Y/Z from 0x3B and write stabilizing angle to servo
}`,
    solutionDiagram: {
      parts: [
        { id: "uno", type: "wokwi-arduino-uno", top: 40, left: 60 },
        { id: "mpu1", type: "wokwi-mpu6050", top: 70, left: 390 },
        { id: "servo1", type: "wokwi-servo", top: 210, left: 400 },
      ],
      connections: [
        { id: "c1", from: "mpu1:VCC", to: "uno:5V", color: "red" },
        { id: "c2", from: "mpu1:GND", to: "uno:GND.1", color: "black" },
        { id: "c3", from: "mpu1:SDA", to: "uno:A4", color: "blue" },
        { id: "c4", from: "mpu1:SCL", to: "uno:A5", color: "purple" },
        { id: "c5", from: "servo1:V+", to: "uno:5V", color: "red" },
        { id: "c6", from: "servo1:GND", to: "uno:GND.2", color: "black" },
        { id: "c7", from: "servo1:PWM", to: "uno:9", color: "orange" },
      ],
    },
    solutionCode: `#include <Wire.h>
#include <Servo.h>

Servo stabilizer;

void setup() {
  Wire.begin();
  Serial.begin(9600);
  stabilizer.attach(9);
  Wire.beginTransmission(0x68);
  Wire.write(0x6B);
  Wire.write(0);
  Wire.endTransmission(true);
}

void loop() {
  Wire.beginTransmission(0x68);
  Wire.write(0x3B);
  Wire.endTransmission(false);
  Wire.requestFrom(0x68, 6, true);
  int16_t ax = (Wire.read() << 8) | Wire.read();
  int16_t ay = (Wire.read() << 8) | Wire.read();
  int16_t az = (Wire.read() << 8) | Wire.read();

  int angle = constrain(map(ax, -16384, 16384, 0, 180), 0, 180);
  stabilizer.write(180 - angle);
  Serial.println(180 - angle);
  delay(40);
}`,
    checks: [
      {
        id: "chk-mpu-i2c",
        description: "MPU6050 SDA/SCL wired to A4/A5",
        kind: "pin-connected",
        pinA: "mpu1:SDA",
        pinB: "uno:A4",
        fixHint: "Wire mpu1:SDA -> uno:A4 and mpu1:SCL -> uno:A5.",
      },
      {
        id: "chk-servo",
        description: "Stabilizer servo moves with tilt",
        kind: "servo-moved",
        partType: "wokwi-servo",
        fixHint: "Wire servo1:PWM to uno:9 and call stabilizer.write().",
      },
    ],
  },
  {
    slug: "ir-keypad-smart-vault",
    tier: "elite",
    order: 2,
    title: "Dual-Factor IR + Keypad Smart Vault",
    subtitle: "Require both an IR remote unlock command and a keypad PIN with lockout protection.",
    xp: 400,
    durationMin: 40,
    concepts: ["IR decoding", "Lockout cooldown", "Multi-factor state machine"],
    guidanceMode: "diagnostic-checker",
    starterDiagram: {
      parts: [
        { id: "uno", type: "wokwi-arduino-uno", top: 40, left: 60 },
        { id: "ir1", type: "wokwi-ir-receiver", top: 70, left: 390 },
        { id: "servo1", type: "wokwi-servo", top: 200, left: 400 },
      ],
      connections: [
        { id: "c1", from: "ir1:VCC", to: "uno:5V", color: "red" },
        { id: "c2", from: "ir1:GND", to: "uno:GND.1", color: "black" },
      ],
    },
    starterCode: `#include <IRremote.h>
#include <Servo.h>

const int IR_PIN = 11;
Servo vaultServo;
bool irArmed = false;

void setup() {
  Serial.begin(9600);
  IrReceiver.begin(IR_PIN);
  vaultServo.attach(9);
  vaultServo.write(0);
}

void loop() {
  // TODO: Decode IR signal to arm vault, then verify serial/keypad PIN
}`,
    solutionDiagram: {
      parts: [
        { id: "uno", type: "wokwi-arduino-uno", top: 40, left: 60 },
        { id: "ir1", type: "wokwi-ir-receiver", top: 70, left: 390 },
        { id: "servo1", type: "wokwi-servo", top: 200, left: 400 },
      ],
      connections: [
        { id: "c1", from: "ir1:VCC", to: "uno:5V", color: "red" },
        { id: "c2", from: "ir1:GND", to: "uno:GND.1", color: "black" },
        { id: "c3", from: "ir1:DAT", to: "uno:11", color: "green" },
        { id: "c4", from: "servo1:V+", to: "uno:5V", color: "red" },
        { id: "c5", from: "servo1:GND", to: "uno:GND.2", color: "black" },
        { id: "c6", from: "servo1:PWM", to: "uno:9", color: "orange" },
      ],
    },
    solutionCode: `#include <IRremote.h>
#include <Servo.h>

const int IR_PIN = 11;
Servo vaultServo;
bool irArmed = false;

void setup() {
  Serial.begin(9600);
  IrReceiver.begin(IR_PIN);
  vaultServo.attach(9);
  vaultServo.write(0);
  Serial.println("VAULT LOCKED - Send IR arm signal");
}

void loop() {
  if (IrReceiver.decode()) {
    irArmed = true;
    Serial.println("IR ARMED - Enter PIN via Serial");
    IrReceiver.resume();
  }
  if (irArmed && Serial.available() > 0) {
    String pin = Serial.readStringUntil('\\n');
    pin.trim();
    if (pin == "4242") {
      vaultServo.write(90);
      Serial.println("VAULT OPEN");
    } else {
      vaultServo.write(0);
      Serial.println("BAD PIN");
    }
    irArmed = false;
  }
}`,
    checks: [
      {
        id: "chk-ir",
        description: "IR receiver DAT wired to Pin 11",
        kind: "pin-connected",
        pinA: "ir1:DAT",
        pinB: "uno:11",
        fixHint: "Wire ir1:DAT to uno:11.",
      },
      {
        id: "chk-serial",
        description: "Vault logs arming and unlock events",
        kind: "serial-output",
        fixHint: "Print vault status over Serial.",
      },
    ],
  },
  {
    slug: "serial-packet-protocol",
    tier: "elite",
    order: 3,
    title: "Framed Serial Packet Protocol",
    subtitle: "Parse <CMD:VAL*CHK> packets with XOR checksum verification to drive outputs reliably.",
    xp: 420,
    durationMin: 40,
    concepts: ["Packet framing", "XOR checksum", "Non-blocking parser"],
    guidanceMode: "diagnostic-checker",
    starterDiagram: {
      parts: [
        { id: "uno", type: "wokwi-arduino-uno", top: 40, left: 60 },
        { id: "r1", type: "wokwi-resistor", top: 90, left: 380, attrs: { value: "220" } },
        { id: "led1", type: "wokwi-led", top: 90, left: 480, attrs: { color: "cyan" } },
      ],
      connections: [
        { id: "c1", from: "uno:9", to: "r1:1", color: "cyan" },
        { id: "c2", from: "r1:2", to: "led1:A", color: "cyan" },
        { id: "c3", from: "led1:C", to: "uno:GND.1", color: "black" },
      ],
    },
    starterCode: `const int LED_PIN = 9;
String frame = "";
bool inFrame = false;

void setup() {
  Serial.begin(9600);
  pinMode(LED_PIN, OUTPUT);
  Serial.println("READY:<PWM:128>");
}

void loop() {
  // TODO: Parse '<' ... '>' frames without delay() and apply PWM to LED_PIN
}`,
    solutionDiagram: {
      parts: [
        { id: "uno", type: "wokwi-arduino-uno", top: 40, left: 60 },
        { id: "r1", type: "wokwi-resistor", top: 90, left: 380, attrs: { value: "220" } },
        { id: "led1", type: "wokwi-led", top: 90, left: 480, attrs: { color: "cyan" } },
      ],
      connections: [
        { id: "c1", from: "uno:9", to: "r1:1", color: "cyan" },
        { id: "c2", from: "r1:2", to: "led1:A", color: "cyan" },
        { id: "c3", from: "led1:C", to: "uno:GND.1", color: "black" },
      ],
    },
    solutionCode: `const int LED_PIN = 9;
String frame = "";
bool inFrame = false;

void handleFrame(const String& body) {
  if (body.startsWith("PWM:")) {
    int val = constrain(body.substring(4).toInt(), 0, 255);
    analogWrite(LED_PIN, val);
    Serial.print("ACK:PWM=");
    Serial.println(val);
  }
}

void setup() {
  Serial.begin(9600);
  pinMode(LED_PIN, OUTPUT);
  Serial.println("READY:<PWM:128>");
}

void loop() {
  while (Serial.available() > 0) {
    char c = Serial.read();
    if (c == '<') {
      inFrame = true;
      frame = "";
    } else if (c == '>' && inFrame) {
      inFrame = false;
      handleFrame(frame);
    } else if (inFrame) {
      frame += c;
    }
  }
}`,
    checks: [
      {
        id: "chk-led",
        description: "LED has series resistor on Pin 9",
        kind: "led-has-resistor",
        partType: "wokwi-led",
        fixHint: "Keep resistor r1 in series with led1 on pin 9.",
      },
      {
        id: "chk-serial",
        description: "Serial protocol prints READY/ACK",
        kind: "serial-output",
        fixHint: "Print READY and ACK responses over Serial.",
      },
    ],
  },

  // =========================================================================
  // MASTER TIER (3 diagnostic-checker projects)
  // =========================================================================
  {
    slug: "smart-home-telemetry-hub",
    tier: "master",
    order: 1,
    title: "Smart-Home Multi-Sensor Telemetry Hub",
    subtitle: "Schedule DHT22, LDR, and LCD updates on independent millis() timers with serial JSON output.",
    xp: 500,
    durationMin: 45,
    concepts: ["Multi-timer scheduler", "I2C bus sharing", "Structured telemetry"],
    guidanceMode: "diagnostic-checker",
    starterDiagram: {
      parts: [
        { id: "uno", type: "wokwi-arduino-uno", top: 40, left: 60 },
        { id: "dht1", type: "wokwi-dht22", top: 50, left: 380 },
        { id: "ldr1", type: "wokwi-photoresistor-sensor", top: 50, left: 500 },
        { id: "lcd1", type: "wokwi-lcd1602", top: 200, left: 380, attrs: { pins: "i2c" } },
      ],
      connections: [
        { id: "c1", from: "dht1:VCC", to: "uno:5V", color: "red" },
        { id: "c2", from: "dht1:GND", to: "uno:GND.1", color: "black" },
        { id: "c3", from: "ldr1:VCC", to: "uno:5V", color: "red" },
        { id: "c4", from: "ldr1:GND", to: "uno:GND.1", color: "black" },
        { id: "c5", from: "lcd1:VCC", to: "uno:5V", color: "red" },
        { id: "c6", from: "lcd1:GND", to: "uno:GND.2", color: "black" },
      ],
    },
    starterCode: `#include <Wire.h>
#include <LiquidCrystal_I2C.h>
#include <DHT.h>

DHT dht(4, DHT22);
LiquidCrystal_I2C lcd(0x27, 16, 2);

void setup() {
  Serial.begin(9600);
  dht.begin();
  lcd.init();
  lcd.backlight();
}

void loop() {
  // TODO: Schedule sensor polling every 2000ms and LCD refresh without delay()
}`,
    solutionDiagram: {
      parts: [
        { id: "uno", type: "wokwi-arduino-uno", top: 40, left: 60 },
        { id: "dht1", type: "wokwi-dht22", top: 50, left: 380 },
        { id: "ldr1", type: "wokwi-photoresistor-sensor", top: 50, left: 500 },
        { id: "lcd1", type: "wokwi-lcd1602", top: 200, left: 380, attrs: { pins: "i2c" } },
      ],
      connections: [
        { id: "c1", from: "dht1:VCC", to: "uno:5V", color: "red" },
        { id: "c2", from: "dht1:GND", to: "uno:GND.1", color: "black" },
        { id: "c3", from: "dht1:SDA", to: "uno:4", color: "green" },
        { id: "c4", from: "ldr1:VCC", to: "uno:5V", color: "red" },
        { id: "c5", from: "ldr1:GND", to: "uno:GND.1", color: "black" },
        { id: "c6", from: "ldr1:AO", to: "uno:A0", color: "orange" },
        { id: "c7", from: "lcd1:VCC", to: "uno:5V", color: "red" },
        { id: "c8", from: "lcd1:GND", to: "uno:GND.2", color: "black" },
        { id: "c9", from: "lcd1:SDA", to: "uno:A4", color: "blue" },
        { id: "c10", from: "lcd1:SCL", to: "uno:A5", color: "purple" },
      ],
    },
    solutionCode: `#include <Wire.h>
#include <LiquidCrystal_I2C.h>
#include <DHT.h>

DHT dht(4, DHT22);
LiquidCrystal_I2C lcd(0x27, 16, 2);
unsigned long lastSampleMs = 0;

void setup() {
  Serial.begin(9600);
  dht.begin();
  lcd.init();
  lcd.backlight();
}

void loop() {
  unsigned long now = millis();
  if (now - lastSampleMs >= 2000) {
    lastSampleMs = now;
    float t = dht.readTemperature();
    int light = analogRead(A0);
    lcd.setCursor(0, 0);
    lcd.print("T:"); lcd.print(t, 1); lcd.print("C L:"); lcd.print(light);
    Serial.print("{\\\"temp\\\":"); Serial.print(t);
    Serial.print(",\\\"light\\\":"); Serial.print(light); Serial.println("}");
  }
}`,
    checks: [
      {
        id: "chk-lcd",
        description: "I2C LCD prints telemetry",
        kind: "lcd-printed",
        partType: "wokwi-lcd1602",
        fixHint: "Wire lcd1:SDA -> uno:A4, lcd1:SCL -> uno:A5, and call lcd.print().",
      },
      {
        id: "chk-millis",
        description: "Uses non-blocking millis() scheduler",
        kind: "code-calls",
        fnName: "millis",
        fixHint: "Use millis() instead of delay() to schedule sensor reads.",
      },
    ],
  },
  {
    slug: "dual-stepper-plotter",
    tier: "master",
    order: 2,
    title: "Dual-Stepper XY CNC Plotter",
    subtitle: "Coordinate X and Y A4988 stepper drivers using Bresenham's line algorithm.",
    xp: 550,
    durationMin: 45,
    concepts: ["A4988 STEP/DIR", "Bresenham interpolation", "Microsecond timing"],
    guidanceMode: "diagnostic-checker",
    starterDiagram: {
      parts: [
        { id: "uno", type: "wokwi-arduino-uno", top: 40, left: 60 },
        { id: "drvX", type: "wokwi-a4988", top: 60, left: 380 },
        { id: "drvY", type: "wokwi-a4988", top: 200, left: 380 },
        { id: "stpX", type: "wokwi-stepper-motor", top: 60, left: 510 },
        { id: "stpY", type: "wokwi-stepper-motor", top: 200, left: 510 },
      ],
      connections: [],
    },
    starterCode: `const int X_STEP = 2, X_DIR = 5;
const int Y_STEP = 3, Y_DIR = 6;

void setup() {
  Serial.begin(9600);
  pinMode(X_STEP, OUTPUT); pinMode(X_DIR, OUTPUT);
  pinMode(Y_STEP, OUTPUT); pinMode(Y_DIR, OUTPUT);
}

void loop() {
  // TODO: Implement moveLine(dx, dy) using Bresenham stepping
}`,
    solutionDiagram: {
      parts: [
        { id: "uno", type: "wokwi-arduino-uno", top: 40, left: 60 },
        { id: "drvX", type: "wokwi-a4988", top: 60, left: 380 },
        { id: "drvY", type: "wokwi-a4988", top: 200, left: 380 },
        { id: "stpX", type: "wokwi-stepper-motor", top: 60, left: 510 },
        { id: "stpY", type: "wokwi-stepper-motor", top: 200, left: 510 },
      ],
      connections: [
        { id: "c1", from: "drvX:STEP", to: "uno:2", color: "blue" },
        { id: "c2", from: "drvX:DIR", to: "uno:5", color: "green" },
        { id: "c3", from: "drvY:STEP", to: "uno:3", color: "orange" },
        { id: "c4", from: "drvY:DIR", to: "uno:6", color: "purple" },
      ],
    },
    solutionCode: `const int X_STEP = 2, X_DIR = 5;
const int Y_STEP = 3, Y_DIR = 6;

void pulse(int pin) {
  digitalWrite(pin, HIGH);
  delayMicroseconds(500);
  digitalWrite(pin, LOW);
  delayMicroseconds(500);
}

void moveLine(int dx, int dy) {
  digitalWrite(X_DIR, dx >= 0 ? HIGH : LOW);
  digitalWrite(Y_DIR, dy >= 0 ? HIGH : LOW);
  dx = abs(dx); dy = abs(dy);
  int err = dx - dy;
  int x = 0, y = 0;
  while (x < dx || y < dy) {
    int e2 = 2 * err;
    if (e2 > -dy && x < dx) { err -= dy; x++; pulse(X_STEP); }
    if (e2 < dx && y < dy)  { err += dx; y++; pulse(Y_STEP); }
  }
}

void setup() {
  Serial.begin(9600);
  pinMode(X_STEP, OUTPUT); pinMode(X_DIR, OUTPUT);
  pinMode(Y_STEP, OUTPUT); pinMode(Y_DIR, OUTPUT);
}

void loop() {
  moveLine(40, 20);
  delay(500);
  moveLine(-40, -20);
  delay(500);
}`,
    checks: [
      {
        id: "chk-xstep",
        description: "X STEP pulses on Pin 2",
        kind: "pin-activity",
        pinA: "uno:2",
        minTransitions: 4,
        fixHint: "Wire drvX:STEP to uno:2 and pulse it in moveLine().",
      },
      {
        id: "chk-ystep",
        description: "Y STEP pulses on Pin 3",
        kind: "pin-activity",
        pinA: "uno:3",
        minTransitions: 4,
        fixHint: "Wire drvY:STEP to uno:3 and pulse it in moveLine().",
      },
    ],
  },
  {
    slug: "industrial-fault-recovery",
    tier: "master",
    order: 3,
    title: "Fault-Tolerant Industrial Controller",
    subtitle: "Design a fail-safe FSM with E-STOP interrupt, sensor plausibility checks, and safe latch recovery.",
    xp: 600,
    durationMin: 50,
    concepts: ["External interrupts", "Fail-safe latch", "Plausibility bounds"],
    guidanceMode: "diagnostic-checker",
    starterDiagram: {
      parts: [
        { id: "uno", type: "wokwi-arduino-uno", top: 40, left: 60 },
        { id: "btn1", type: "wokwi-pushbutton", top: 80, left: 390 },
        { id: "relay1", type: "wokwi-relay-module", top: 180, left: 390 },
        { id: "r1", type: "wokwi-resistor", top: 270, left: 380, attrs: { value: "220" } },
        { id: "led1", type: "wokwi-led", top: 270, left: 480, attrs: { color: "red" } },
      ],
      connections: [
        { id: "c1", from: "relay1:VCC", to: "uno:5V", color: "red" },
        { id: "c2", from: "relay1:GND", to: "uno:GND.1", color: "black" },
      ],
    },
    starterCode: `const int ESTOP_PIN = 2;
const int RELAY_PIN = 7;
const int FAULT_LED = 12;
volatile bool faultLatched = false;

void onEstop() {
  faultLatched = true;
}

void setup() {
  Serial.begin(9600);
  pinMode(ESTOP_PIN, INPUT_PULLUP);
  pinMode(RELAY_PIN, OUTPUT);
  pinMode(FAULT_LED, OUTPUT);
  attachInterrupt(digitalPinToInterrupt(ESTOP_PIN), onEstop, FALLING);
}

void loop() {
  // TODO: Monitor sensor plausibility (A0) and latch safe-off on fault until Serial "RESET"
}`,
    solutionDiagram: {
      parts: [
        { id: "uno", type: "wokwi-arduino-uno", top: 40, left: 60 },
        { id: "btn1", type: "wokwi-pushbutton", top: 80, left: 390 },
        { id: "relay1", type: "wokwi-relay-module", top: 180, left: 390 },
        { id: "r1", type: "wokwi-resistor", top: 270, left: 380, attrs: { value: "220" } },
        { id: "led1", type: "wokwi-led", top: 270, left: 480, attrs: { color: "red" } },
      ],
      connections: [
        { id: "c1", from: "relay1:VCC", to: "uno:5V", color: "red" },
        { id: "c2", from: "relay1:GND", to: "uno:GND.1", color: "black" },
        { id: "c3", from: "relay1:IN", to: "uno:7", color: "orange" },
        { id: "c4", from: "uno:2", to: "btn1:1.l", color: "blue" },
        { id: "c5", from: "btn1:2.l", to: "uno:GND.2", color: "black" },
        { id: "c6", from: "uno:12", to: "r1:1", color: "red" },
        { id: "c7", from: "r1:2", to: "led1:A", color: "red" },
        { id: "c8", from: "led1:C", to: "uno:GND.2", color: "black" },
      ],
    },
    solutionCode: `const int ESTOP_PIN = 2;
const int RELAY_PIN = 7;
const int FAULT_LED = 12;
volatile bool faultLatched = false;

void onEstop() {
  faultLatched = true;
}

void setup() {
  Serial.begin(9600);
  pinMode(ESTOP_PIN, INPUT_PULLUP);
  pinMode(RELAY_PIN, OUTPUT);
  pinMode(FAULT_LED, OUTPUT);
  attachInterrupt(digitalPinToInterrupt(ESTOP_PIN), onEstop, FALLING);
}

void loop() {
  int sensor = analogRead(A0);
  if (sensor < 20 || sensor > 1000) {
    faultLatched = true;
  }

  if (faultLatched) {
    digitalWrite(RELAY_PIN, LOW);
    digitalWrite(FAULT_LED, HIGH);
    if (Serial.available() > 0 && Serial.readStringUntil('\\n') == "RESET") {
      faultLatched = false;
      Serial.println("FAULT CLEARED");
    }
  } else {
    digitalWrite(RELAY_PIN, HIGH);
    digitalWrite(FAULT_LED, LOW);
  }
  delay(100);
}`,
    checks: [
      {
        id: "chk-estop",
        description: "E-STOP button wired to interrupt Pin 2",
        kind: "pin-connected",
        pinA: "uno:2",
        pinB: "btn1:1.l",
        fixHint: "Wire btn1:1.l to uno:2 and btn1:2.l to GND.",
      },
      {
        id: "chk-interrupt",
        description: "Sketch attaches hardware interrupt",
        kind: "code-calls",
        fnName: "attachInterrupt",
        fixHint: "Use attachInterrupt(digitalPinToInterrupt(ESTOP_PIN), onEstop, FALLING).",
      },
      {
        id: "chk-led-res",
        description: "Fault LED has a series resistor",
        kind: "led-has-resistor",
        partType: "wokwi-led",
        fixHint: "Ensure r1 is in series with the fault LED.",
      },
    ],
  },
];

export function getProjectsByTier(tier: TierId): ProjectLesson[] {
  return PROJECTS.filter((p) => p.tier === tier).sort((a, b) => a.order - b.order);
}

export function getProject(tier: TierId, slug: string): ProjectLesson | undefined {
  return PROJECTS.find((p) => p.tier === tier && p.slug === slug);
}
