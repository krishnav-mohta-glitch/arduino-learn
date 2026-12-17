"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Cpu,
  Flame,
  Menu,
  Moon,
  Sun,
  User,
  X,
  Zap,
  Compass,
  BookOpen,
  Play,
  Layers,
  Grid,
  Trophy,
} from "lucide-react";
import { useProgress } from "@/lib/progress/store";

interface NavItem {
  href: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}

const NAV_ITEMS: NavItem[] = [
  { href: "/start-here", label: "Start Here", icon: Compass },
  { href: "/learn", label: "Academy", icon: BookOpen },
  { href: "/playground", label: "Playground", icon: Play },
  { href: "/tracks", label: "Tracks", icon: Layers },
  { href: "/components", label: "Components", icon: Grid },
  { href: "/challenges", label: "Challenges", icon: Trophy },
];

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { progress, currentRank, nextRank, toggleTheme } = useProgress();
  const [mobileOpen, setMobileOpen] = useState(false);

  const isActive = (href: string) =>
    pathname === href || (href !== "/" && pathname?.startsWith(`${href}/`));

  const rankProgressPct = nextRank
    ? Math.min(
        100,
        Math.max(
          0,
          Math.round(
            ((progress.xp - currentRank.minXp) /
              Math.max(1, nextRank.minXp - currentRank.minXp)) *
              100
          )
        )
      )
    : 100;

  return (
    <div
      className="min-h-screen flex flex-col"
      style={{
        backgroundColor: "var(--bg-page)",
        color: "var(--text-primary)",
      }}
    >
      {/* Top Navigation Bar */}
      <header
        className="sticky top-0 z-40 border-b backdrop-blur-md"
        style={{
          backgroundColor: "color-mix(in srgb, var(--bg-surface) 90%, transparent)",
          borderColor: "var(--border-subtle)",
        }}
      >
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-3 px-4 sm:px-6">
          {/* Brand */}
          <Link
            href="/"
            className="flex items-center gap-2.5 font-bold tracking-tight shrink-0"
            onClick={() => setMobileOpen(false)}
          >
            <span
              className="flex h-9 w-9 items-center justify-center rounded-xl text-white shadow-sm"
              style={{ backgroundColor: "var(--accent-teal)" }}
            >
              <Cpu className="h-5 w-5" />
            </span>
            <span className="text-lg">
              Arduino<span style={{ color: "var(--accent-teal)" }}>Learn</span>
            </span>
          </Link>

          {/* Desktop Nav Links */}
          <nav
            aria-label="Primary"
            className="hidden lg:flex items-center gap-1"
          >
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const active = isActive(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                    active
                      ? "bg-[#00979d]/12 text-[#00979d] dark:bg-[#14b8a6]/15 dark:text-[#14b8a6]"
                      : "hover:bg-black/5 dark:hover:bg-white/5"
                  }`}
                  style={
                    active ? undefined : { color: "var(--text-muted)" }
                  }
                >
                  <Icon className="h-4 w-4" />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </nav>

          {/* Right HUD + Controls */}
          <div className="flex items-center gap-2">
            {/* XP / Streak / Rank HUD */}
            <div
              className="hidden sm:flex items-center gap-3 rounded-xl border px-3 py-1.5 text-xs"
              style={{
                backgroundColor: "var(--bg-elevated)",
                borderColor: "var(--border-subtle)",
              }}
              title={
                nextRank
                  ? `${currentRank.name} • ${progress.xp} / ${nextRank.minXp} XP to ${nextRank.name}`
                  : `${currentRank.name} (Max Rank) • ${progress.xp} XP`
              }
            >
              <div className="flex items-center gap-1 font-semibold">
                <span aria-hidden="true">{currentRank.badge}</span>
                <span>{currentRank.name}</span>
              </div>

              <div className="h-3.5 w-px bg-current opacity-20" />

              <div className="flex items-center gap-1 font-semibold text-[#00979d] dark:text-[#14b8a6]">
                <Zap className="h-3.5 w-3.5" />
                <span>{progress.xp} XP</span>
              </div>

              <div className="hidden md:flex items-center gap-1.5">
                <div className="h-1.5 w-14 overflow-hidden rounded-full bg-black/10 dark:bg-white/10">
                  <div
                    className="h-full rounded-full transition-all duration-300"
                    style={{
                      width: `${rankProgressPct}%`,
                      backgroundColor: currentRank.color,
                    }}
                  />
                </div>
              </div>

              <div className="h-3.5 w-px bg-current opacity-20" />

              <div className="flex items-center gap-1 font-semibold text-amber-500">
                <Flame className="h-3.5 w-3.5" />
                <span>{progress.streakDays}d</span>
              </div>
            </div>

            {/* Theme Toggle */}
            <button
              type="button"
              onClick={toggleTheme}
              aria-label={
                progress.theme === "dark"
                  ? "Switch to light mode"
                  : "Switch to dark mode"
              }
              className="flex h-9 w-9 items-center justify-center rounded-lg border transition-colors hover:bg-black/5 dark:hover:bg-white/5"
              style={{
                backgroundColor: "var(--bg-surface)",
                borderColor: "var(--border-subtle)",
              }}
            >
              {progress.theme === "dark" ? (
                <Sun className="h-4 w-4 text-amber-400" />
              ) : (
                <Moon className="h-4 w-4 text-slate-600" />
              )}
            </button>

            {/* Profile / Settings */}
            <Link
              href="/profile"
              aria-label="Profile and Settings"
              className={`flex h-9 items-center gap-1.5 rounded-lg border px-2.5 text-sm font-medium transition-colors ${
                isActive("/profile")
                  ? "border-[#00979d] text-[#00979d] dark:border-[#14b8a6] dark:text-[#14b8a6]"
                  : "hover:bg-black/5 dark:hover:bg-white/5"
              }`}
              style={{
                backgroundColor: "var(--bg-surface)",
                borderColor: isActive("/profile")
                  ? undefined
                  : "var(--border-subtle)",
              }}
            >
              <User className="h-4 w-4" />
              <span className="hidden md:inline">Profile</span>
            </Link>

            {/* Mobile Menu Button */}
            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-label={mobileOpen ? "Close menu" : "Open menu"}
              aria-expanded={mobileOpen}
              className="flex lg:hidden h-9 w-9 items-center justify-center rounded-lg border"
              style={{
                backgroundColor: "var(--bg-surface)",
                borderColor: "var(--border-subtle)",
              }}
            >
              {mobileOpen ? (
                <X className="h-5 w-5" />
              ) : (
                <Menu className="h-5 w-5" />
              )}
            </button>
          </div>
        </div>

        {/* Mobile Drawer */}
        {mobileOpen && (
          <div
            className="lg:hidden border-t px-4 py-3 space-y-2"
            style={{
              backgroundColor: "var(--bg-surface)",
              borderColor: "var(--border-subtle)",
            }}
          >
            {/* Mobile HUD */}
            <div
              className="flex sm:hidden items-center justify-between rounded-xl border px-3 py-2 text-xs"
              style={{
                backgroundColor: "var(--bg-elevated)",
                borderColor: "var(--border-subtle)",
              }}
            >
              <span className="font-semibold">
                {currentRank.badge} {currentRank.name}
              </span>
              <span className="font-semibold text-[#00979d] dark:text-[#14b8a6]">
                {progress.xp} XP
              </span>
              <span className="font-semibold text-amber-500">
                🔥 {progress.streakDays}d streak
              </span>
            </div>

            <nav aria-label="Mobile" className="grid grid-cols-2 gap-1.5">
              {NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                const active = isActive(item.href);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setMobileOpen(false)}
                    className={`flex items-center gap-2 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${
                      active
                        ? "bg-[#00979d]/12 text-[#00979d] dark:bg-[#14b8a6]/15 dark:text-[#14b8a6]"
                        : "hover:bg-black/5 dark:hover:bg-white/5"
                    }`}
                    style={
                      active ? undefined : { color: "var(--text-muted)" }
                    }
                  >
                    <Icon className="h-4 w-4" />
                    <span>{item.label}</span>
                  </Link>
                );
              })}
            </nav>
          </div>
        )}
      </header>

      {/* Main Content */}
      <main className="flex-1">{children}</main>

      {/* Footer */}
      <footer
        className="border-t py-6 text-sm"
        style={{
          backgroundColor: "var(--bg-surface)",
          borderColor: "var(--border-subtle)",
          color: "var(--text-muted)",
        }}
      >
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-3 px-4 sm:flex-row sm:px-6">
          <div className="flex items-center gap-2">
            <Cpu className="h-4 w-4" style={{ color: "var(--accent-teal)" }} />
            <span>
              <strong style={{ color: "var(--text-primary)" }}>
                ArduinoLearn
              </strong>{" "}
              — Interactive Circuits &amp; C++ from Zero to Master
            </span>
          </div>
          <div className="flex flex-wrap items-center gap-4 text-xs">
            <Link href="/start-here" className="hover:underline">
              Start Here
            </Link>
            <Link href="/learn" className="hover:underline">
              Academy
            </Link>
            <Link href="/playground" className="hover:underline">
              Playground
            </Link>
            <Link href="/tracks" className="hover:underline">
              6-Tier Tracks
            </Link>
            <Link href="/profile" className="hover:underline">
              Settings &amp; Backup
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
