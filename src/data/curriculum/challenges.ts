import type { CircuitDiagram, ProjectCheckRule } from "@/types/arduino";

export interface DailyChallenge {
  id: string;
  title: string;
  difficulty: "Easy" | "Medium" | "Hard";
  xp: number;
  timeLimitMin: number;
  symptom: string;
  brokenDiagram: CircuitDiagram;
  brokenCode: string;
  hint: string;
  fixExplanation: string;
  checks: ProjectCheckRule[];
}

export interface BadgeDef {
  id: string;
  name: string;
  description: string;
  icon: string;
  criteria: string;
}

export interface RankDef {
  id: string;
  name: string;
  minXp: number;
  color: string;
  perks: string;
}

export const RANKS: RankDef[] = [
  {
    id: "spark",
    name: "Spark",
    minXp: 0,
    color: "emerald",
    perks: "Beginner Track & Start-Here Anatomy Explorer",
  },
  {
    id: "tinkerer",
    name: "Tinkerer",
    minXp: 350,
    color: "sky",
    perks: "Amateur Sensor & Motion Projects",
  },
  {
    id: "builder",
    name: "Builder",
    minXp: 900,
    color: "violet",
    perks: "Average I2C & Shift Register Builds",
  },
  {
    id: "maker",
    name: "Maker",
    minXp: 1600,
    color: "amber",
    perks: "Pro Robotics & Automation Labs",
  },
  {
    id: "architect",
    name: "Architect",
    minXp: 2500,
    color: "rose",
    perks: "Elite Telemetry & IMU Systems",
  },
  {
    id: "grandmaster",
    name: "Grandmaster",
    minXp: 3600,
    color: "indigo",
    perks: "Master Industrial & Multi-Axis Systems",
  },
];

export const BADGES: BadgeDef[] = [
  {
    id: "first-spark",
    name: "First Spark",
    description: "Completed your very first Arduino project.",
    icon: "Zap",
    criteria: "Complete 1 project",
  },
  {
    id: "safety-first",
    name: "Safety First",
    description: "Wired an external LED with a proper current-limiting resistor.",
    icon: "ShieldCheck",
    criteria: "Complete external-led-safety",
  },
  {
    id: "anatomy-explorer",
    name: "Board Whisperer",
    description: "Explored the Arduino Uno anatomy and core coding modules.",
    icon: "Cpu",
    criteria: "Complete 5 Academy modules",
  },
  {
    id: "beginner-grad",
    name: "Beginner Graduate",
    description: "Passed the Beginner Understanding Check.",
    icon: "Award",
    criteria: "Master Beginner test",
  },
  {
    id: "amateur-grad",
    name: "Sensor Wrangler",
    description: "Passed the Amateur Understanding Check.",
    icon: "Radio",
    criteria: "Master Amateur test",
  },
  {
    id: "average-grad",
    name: "Bus & Timer Pro",
    description: "Mastered I2C displays and non-blocking millis().",
    icon: "Clock",
    criteria: "Master Average test",
  },
  {
    id: "pro-grad",
    name: "Automation Engineer",
    description: "Passed the Pro Understanding Check.",
    icon: "Cog",
    criteria: "Master Pro test",
  },
  {
    id: "elite-grad",
    name: "Protocol Specialist",
    description: "Passed the Elite Understanding Check.",
    icon: "Lock",
    criteria: "Master Elite test",
  },
  {
    id: "grandmaster-grad",
    name: "Embedded Grandmaster",
    description: "Passed all 6 tier Understanding Checks.",
    icon: "Crown",
    criteria: "Master Master test",
  },
  {
    id: "bug-hunter",
    name: "Bug Hunter",
    description: "Solved 3 Daily Debug Challenges.",
    icon: "Bug",
    criteria: "Complete 3 challenges",
  },
  {
    id: "streak-3",
    name: "3-Day Spark",
    description: "Practiced Arduino 3 days in a row.",
    icon: "Flame",
    criteria: "3-day streak",
  },
  {
    id: "all-22",
    name: "Full Curriculum",
    description: "Completed all 22 progressive projects.",
    icon: "Trophy",
    criteria: "Complete 22 projects",
  },
];

