import { NextRequest, NextResponse } from "next/server";
import { GoogleGenAI } from "@google/genai";
import type { CircuitDiagram, SimDiagnostic, TierId } from "@/types/arduino";

interface MentorRequestBody {
  code?: string;
  diagram?: CircuitDiagram;
  diagnostics?: SimDiagnostic[];
  question?: string;
  tier?: TierId | string;
  projectTitle?: string;
  userApiKey?: string;
}

function buildLocalMentorGuidance(body: MentorRequestBody): {
  reply: string;
  focusArea: string;
  suggestedNextStep: string;
} {
  const diagnostics = Array.isArray(body.diagnostics) ? body.diagnostics : [];
  const code = typeof body.code === "string" ? body.code : "";
  const diagram = body.diagram;
  const question = typeof body.question === "string" ? body.question.trim() : "";

  const errors = diagnostics.filter((d) => d.severity === "error");
  const warnings = diagnostics.filter((d) => d.severity === "warning");

  if (errors.length > 0) {
    const primary = errors[0];
    const location = primary.line
      ? `code line ${primary.line}`
      : primary.partId
        ? `component "${primary.partId}"`
        : `${primary.source} check`;

    return {
      focusArea: `Error in ${location}`,
      reply: [
        `Let's look closely at your ${primary.source} first: **${primary.message}** (around ${location}).`,
        `Why this matters: ${primary.howToFix}`,
        errors.length > 1
          ? `There ${errors.length === 2 ? "is 1 more error" : `are ${errors.length - 1} more errors`} after this—fixing the first one often clears the rest.`
          : "Once you fix this, re-run the simulation and watch how the pin voltages and diagnostics change.",
      ].join("\n\n"),
      suggestedNextStep: primary.howToFix,
    };
  }

  if (warnings.length > 0) {
    const primary = warnings[0];
    return {
      focusArea: `Warning (${primary.source})`,
      reply: [
        `Your circuit compiles and runs, but there is an important warning: **${primary.message}**.`,
        `Think about what happens physically here: ${primary.howToFix}`,
      ].join("\n\n"),
      suggestedNextStep: primary.howToFix,
    };
  }

  // Heuristic code & circuit checks when no explicit diagnostics were passed
  const partsCount = diagram?.parts?.length ?? 0;
  const connCount = diagram?.connections?.length ?? 0;

  if (partsCount > 1 && connCount === 0) {
    return {
      focusArea: "Wiring connections",
      reply:
        "You have components on the canvas, but no wires connecting them yet. Trace the current path from your Arduino pin (or `5V`), through your component, and back to `GND`.",
      suggestedNextStep:
        "Click a pin on one component and click a target pin on the Arduino or breadboard to create a wire.",
    };
  }

  if (
    code.includes("digitalWrite(") &&
    !code.includes("pinMode(")
  ) {
    return {
      focusArea: "Pin configuration in setup()",
      reply:
        "I see `digitalWrite(...)` in your sketch, but no `pinMode(..., OUTPUT)`. Without configuring a pin as `OUTPUT`, it stays in high-impedance `INPUT` mode and can only weakly pull up.",
      suggestedNextStep:
        "Add `pinMode(pin, OUTPUT);` inside `setup()` for every pin you drive.",
    };
  }

  if (
    code.includes("Serial.print") &&
    !code.includes("Serial.begin")
  ) {
    return {
      focusArea: "Serial initialization",
      reply:
        "You are printing to `Serial`, but `Serial.begin(9600);` is missing from `setup()`. Without initializing the UART baud rate, nothing will appear in the Serial Monitor.",
      suggestedNextStep: "Add `Serial.begin(9600);` at the top of `setup()`.",
    };
  }

  if (question) {
    return {
      focusArea: body.projectTitle || "Circuit & Code Analysis",
      reply: [
        `Great question: "${question}"`,
        "No blocking errors are currently flagged in your circuit or sketch. To debug or verify behavior, trace one signal at a time: (1) check `setup()` sets each pin's `pinMode`, (2) verify every LED or load has a return path to `GND`, and (3) add `Serial.println(...)` inside `loop()` to observe live sensor or state values.",
      ].join("\n\n"),
      suggestedNextStep:
        "Run the simulation and inspect pin states or Serial Monitor output to confirm your hypothesis.",
    };
  }

  return {
    focusArea: body.projectTitle || "Ready to test",
    reply:
      "Your wiring and sketch have no obvious errors right now! Try running the simulator, toggling any buttons or sensor sliders, and watching the pin states and Serial Monitor to verify the behavior matches your goal.",
    suggestedNextStep:
      "Ask a specific question about a pin, component, or line of code if something behaves unexpectedly.",
  };
}

