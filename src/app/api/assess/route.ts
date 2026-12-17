import { NextRequest, NextResponse } from "next/server";
import { GoogleGenAI } from "@google/genai";

interface MisconceptionTrigger {
  keyword: string;
  feedback: string;
}

interface AssessRequestBody {
  questionPrompt?: string;
  userAnswer?: string;
  requiredConcepts?: string[];
  misconceptionTriggers?: MisconceptionTrigger[];
  modelExplanation?: string;
  userApiKey?: string;
}

export interface AssessResponseBody {
  mode: "gemini" | "local-rubric";
  model?: string;
  mastered: boolean;
  understandingSummary: string;
  misconceptionsFound: string[];
  nextReflectionHint: string;
  matchedConcepts?: string[];
  missingConcepts?: string[];
}

const STOP_WORDS = new Set([
  "the",
  "and",
  "for",
  "with",
  "that",
  "this",
  "from",
  "into",
  "when",
  "how",
  "why",
  "what",
  "are",
  "is",
  "to",
  "of",
  "in",
  "on",
  "a",
  "an",
]);

function matchesConcept(normalizedAnswer: string, concept: string): boolean {
  const normConcept = concept.toLowerCase().trim();
  if (!normConcept) return true;
  if (normalizedAnswer.includes(normConcept)) return true;

  // Token-based partial match for multi-word concepts (e.g. "current limiting resistor")
  const tokens = normConcept
    .split(/[^a-z0-9+]+/)
    .filter((t) => t.length >= 3 && !STOP_WORDS.has(t));

  if (tokens.length === 0) return false;
  const hits = tokens.filter((token) => normalizedAnswer.includes(token));
  return hits.length >= Math.ceil(tokens.length * 0.6);
}

function evaluateWithLocalRubric(body: AssessRequestBody): AssessResponseBody {
  const answer = typeof body.userAnswer === "string" ? body.userAnswer.trim() : "";
  const normalizedAnswer = answer.toLowerCase();
  const requiredConcepts = Array.isArray(body.requiredConcepts)
    ? body.requiredConcepts.filter((c): c is string => typeof c === "string" && c.trim().length > 0)
    : [];
  const triggers = Array.isArray(body.misconceptionTriggers)
    ? body.misconceptionTriggers
    : [];

  if (answer.length < 8) {
    return {
      mode: "local-rubric",
      mastered: false,
      understandingSummary:
        "Your explanation is too brief to evaluate your mental model yet.",
      misconceptionsFound: [],
      nextReflectionHint:
        "Write 1–3 sentences explaining *why* the circuit or code behaves this way, not just what happens.",
      matchedConcepts: [],
      missingConcepts: requiredConcepts,
    };
  }

  const misconceptionsFound: string[] = [];
  for (const trigger of triggers) {
    if (
      trigger &&
      typeof trigger.keyword === "string" &&
      trigger.keyword.trim() &&
      normalizedAnswer.includes(trigger.keyword.toLowerCase().trim())
    ) {
      misconceptionsFound.push(trigger.feedback);
    }
  }

  const matchedConcepts: string[] = [];
  const missingConcepts: string[] = [];
  for (const concept of requiredConcepts) {
    if (matchesConcept(normalizedAnswer, concept)) {
      matchedConcepts.push(concept);
    } else {
      missingConcepts.push(concept);
    }
  }

  const requiredThreshold =
    requiredConcepts.length === 0
      ? 0
      : Math.max(1, Math.ceil(requiredConcepts.length * 0.6));

  const mastered =
    misconceptionsFound.length === 0 &&
    (requiredConcepts.length === 0
      ? answer.length >= 20
      : matchedConcepts.length >= requiredThreshold);

  let understandingSummary = "";
  if (mastered) {
    understandingSummary =
      matchedConcepts.length > 0
        ? `Strong conceptual explanation! You clearly connected ${matchedConcepts.join(", ")}.`
        : "Strong conceptual explanation with no detected misconceptions.";
  } else if (misconceptionsFound.length > 0) {
    understandingSummary =
      "You are on the right track, but there is a misconception in your reasoning that we should clear up first.";
  } else {
    understandingSummary =
      matchedConcepts.length > 0
        ? `You covered ${matchedConcepts.join(", ")}, but your explanation is missing key causal links (${missingConcepts.slice(0, 2).join(", ")}).`
        : "Your answer doesn't yet explain the core electrical or code mechanism behind this behavior.";
  }

  const nextReflectionHint = mastered
    ? body.modelExplanation
      ? `Compare your reasoning with our reference model: ${body.modelExplanation}`
      : "Great job! You are ready to move on to the next question."
    : misconceptionsFound.length > 0
      ? misconceptionsFound[0]
      : missingConcepts.length > 0
        ? `Think specifically about how "${missingConcepts[0]}" affects the circuit or program execution.`
        : "Expand your explanation with the cause-and-effect relationship between the pins, components, and code.";

  return {
    mode: "local-rubric",
    mastered,
    understandingSummary,
    misconceptionsFound,
    nextReflectionHint,
    matchedConcepts,
    missingConcepts,
  };
}