export const DAILY_CHALLENGES: DailyChallenge[] = [
  {
    id: "dbg-missing-pinmode",
    title: "The Whisper-Dim LED",
    difficulty: "Easy",
    xp: 60,
    timeLimitMin: 5,
    symptom:
      "The red LED on Pin 9 barely glows like a firefly instead of blinking brightly.",
    brokenDiagram: {
      parts: [
        { id: "uno", type: "wokwi-arduino-uno", top: 40, left: 60 },
        { id: "r1", type: "wokwi-resistor", top: 90, left: 380, attrs: { value: "220" } },
        { id: "led1", type: "wokwi-led", top: 90, left: 480, attrs: { color: "red" } },
      ],
      connections: [
        { id: "c1", from: "uno:9", to: "r1:1", color: "red" },
        { id: "c2", from: "r1:2", to: "led1:A", color: "red" },
        { id: "c3", from: "led1:C", to: "uno:GND.1", color: "black" },
      ],
    },
    brokenCode: `void setup() {
  // Oops! Something is missing here
}

void loop() {
  digitalWrite(9, HIGH);
  delay(400);
  digitalWrite(9, LOW);
  delay(400);
}`,
    hint: "Pins default to INPUT on boot. What function configures Pin 9 to drive full 5V current?",
    fixExplanation:
      "Add `pinMode(9, OUTPUT);` inside `setup()`. Without it, `digitalWrite(9, HIGH)` only toggles the weak internal pull-up resistor.",
    checks: [
      {
        id: "c1",
        description: "Configure Pin 9 with pinMode()",
        kind: "code-calls",
        fnName: "pinMode",
        fixHint: "Add pinMode(9, OUTPUT); inside setup().",
      },
      {
        id: "c2",
        description: "Pin 9 toggles HIGH and LOW",
        kind: "pin-activity",
        pinA: "uno:9",
        minTransitions: 2,
        fixHint: "Keep digitalWrite(9, HIGH/LOW) in loop().",
      },
    ],
  },
  {
    id: "dbg-no-gnd-return",
    title: "The Open-Loop Buzzer",
    difficulty: "Easy",
    xp: 60,
    timeLimitMin: 5,
    symptom:
      "The code calls tone(8, 440) every loop, but the buzzer stays completely silent!",
    brokenDiagram: {
      parts: [
        { id: "uno", type: "wokwi-arduino-uno", top: 40, left: 60 },
        { id: "bz1", type: "wokwi-buzzer", top: 140, left: 400 },
      ],
      connections: [{ id: "c1", from: "uno:8", to: "bz1:1", color: "purple" }],
    },
    brokenCode: `void setup() {
  pinMode(8, OUTPUT);
}
void loop() {
  tone(8, 440, 200);
  delay(500);
}`,
    hint: "Trace the circuit from Pin 8 through the buzzer. Where does the current go next?",
    fixExplanation:
      "Every circuit needs a closed loop back to GND. Connect `bz1:2` to `uno:GND.1`.",
    checks: [
      {
        id: "c1",
        description: "Buzzer negative pin connected to GND",
        kind: "pin-connected",
        pinA: "bz1:2",
        pinB: "uno:GND.1",
        fixHint: "Connect bz1:2 to uno:GND.1.",
      },
    ],
  },
  {
    id: "dbg-reversed-led",
    title: "Backwards Diode Mystery",
    difficulty: "Easy",
    xp: 70,
    timeLimitMin: 5,
    symptom:
      "Pin 10 is toggling HIGH and LOW in code, and there is a 220 Ω resistor, yet the green LED never turns on.",
    brokenDiagram: {
      parts: [
        { id: "uno", type: "wokwi-arduino-uno", top: 40, left: 60 },
        { id: "r1", type: "wokwi-resistor", top: 90, left: 380, attrs: { value: "220" } },
        { id: "led1", type: "wokwi-led", top: 90, left: 480, attrs: { color: "green" } },
      ],
      connections: [
        { id: "c1", from: "uno:10", to: "r1:1", color: "green" },
        { id: "c2", from: "r1:2", to: "led1:C", color: "green" },
        { id: "c3", from: "led1:A", to: "uno:GND.1", color: "black" },
      ],
    },
    brokenCode: `void setup() {
  pinMode(10, OUTPUT);
}
void loop() {
  digitalWrite(10, HIGH);
  delay(300);
  digitalWrite(10, LOW);
  delay(300);
}`,
    hint: "LEDs are polarized diodes: current must enter the Anode (A) and exit the Cathode (C).",
    fixExplanation:
      "Swap the LED connections so `r1:2` goes to `led1:A` (Anode) and `led1:C` (Cathode) goes to `uno:GND.1`.",
    checks: [
      {
        id: "c1",
        description: "LED Cathode wired to GND",
        kind: "pin-connected",
        pinA: "led1:C",
        pinB: "uno:GND.1",
        fixHint: "Wire led1:C to uno:GND.1 and r1:2 to led1:A.",
      },
    ],
  },
  {
    id: "dbg-floating-button",
    title: "The Ghost Button Press",
    difficulty: "Medium",
    xp: 80,
    timeLimitMin: 5,
    symptom:
      "The LED on Pin 13 flickers randomly even when nobody is touching the pushbutton!",
    brokenDiagram: {
      parts: [
        { id: "uno", type: "wokwi-arduino-uno", top: 40, left: 60 },
        { id: "btn1", type: "wokwi-pushbutton", top: 100, left: 400 },
      ],
      connections: [
        { id: "c1", from: "uno:2", to: "btn1:1.l", color: "blue" },
        { id: "c2", from: "btn1:2.l", to: "uno:GND.1", color: "black" },
      ],
    },
    brokenCode: `void setup() {
  pinMode(2, INPUT);
  pinMode(13, OUTPUT);
}
void loop() {
  if (digitalRead(2) == LOW) {
    digitalWrite(13, HIGH);
  } else {
    digitalWrite(13, LOW);
  }
}`,
    hint: "When the button is open, Pin 2 is connected to nothing! Which pinMode() engages the internal resistor to 5V?",
    fixExplanation:
      "Change `pinMode(2, INPUT);` to `pinMode(2, INPUT_PULLUP);` so the pin is held steadily HIGH until pressed.",
    checks: [
      {
        id: "c1",
        description: "Uses pinMode() with INPUT_PULLUP",
        kind: "code-calls",
        fnName: "pinMode",
        fixHint: "Change pinMode(2, INPUT) to pinMode(2, INPUT_PULLUP).",
      },
    ],
  },
  {
    id: "dbg-pwm-wrong-pin",
    title: "All-or-Nothing Dimmer",
    difficulty: "Medium",
    xp: 85,
    timeLimitMin: 5,
    symptom:
      "Turning the potentiometer snaps the LED suddenly from completely OFF to 100% ON halfway through the dial.",
    brokenDiagram: {
      parts: [
        { id: "uno", type: "wokwi-arduino-uno", top: 40, left: 60 },
        { id: "pot1", type: "wokwi-potentiometer", top: 200, left: 390 },
        { id: "r1", type: "wokwi-resistor", top: 70, left: 380, attrs: { value: "220" } },
        { id: "led1", type: "wokwi-led", top: 70, left: 480, attrs: { color: "blue" } },
      ],
      connections: [
        { id: "c1", from: "uno:4", to: "r1:1", color: "blue" },
        { id: "c2", from: "r1:2", to: "led1:A", color: "blue" },
        { id: "c3", from: "led1:C", to: "uno:GND.1", color: "black" },
        { id: "c4", from: "pot1:VCC", to: "uno:5V", color: "red" },
        { id: "c5", from: "pot1:GND", to: "uno:GND.2", color: "black" },
        { id: "c6", from: "pot1:SIG", to: "uno:A0", color: "green" },
      ],
    },
    brokenCode: `void setup() {
  pinMode(4, OUTPUT);
}
void loop() {
  int pwm = map(analogRead(A0), 0, 1023, 0, 255);
  analogWrite(4, pwm);
}`,
    hint: "Check which Uno pins have the `~` PWM symbol. Is Pin 4 a PWM pin?",
    fixExplanation:
      "Pin 4 does not support hardware PWM! Move the LED wire from `uno:4` to a PWM pin like `uno:9` and update the code to pin 9.",
    checks: [
      {
        id: "c1",
        description: "LED wired to PWM Pin 9",
        kind: "pin-connected",
        pinA: "uno:9",
        pinB: "r1:1",
        fixHint: "Move the wire from uno:4 to uno:9 and update analogWrite(9, pwm).",
      },
    ],
  },
  {
    id: "dbg-i2c-swapped",
    title: "Silent I2C LCD",
    difficulty: "Medium",
    xp: 90,
    timeLimitMin: 5,
    symptom:
      "The 16x2 LCD backlight turns on, but no text ever appears on the screen.",
    brokenDiagram: {
      parts: [
        { id: "uno", type: "wokwi-arduino-uno", top: 40, left: 60 },
        { id: "lcd1", type: "wokwi-lcd1602", top: 160, left: 380, attrs: { pins: "i2c" } },
      ],
      connections: [
        { id: "c1", from: "lcd1:VCC", to: "uno:5V", color: "red" },
        { id: "c2", from: "lcd1:GND", to: "uno:GND.1", color: "black" },
        { id: "c3", from: "lcd1:SDA", to: "uno:A5", color: "blue" },
        { id: "c4", from: "lcd1:SCL", to: "uno:A4", color: "purple" },
      ],
    },
    brokenCode: `#include <Wire.h>
#include <LiquidCrystal_I2C.h>
LiquidCrystal_I2C lcd(0x27, 16, 2);

void setup() {
  lcd.init();
  lcd.backlight();
  lcd.print("Hello Arduino!");
}
void loop() {}`,
    hint: "On Arduino Uno, which analog pin is SDA and which is SCL?",
    fixExplanation:
      "SDA and SCL were swapped! On Uno, `A4` is SDA and `A5` is SCL. Wire `lcd1:SDA -> uno:A4` and `lcd1:SCL -> uno:A5`.",
    checks: [
      {
        id: "c1",
        description: "LCD SDA wired to A4",
        kind: "pin-connected",
        pinA: "lcd1:SDA",
        pinB: "uno:A4",
        fixHint: "Swap SDA and SCL so lcd1:SDA -> uno:A4 and lcd1:SCL -> uno:A5.",
      },
    ],
  },
  {
    id: "dbg-serial-baud",
    title: "Silent Serial Monitor",
    difficulty: "Easy",
    xp: 65,
    timeLimitMin: 5,
    symptom:
      "Sensor readings are calculated in loop(), but nothing prints to the Serial Monitor.",
    brokenDiagram: {
      parts: [
        { id: "uno", type: "wokwi-arduino-uno", top: 40, left: 60 },
        { id: "pot1", type: "wokwi-potentiometer", top: 180, left: 390 },
      ],
      connections: [
        { id: "c1", from: "pot1:VCC", to: "uno:5V", color: "red" },
        { id: "c2", from: "pot1:GND", to: "uno:GND.1", color: "black" },
        { id: "c3", from: "pot1:SIG", to: "uno:A0", color: "green" },
      ],
    },
    brokenCode: `void setup() {
  // Missing Serial initialization!
}
void loop() {
  int v = analogRead(A0);
  Serial.println(v);
  delay(200);
}`,
    hint: "Before Serial.println() can send data, what must be called once in setup()?",
    fixExplanation:
      "Add `Serial.begin(9600);` inside `setup()` to initialize the UART hardware.",
    checks: [
      {
        id: "c1",
        description: "Serial output is active",
        kind: "serial-output",
        fixHint: "Add Serial.begin(9600); in setup().",
      },
    ],
  },
  {
    id: "dbg-servo-unattached",
    title: "Paralyzed Servo Arm",
    difficulty: "Hard",
    xp: 100,
    timeLimitMin: 5,
    symptom:
      "The servo is powered and wired to Pin 9, and loop() calls write(90), yet the horn never moves.",
    brokenDiagram: {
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
    brokenCode: `#include <Servo.h>
Servo arm;

void setup() {
  // Forgot to attach!
}

void loop() {
  arm.write(0);
  delay(500);
  arm.write(180);
  delay(500);
}`,
    hint: "How does the `arm` Servo object know it is connected to Pin 9?",
    fixExplanation:
      "Call `arm.attach(9);` inside `setup()` so the Servo library generates 50 Hz PWM pulses on Pin 9.",
    checks: [
      {
        id: "c1",
        description: "Servo moves during simulation",
        kind: "servo-moved",
        partType: "wokwi-servo",
        fixHint: "Add arm.attach(9); inside setup().",
      },
    ],
  },
];
