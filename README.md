# ArduinoLearn

An interactive, game-like web platform to learn Arduino electronics and C++ programming from absolute zero to Master-level systems engineering.

## Key Features
- **Start Here (`/start-here`)**: Electricity water analogy + interactive Ohm's Law slider, clickable Breadboard rail visualizer, 8-zone Arduino Uno anatomy explorer, and safety rules.
- **Interactive Circuit & Code Playground (`/playground`)**: 50/50 split-pane workbench combining CodeMirror 6 C++ editor, `diagram.json` netlist view, step debugger, pan/zoom SVG canvas with `@wokwi/elements` + custom SVG parts (62 components across 9 categories), smart click-to-wire, sensor environment sliders, and auto-docking Serial Monitor & Plotter.
- **Coding & Circuit Academies (`/learn/*`)**: 10 runnable Coding Academy modules, 8 Circuit Making modules (including resistor color band calculator & pull-up/pull-down lab), and a 32-item searchable C++ Reference.
- **6-Tier Progressive Curriculum (`/tracks` & `/projects/[tier]/[slug]`)**:
  - **Beginner (5 projects)**: Full step-by-step guided wiring & pin highlights.
  - **Amateur (4) -> Average (4) -> Pro (3) -> Elite (3) -> Master (3)**: Diagnostic Checker mode analyzing both circuit netlists and simulated execution to pinpoint *where* something went wrong and *how* to fix it.
- **Understanding-First Category Tests (`/tests/[tier]`)**: Trace & Predict, Live Broken-Circuit Fault Labs, Counterfactual "What If?", and Feynman explanations evaluated by Gemini 4 Hydrogen (`@google/genai`) with deterministic local fallback.
- **Component Encyclopedia & Gamification (`/components`, `/challenges`, `/profile`, `/settings`)**: 62 interactive component guides, 8 daily debug challenges, XP, streaks, ranks, badges, and JSON export/import.

## Local Development & Tests
```bash
npm install
npm test
npm run build
npm run dev
```