function extractJsonObject(raw: string): Record<string, unknown> | null {
  const cleaned = raw
    .trim()
    .replace(/^```(?:json)?\s*/i, "")
    .replace(/\s*```$/i, "")
    .trim();
  try {
    const parsed = JSON.parse(cleaned);
    return parsed && typeof parsed === "object"
      ? (parsed as Record<string, unknown>)
      : null;
  } catch {
    const start = cleaned.indexOf("{");
    const end = cleaned.lastIndexOf("}");
    if (start !== -1 && end > start) {
      try {
        const parsed = JSON.parse(cleaned.slice(start, end + 1));
        return parsed && typeof parsed === "object"
          ? (parsed as Record<string, unknown>)
          : null;
      } catch {
        return null;
      }
    }
    return null;
  }
}

export async function POST(request: NextRequest) {
  let body: AssessRequestBody;
  try {
    body = (await request.json()) as AssessRequestBody;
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
    return NextResponse.json(evaluateWithLocalRubric(body));
  }

  const prompt = [
    "You are an Arduino & Electronics conceptual understanding assessor.",
    "Evaluate the learner's explanation for genuine understanding (not rote buzzwords) and check for misconceptions.",
    "Return ONLY valid JSON matching this exact schema:",
    '{ "mastered": boolean, "understandingSummary": string, "misconceptionsFound": string[], "nextReflectionHint": string }',
    "",
    `Question Prompt: ${body.questionPrompt || ""}`,
    `Required Concepts: ${(body.requiredConcepts || []).join(", ") || "General causal understanding"}`,
    `Known Misconception Triggers: ${JSON.stringify(body.misconceptionTriggers || [])}`,
    `Reference Model Explanation: ${body.modelExplanation || ""}`,
    "",
    `Learner Answer: ${body.userAnswer || ""}`,
  ].join("\n");

  try {
    const ai = new GoogleGenAI({ apiKey });
    const interaction = await ai.interactions.create({
      model: "gemini-4-hydrogen",
      input: prompt,
    });

    const text = interaction.output_text?.trim();
    if (!text) {
      return NextResponse.json(evaluateWithLocalRubric(body));
    }

    const parsed = extractJsonObject(text);
    if (!parsed || typeof parsed.mastered !== "boolean") {
      return NextResponse.json(evaluateWithLocalRubric(body));
    }

    return NextResponse.json({
      mode: "gemini",
      model: "gemini-4-hydrogen",
      mastered: parsed.mastered,
      understandingSummary:
        typeof parsed.understandingSummary === "string"
          ? parsed.understandingSummary
          : "Evaluation complete.",
      misconceptionsFound: Array.isArray(parsed.misconceptionsFound)
        ? parsed.misconceptionsFound.filter(
            (m): m is string => typeof m === "string"
          )
        : [],
      nextReflectionHint:
        typeof parsed.nextReflectionHint === "string"
          ? parsed.nextReflectionHint
          : "",
    } satisfies AssessResponseBody);
  } catch {
    return NextResponse.json(evaluateWithLocalRubric(body));
  }
}
