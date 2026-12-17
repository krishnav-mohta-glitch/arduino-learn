export interface StartHereZone {
  id: string;
  x: number; // percentage 0-100
  y: number; // percentage 0-100
  title: string;
  role: string;
  beginnerTip: string;
}

export interface CodingModule {
  id: string;
  title: string;
  level: "Beginner" | "Intermediate" | "Advanced";
  summary: string;
  explanation: string;
  keyTakeaway: string;
  starterCode: string;
  tryPrompt: string;
}

export interface CircuitModule {
  id: string;
  title: string;
  summary: string;
  explanation: string;
  safetyRule: string;
  visualTip: string;
}

export interface ArduinoReferenceItem {
  name: string;
  category:
    | "Digital I/O"
    | "Analog I/O"
    | "Time"
    | "Math"
    | "Serial"
    | "Control"
    | "Interrupts"
    | "Constants";
  signature: string;
  description: string;
  example: string;
  gotcha: string;
}

export const START_HERE_ZONES: StartHereZone[] = [
  {
    id: "usb-port",
    x: 11,
    y: 34,
    title: "USB-B Port (Power & Upload)",
    role: "Connects the Arduino to your computer to upload sketches, power the board with 5V, and exchange Serial Monitor messages.",
    beginnerTip:
      "You do not need an external battery while learning — the USB cable safely powers the Uno and your breadboard LEDs.",
  },
  {
    id: "barrel-jack",
    x: 13,
    y: 77,
    title: "DC Barrel Jack (7–12V Input)",
    role: "Accepts external DC power from a wall adapter or battery pack when your project runs untethered from a computer.",
    beginnerTip:
      "Use 7V to 12V (9V is classic). Below 7V the 5V regulator drops out; above 12V it overheats.",
  },
  {
    id: "voltage-regulator",
    x: 26,
    y: 76,
    title: "5V & 3.3V Voltage Regulators",
    role: "Steps down higher barrel-jack/VIN voltage to a rock-steady 5V (and 3.3V) so the microcontroller never browns out or fries.",
    beginnerTip:
      "Never draw heavy motor or servo current through the Uno's regulator — power motors from their own supply and share GND.",
  },
  {
    id: "power-header",
    x: 52,
    y: 88,
    title: "Power Pins (5V, 3.3V, GND, VIN, RESET)",
    role: "Supplies regulated 5V and 3.3V to breadboards and sensors, and provides GND (0V) as the common return path for every circuit.",
    beginnerTip:
      "Every circuit must form a closed loop back to GND. If two modules have separate power supplies, connect their GNDs together!",
  },
  {
    id: "analog-header",
    x: 78,
    y: 88,
    title: "Analog Input Pins (A0–A5)",
    role: "Reads continuous varying voltages between 0V and 5V and converts them into numbers from 0 to 1023 using a 10-bit ADC.",
    beginnerTip:
      "Use A0–A5 for potentiometers, light sensors (LDRs), and analog temperature sensors. A4 (SDA) and A5 (SCL) also double as the I2C bus.",
  },
  {
    id: "atmega328p",
    x: 61,
    y: 56,
    title: "ATmega328P Microcontroller",
    role: "The 8-bit brain of the Uno running at 16 MHz. It stores your compiled C++ sketch in 32 KB of flash memory and executes it line by line.",
    beginnerTip:
      "Never touch the pins while powered on with metal tools, and never apply more than 5.5V to any I/O pin.",
  },
  {
    id: "digital-header",
    x: 62,
    y: 11,
    title: "Digital I/O & PWM Pins (0–13)",
    role: "Reads or writes binary HIGH (5V) / LOW (0V) signals. Pins marked with ~ (3, 5, 6, 9, 10, 11) can fake analog voltages using PWM.",
    beginnerTip:
      "Avoid using pins 0 (RX) and 1 (TX) for LEDs or buttons because they are wired to the USB-Serial chip and interfere with uploads.",
  },
  {
    id: "reset-and-leds",
    x: 22,
    y: 18,
    title: "Reset Button & Built-in Pin 13 LED",
    role: "The Reset button restarts your sketch from line 1 of setup(). Near it sit the ON, TX, RX, and L (Pin 13) indicator LEDs.",
    beginnerTip:
      "The built-in L LED is internally connected to digital pin 13, so you can test your first blink sketch with zero extra wires.",
  },
];

