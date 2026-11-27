"use client";

import { useMemo, useState } from "react";
import { motion } from "motion/react";
import type { Category, Entity } from "../lib/types";
import {
  CATEGORIES,
  CATEGORY_ORDER,
  MAX_LAPS,
  compareEntities,
  dailyNumber,
  dailyTarget,
  emojiRow,
  loadDaily,
  pad,
  randomTarget,
  saveDaily,
} from "../lib/game";
import { recordDaily } from "../lib/store";
import { ShiftLights } from "./ShiftLights";
import { Combobox } from "./Combobox";
import { GhostRow, GuessRow } from "./GuessRow";
import { PitWall } from "./PitWall";
import { ResultBand } from "./ResultBand";

type Mode = "daily" | "practice";

function Game({
  cat,
  mode,
  onPractice,
}: {
  cat: Category;
  mode: Mode;
  onPractice: () => void;
}) {
  const def = CATEGORIES[cat];
  const target = useMemo<Entity>(() => (mode === "daily" ? dailyTarget(cat) : randomTarget(cat)), [cat, mode]);
  const [ids, setIds] = useState<string[]>(() => (mode === "daily" ? loadDaily(cat) : []));

  const guesses = ids.map((id) => def.entities.find((e) => e.id === id)).filter((e): e is Entity => !!e);
  const won = guesses.length > 0 && guesses[guesses.length - 1].id === target.id;
  const lost = !won && guesses.length >= MAX_LAPS;
  const state = won ? "won" : lost ? "lost" : "playing";
  const finished = won || lost;

  const rows = guesses.map((g) => compareEntities(cat, g, target));
  const lastHits = rows.length ? rows[rows.length - 1].filter((r) => r.state === "hit").length : null;

  const submit = (e: Entity) => {
    if (finished || ids.includes(e.id)) return;
    const next = [...ids, e.id];
    setIds(next);
    if (mode === "daily") {
      saveDaily(cat, next);
      const w = e.id === target.id;
      if (w || next.length >= MAX_LAPS) recordDaily(w, next.length);
    }
  };

  const shareText = [
    `GRIDLE · ${def.label} · ${mode === "daily" ? `Day ${dailyNumber()}` : "Free practice"} · ${won ? guesses.length : "X"}/${MAX_LAPS}`,
    ...rows.map((r) => emojiRow(r)),
    typeof window !== "undefined" ? window.location.href.split("#")[0] : "",
  ].join("\n");

  const lap = Math.min(guesses.length + (finished ? 0 : 1), MAX_LAPS);

  return (
    <div>
      {/* HUD */}
      <div className="grid items-center gap-8 md:grid-cols-[auto_1fr] md:gap-14">
        <div className="flex items-end gap-3">
          <span className="mb-3 font-mono text-[11px] uppercase tracking-[0.25em] text-white/40 [writing-mode:vertical-rl] [text-orientation:mixed] rotate-180">
            Lap
          </span>
          <motion.span
            key={lap}
            initial={{ y: 30, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            className="text-[clamp(5rem,11vw,9rem)] font-black leading-[0.8] tabular-nums tracking-tighter text-white"
            style={{ fontVariationSettings: '"wdth" 90' }}
          >
            {pad(lap)}
          </motion.span>
          <span
            className="mb-1 text-[clamp(1.6rem,3vw,2.6rem)] font-black leading-none tracking-tighter text-white/25"
            style={{ fontVariationSettings: '"wdth" 90' }}
          >
            /{pad(MAX_LAPS)}
          </span>
        </div>
        <ShiftLights used={guesses.length} state={state} />
      </div>

      <div className="mt-12 grid gap-14 lg:grid-cols-[minmax(0,1fr)_330px] lg:gap-16">
        <div>
          {finished ? (
            <ResultBand
              won={won}
              target={target}
              laps={guesses.length}
              noun={def.noun}
              shareText={shareText}
              daily={mode === "daily"}
              onPractice={onPractice}
            />
          ) : (
            <Combobox def={def} exclude={ids} onPick={submit} />
          )}

          <div className="mt-6">
            {guesses.map((g, i) => (
              <GuessRow
                key={g.id}
                lap={i + 1}
                entity={g}
                cols={def.columns}
                results={rows[i]}
                isTarget={g.id === target.id}
              />
            ))}
            {!finished &&
              Array.from({ length: MAX_LAPS - guesses.length }).map((_, i) => (
                <GhostRow key={i} lap={guesses.length + i + 1} />
              ))}
          </div>

          <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3 font-mono text-[10px] uppercase tracking-[0.2em] text-white/45">
            <span className="flex items-center gap-2">
              <i className="inline-block h-3 w-5 skew-cell bg-go" /> exact
            </span>
            <span className="flex items-center gap-2">
              <i className="inline-block h-3 w-5 skew-cell bg-amber" /> close ▲▼
            </span>
            <span className="flex items-center gap-2">
              <i className="inline-block h-3 w-5 skew-cell bg-[#2a2a31]" /> off the pace
            </span>
            <span>▲ target is higher · ▼ lower</span>
          </div>
        </div>

        <PitWall hints={def.hints(target)} laps={guesses.length} finished={finished} lastHits={lastHits} />
      </div>
    </div>
  );
}

export function Cockpit() {
  const [cat, setCat] = useState<Category>("drivers");
  const [mode, setMode] = useState<Mode>("daily");
  const [seed, setSeed] = useState(0);

  const toPractice = () => {
    setMode("practice");
    setSeed((s) => s + 1);
  };

  return (
    <section id="play" className="relative overflow-hidden bg-tarmac px-5 pb-28 pt-24 text-white md:px-10 md:pt-32">
      <div className="tarmac-lines pointer-events-none absolute inset-0 opacity-70" />
      <div className="kerb-v pointer-events-none absolute inset-y-0 left-0 w-2 md:w-3" />

      <div className="relative mx-auto max-w-[1280px]">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div>
            <p className="font-mono text-[11px] uppercase tracking-[0.3em] text-pop">02 — The cockpit</p>
            <div className="mt-4 flex flex-wrap items-baseline gap-x-7 gap-y-1">
              {CATEGORY_ORDER.map((c) => (
                <button
                  key={c}
                  onClick={() => setCat(c)}
                  data-active={cat === c}
                  className="stretch relative text-[clamp(2.8rem,9vw,7.5rem)] font-black uppercase leading-[0.95] tracking-tighter"
                  aria-pressed={cat === c}
                >
                  <span className={cat === c ? "text-white" : "stroke-text"}>{CATEGORIES[c].label}</span>
                  {cat === c && (
                    <motion.span
                      layoutId="cat-underline"
                      className="absolute -bottom-1 left-0 h-[6px] w-full bg-pop"
                      transition={{ type: "spring", stiffness: 420, damping: 34 }}
                    />
                  )}
                </button>
              ))}
            </div>
          </div>

          <div className="flex gap-1 font-mono text-[11px] uppercase tracking-[0.2em]">
            {(["daily", "practice"] as Mode[]).map((m) => (
              <button
                key={m}
                onClick={() => {
                  setMode(m);
                  if (m === "practice") setSeed((s) => s + 1);
                }}
                className={`skew-tag relative px-5 py-3 transition-colors ${
                  mode === m ? "bg-white text-black" : "bg-white/10 text-white/60 hover:bg-white/15"
                }`}
              >
                {m === "daily" ? `Daily · #${dailyNumber()}` : "Free practice"}
              </button>
            ))}
            {mode === "practice" && (
              <button
                onClick={() => setSeed((s) => s + 1)}
                className="skew-tag bg-pop px-4 py-3 font-bold text-black transition-transform hover:translate-x-0.5"
                title="New mystery"
              >
                ↻ New
              </button>
            )}
          </div>
        </div>

        <div className="mt-14">
          <Game key={`${cat}-${mode}-${seed}`} cat={cat} mode={mode} onPractice={toPractice} />
        </div>
      </div>
    </section>
  );
}
