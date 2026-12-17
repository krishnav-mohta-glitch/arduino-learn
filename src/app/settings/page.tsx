"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Download,
  KeyRound,
  Moon,
  RotateCcw,
  Sun,
  Upload,
} from "lucide-react";
import { useProgress } from "@/lib/progress/store";

export default function SettingsPage() {
  const {
    progress,
    toggleTheme,
    setCustomGeminiKey,
    exportProgressJson,
    importProgressJson,
    resetProgress,
  } = useProgress();

  const [apiKeyInput, setApiKeyInput] = useState(progress.customGeminiKey ?? "");
  useEffect(() => {
    setApiKeyInput(progress.customGeminiKey ?? "");
  }, [progress.customGeminiKey]);
  const [keySavedMsg, setKeySavedMsg] = useState("");
  const [importText, setImportText] = useState("");
  const [importStatus, setImportStatus] = useState<string>("");
  const [confirmReset, setConfirmReset] = useState(false);

  const handleSaveKey = (e: React.FormEvent) => {
    e.preventDefault();
    setCustomGeminiKey(apiKeyInput);
    setKeySavedMsg(apiKeyInput.trim() ? "Gemini API key saved locally." : "Gemini API key cleared.");
  };

  const handleDownloadJson = () => {
    const json = exportProgressJson();
    const blob = new Blob([json], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `arduinolearn-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImport = () => {
    const res = importProgressJson(importText);
    setImportStatus(res.ok ? "Progress imported successfully!" : res.error ?? "Import failed.");
    if (res.ok) setImportText("");
  };

  return (
    <div className="mx-auto max-w-3xl px-4 py-8 sm:px-6 space-y-6">
      <div className="space-y-1">
        <Link
          href="/profile"
          className="inline-flex items-center gap-1.5 text-xs font-semibold hover:underline"
          style={{ color: "var(--accent-teal)" }}
        >
          <ArrowLeft className="h-3.5 w-3.5" /> Back to Profile
        </Link>
        <h1 className="text-2xl font-extrabold tracking-tight">Settings &amp; Data Backup</h1>
        <p className="text-xs" style={{ color: "var(--text-muted)" }}>
          All progress, saved sketches, and optional API keys are stored locally in your browser.
        </p>
      </div>

      {/* Theme */}
      <section
        className="rounded-2xl border p-5 flex items-center justify-between gap-4"
        style={{
          backgroundColor: "var(--bg-surface)",
          borderColor: "var(--border-subtle)",
        }}
      >
        <div>
          <h2 className="font-bold text-sm">Appearance Theme</h2>
          <p className="text-xs" style={{ color: "var(--text-muted)" }}>
            Currently using <strong>{progress.theme === "dark" ? "Dark" : "Light"}</strong> mode.
          </p>
        </div>
        <button
          type="button"
          onClick={toggleTheme}
          className="inline-flex items-center gap-2 rounded-xl border px-4 py-2 text-xs font-semibold hover:bg-black/5 dark:hover:bg-white/5"
          style={{ borderColor: "var(--border-subtle)" }}
        >
          {progress.theme === "dark" ? (
            <>
              <Sun className="h-4 w-4 text-amber-400" /> Switch to Light
            </>
          ) : (
            <>
              <Moon className="h-4 w-4 text-slate-600" /> Switch to Dark
            </>
          )}
        </button>
      </section>

      {/* Optional Gemini API Key */}
      <section
        className="rounded-2xl border p-5 space-y-3"
        style={{
          backgroundColor: "var(--bg-surface)",
          borderColor: "var(--border-subtle)",
        }}
      >
        <h2 className="font-bold text-sm flex items-center gap-2">
          <KeyRound className="h-4 w-4 text-[#00979d]" /> Optional Gemini API Key (for Feynman Assessment)
        </h2>
        <p className="text-xs" style={{ color: "var(--text-muted)" }}>
          Understanding Tests work 100% offline with the built-in rubric evaluator. Adding your own
          Gemini key unlocks richer AI feedback on open-ended Feynman explanations.
        </p>
        <form onSubmit={handleSaveKey} className="flex flex-wrap gap-2">
          <input
            type="password"
            value={apiKeyInput}
            onChange={(e) => setApiKeyInput(e.target.value)}
            placeholder="AIza..."
            className="flex-1 min-w-[220px] rounded-xl border px-3 py-2 text-xs outline-none focus:border-[#00979d]"
            style={{
              backgroundColor: "var(--bg-elevated)",
              borderColor: "var(--border-subtle)",
            }}
          />
          <button
            type="submit"
            className="rounded-xl px-4 py-2 text-xs font-semibold text-white hover:opacity-90"
            style={{ backgroundColor: "var(--accent-teal)" }}
          >
            Save Key
          </button>
        </form>
        {keySavedMsg && (
          <p className="text-xs text-emerald-500 font-semibold">{keySavedMsg}</p>
        )}
      </section>

      {/* Export / Import */}
      <section
        className="rounded-2xl border p-5 space-y-4"
        style={{
          backgroundColor: "var(--bg-surface)",
          borderColor: "var(--border-subtle)",
        }}
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-bold text-sm">Export &amp; Import Progress JSON</h2>
            <p className="text-xs" style={{ color: "var(--text-muted)" }}>
              Back up your XP, completed projects, mastered tests, and saved sketches.
            </p>
          </div>
          <button
            type="button"
            onClick={handleDownloadJson}
            className="inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-semibold hover:bg-black/5 dark:hover:bg-white/5"
            style={{ borderColor: "var(--border-subtle)" }}
          >
            <Download className="h-3.5 w-3.5" /> Download JSON
          </button>
        </div>

        <div className="space-y-2">
          <textarea
            rows={4}
            value={importText}
            onChange={(e) => setImportText(e.target.value)}
            placeholder="Paste exported JSON here to restore progress..."
            className="w-full rounded-xl border p-3 font-mono text-xs outline-none focus:border-[#00979d]"
            style={{
              backgroundColor: "var(--bg-elevated)",
              borderColor: "var(--border-subtle)",
            }}
          />
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-semibold text-[#00979d] dark:text-[#14b8a6]">
              {importStatus}
            </span>
            <button
              type="button"
              onClick={handleImport}
              disabled={!importText.trim()}
              className="inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold text-white disabled:opacity-50"
              style={{ backgroundColor: "var(--accent-teal)" }}
            >
              <Upload className="h-3.5 w-3.5" /> Import JSON
            </button>
          </div>
        </div>
      </section>

      {/* Reset Progress */}
      <section
        className="rounded-2xl border border-rose-500/30 bg-rose-500/5 p-5 flex flex-wrap items-center justify-between gap-4"
      >
        <div>
          <h2 className="font-bold text-sm text-rose-600 dark:text-rose-400">
            Reset All Progress
          </h2>
          <p className="text-xs" style={{ color: "var(--text-muted)" }}>
            Clears XP, completed projects, mastered tests, and saved sketches.
          </p>
        </div>
        {!confirmReset ? (
          <button
            type="button"
            onClick={() => setConfirmReset(true)}
            className="inline-flex items-center gap-1.5 rounded-xl border border-rose-500/40 px-4 py-2 text-xs font-semibold text-rose-600 dark:text-rose-400 hover:bg-rose-500/10"
          >
            <RotateCcw className="h-3.5 w-3.5" /> Reset Progress
          </button>
        ) : (
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                resetProgress();
                setConfirmReset(false);
              }}
              className="rounded-xl bg-rose-600 px-4 py-2 text-xs font-semibold text-white hover:bg-rose-700"
            >
              Confirm Reset
            </button>
            <button
              type="button"
              onClick={() => setConfirmReset(false)}
              className="rounded-xl border px-3 py-2 text-xs font-semibold"
              style={{ borderColor: "var(--border-subtle)" }}
            >
              Cancel
            </button>
          </div>
        )}
      </section>
    </div>
  );
}