export const CODING_MODULES: CodingModule[] = [
  {
    id: "setup-and-loop",
    title: "setup() & loop()",
    level: "Beginner",
    summary:
      "Every Arduino sketch has two mandatory functions: setup() runs once at power-on, and loop() repeats forever.",
    explanation:
      "Unlike a desktop program that runs and exits, an embedded microcontroller never 'closes'. Put one-time configuration like pinMode() and Serial.begin() inside setup(). Put your ongoing sensing, decision-making, and output updates inside loop(), which repeats thousands of times per second.",
    keyTakeaway:
      "setup() configures the hardware once; loop() is the heartbeat that keeps your project alive.",
    starterCode: `void setup() {
  Serial.begin(9600);
  Serial.println("Arduino booted! Running setup() once.");
}

void loop() {
  Serial.println("Heartbeat from loop()...");
  delay(1000);
}`,
    tryPrompt:
      "Change the delay(1000) to 500 and add a second Serial.println() message inside setup() to prove setup() only prints once.",
  },
  {
    id: "variables-data-types",
    title: "Variables & Data Types",
    level: "Beginner",
    summary:
      "Store pin numbers, sensor readings, and timestamps in typed containers like int, long, float, bool, and const.",
    explanation:
      "Choosing the right type saves precious RAM (the Uno only has 2 KB!) and prevents overflow bugs. Use `const int` for pin numbers that never change, `int` for small whole numbers (-32,768 to 32,767), `unsigned long` for millis() timers, `float` for decimals, and `bool` for true/false flags.",
    keyTakeaway:
      "Always use `unsigned long` for millis() timestamps — an `int` overflows after just 32.7 seconds!",
    starterCode: `const int LED_PIN = 13;
int blinkDelayMs = 400;
bool isEnabled = true;
float supplyVolts = 5.0;

void setup() {
  Serial.begin(9600);
  pinMode(LED_PIN, OUTPUT);
  Serial.print("Supply voltage: ");
  Serial.println(supplyVolts);
}

void loop() {
  if (isEnabled) {
    digitalWrite(LED_PIN, HIGH);
    delay(blinkDelayMs);
    digitalWrite(LED_PIN, LOW);
    delay(blinkDelayMs);
  }
}`,
    tryPrompt:
      "Add an `int count = 0;` counter that increments by 1 each blink and prints the count to Serial.",
  },
  {
    id: "pinmode-digital-output",
    title: "pinMode & Digital Output",
    level: "Beginner",
    summary:
      "Configure pins as OUTPUT and drive them HIGH (5V) or LOW (0V) with digitalWrite().",
    explanation:
      "By default, every Arduino pin starts in INPUT mode (high impedance, unable to supply current). Calling `pinMode(pin, OUTPUT)` connects the pin's internal driver transistors so `digitalWrite(pin, HIGH)` sources 5V and `digitalWrite(pin, LOW)` sinks to 0V.",
    keyTakeaway:
      "Forgetting `pinMode(pin, OUTPUT)` makes an LED glow very dimly because the internal pull-up only leaks microamps.",
    starterCode: `const int LED_PIN = 13;

void setup() {
  pinMode(LED_PIN, OUTPUT);
}

void loop() {
  digitalWrite(LED_PIN, HIGH);
  delay(250);
  digitalWrite(LED_PIN, LOW);
  delay(750);
}`,
    tryPrompt:
      "Create an SOS Morse pattern: three short 150ms blinks followed by a 600ms pause.",
  },
  {
    id: "digital-input-pullup",
    title: "Digital Input & Pull-up",
    level: "Beginner",
    summary:
      "Read buttons reliably using INPUT_PULLUP so a disconnected pin never floats randomly between HIGH and LOW.",
    explanation:
      "An unpressed button leaves an ordinary INPUT pin 'floating' like an antenna, picking up static noise and flickering randomly. `pinMode(pin, INPUT_PULLUP)` engages an internal ~20k-50k ohm resistor to 5V, holding the pin steadily HIGH until the button connects it to GND (LOW). That is why INPUT_PULLUP buttons are active-LOW!",
    keyTakeaway:
      "With INPUT_PULLUP, pressed == LOW and released == HIGH.",
    starterCode: `const int BTN_PIN = 2;
const int LED_PIN = 13;

void setup() {
  pinMode(BTN_PIN, INPUT_PULLUP);
  pinMode(LED_PIN, OUTPUT);
}

void loop() {
  int state = digitalRead(BTN_PIN);
  // Active-LOW: pressed button connects pin 2 to GND
  if (state == LOW) {
    digitalWrite(LED_PIN, HIGH);
  } else {
    digitalWrite(LED_PIN, LOW);
  }
}`,
    tryPrompt:
      "Invert the logic so the LED stays ON normally and turns OFF while the button is held.",
  },
  {
    id: "if-else-logic",
    title: "if/else & Logic",
    level: "Beginner",
    summary:
      "Make decisions from sensor thresholds and button states using if, else if, else, && (AND), || (OR), and ! (NOT).",
    explanation:
      "Conditionals turn raw numbers into smart behavior. Compare values with `==`, `!=`, `<`, `>`, `<=`, `>=`, and combine multiple conditions with `&&` (both must be true) or `||` (either can be true). Order `else if` branches from most specific to most general.",
    keyTakeaway:
      "Never confuse `=` (assignment) with `==` (comparison) inside an `if` condition!",
    starterCode: `const int SENSOR_PIN = A0;
const int LED_PIN = 13;

void setup() {
  Serial.begin(9600);
  pinMode(LED_PIN, OUTPUT);
}

void loop() {
  int reading = analogRead(SENSOR_PIN);
  if (reading > 700) {
    digitalWrite(LED_PIN, HIGH);
    Serial.println("Zone: HIGH");
  } else if (reading > 300) {
    digitalWrite(LED_PIN, LOW);
    Serial.println("Zone: MEDIUM");
  } else {
    digitalWrite(LED_PIN, LOW);
    Serial.println("Zone: LOW");
  }
  delay(200);
}`,
    tryPrompt:
      "Add a condition so the LED turns ON only when `reading >= 400 && reading <= 700` (a target window).",
  },
  {
    id: "loops-for-while",
    title: "Loops (for/while)",
    level: "Intermediate",
    summary:
      "Repeat actions cleanly with `for` loops (known count) and `while` loops (until a condition changes).",
    explanation:
      "Instead of copy-pasting the same code 5 times, a `for (int i = 0; i < 5; i++)` loop sweeps through LEDs, fades brightness, or iterates over arrays. Use `while` when waiting for a sensor or button event, but always ensure the condition can become false so you don't trap the sketch forever.",
    keyTakeaway:
      "If you copy-paste the same block 3+ times, reach for a `for` loop.",
    starterCode: `const int LED_PIN = 9;

void setup() {
  pinMode(LED_PIN, OUTPUT);
}

void loop() {
  for (int brightness = 0; brightness <= 255; brightness += 5) {
    analogWrite(LED_PIN, brightness);
    delay(20);
  }
  for (int brightness = 255; brightness >= 0; brightness -= 5) {
    analogWrite(LED_PIN, brightness);
    delay(20);
  }
}`,
    tryPrompt:
      "Change the step size from `5` to `15` and observe how much faster the breathing cycle runs.",
  },
  {
    id: "analog-input-map",
    title: "Analog Input & map()",
    level: "Intermediate",
    summary:
      "Read 0–5V signals as 0–1023 integers with analogRead() and rescale them with map() and constrain().",
    explanation:
      "The Uno's Analog-to-Digital Converter (ADC) maps 0V to 0 and 5V to 1023. Most actuators like PWM (0–255) or servos (0–180 degrees) use smaller ranges. `map(val, 0, 1023, 0, 180)` linearly rescales the range. Pair it with `constrain()` if your sensor doesn't reach the full 0–1023 extremes.",
    keyTakeaway:
      "`map()` does integer math and does NOT clamp out-of-range inputs — use `constrain()` when safety limits matter.",
    starterCode: `const int POT_PIN = A0;

void setup() {
  Serial.begin(9600);
}

void loop() {
  int raw = analogRead(POT_PIN);
  int percent = map(raw, 0, 1023, 0, 100);
  percent = constrain(percent, 0, 100);

  Serial.print("Raw: ");
  Serial.print(raw);
  Serial.print(" | Percent: ");
  Serial.print(percent);
  Serial.println("%");
  delay(150);
}`,
    tryPrompt:
      "Map `raw` to a servo angle from `0` to `180` and print the angle alongside the raw ADC reading.",
  },
  {
    id: "pwm-analogwrite",
    title: "PWM & analogWrite()",
    level: "Intermediate",
    summary:
      "Control LED brightness and motor speed using Pulse Width Modulation on ~ pins (3, 5, 6, 9, 10, 11).",
    explanation:
      "The Arduino Uno has no true Digital-to-Analog Converter (DAC). Instead, `analogWrite(pin, duty)` switches a digital pin between 0V and 5V hundreds of times per second. A duty cycle of 0 is always OFF, 128 is 50% average power, and 255 is always ON. Only pins marked with `~` support hardware PWM.",
    keyTakeaway:
      "Calling `analogWrite()` on a non-PWM pin like pin 4 or 13 only gives full OFF (<128) or full ON (>=128).",
    starterCode: `const int PWM_LED = 9;
const int POT_PIN = A0;

void setup() {
  pinMode(PWM_LED, OUTPUT);
}

void loop() {
  int raw = analogRead(POT_PIN);
  int pwmValue = map(raw, 0, 1023, 0, 255);
  analogWrite(PWM_LED, pwmValue);
}`,
    tryPrompt:
      "Connect a second LED to pin 10 and make it fade opposite to pin 9 (`255 - pwmValue`).",
  },
  {
    id: "non-blocking-millis",
    title: "Non-blocking millis()",
    level: "Advanced",
    summary:
      "Run multiple timers and keep buttons responsive at the same time by replacing delay() with millis() timestamps.",
    explanation:
      "`delay(1000)` freezes the entire CPU for 1 second — buttons are ignored and sensors go unread. Instead, record `unsigned long prevMs = millis();` and check `if (millis() - prevMs >= interval)`. Subtraction (`now - prev`) is immune to the 49.7-day millis() rollover!",
    keyTakeaway:
      "Never use `delay()` in multi-tasking projects; compare `millis() - lastTime >= interval` instead.",
    starterCode: `const int LED_PIN = 13;
unsigned long previousMs = 0;
const unsigned long INTERVAL = 500;
bool ledState = false;

void setup() {
  pinMode(LED_PIN, OUTPUT);
}

void loop() {
  unsigned long now = millis();
  if (now - previousMs >= INTERVAL) {
    previousMs = now;
    ledState = !ledState;
    digitalWrite(LED_PIN, ledState ? HIGH : LOW);
  }
  // Buttons and sensors here stay 100% responsive!
}`,
    tryPrompt:
      "Add a second independent `unsigned long serialPrevMs` timer that prints a status line every 2000ms without affecting the 500ms LED blink.",
  },
  {
    id: "functions-arrays-serial",
    title: "Functions, Arrays & Serial",
    level: "Advanced",
    summary:
      "Organize complex projects with reusable functions, pin arrays, and structured Serial telemetry.",
    explanation:
      "Arrays let you manage groups of pins (`const int LEDS[] = {4, 5, 6, 7};`) with loops instead of separate variables. Custom functions break your sketch into readable verbs like `readFilteredSensor()` or `setTrafficPhase()`. Serial commands (`Serial.available()`, `Serial.readStringUntil('\\n')`) let you control and debug your hardware live.",
    keyTakeaway:
      "Write small, single-purpose functions and group related pins in arrays to keep sketches clean and bug-free.",
    starterCode: `const int LED_PINS[] = {8, 9, 10};
const int NUM_LEDS = 3;

void setAllLeds(bool on) {
  for (int i = 0; i < NUM_LEDS; i++) {
    digitalWrite(LED_PINS[i], on ? HIGH : LOW);
  }
}

void setup() {
  Serial.begin(9600);
  for (int i = 0; i < NUM_LEDS; i++) {
    pinMode(LED_PINS[i], OUTPUT);
  }
  Serial.println("Type '1' for ON or '0' for OFF");
}

void loop() {
  if (Serial.available() > 0) {
    char cmd = Serial.read();
    if (cmd == '1') {
      setAllLeds(true);
      Serial.println("All LEDs ON");
    } else if (cmd == '0') {
      setAllLeds(false);
      Serial.println("All LEDs OFF");
    }
  }
}`,
    tryPrompt:
      "Add a `'2'` command that lights only the middle LED (`LED_PINS[1]`) and turns the others off.",
  },
];

