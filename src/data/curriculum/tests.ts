import type { MasteryTest, TierId } from "@/types/arduino";

export const MASTERY_TESTS: Record<TierId, MasteryTest> = {
  beginner: {
    tier: "beginner",
    title: "Beginner Understanding Check",
    subtitle:
      "Demonstrate mental-model mastery of digital I/O, current limiting, pull-ups, and PWM before advancing to Amateur.",
    passingCriteria:
      "Explain why circuits behave the way they do — we care about your reasoning, not memorization.",
    questions: [
      {
        id: "beg-q1",
        kind: "trace-predict",
        title: "Trace the Forgotten pinMode()",
        prompt:
          "You wire an LED + 220 Ω resistor to Pin 9 and GND, then upload this sketch. What physically happens to the LED?",
        codeSnippet: `void setup() {
  // pinMode(9, OUTPUT); was accidentally omitted!
}

void loop() {
  digitalWrite(9, HIGH);
  delay(500);
  digitalWrite(9, LOW);
  delay(500);
}`,
        options: [
          {
            id: "a",
            label: "It blinks at full brightness because digitalWrite() auto-configures OUTPUT.",
            misconceptionNote:
              "digitalWrite() does NOT change pin direction — pins default to INPUT after reset.",
          },
          {
            id: "b",
            label:
              "It glows very dimly (or barely flickers) because digitalWrite(9, HIGH) on an INPUT pin only enables the weak ~20–50 kΩ internal pull-up.",
          },
          {
            id: "c",
            label: "It causes a short circuit and resets the Arduino.",
            misconceptionNote:
              "INPUT mode is high-impedance, so almost no current flows — it is safe, just too weak to light an LED brightly.",
          },
        ],
        correctOptionId: "b",
        modelExplanation:
          "All GPIO pins start as INPUT. Calling digitalWrite(9, HIGH) on an INPUT pin toggles the internal pull-up resistor (~30 kΩ), which limits current to ~0.1 mA — making the LED glow very faintly.",
      },
      {
        id: "beg-q2",
        kind: "fault-lab",
        title: "Spot the Missing Current Path & Safety Hazard",
        prompt:
          "Inspect this circuit and sketch. Why will the LED never light up safely?",
        brokenDiagram: {
          parts: [
            { id: "uno", type: "wokwi-arduino-uno", top: 40, left: 60 },
            { id: "led1", type: "wokwi-led", top: 90, left: 420, attrs: { color: "red" } },
          ],
          connections: [
            { id: "c1", from: "uno:9", to: "led1:C", color: "red" },
            { id: "c2", from: "led1:A", to: "uno:5V", color: "red" },
          ],
        },
        brokenCode: `void setup() {
  pinMode(9, OUTPUT);
}
void loop() {
  digitalWrite(9, HIGH);
}`,
        options: [
          {
            id: "a",
            label:
              "There is no series resistor, AND when Pin 9 is HIGH (5V) both sides of the LED are at 5V; when LOW, 5V->LED->Pin9 has no resistor so it risks burning the LED/pin.",
          },
          {
            id: "b",
            label: "Pin 9 cannot output 5V; only Pin 13 can drive an LED.",
            misconceptionNote: "All digital pins 0–13 output 5V when set to OUTPUT HIGH.",
          },
          {
            id: "c",
            label: "LEDs require AC voltage, not DC.",
            misconceptionNote: "LEDs are DC diodes and conduct in one direction only.",
          },
        ],
        correctOptionId: "a",
        modelExplanation:
          "First, every LED needs a 220 Ω–1 kΩ series resistor to limit current below 20 mA. Second, wiring Anode to 5V and Cathode to Pin 9 means Pin 9 must go LOW (0V) to sink current — at HIGH (5V) there is 0V difference across the LED.",
      },
      {
        id: "beg-q3",
        kind: "counterfactual",
        title: "What If You Wire a Button Without INPUT_PULLUP?",
        prompt:
          "Suppose you wire a pushbutton between Pin 2 and GND, but change pinMode(2, INPUT_PULLUP) to pinMode(2, INPUT) with no external resistor. What happens when the button is NOT pressed?",
        options: [
          {
            id: "a",
            label: "digitalRead(2) reliably returns LOW because nothing is connected.",
            misconceptionNote:
              "An unconnected INPUT pin is not 0V — it is electrically floating.",
          },
          {
            id: "b",
            label:
              "The pin floats and picks up electromagnetic noise, causing random HIGH/LOW flickering.",
          },
          {
            id: "c",
            label: "The Arduino permanently locks up until reset.",
            misconceptionNote: "Floating inputs don't crash the CPU; they just produce erratic readings.",
          },
        ],
        correctOptionId: "b",
        modelExplanation:
          "A CMOS input pin has extremely high impedance. Without a pull-up or pull-down resistor defining its idle voltage, ambient static and nearby wires make digitalRead() fluctuate unpredictably.",
      },
      {
        id: "beg-q4",
        kind: "feynman",
        title: "Explain Like I'm 12: Why Do We Need a Resistor with an LED?",
        prompt:
          "In your own words, explain why connecting an LED directly from 5V to GND without a resistor damages the LED or Arduino pin, and how a 220 Ω resistor prevents it.",
        requiredConcepts: ["current", "resistor", "ohm", "20", "limit"],
        misconceptionTriggers: [
          {
            keyword: "absorbs all voltage",
            feedback:
              "A resistor doesn't absorb *all* voltage — it drops the excess voltage (~3V) while leaving ~2V for the LED, limiting current via I = V / R.",
          },
          {
            keyword: "slows down electrons",
            feedback:
              "Better to think in terms of limiting current (amps/milliamps) using Ohm's Law rather than slowing individual electrons.",
          },
        ],
        modelExplanation:
          "An LED has almost zero resistance once turned on, so without a resistor, 5V pushes excessive current through it, overheating the LED and exceeding the Arduino pin's 20 mA safe limit. A 220 Ω series resistor drops the extra ~3V and limits current to ~13.6 mA (I = V/R).",
      },
    ],
  },

  amateur: {
    tier: "amateur",
    title: "Amateur Understanding Check",
    subtitle:
      "Verify your grasp of analog voltage dividers, PWM vs true analog, and ultrasonic pulse timing.",
    passingCriteria:
      "Show you understand how sensors convert physical quantities into numbers and how actuators respond.",
    questions: [
      {
        id: "ama-q1",
        kind: "trace-predict",
        title: "Trace an Out-of-Range map() Call",
        prompt:
          "An LDR reads 1020 in bright sunlight, but your code assumes a max of 800: `int pwm = map(raw, 200, 800, 0, 255);`. What does `pwm` equal when `raw == 1020`?",
        codeSnippet: `int raw = 1020;
int pwm = map(raw, 200, 800, 0, 255);
Serial.println(pwm);`,
        options: [
          {
            id: "a",
            label: "255, because map() automatically clamps to toHigh.",
            misconceptionNote:
              "map() is purely linear math — it never clamps outputs!",
          },
          {
            id: "b",
            label: "348, because map() extrapolates linearly past 255 unless you call constrain().",
          },
          {
            id: "c",
            label: "0, because out-of-range inputs reset to 0.",
            misconceptionNote: "map() does not reset out-of-range values.",
          },
        ],
        correctOptionId: "b",
        modelExplanation:
          "map(1020, 200, 800, 0, 255) computes (1020-200)*255/(800-200) = 348. Passing 348 to analogWrite() wraps modulo 256 (348 & 0xFF = 92), causing sudden dimming! Always wrap with constrain(pwm, 0, 255).",
      },
      {
        id: "ama-q2",
        kind: "fault-lab",
        title: "Debug the Frozen Ultrasonic Loop",
        prompt:
          "This parking sensor works when an object is nearby, but freezes for ~1 second per loop whenever nothing is in front of it. Why?",
        brokenDiagram: {
          parts: [
            { id: "uno", type: "wokwi-arduino-uno", top: 40, left: 60 },
            { id: "us1", type: "wokwi-hc-sr04", top: 80, left: 400 },
          ],
          connections: [
            { id: "c1", from: "us1:VCC", to: "uno:5V", color: "red" },
            { id: "c2", from: "us1:GND", to: "uno:GND.1", color: "black" },
            { id: "c3", from: "us1:TRIG", to: "uno:6", color: "blue" },
            { id: "c4", from: "us1:ECHO", to: "uno:7", color: "green" },
          ],
        },
        brokenCode: `void loop() {
  digitalWrite(6, HIGH);
  delayMicroseconds(10);
  digitalWrite(6, LOW);
  unsigned long us = pulseIn(7, HIGH);
  Serial.println(us * 0.034 / 2.0);
}`,
        options: [
          {
            id: "a",
            label:
              "pulseIn(7, HIGH) defaults to a 1,000,000 µs (1 second) timeout when no echo returns.",
          },
          {
            id: "b",
            label: "Pin 7 is not a PWM pin, so pulseIn() fails.",
            misconceptionNote: "pulseIn() works on any digital pin.",
          },
          {
            id: "c",
            label: "delayMicroseconds(10) is too long for HC-SR04.",
            misconceptionNote: "10 µs is the exact datasheet trigger pulse width.",
          },
        ],
        correctOptionId: "a",
        modelExplanation:
          "Without a 3rd timeout argument, pulseIn() blocks for up to 1 second waiting for a pulse. Passing `pulseIn(7, HIGH, 30000)` caps the wait at 30 ms (~5 meters max range).",
      },
      {
        id: "ama-q3",
        kind: "counterfactual",
        title: "What If You Call analogWrite(4, 100) on Pin 4?",
        prompt:
          "Pin 4 on the Arduino Uno does NOT have a `~` (PWM) symbol. What happens if you run `analogWrite(4, 100)`?",
        options: [
          {
            id: "a",
            label: "It dims the LED to ~39% brightness using software PWM.",
            misconceptionNote: "Arduino's analogWrite() does not fall back to software PWM.",
          },
          {
            id: "b",
            label: "Pin 4 outputs LOW (0V) because analogWrite() on non-PWM pins snaps <128 to LOW and >=128 to HIGH.",
          },
          {
            id: "c",
            label: "It throws a compile error.",
            misconceptionNote: "It compiles without warning, which is why it's a classic gotcha!",
          },
        ],
        correctOptionId: "b",
        modelExplanation:
          "Only pins 3, 5, 6, 9, 10, and 11 have hardware timers on the Uno. On other pins, analogWrite() simply calls digitalWrite(LOW) for values < 128 and HIGH for >= 128.",
      },
      {
        id: "ama-q4",
        kind: "feynman",
        title: "Explain How PWM Fakes an Analog Brightness",
        prompt:
          "If an Arduino Uno digital pin can only output 0V or 5V, explain how `analogWrite(9, 64)` makes an LED look dimly lit instead of flickering.",
        requiredConcepts: ["duty cycle", "fast", "5v", "0v", "average"],
        misconceptionTriggers: [
          {
            keyword: "reduces voltage to 1.25v",
            feedback:
              "Careful! The pin itself never outputs 1.25V — it switches rapidly between 5V and 0V, and our eyes perceive the *average* power.",
          },
        ],
        modelExplanation:
          "PWM switches the pin between 5V and 0V hundreds of times per second (~490 Hz). At value 64/255 (~25% duty cycle), the LED is ON 25% of the time and OFF 75% of the time — faster than human vision can see, so it appears smoothly dimmed.",
      },
    ],
  },

  average: {
    tier: "average",
    title: "Average Understanding Check",
    subtitle:
      "Master non-blocking millis() math, I2C bus sharing, and 74HC595 latching.",
    passingCriteria:
      "Reason accurately about timing rollover, I2C addressing, and serial-to-parallel shifting.",
    questions: [
      {
        id: "avg-q1",
        kind: "trace-predict",
        title: "Trace millis() Rollover Safety",
        prompt:
          "Suppose `millis()` is an 8-bit unsigned byte (0..255) for simplicity: `prev = 250`, and now `now = 4` (it wrapped past 255). What does `(uint8_t)(now - prev)` evaluate to?",
        codeSnippet: `uint8_t prev = 250;
uint8_t now = 4;
uint8_t elapsed = now - prev;`,
        options: [
          {
            id: "a",
            label: "10, which is the exact number of ticks elapsed (250->255->0->4).",
          },
          {
            id: "b",
            label: "-246, breaking the timer comparison forever.",
            misconceptionNote:
              "Unsigned integer subtraction wraps around cleanly, which is why unsigned long subtraction never breaks on rollover!",
          },
          {
            id: "c",
            label: "0, because unsigned numbers clamp at zero.",
            misconceptionNote: "Unsigned arithmetic wraps modulo 2^N, it does not clamp.",
          },
        ],
        correctOptionId: "a",
        modelExplanation:
          "In unsigned arithmetic, (4 - 250) mod 256 = 10. Using `if (millis() - prev >= interval)` with `unsigned long` is 100% immune to the 49.7-day rollover.",
      },
      {
        id: "avg-q2",
        kind: "fault-lab",
        title: "Why Is the 74HC595 Flickering While Shifting?",
        prompt:
          "Look at this 74HC595 code. All 8 LEDs flicker dimly during updates instead of snapping cleanly to the new pattern. Why?",
        brokenDiagram: {
          parts: [
            { id: "uno", type: "wokwi-arduino-uno", top: 40, left: 60 },
            { id: "sr1", type: "wokwi-74hc595", top: 120, left: 400 },
          ],
          connections: [
            { id: "c1", from: "sr1:DS", to: "uno:11", color: "blue" },
            { id: "c2", from: "sr1:STCP", to: "uno:12", color: "green" },
            { id: "c3", from: "sr1:SHCP", to: "uno:13", color: "orange" },
          ],
        },
        brokenCode: `void loop() {
  digitalWrite(12, HIGH); // Latch left HIGH!
  shiftOut(11, 13, MSBFIRST, 0b10101010);
  delay(200);
}`,
        options: [
          {
            id: "a",
            label:
              "STCP (Latch) must go LOW before shiftOut() and pulse HIGH only after all 8 bits are shifted in.",
          },
          {
            id: "b",
            label: "MSBFIRST must be LSBFIRST or the chip won't latch.",
            misconceptionNote: "Bit order only reverses which LED is bit 0 vs bit 7.",
          },
        ],
        correctOptionId: "a",
        modelExplanation:
          "The 74HC595 copies its internal shift register to the output pins on the rising edge (LOW -> HIGH) of STCP. Keeping STCP LOW during shiftOut() hides intermediate shifting bits, and pulling it HIGH at the end updates all 8 outputs simultaneously.",
      },
      {
        id: "avg-q3",
        kind: "counterfactual",
        title: "What If Two I2C Devices Share Pin A4 and A5?",
        prompt:
          "You want to connect BOTH an I2C LCD (0x27) and an OLED (0x3C) to the same Arduino Uno. What happens if you wire both of their SDA pins to A4 and both SCL pins to A5?",
        options: [
          {
            id: "a",
            label: "They short-circuit and corrupt every message.",
            misconceptionNote: "I2C is an open-drain shared bus designed for multiple devices.",
          },
          {
            id: "b",
            label:
              "Both work together on the same 2 wires because each message starts with the target's unique 7-bit I2C address.",
          },
        ],
        correctOptionId: "b",
        modelExplanation:
          "I2C is a multi-device bus: the Uno broadcasts the 7-bit address (0x27 or 0x3C) first, and only the matching device responds while the other ignores the transaction.",
      },
      {
        id: "avg-q4",
        kind: "feynman",
        title: "Why Replace delay() with millis() in Interactive Projects?",
        prompt:
          "Explain why `delay(1000)` ruins responsiveness in a reaction timer or keypad lock, and how `millis()` solves it.",
        requiredConcepts: ["block", "loop", "timestamp", "responsive", "non-blocking"],
        misconceptionTriggers: [
          {
            keyword: "multithreading",
            feedback:
              "The Uno is single-core and has no OS threads — millis() achieves cooperative multitasking by checking elapsed time quickly inside loop().",
          },
        ],
        modelExplanation:
          "delay() halts the CPU completely so button presses and serial bytes are missed. Recording a millis() timestamp and checking `millis() - prev >= interval` lets loop() run thousands of times per second, keeping inputs instant.",
      },
    ],
  },

  pro: {
    tier: "pro",
    title: "Pro Understanding Check",
    subtitle:
      "Validate your understanding of H-bridge motor drivers, hysteresis control, and quadrature encoders.",
    passingCriteria:
      "Demonstrate safe power architecture and noise-resistant control logic.",
    questions: [
      {
        id: "pro-q1",
        kind: "trace-predict",
        title: "Trace Hysteresis Behavior",
        prompt:
          "In the smart irrigation controller, pump turns ON when `moisture < 350` and OFF when `moisture > 550`. If `pumpOn == false` and moisture rises from 340 to 400, what is `pumpOn`?",
        codeSnippet: `if (!pumpOn && moisture < 350) pumpOn = true;
else if (pumpOn && moisture > 550) pumpOn = false;`,
        options: [
          {
            id: "a",
            label: "false — it turned ON at 340, and at 400 it is NOT > 550, wait: it stays TRUE!",
          },
          {
            id: "b",
            label: "false — because 400 is above 350.",
            misconceptionNote:
              "Once pumpOn became true at 340, only `moisture > 550` can turn it false!",
          },
        ],
        correctOptionId: "a",
        modelExplanation:
          "At 340, `pumpOn` latches `true`. Inside the deadband (350..550), neither condition triggers, so the pump stays ON until moisture exceeds 550 — preventing rapid relay chatter.",
      },
      {
        id: "pro-q2",
        kind: "fault-lab",
        title: "Why Does the Rover Reset Whenever Motors Start?",
        prompt:
          "Your rover's ultrasonic sensor works on USB, but as soon as the L298N spins both motors from the Uno's 5V pin, the Uno browns out and reboots. Why?",
        brokenDiagram: {
          parts: [
            { id: "uno", type: "wokwi-arduino-uno", top: 40, left: 60 },
            { id: "servo1", type: "wokwi-servo", top: 150, left: 400 },
          ],
          connections: [
            { id: "c1", from: "servo1:V+", to: "uno:5V", color: "red" },
            { id: "c2", from: "servo1:GND", to: "uno:GND.1", color: "black" },
          ],
        },
        brokenCode: `// Motors powered directly from Uno 5V pin`,
        options: [
          {
            id: "a",
            label:
              "Motor stall/inrush current exceeds the Uno regulator/USB limit (~500 mA), dragging 5V down below brownout voltage.",
          },
          {
            id: "b",
            label: "Ultrasonic sensors interfere with DC motors over I2C.",
            misconceptionNote: "HC-SR04 doesn't use I2C; this is a power rail brownout.",
          },
        ],
        correctOptionId: "a",
        modelExplanation:
          "DC motors draw 500 mA–2 A on startup. Power motors from a dedicated battery pack into the driver's VS/12V input and connect the battery GND to the Arduino GND.",
      },
      {
        id: "pro-q3",
        kind: "counterfactual",
        title: "What If You Omit the Rotary Encoder's DT Pin?",
        prompt:
          "A KY-040 rotary encoder has CLK and DT pins. If you only read CLK and ignore DT, what can you still detect and what do you lose?",
        options: [
          {
            id: "a",
            label: "You can count clicks/steps, but you cannot tell clockwise from counter-clockwise.",
          },
          {
            id: "b",
            label: "You can still tell direction from pulse width.",
            misconceptionNote: "Direction comes from the 90-degree phase lead/lag between CLK and DT.",
          },
        ],
        correctOptionId: "a",
        modelExplanation:
          "Quadrature encoders output two square waves 90° out of phase. Comparing DT's state when CLK falls tells you which direction the shaft rotated.",
      },
      {
        id: "pro-q4",
        kind: "feynman",
        title: "Why Do Relays and Motors Need a Flyback Diode?",
        prompt:
          "Explain what happens electrically when you suddenly cut current to a relay coil or DC motor, and how a flyback diode protects the transistor/Arduino.",
        requiredConcepts: ["inductive", "spike", "voltage", "diode", "current"],
        misconceptionTriggers: [
          {
            keyword: "stores power like a battery",
            feedback:
              "A diode doesn't store energy; it gives the collapsing magnetic field's current a safe loop to dissipate.",
          },
        ],
        modelExplanation:
          "An inductive coil resists sudden changes in current. When switched off, its collapsing magnetic field generates a large reverse-voltage spike (V = L * dI/dt) that can destroy transistors. A flyback diode across the coil gives that current a safe recirculation path.",
      },
    ],
  },

  elite: {
    tier: "elite",
    title: "Elite Understanding Check",
    subtitle:
      "Prove mastery of 16-bit two's-complement sensor registers, framed serial protocols, and security state machines.",
    passingCriteria:
      "Reason cleanly about bit-shifting, framing, and adversarial edge cases.",
    questions: [
      {
        id: "eli-q1",
        kind: "trace-predict",
        title: "Reassemble a 16-bit Signed MPU6050 Register",
        prompt:
          "The MPU6050 sends high byte `0xFF` and low byte `0xF6`. What signed `int16_t` value does `(int16_t)((hi << 8) | lo)` produce?",
        codeSnippet: `uint8_t hi = 0xFF;
uint8_t lo = 0xF6;
int16_t val = (hi << 8) | lo;`,
        options: [
          { id: "a", label: "-10 (two's complement negative tilt)" },
          {
            id: "b",
            label: "65526",
            misconceptionNote: "In signed int16_t, 0xFFF6 is negative (-10), not +65526.",
          },
        ],
        correctOptionId: "a",
        modelExplanation:
          "0xFFF6 in 16-bit two's complement is -(0x10000 - 0xFFF6) = -10. Always store 16-bit signed IMU readings in `int16_t`, not `uint16_t` or `int` on 32-bit boards.",
      },
      {
        id: "eli-q2",
        kind: "fault-lab",
        title: "Debug the Blocking Serial Parser",
        prompt:
          "This packet parser works when packets arrive cleanly, but freezes the entire robot for 1 second if a sender forgets the `>` terminator. Why?",
        brokenDiagram: {
          parts: [{ id: "uno", type: "wokwi-arduino-uno", top: 40, left: 60 }],
          connections: [],
        },
        brokenCode: `if (Serial.available()) {
  String msg = Serial.readStringUntil('>');
}`,
        options: [
          {
            id: "a",
            label:
              "Serial.readStringUntil('>') blocks up to 1000ms waiting for '>' — a character-by-character state machine with Serial.read() is non-blocking.",
          },
          {
            id: "b",
            label: "String objects cannot hold '>' characters.",
            misconceptionNote: "readStringUntil() blocks on timeout, not character type.",
          },
        ],
        correctOptionId: "a",
        modelExplanation:
          "readStringUntil() waits up to Serial.getTimeout() (1000 ms default). Reading one byte at a time inside `while (Serial.available() > 0)` keeps loop() non-blocking.",
      },
      {
        id: "eli-q3",
        kind: "counterfactual",
        title: "What If You Omit Start/End Delimiters in Serial Packets?",
        prompt:
          "Suppose you send raw `128\\n` without `<...>` framing, and a single byte is dropped by noise while booting. What happens?",
        options: [
          {
            id: "a",
            label:
              "The receiver can misread `28` or merge two partial numbers into `128128` with no way to detect corruption.",
          },
          {
            id: "b",
            label: "UART hardware automatically retries dropped bytes.",
            misconceptionNote: "Raw UART has no automatic retransmission or packet framing.",
          },
        ],
        correctOptionId: "a",
        modelExplanation:
          "Start/end delimiters (`<...>`) plus a checksum let the receiver discard partial/corrupted frames and resynchronize on the next `<`.",
      },
      {
        id: "eli-q4",
        kind: "feynman",
        title: "Why Use a Checksum in Embedded Telemetry?",
        prompt:
          "Explain how an XOR checksum detects corrupted bytes in a serial command and why that matters for actuators.",
        requiredConcepts: ["corrupt", "xor", "verify", "discard", "noise"],
        misconceptionTriggers: [
          {
            keyword: "fixes the error",
            feedback:
              "A simple XOR checksum detects errors so you can reject the packet — it does not automatically repair (ECC) the corrupted bits.",
          },
        ],
        modelExplanation:
          "Electrical noise from motors can flip bits on a serial line. Computing an XOR checksum at the sender and verifying it at the receiver ensures corrupted commands are discarded instead of driving an actuator to a dangerous value.",
      },
    ],
  },

  master: {
    tier: "master",
    title: "Master Understanding Check",
    subtitle:
      "Demonstrate systems-level mastery of interrupts, volatile memory, multi-axis interpolation, and fail-safe design.",
    passingCriteria:
      "Reason like a senior embedded engineer about concurrency, atomicity, and hardware fail-safes.",
    questions: [
      {
        id: "mas-q1",
        kind: "trace-predict",
        title: "Why Must ISR Shared Flags Be `volatile`?",
        prompt:
          "In the industrial controller, `bool faultLatched = false;` is set to `true` inside `onEstop()`, but `while (!faultLatched) {}` in `loop()` never exits even after E-STOP is pressed. Why?",
        codeSnippet: `bool faultLatched = false; // missing volatile!
void onEstop() { faultLatched = true; }
void loop() {
  while (!faultLatched) { /* work */ }
}`,
        options: [
          {
            id: "a",
            label:
              "The compiler caches `faultLatched` in a CPU register because it doesn't see `loop()` modifying it; `volatile` forces a fresh RAM read every check.",
          },
          {
            id: "b",
            label: "Interrupts cannot modify global booleans on AVR.",
            misconceptionNote: "ISRs can modify globals, provided they are marked volatile.",
          },
        ],
        correctOptionId: "a",
        modelExplanation:
          "Without `volatile`, GCC optimizes `while (!faultLatched)` into an infinite loop using a cached register value. `volatile` tells the compiler the variable can change asynchronously inside an ISR.",
      },
      {
        id: "mas-q2",
        kind: "fault-lab",
        title: "Spot the Deadly ISR Mistake",
        prompt:
          "Why does this E-STOP interrupt handler cause the Arduino Uno to freeze permanently when triggered?",
        brokenDiagram: {
          parts: [
            { id: "uno", type: "wokwi-arduino-uno", top: 40, left: 60 },
            { id: "btn1", type: "wokwi-pushbutton", top: 80, left: 390 },
          ],
          connections: [
            { id: "c1", from: "uno:2", to: "btn1:1.l", color: "blue" },
            { id: "c2", from: "btn1:2.l", to: "uno:GND.1", color: "black" },
          ],
        },
        brokenCode: `void onEstop() {
  Serial.println("ESTOP TRIGGERED!");
  delay(500);
}`,
        options: [
          {
            id: "a",
            label:
              "Global interrupts are disabled inside an ISR, so `delay()` (which relies on Timer0 interrupts) and `Serial.println()` can deadlock.",
          },
          {
            id: "b",
            label: "Pin 2 does not support FALLING interrupts.",
            misconceptionNote: "Pin 2 and Pin 3 are the two external interrupt pins on Uno.",
          },
        ],
        correctOptionId: "a",
        modelExplanation:
          "Inside an ISR, interrupts are disabled. Calling delay() or Serial.print() inside an ISR risks an immediate deadlock. Set a `volatile bool` flag in the ISR and handle Serial/outputs in `loop()`.",
      },
      {
        id: "mas-q3",
        kind: "counterfactual",
        title: "What If You Drive X Then Y Sequentially Instead of Bresenham?",
        prompt:
          "For a CNC plotter moving from (0,0) to (100,50), what happens if you step X 100 times first and then Y 50 times?",
        options: [
          {
            id: "a",
            label: "It draws an L-shaped right angle instead of a diagonal straight line.",
          },
          {
            id: "b",
            label: "It draws a smoother diagonal line.",
            misconceptionNote: "Sequential axis moves draw two orthogonal segments, not a diagonal.",
          },
        ],
        correctOptionId: "a",
        modelExplanation:
          "Bresenham's algorithm interleaves X and Y step pulses proportionally using integer error accumulation so both axes arrive simultaneously along a straight diagonal.",
      },
      {
        id: "mas-q4",
        kind: "feynman",
        title: "Architect a Fail-Safe System",
        prompt:
          "Explain what 'fail-safe' means in embedded control: why should a broken sensor wire or E-STOP default to turning actuators OFF and require an explicit reset?",
        requiredConcepts: ["fail-safe", "latch", "sensor", "off", "reset"],
        misconceptionTriggers: [
          {
            keyword: "auto-restart immediately",
            feedback:
              "Auto-restarting a machine the moment a fault clears can injure operators; latching safe-OFF until explicit operator reset is essential.",
          },
        ],
        modelExplanation:
          "A fail-safe system defaults to a harmless state (relays OFF, motors stopped) whenever a sensor reads out-of-bounds (broken wire) or E-STOP fires, and latches that safe state until a human explicitly verifies and resets it.",
      },
    ],
  },
};
