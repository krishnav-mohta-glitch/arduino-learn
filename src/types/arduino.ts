export type TierId =
  | "beginner"
  | "amateur"
  | "average"
  | "pro"
  | "elite"
  | "master";

export type ComponentCategory =
  | "Boards"
  | "Breadboards & Power"
  | "Basic & Passives"
  | "Inputs"
  | "Displays"
  | "Sensors"
  | "Actuators & Drivers"
  | "Logic & ICs"
  | "Modules";

export type PinRole =
  | "power"
  | "gnd"
  | "digital"
  | "analog"
  | "pwm"
  | "i2c"
  | "spi"
  | "uart"
  | "passive";

export interface PartPin {
  name: string;
  x: number;
  y: number;
  role: PinRole;
  description?: string;
}

export interface CircuitPart {
  id: string;
  type: string;
  top: number;
  left: number;
  rotate?: number;
  flip?: boolean;
  attrs?: Record<string, string | number | boolean>;
}

export interface CircuitConnection {
  id: string;
  from: string; // e.g. "uno:13"
  to: string; // e.g. "r1:1"
  color: string;
  waypoints?: { x: number; y: number }[];
}

export interface CircuitDiagram {
  parts: CircuitPart[];
  connections: CircuitConnection[];
}

export interface PinState {
  mode: "INPUT" | "OUTPUT" | "INPUT_PULLUP";
  digital: 0 | 1;
  analog: number; // 0-1023
  pwm: number; // 0-255
  toneFreq: number;
  voltage: number; // 0-5V
}

export interface SimDiagnostic {
  id: string;
  severity: "error" | "warning" | "info" | "success";
  source: "circuit" | "code" | "goal";
  partId?: string;
  line?: number;
  message: string;
  howToFix: string;
}

export interface ComponentCatalogItem {
  type: string;
  name: string;
  category: ComponentCategory;
  wokwiTag?: string;
  customKind?: string;
  width: number;
  height: number;
  summary: string;
  howItWorks: string;
  commonMistakes: string[];
  defaultAttrs: Record<string, string | number | boolean>;
  pins: PartPin[];
  starterCode: string;
  starterDiagram: CircuitDiagram;
}

export interface ProjectStep {
  id: string;
  title: string;
  instruction: string;
  highlightPins?: string[];
  codeHint?: string;
  requiredPartType?: string;
}

export interface ProjectCheckRule {
  id: string;
  description: string;
  kind:
    | "has-part"
    | "pin-connected"
    | "no-short"
    | "led-has-resistor"
    | "code-calls"
    | "pin-activity"
    | "serial-output"
    | "servo-moved"
    | "lcd-printed";
  partType?: string;
  pinA?: string;
  pinB?: string;
  fnName?: string;
  minTransitions?: number;
  expectedText?: string;
  fixHint: string;
}

export interface ProjectLesson {
  slug: string;
  tier: TierId;
  order: number;
  title: string;
  subtitle: string;
  xp: number;
  durationMin: number;
  concepts: string[];
  guidanceMode: "step-by-step" | "diagnostic-checker";
  steps?: ProjectStep[];
  starterDiagram: CircuitDiagram;
  starterCode: string;
  solutionDiagram: CircuitDiagram;
  solutionCode: string;
  checks: ProjectCheckRule[];
}

export type UnderstandingQuestionKind =
  | "trace-predict"
  | "fault-lab"
  | "counterfactual"
  | "feynman";

export interface UnderstandingQuestion {
  id: string;
  kind: UnderstandingQuestionKind;
  title: string;
  prompt: string;
  codeSnippet?: string;
  brokenDiagram?: CircuitDiagram;
  brokenCode?: string;
  options?: { id: string; label: string; misconceptionNote?: string }[];
  correctOptionId?: string;
  requiredConcepts?: string[];
  misconceptionTriggers?: { keyword: string; feedback: string }[];
  modelExplanation: string;
}

export interface MasteryTest {
  tier: TierId;
  title: string;
  subtitle: string;
  passingCriteria: string;
  questions: UnderstandingQuestion[];
}

export interface SavedSketch {
  id: string;
  title: string;
  updatedAt: string;
  code: string;
  diagram: CircuitDiagram;
}

export interface LearnerProgress {
  xp: number;
  streakDays: number;
  lastActiveDate: string;
  completedAcademyIds: string[];
  completedProjects: string[]; // "tier/slug"
  masteredTests: TierId[];
  completedChallenges: string[];
  badges: string[];
  savedSketches: SavedSketch[];
  theme: "light" | "dark";
  customGeminiKey?: string;
}
