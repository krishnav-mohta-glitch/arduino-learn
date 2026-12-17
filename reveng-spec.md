# Reverse-Engineering Specification (`reveng-spec.md`)

Extracted core mechanics from **Wokwi** (`wokwi.com`, `elements.wokwi.com`), **Tinkercad Circuits**, and **Arduino Docs** (`docs.arduino.cc`), adapted cleanly for **ArduinoLearn**.

## 1. Core Mechanism & State Machine
- **Declarative Dual Source of Truth (`diagram.json` + Sketch C++)**:
  - `parts`: Array of `{ id, type, top, left, rotate?, attrs? }` positioned on a 2.54 mm / 1.27 mm snap grid.
  - `connections`: Array of `[sourcePin, targetPin, wireColor, waypoints[]]` forming an electrical netlist.
  - **Component Presentation vs. Simulation Separation**: `@wokwi/elements` (`<wokwi-*>`) and custom SVG hardware widgets expose `pinInfo` coordinates and reactive attributes (`value`, `brightness`, `angle`, `led13`, `text`), decoupled from the JS interpreter/netlist solver.
- **Simulation Lifecycle State Machine**:
  - `idle` (editable circuit + Add Part + Start) -> `running` (live ticks, interactive button/potentiometer/sensor inputs, elapsed timer) -> `paused` / `stepping` (line-by-line debugger) -> `faulted` (netlist safety or syntax diagnostic).

## 2. Protocol, Wiring & Ergonomic UX Layer
- **50/50 Resizable Split Pane**: Code editor + project config/tabs on the left; SVG circuit canvas + contextual auto-docking Serial Monitor/Plotter on the right.
- **Click-to-Wire with Smart Auto-Coloring**: Click source pin -> optional bend waypoints -> click target pin (`Esc` cancels). Auto-assigns black to `GND`, red to `5V`/`3V3`/`VCC`, and distinct signal hues to digital/analog pins.
- **Contextual Serial Monitor**: Auto-reveals below the canvas when `Serial.begin(...)` executes; supports serial input, clear, auto-scroll, and live SVG plotter.

## 3. Failure Modes & Beginner Safeguards
- **Electrical & Code Fault Diagnostics**:
  - Missing series current-limiting resistor on LEDs (`< 100Ω`), reversed LED anode/cathode polarity, direct `5V`-to-`GND` short circuits, floating inputs without `INPUT_PULLUP`/pulldown, `analogWrite()` on non-PWM Uno pins.
  - Beginner tier highlights target pins and guides step-by-step; Amateur–Master tiers evaluate both circuit netlist and simulated execution, pinpointing *where* the build went wrong and *how* to fix it.

## 4. Core Idea vs. Target Cruft (Adaptations for ArduinoLearn)
- **Kept**: Declarative JSON netlist, `@wokwi/elements` visuals, 9-category searchable part palette, click-to-wire auto-coloring, contextual Serial Monitor, zero-to-LED board anatomy onboarding.
- **Eliminated / Replaced**: External cloud compiler dependency replaced by a zero-latency in-browser Arduino C++ Behavioral Interpreter + Netlist Solver for instant line stepping and beginner diagnostics; added 6-tier progressive curriculum (`Beginner` -> `Master`), gamification (XP/streaks/badges), and Understanding-First Mastery Tests backed by Gemini 4 Hydrogen + local rubric fallback.
