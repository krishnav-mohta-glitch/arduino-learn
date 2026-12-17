"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import type {
  CircuitDiagram,
  LearnerProgress,
  SavedSketch,
  TierId,
} from "@/types/arduino";

export const PROGRESS_STORAGE_KEY = "arduinolearn_progress_v1";

export interface RankInfo {
  id: string;
  name: string;
  minXp: number;
  badge: string;
  color: string;
}

export const PROGRESS_RANKS: RankInfo[] = [
  { id: "spark", name: "Spark", minXp: 0, badge: "⚡", color: "#00979d" },
  { id: "tinkerer", name: "Tinkerer", minXp: 150, badge: "🔧", color: "#0ea5e9" },
  { id: "builder", name: "Builder", minXp: 400, badge: "🛠️", color: "#10b981" },
  { id: "maker", name: "Maker", minXp: 800, badge: "⚙️", color: "#f59e0b" },
  { id: "architect", name: "Architect", minXp: 1400, badge: "📐", color: "#8b5cf6" },
  { id: "grandmaster", name: "Grandmaster", minXp: 2200, badge: "🏆", color: "#ef4444" },
];

const DEFAULT_PROGRESS: LearnerProgress = {
  xp: 0,
  streakDays: 0,
  lastActiveDate: "",
  completedAcademyIds: [],
  completedProjects: [],
  masteredTests: [],
  completedChallenges: [],
  badges: [],
  savedSketches: [],
  theme: "light",
  customGeminiKey: undefined,
};