export const CIRCUIT_MODULES: CircuitModule[] = [
  {
    id: "electricity-current",
    title: "Electricity & Current",
    summary:
      "Understand Voltage (pressure), Current (flow), and Resistance (opposition) — plus why every circuit needs a closed loop.",
    explanation:
      "Think of electricity like water in pipes: Voltage (V) is water pressure, Current (I, in Amps/milliamps) is flow rate, and Resistance (R, in Ohms) is pipe narrowness. Current only flows when there is a complete loop from a higher voltage (5V) through a load back to 0V (GND).",
    safetyRule:
      "Never connect 5V directly to GND without a load or resistor — that is a short circuit and can damage USB ports or regulators.",
    visualTip:
      "Trace every wire with your finger from 5V/GPIO -> component -> GND. If the loop is broken anywhere, zero current flows.",
  },
  {
    id: "breadboard-rails",
    title: "Breadboard Rails Explained",
    summary:
      "Learn which holes on a solderless breadboard are connected underneath so you never accidentally short components.",
    explanation:
      "A standard breadboard has two zones: long outer power rails (+ and -) that run horizontally along the edges, and central terminal strips (a-e and f-j) where each 5-hole vertical column is connected together. The center ravine separates top (a-e) from bottom (f-j) so dual-inline chips (ICs) and buttons can straddle it without shorting their pins.",
    safetyRule:
      "Never plug both legs of a resistor or LED into the same 5-hole column — that shorts the component out.",
    visualTip:
      "Use red wires for +5V rails, black wires for GND rails, and bridge the center ravine for buttons and ICs.",
  },
  {
    id: "ohms-law-safety",
    title: "Ohm's Law & Safety",
    summary:
      "Use V = I × R to size resistors and protect Arduino I/O pins from overcurrent.",
    explanation:
      "Ohm's Law states V = I × R (Voltage = Current × Resistance). Each Arduino Uno I/O pin has a safe continuous limit of 20 mA (0.020 A) and an absolute maximum of 40 mA. To size an LED resistor on a 5V pin: subtract the LED forward voltage (~2V for red), leaving 3V. For 15 mA (0.015 A), R = 3V / 0.015A = 200 Ω (so 220 Ω is the standard safe choice).",
    safetyRule:
      "Never draw more than 20 mA from a single Uno GPIO pin or more than 200 mA total across all pins combined.",
    visualTip:
      "220 Ω to 330 Ω is your go-to resistor for 5V LEDs; 10 kΩ is your go-to for pull-up/pull-down resistors.",
  },
  {
    id: "led-polarity-resistors",
    title: "LED Polarity & Resistors",
    summary:
      "An LED is a one-way diode that needs correct orientation and a series current-limiting resistor.",
    explanation:
      "LEDs (Light Emitting Diodes) only conduct current in one direction: from Anode (+, longer leg) to Cathode (-, shorter leg / flat edge on the rim). Because an LED has almost zero internal resistance once turned on, connecting it directly to 5V without a series resistor causes a massive current spike that burns out the LED or the Arduino pin.",
    safetyRule:
      "Always place a 220 Ω–1 kΩ resistor in series with every LED (either on the anode side or the cathode side — order in series does not matter).",
    visualTip:
      "Long leg = Anode (+, toward GPIO/5V). Flat edge / short leg = Cathode (-, toward GND).",
  },
  {
    id: "buttons-pullup-pulldown",
    title: "Buttons & Pull-Up/Down",
    summary:
      "Prevent floating inputs and wire 4-pin tactile pushbuttons without creating accidental shorts.",
    explanation:
      "A 4-pin tactile pushbutton actually has two internal pairs of permanently connected legs (usually left-to-right across the sides). Pressing the button bridges the top pair to the bottom pair. To avoid a floating pin, either use `INPUT_PULLUP` (wire button between GPIO and GND) or add an external 10 kΩ pull-down resistor from the GPIO pin to GND.",
    safetyRule:
      "Never wire a pushbutton directly between 5V and GND — pressing it will short-circuit your power supply!",
    visualTip:
      "Diagonal corners of a 4-pin tactile switch are always disconnected when unpressed and connected when pressed.",
  },
  {
    id: "voltage-dividers-pots",
    title: "Voltage Dividers & Potentiometers",
    summary:
      "Turn changing resistance (LDRs, thermistors, pots) into measurable 0–5V signals for analog pins.",
    explanation:
      "Arduino analog pins measure voltage, not resistance. A voltage divider puts two resistors in series between 5V and GND, with the analog pin tapping the middle node: Vout = 5V × R2 / (R1 + R2). A potentiometer is a built-in adjustable voltage divider with 3 pins: outer pins go to 5V and GND, and the middle wiper goes to A0.",
    safetyRule:
      "Never connect a potentiometer's middle wiper directly to 5V or GND while turning it to the end — you could short the supply through the wiper.",
    visualTip:
      "For an LDR (photoresistor), pair it with a 10 kΩ fixed resistor to form a voltage divider into A0.",
  },
  {
    id: "transistors-relays-flyback",
    title: "Transistors, Relays & Flyback Diodes",
    summary:
      "Drive high-current motors, pumps, and solenoids safely without frying the Arduino.",
    explanation:
      "An Arduino pin can only supply 20 mA at 5V — enough for an LED, not a DC motor or water pump. Use an NPN transistor, MOSFET, or motor driver (like L298N) as an electronic switch controlled by a small GPIO signal. Inductive loads (motors, relays, solenoids) generate a high-voltage spike when switched off; a flyback diode (e.g., 1N4007) placed backwards across the coil safely absorbs that spike.",
    safetyRule:
      "Always use an external power supply for motors/servos/relays, share GND with the Arduino, and include a flyback diode on inductive coils.",
    visualTip:
      "The diode's silver stripe (cathode) points toward the +V side of the coil.",
  },
  {
    id: "i2c-sensor-buses",
    title: "I2C & Sensor Buses",
    summary:
      "Connect LCDs, OLEDs, and IMUs using just two shared data wires: SDA and SCL.",
    explanation:
      "I2C (Inter-Integrated Circuit) lets multiple smart devices share the same two pins on the Uno: A4 (SDA = data) and A5 (SCL = clock). Each device has a unique 7-bit address (e.g., 0x27 for an LCD1602 backpack, 0x3C for an SSD1306 OLED, 0x68 for an MPU6050 IMU) so the Arduino can talk to all of them over one bus.",
    safetyRule:
      "Check module voltage! Some I2C sensors (like bare MPU6050 chips) are 3.3V-only unless their breakout board has a built-in regulator.",
    visualTip:
      "On Arduino Uno: A4 = SDA, A5 = SCL. Always connect VCC and GND as well.",
  },
];

