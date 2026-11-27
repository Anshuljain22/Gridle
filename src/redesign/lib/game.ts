import { drivers } from "../data/drivers";
import { teams } from "../data/teams";
import { circuits } from "../data/circuits";
import type { Category, CategoryDef, CellResult, Column, Entity } from "./types";

export const CATEGORIES: Record<Category, CategoryDef> = { drivers, teams, circuits };
export const CATEGORY_ORDER: Category[] = ["drivers", "teams", "circuits"];
export const MAX_LAPS = 7;

export const dayIndex = () => Math.floor(Date.now() / 86_400_000);
/** Friendly "Day N" counter — Day 1 is 1 Jan 2025 (UTC). */
export const dailyNumber = () => dayIndex() - 20088;

export function msToReset() {
  const now = Date.now();
  return 86_400_000 - (now % 86_400_000);
}

function mulberry32(a: number) {
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function shuffled<T>(arr: T[], seed?: number): T[] {
  const rand = seed === undefined ? Math.random : mulberry32(seed);
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export function dailyTarget(cat: Category, day = dayIndex()): Entity {
  const list = CATEGORIES[cat].entities;
  const order = shuffled(
    list.map((_, i) => i),
    9001 + cat.length * 31 + cat.charCodeAt(0),
  );
  return list[order[day % list.length]];
}

export function randomTarget(cat: Category, avoid?: string): Entity {
  const list = CATEGORIES[cat].entities.filter((e) => e.id !== avoid);
  return list[Math.floor(Math.random() * list.length)];
}

export function formatValue(col: Column, v: string | number): string {
  if (typeof v === "number") {
    if (col.key === "length") return v.toFixed(3);
    return String(v);
  }
  return v;
}

export function compareCell(col: Column, guess: Entity, target: Entity): CellResult {
  const g = guess.attrs[col.key];
  const t = target.attrs[col.key];
  const value = formatValue(col, g);
  if (g === t) return { state: "hit", value };
  if (col.kind === "text" || typeof g !== "number" || typeof t !== "number") {
    return { state: "miss", value };
  }
  const diff = Math.abs(g - t);
  const threshold = Math.max(col.close ?? 0, (col.rel ?? 0) * t);
  return {
    state: diff <= threshold ? "near" : "miss",
    dir: t > g ? "up" : "down",
    value,
  };
}

export function compareEntities(cat: Category, guess: Entity, target: Entity): CellResult[] {
  return CATEGORIES[cat].columns.map((c) => compareCell(c, guess, target));
}

export function emojiRow(results: CellResult[]) {
  return results.map((r) => (r.state === "hit" ? "🟩" : r.state === "near" ? "🟧" : "⬛")).join("");
}

export function pad(n: number, w = 2) {
  return String(n).padStart(w, "0");
}

/* ───────── daily persistence ───────── */
const dailyKey = (day: number, cat: Category) => `gridle:daily:${day}:${cat}`;

export function loadDaily(cat: Category): string[] {
  try {
    const raw = localStorage.getItem(dailyKey(dayIndex(), cat));
    if (raw) return JSON.parse(raw) as string[];
  } catch {
    /* ignore */
  }
  return [];
}

export function saveDaily(cat: Category, ids: string[]) {
  try {
    localStorage.setItem(dailyKey(dayIndex(), cat), JSON.stringify(ids));
  } catch {
    /* ignore */
  }
}