function getLocalDateKey(date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function getYesterdayKey(): string {
  const d = new Date();
  d.setDate(d.getDate() - 1);
  return getLocalDateKey(d);
}

function withUpdatedStreak(prev: LearnerProgress): Pick<LearnerProgress, "streakDays" | "lastActiveDate"> {
  const today = getLocalDateKey();
  if (prev.lastActiveDate === today) {
    return {
      streakDays: Math.max(1, prev.streakDays),
      lastActiveDate: today,
    };
  }
  if (prev.lastActiveDate === getYesterdayKey()) {
    return {
      streakDays: Math.max(1, prev.streakDays) + 1,
      lastActiveDate: today,
    };
  }
  return {
    streakDays: 1,
    lastActiveDate: today,
  };
}

function applyAutoBadges(next: LearnerProgress): string[] {
  const set = new Set(next.badges);
  if (next.xp > 0) set.add("first-spark");
  if (next.completedAcademyIds.length >= 3) set.add("academy-explorer");
  if (next.completedProjects.length >= 1) set.add("first-circuit");
  if (next.completedProjects.length >= 5) set.add("tier-finisher");
  if (next.masteredTests.length >= 1) set.add("true-understanding");
  if (next.completedChallenges.length >= 1) set.add("bug-hunter");
  if (next.streakDays >= 3) set.add("three-day-streak");
  if (next.xp >= 1000) set.add("kilowatt-maker");
  return Array.from(set);
}

function sanitizeProgress(raw: unknown): LearnerProgress {
  if (!raw || typeof raw !== "object") return { ...DEFAULT_PROGRESS };
  const obj = raw as Partial<LearnerProgress>;
  return {
    xp: typeof obj.xp === "number" && Number.isFinite(obj.xp) ? Math.max(0, obj.xp) : 0,
    streakDays:
      typeof obj.streakDays === "number" && Number.isFinite(obj.streakDays)
        ? Math.max(0, obj.streakDays)
        : 0,
    lastActiveDate: typeof obj.lastActiveDate === "string" ? obj.lastActiveDate : "",
    completedAcademyIds: Array.isArray(obj.completedAcademyIds)
      ? obj.completedAcademyIds.filter((x): x is string => typeof x === "string")
      : [],
    completedProjects: Array.isArray(obj.completedProjects)
      ? obj.completedProjects.filter((x): x is string => typeof x === "string")
      : [],
    masteredTests: Array.isArray(obj.masteredTests)
      ? obj.masteredTests.filter((x): x is TierId => typeof x === "string")
      : [],
    completedChallenges: Array.isArray(obj.completedChallenges)
      ? obj.completedChallenges.filter((x): x is string => typeof x === "string")
      : [],
    badges: Array.isArray(obj.badges)
      ? obj.badges.filter((x): x is string => typeof x === "string")
      : [],
    savedSketches: Array.isArray(obj.savedSketches)
      ? obj.savedSketches.filter(
          (s): s is SavedSketch =>
            Boolean(s) &&
            typeof s === "object" &&
            typeof s.id === "string" &&
            typeof s.title === "string" &&
            typeof s.code === "string" &&
            Boolean(s.diagram)
        )
      : [],
    theme: obj.theme === "dark" ? "dark" : "light",
    customGeminiKey:
      typeof obj.customGeminiKey === "string" && obj.customGeminiKey.trim().length > 0
        ? obj.customGeminiKey.trim()
        : undefined,
  };
}

export interface SaveSketchInput {
  id?: string;
  title: string;
  code: string;
  diagram: CircuitDiagram;
}

export interface ProgressContextValue {
  progress: LearnerProgress;
  hydrated: boolean;
  currentRank: RankInfo;
  nextRank: RankInfo | null;
  awardXp: (amount: number, badgeId?: string) => void;
  completeAcademy: (id: string, xp?: number) => void;
  completeProject: {
    (projectKey: string, xp?: number): void;
    (tier: TierId, slug: string, xp?: number): void;
  };
  masterTest: (tier: TierId, xp?: number) => void;
  completeChallenge: (id: string, xp?: number) => void;
  saveSketch: (input: SaveSketchInput) => SavedSketch;
  deleteSketch: (id: string) => void;
  toggleTheme: () => void;
  setCustomGeminiKey: (key: string) => void;
  resetProgress: () => void;
  exportProgressJson: () => string;
  importProgressJson: (json: string) => { ok: boolean; error?: string };
}

const ProgressContext = createContext<ProgressContextValue | null>(null);

export function ProgressProvider({ children }: { children: React.ReactNode }) {
  const [progress, setProgress] = useState<LearnerProgress>(DEFAULT_PROGRESS);
  const [hydrated, setHydrated] = useState(false);

  // Load persisted progress on mount
  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(PROGRESS_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        setProgress(sanitizeProgress(parsed));
      } else if (
        window.matchMedia &&
        window.matchMedia("(prefers-color-scheme: dark)").matches
      ) {
        setProgress((prev) => ({ ...prev, theme: "dark" }));
      }
    } catch {
      // Ignore storage/parse errors and fall back to defaults
    } finally {
      setHydrated(true);
    }
  }, []);

  // Persist to localStorage & sync dark class on <html>
  useEffect(() => {
    if (typeof document !== "undefined") {
      document.documentElement.classList.toggle("dark", progress.theme === "dark");
    }
    if (!hydrated) return;
    try {
      window.localStorage.setItem(PROGRESS_STORAGE_KEY, JSON.stringify(progress));
    } catch {
      // Ignore quota or private-mode errors
    }
  }, [progress, hydrated]);

  const awardXp = useCallback((amount: number, badgeId?: string) => {
    const safeAmount = Number.isFinite(amount) ? Math.max(0, Math.round(amount)) : 0;
    setProgress((prev) => {
      const streak = withUpdatedStreak(prev);
      const badges = badgeId
        ? Array.from(new Set([...prev.badges, badgeId]))
        : prev.badges;
      const next: LearnerProgress = {
        ...prev,
        ...streak,
        xp: prev.xp + safeAmount,
        badges,
      };
      next.badges = applyAutoBadges(next);
      return next;
    });
  }, []);

  const completeAcademy = useCallback((id: string, xp = 25) => {
    if (!id) return;
    setProgress((prev) => {
      const already = prev.completedAcademyIds.includes(id);
      const streak = withUpdatedStreak(prev);
      const next: LearnerProgress = {
        ...prev,
        ...streak,
        xp: already ? prev.xp : prev.xp + Math.max(0, Math.round(xp)),
        completedAcademyIds: already
          ? prev.completedAcademyIds
          : [...prev.completedAcademyIds, id],
      };
      next.badges = applyAutoBadges(next);
      return next;
    });
  }, []);

  const completeProject = useCallback(
    (tierOrKey: string, slugOrXp?: string | number, maybeXp?: number) => {
      let projectKey = tierOrKey;
      let xp = 60;
      if (typeof slugOrXp === "string") {
        projectKey = `${tierOrKey}/${slugOrXp}`;
        if (typeof maybeXp === "number") xp = maybeXp;
      } else if (typeof slugOrXp === "number") {
        xp = slugOrXp;
      }
      if (!projectKey) return;

      setProgress((prev) => {
        const already = prev.completedProjects.includes(projectKey);
        const streak = withUpdatedStreak(prev);
        const next: LearnerProgress = {
          ...prev,
          ...streak,
          xp: already ? prev.xp : prev.xp + Math.max(0, Math.round(xp)),
          completedProjects: already
            ? prev.completedProjects
            : [...prev.completedProjects, projectKey],
        };
        next.badges = applyAutoBadges(next);
        return next;
      });
    },
    []
  );

  const masterTest = useCallback((tier: TierId, xp = 120) => {
    setProgress((prev) => {
      const already = prev.masteredTests.includes(tier);
      const streak = withUpdatedStreak(prev);
      const next: LearnerProgress = {
        ...prev,
        ...streak,
        xp: already ? prev.xp : prev.xp + Math.max(0, Math.round(xp)),
        masteredTests: already
          ? prev.masteredTests
          : [...prev.masteredTests, tier],
      };
      next.badges = applyAutoBadges(next);
      return next;
    });
  }, []);

  const completeChallenge = useCallback((id: string, xp = 40) => {
    if (!id) return;
    setProgress((prev) => {
      const already = prev.completedChallenges.includes(id);
      const streak = withUpdatedStreak(prev);
      const next: LearnerProgress = {
        ...prev,
        ...streak,
        xp: already ? prev.xp : prev.xp + Math.max(0, Math.round(xp)),
        completedChallenges: already
          ? prev.completedChallenges
          : [...prev.completedChallenges, id],
      };
      next.badges = applyAutoBadges(next);
      return next;
    });
  }, []);

  const saveSketch = useCallback((input: SaveSketchInput): SavedSketch => {
    const id =
      input.id && input.id.trim().length > 0
        ? input.id
        : `sketch-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    const saved: SavedSketch = {
      id,
      title: input.title.trim() || "Untitled Sketch",
      updatedAt: new Date().toISOString(),
      code: input.code,
      diagram: input.diagram,
    };
    setProgress((prev) => {
      const exists = prev.savedSketches.some((s) => s.id === id);
      const savedSketches = exists
        ? prev.savedSketches.map((s) => (s.id === id ? saved : s))
        : [saved, ...prev.savedSketches];
      return { ...prev, savedSketches };
    });
    return saved;
  }, []);

  const deleteSketch = useCallback((id: string) => {
    setProgress((prev) => ({
      ...prev,
      savedSketches: prev.savedSketches.filter((s) => s.id !== id),
    }));
  }, []);

  const toggleTheme = useCallback(() => {
    setProgress((prev) => ({
      ...prev,
      theme: prev.theme === "dark" ? "light" : "dark",
    }));
  }, []);

  const setCustomGeminiKey = useCallback((key: string) => {
    const trimmed = key.trim();
    setProgress((prev) => ({
      ...prev,
      customGeminiKey: trimmed.length > 0 ? trimmed : undefined,
    }));
  }, []);

  const resetProgress = useCallback(() => {
    setProgress((prev) => ({
      ...DEFAULT_PROGRESS,
      theme: prev.theme,
    }));
  }, []);

  const exportProgressJson = useCallback(() => {
    return JSON.stringify(progress, null, 2);
  }, [progress]);

  const importProgressJson = useCallback(
    (json: string): { ok: boolean; error?: string } => {
      try {
        const parsed = JSON.parse(json);
        if (!parsed || typeof parsed !== "object") {
          return { ok: false, error: "Invalid JSON object." };
        }
        setProgress(sanitizeProgress(parsed));
        return { ok: true };
      } catch (err) {
        return {
          ok: false,
          error: err instanceof Error ? err.message : "Failed to parse JSON.",
        };
      }
    },
    []
  );

  const { currentRank, nextRank } = useMemo(() => {
    let idx = 0;
    for (let i = 0; i < PROGRESS_RANKS.length; i++) {
      if (progress.xp >= PROGRESS_RANKS[i].minXp) {
        idx = i;
      }
    }
    return {
      currentRank: PROGRESS_RANKS[idx],
      nextRank:
        idx < PROGRESS_RANKS.length - 1 ? PROGRESS_RANKS[idx + 1] : null,
    };
  }, [progress.xp]);

  const value = useMemo<ProgressContextValue>(
    () => ({
      progress,
      hydrated,
      currentRank,
      nextRank,
      awardXp,
      completeAcademy,
      completeProject,
      masterTest,
      completeChallenge,
      saveSketch,
      deleteSketch,
      toggleTheme,
      setCustomGeminiKey,
      resetProgress,
      exportProgressJson,
      importProgressJson,
    }),
    [
      progress,
      hydrated,
      currentRank,
      nextRank,
      awardXp,
      completeAcademy,
      completeProject,
      masterTest,
      completeChallenge,
      saveSketch,
      deleteSketch,
      toggleTheme,
      setCustomGeminiKey,
      resetProgress,
      exportProgressJson,
      importProgressJson,
    ]
  );

  return (
    <ProgressContext.Provider value={value}>
      {children}
    </ProgressContext.Provider>
  );
}

export function useProgress(): ProgressContextValue {
  const ctx = useContext(ProgressContext);
  if (!ctx) {
    throw new Error("useProgress must be used within a ProgressProvider");
  }
  return ctx;
}