export async function POST(request: NextRequest) {
  let body: MentorRequestBody;
  try {
    body = (await request.json()) as MentorRequestBody;
  } catch {
    return NextResponse.json(
      { error: "Invalid JSON request body." },
      { status: 400 }
    );
  }

  const userKey =
    typeof body.userApiKey === "string" ? body.userApiKey.trim() : "";
  const envKey = process.env.GEMINI_API_KEY?.trim() ?? "";
  const apiKey = userKey || envKey;

  if (!apiKey) {
    const fallback = buildLocalMentorGuidance(body);
    return NextResponse.json({
      mode: "local-fallback",
      ...fallback,
    });
  }

  const diagnosticsSummary = Array.isArray(body.diagnostics)
    ? body.diagnostics
        .slice(0, 12)
        .map(
          (d) =>
            `- [${d.severity.toUpperCase()}][${d.source}]${d.line ? ` line ${d.line}` : ""}${d.partId ? ` part ${d.partId}` : ""}: ${d.message} (Hint: ${d.howToFix})`
        )
        .join("\n")
    : "None";

  const partsSummary = body.diagram?.parts
    ? body.diagram.parts.map((p) => `${p.id} (${p.type})`).join(", ")
    : "None";

  const connectionsSummary = body.diagram?.connections
    ? body.diagram.connections
        .slice(0, 30)
        .map((c) => `${c.from} -> ${c.to}`)
        .join(", ")
    : "None";

  const prompt = [
    "You are the ArduinoLearn Socratic Mentor. Help the learner understand and fix their Arduino circuit and C++ code.",
    "Rules:",
    "1. Point clearly to WHERE the bug or misconception is (specific pin, wire, or code line) and WHY it happens physically/logically.",
    "2. Give a concrete, actionable next step without dumping a full replacement solution unless they are completely stuck.",
    "3. Keep your response concise (under 180 words), encouraging, and accurate for Arduino Uno / AVR C++.",
    "",
    `Project: ${body.projectTitle || "Free Playground"} (Tier: ${body.tier || "general"})`,
    `Learner Question: ${body.question || "Can you review my circuit and code and tell me what to check next?"}`,
    "",
    "Simulator Diagnostics:",
    diagnosticsSummary || "None",
    "",
    `Circuit Parts: ${partsSummary}`,
    `Circuit Connections: ${connectionsSummary}`,
    "",
    "Arduino C++ Code:",
    "```cpp",
    (body.code || "").slice(0, 6000),
    "```",
  ].join("\n");

  try {
    const ai = new GoogleGenAI({ apiKey });
    const interaction = await ai.interactions.create({
      model: "gemini-4-hydrogen",
      input: prompt,
    });

    const text = interaction.output_text?.trim();
    if (!text) {
      const fallback = buildLocalMentorGuidance(body);
      return NextResponse.json({
        mode: "local-fallback",
        ...fallback,
      });
    }

    return NextResponse.json({
      mode: "gemini",
      model: "gemini-4-hydrogen",
      reply: text,
    });
  } catch {
    const fallback = buildLocalMentorGuidance(body);
    return NextResponse.json({
      mode: "local-fallback",
      ...fallback,
    });
  }
}
