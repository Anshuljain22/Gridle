"use client";

import { useEffect, useSyncExternalStore } from "react";
import { dayIndex } from "./game";

export interface Stats {
  played: number;
  won: number;
  streak: number;
  best: number;
  dist: number[]; // lap on which the win happened (index 0 = lap 1)
  lastWinDay: number;
  bestReaction: number | null;
  showdownBest: number;
}

const KEY = "gridle:stats:v1";

const fresh = (): Stats => ({
  played: 0,
  won: 0,
  streak: 0,
  best: 0,
  dist: [0, 0, 0, 0, 0, 0, 0],
  lastWinDay: -1,
  bestReaction: null,
  showdownBest: 0,
});

function load(): Stats {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) return { ...fresh(), ...(JSON.parse(raw) as Partial<Stats>) };
  } catch {
    /* ignore */
  }
  return fresh();
}

let cache: Stats = fresh();
let hydrated = false;
const listeners = new Set<() => void>();

export function updateStats(fn: (s: Stats) => Stats) {
  cache = fn(cache);
  try {
    localStorage.setItem(KEY, JSON.stringify(cache));
  } catch {
    /* ignore */
  }
  listeners.forEach((l) => l());
}

export function useStats(): Stats {
  useEffect(() => {
    if (!hydrated) {
      hydrated = true;
      const stored = load();
      cache = stored;
      listeners.forEach((l) => l());
    }
  }, []);
  return useSyncExternalStore(
    (cb) => {
      listeners.add(cb);
      return () => listeners.delete(cb);
    },
    () => cache,
    () => cache,
  );
}

export function effectiveStreak(s: Stats) {
  return s.lastWinDay >= dayIndex() - 1 ? s.streak : 0;
}

export function recordDaily(won: boolean, lap: number) {
  const today = dayIndex();
  updateStats((s) => {
    const next: Stats = { ...s, dist: [...s.dist], played: s.played + 1 };
    if (won) {
      next.won += 1;
      next.dist[Math.min(lap, 7) - 1] += 1;
      if (s.lastWinDay === today) {
        /* already counted today */
      } else if (s.lastWinDay === today - 1) {
        next.streak = s.streak + 1;
      } else {
        next.streak = 1;
      }
      next.lastWinDay = today;
      next.best = Math.max(next.best, next.streak);
    } else if (s.lastWinDay !== today) {
      next.streak = 0;
    }
    return next;
  });
}

export function resetStats() {
  updateStats(() => fresh());
}

export function recordReaction(ms: number) {
  updateStats((s) => ({
    ...s,
    bestReaction: s.bestReaction === null ? ms : Math.min(s.bestReaction, ms),
  }));
}

export function recordShowdown(streak: number) {
  updateStats((s) => ({ ...s, showdownBest: Math.max(s.showdownBest, streak) }));
}