export const ARDUINO_REFERENCE: ArduinoReferenceItem[] = [
  {
    name: "pinMode()",
    category: "Digital I/O",
    signature: "void pinMode(uint8_t pin, uint8_t mode)",
    description:
      "Configures a pin as INPUT, OUTPUT, or INPUT_PULLUP.",
    example: "pinMode(13, OUTPUT);",
    gotcha:
      "Forgetting pinMode(pin, OUTPUT) leaves the pin in INPUT mode so LEDs glow very dimly.",
  },
  {
    name: "digitalWrite()",
    category: "Digital I/O",
    signature: "void digitalWrite(uint8_t pin, uint8_t val)",
    description: "Sets a digital OUTPUT pin to HIGH (5V) or LOW (0V).",
    example: "digitalWrite(13, HIGH);",
    gotcha:
      "Calling digitalWrite(pin, HIGH) on an INPUT pin enables the internal pull-up resistor!",
  },
  {
    name: "digitalRead()",
    category: "Digital I/O",
    signature: "int digitalRead(uint8_t pin)",
    description: "Reads HIGH (1) or LOW (0) from a digital pin.",
    example: "int pressed = (digitalRead(2) == LOW);",
    gotcha:
      "An unconnected INPUT pin floats randomly; use INPUT_PULLUP or an external pull-down resistor.",
  },
  {
    name: "analogRead()",
    category: "Analog I/O",
    signature: "int analogRead(uint8_t pin)",
    description:
      "Reads 0–5V on pins A0–A5 and returns an integer from 0 to 1023.",
    example: "int pot = analogRead(A0);",
    gotcha:
      "Takes ~100 microseconds per read and only works on analog pins (A0–A5), not digital-only pins.",
  },
  {
    name: "analogWrite()",
    category: "Analog I/O",
    signature: "void analogWrite(uint8_t pin, int value)",
    description:
      "Outputs a PWM square wave (0–255) on ~ pins (3, 5, 6, 9, 10, 11).",
    example: "analogWrite(9, 128); // 50% duty cycle",
    gotcha:
      "Calling analogWrite() on non-PWM pins just snaps to LOW (<128) or HIGH (>=128).",
  },
  {
    name: "analogReference()",
    category: "Analog I/O",
    signature: "void analogReference(uint8_t type)",
    description:
      "Sets the top voltage reference used by analogRead() (DEFAULT 5V, INTERNAL 1.1V, EXTERNAL).",
    example: "analogReference(DEFAULT);",
    gotcha:
      "Connecting an external voltage to AREF without calling EXTERNAL first can short internal circuitry.",
  },
  {
    name: "tone()",
    category: "Digital I/O",
    signature: "void tone(uint8_t pin, unsigned int frequency, unsigned long duration)",
    description:
      "Generates a square-wave audio tone (Hz) on a pin for a piezo buzzer.",
    example: "tone(8, 440, 200);",
    gotcha:
      "Using tone() disables PWM (analogWrite) on pins 3 and 11 on the Uno.",
  },
  {
    name: "noTone()",
    category: "Digital I/O",
    signature: "void noTone(uint8_t pin)",
    description: "Stops the square wave started by tone() on the given pin.",
    example: "noTone(8);",
    gotcha:
      "If you omit the duration in tone(), sound plays forever until noTone() is called.",
  },
  {
    name: "pulseIn()",
    category: "Digital I/O",
    signature: "unsigned long pulseIn(uint8_t pin, uint8_t value, unsigned long timeout)",
    description:
      "Measures the length of a HIGH or LOW pulse in microseconds (commonly used for HC-SR04).",
    example: "unsigned long us = pulseIn(ECHO_PIN, HIGH, 30000);",
    gotcha:
      "Default timeout is 1 full second, which freezes your loop if a sensor disconnects — pass a 30000 µs timeout!",
  },
  {
    name: "shiftOut()",
    category: "Digital I/O",
    signature: "void shiftOut(uint8_t dataPin, uint8_t clockPin, uint8_t bitOrder, uint8_t val)",
    description:
      "Shifts out a byte of data one bit at a time to a shift register like 74HC595.",
    example: "shiftOut(DATA_PIN, CLOCK_PIN, MSBFIRST, 0b10101010);",
    gotcha:
      "Always pull the latch pin LOW before shiftOut() and HIGH after so outputs update cleanly.",
  },
  {
    name: "delay()",
    category: "Time",
    signature: "void delay(unsigned long ms)",
    description:
      "Pauses the entire sketch for the specified number of milliseconds.",
    example: "delay(500);",
    gotcha:
      "Blocks button presses, serial reads, and other sensors while waiting — prefer millis() for responsive apps.",
  },
  {
    name: "delayMicroseconds()",
    category: "Time",
    signature: "void delayMicroseconds(unsigned int us)",
    description:
      "Pauses for a short number of microseconds (useful for ultrasonic trigger pulses).",
    example: "delayMicroseconds(10);",
    gotcha:
      "Only accurate for values up to ~16,383 µs; use delay() for longer pauses.",
  },
  {
    name: "millis()",
    category: "Time",
    signature: "unsigned long millis()",
    description:
      "Returns the number of milliseconds since the Arduino booted.",
    example: "if (millis() - prevMs >= 1000) { prevMs = millis(); }",
    gotcha:
      "Always store in `unsigned long` (never `int`) and subtract `now - prev` to handle rollover safely.",
  },
  {
    name: "micros()",
    category: "Time",
    signature: "unsigned long micros()",
    description:
      "Returns microseconds since boot (4 µs resolution on 16 MHz Uno).",
    example: "unsigned long t0 = micros();",
    gotcha: "Rolls over back to 0 roughly every 70 minutes.",
  },
  {
    name: "map()",
    category: "Math",
    signature: "long map(long value, long fromLow, long fromHigh, long toLow, long toHigh)",
    description: "Re-maps a number from one range to another using linear math.",
    example: "int angle = map(analogRead(A0), 0, 1023, 0, 180);",
    gotcha:
      "Does NOT clamp values outside [fromLow, fromHigh] — combine with constrain() if needed.",
  },
  {
    name: "constrain()",
    category: "Math",
    signature: "T constrain(T x, T a, T b)",
    description: "Clamps a number x so it stays between a and b inclusive.",
    example: "pwm = constrain(pwm, 0, 255);",
    gotcha:
      "Avoid passing expressions with side effects like `constrain(analogRead(A0), 0, 255)` because macros evaluate arguments multiple times.",
  },
  {
    name: "min() / max()",
    category: "Math",
    signature: "T min(T a, T b) / T max(T a, T b)",
    description: "Returns the smaller or larger of two numbers.",
    example: "int safeSpeed = min(speed, 200);",
    gotcha:
      "Implemented as macros in Arduino AVR core — never pass `i++` inside min() or max().",
  },
  {
    name: "abs()",
    category: "Math",
    signature: "T abs(T x)",
    description: "Returns the absolute (non-negative) value of a number.",
    example: "int diff = abs(target - current);",
    gotcha: "Also a macro; compute expressions before passing them to abs().",
  },
  {
    name: "random()",
    category: "Math",
    signature: "long random(long min, long max)",
    description:
      "Generates a pseudo-random integer from min (inclusive) to max (exclusive).",
    example: "int waitMs = random(1000, 4000);",
    gotcha:
      "Without `randomSeed(analogRead(A0))` in setup(), it repeats the exact same sequence every boot.",
  },
  {
    name: "randomSeed()",
    category: "Math",
    signature: "void randomSeed(unsigned long seed)",
    description: "Initializes the pseudo-random number generator.",
    example: "randomSeed(analogRead(A5));",
    gotcha:
      "Read an unconnected analog pin for entropy; never seed with a constant if you want variety.",
  },
  {
    name: "Serial.begin()",
    category: "Serial",
    signature: "void Serial.begin(unsigned long baud)",
    description:
      "Starts UART serial communication on pins 0/1 and USB at the given baud rate.",
    example: "Serial.begin(9600);",
    gotcha:
      "The Serial Monitor baud rate must match Serial.begin(), otherwise you will see garbled characters.",
  },
  {
    name: "Serial.print() / println()",
    category: "Serial",
    signature: "size_t Serial.println(val)",
    description:
      "Sends human-readable text or numbers to the Serial Monitor (println adds a newline).",
    example: "Serial.println(sensorValue);",
    gotcha:
      "Printing inside a tight loop with no delay can flood the serial buffer and slow loop() down.",
  },
  {
    name: "Serial.available()",
    category: "Serial",
    signature: "int Serial.available()",
    description:
      "Returns the number of unread bytes waiting in the incoming serial buffer.",
    example: "if (Serial.available() > 0) { char c = Serial.read(); }",
    gotcha:
      "Always check Serial.available() before Serial.read(), or Serial.read() returns -1.",
  },
  {
    name: "Serial.read()",
    category: "Serial",
    signature: "int Serial.read()",
    description: "Reads and removes one incoming byte from the serial buffer.",
    example: "int b = Serial.read();",
    gotcha:
      "Returns ASCII character codes (e.g. '1' is 49, not 1), so compare against `'1'` or subtract `'0'`.",
  },
  {
    name: "Serial.parseInt()",
    category: "Serial",
    signature: "long Serial.parseInt()",
    description:
      "Reads the next valid integer from the incoming serial stream.",
    example: "int angle = Serial.parseInt();",
    gotcha:
      "Blocks for up to 1 second waiting for digits unless you set Serial.setTimeout().",
  },
  {
    name: "attachInterrupt()",
    category: "Interrupts",
    signature: "void attachInterrupt(uint8_t interruptNum, void (*ISR)(), int mode)",
    description:
      "Runs an Interrupt Service Routine immediately on CHANGE, RISING, or FALLING edges.",
    example: "attachInterrupt(digitalPinToInterrupt(2), onPulse, RISING);",
    gotcha:
      "On Arduino Uno, only pins 2 and 3 support external interrupts. Keep ISRs tiny, use `volatile` variables, and never call delay() or Serial inside an ISR.",
  },
  {
    name: "digitalPinToInterrupt()",
    category: "Interrupts",
    signature: "int digitalPinToInterrupt(uint8_t pin)",
    description:
      "Translates a digital pin number (2 or 3 on Uno) into its hardware interrupt index.",
    example: "attachInterrupt(digitalPinToInterrupt(2), isr, FALLING);",
    gotcha:
      "Passing raw pin `2` instead of `digitalPinToInterrupt(2)` breaks on Uno because pin 2 is interrupt 0!",
  },
  {
    name: "HIGH / LOW",
    category: "Constants",
    signature: "#define HIGH 0x1 / #define LOW 0x0",
    description:
      "Digital logic levels representing ~5V (HIGH) and 0V (LOW) on a 5V Uno.",
    example: "digitalWrite(LED_BUILTIN, HIGH);",
    gotcha:
      "With INPUT_PULLUP buttons, pressed is LOW and released is HIGH.",
  },
  {
    name: "INPUT / OUTPUT / INPUT_PULLUP",
    category: "Constants",
    signature: "Pin mode constants",
    description:
      "Passed to pinMode() to configure high-impedance input, driven output, or pulled-up input.",
    example: "pinMode(2, INPUT_PULLUP);",
    gotcha:
      "INPUT_PULLUP engages an internal ~20k-50k ohm resistor to 5V, inverting button logic.",
  },
  {
    name: "LED_BUILTIN",
    category: "Constants",
    signature: "#define LED_BUILTIN 13",
    description:
      "Portable constant for the board's built-in LED (pin 13 on Arduino Uno).",
    example: "pinMode(LED_BUILTIN, OUTPUT);",
    gotcha:
      "Sharing pin 13 with SPI SCK means the built-in LED flickers during SPI transfers.",
  },
  {
    name: "bitRead() / bitWrite()",
    category: "Math",
    signature: "uint8_t bitRead(x, n) / void bitWrite(x, n, b)",
    description:
      "Reads or sets a single bit (0–7) in a byte, great for 74HC595 shift registers and packed flags.",
    example: "bitWrite(ledMask, 3, 1);",
    gotcha: "Bit 0 is the least-significant (rightmost) bit.",
  },
  {
    name: "sizeof()",
    category: "Control",
    signature: "size_t sizeof(type_or_var)",
    description:
      "Returns the size in bytes; divide by sizeof(arr[0]) to get array element count.",
    example: "int count = sizeof(pins) / sizeof(pins[0]);",
    gotcha:
      "sizeof(intArray) returns total bytes (2 bytes per int on Uno), NOT element count!",
  },
];
