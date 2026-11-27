"use client";

import { useEffect, useRef, useState } from "react";
import { drivers } from "../data/drivers";
import type { Entity } from "../lib/types";
import { shuffled } from "../lib/game";
import { recordShowdown, useStats } from "../lib/store";

type StatKey = "wins" | "titles" | "born" | "debut";

const STATS: Record<StatKey, { q: string; better: "high" | "low"; label: string }> = {
  wins: { q: "Who has more Grand Prix wins?", better: "high", label: "wins" },
  titles: { q: "Who has more world titles?", better: "high", label: "titles" },
  born: { q: "Who was born first?", better: "low", label: "born" },
  debut: { q: "Who debuted first?", better: "low", label: "debut" },
};

interface Round {
  a: Entity;
  b: Entity;
  stat: StatKey;
}

function makeRound(): Round {
  const keys = Object.keys(STATS) as StatKey[];
  for (let n = 0; n < 60; n++) {
    const stat = keys[Math.floor(Math.random() * keys.length)];
    const [a, b] = shuffled(drivers.entities);
    if (a.attrs[stat] !== b.attrs[stat]) return { a, b, stat };
  }
  return { a: drivers.entities[0], b: drivers.entities[1], stat: "wins" };
}

function winnerOf(r: Round): "a" | "b" {
  const av = r.a.attrs[r.stat] as number;
  const bv = r.b.attrs[r.stat] as number;
  return (STATS[r.stat].better === "high" ? av > bv : av < bv) ? "a" : "b";
}

function useCountUp(to: number, active: boolean, ms = 850) {
  const [v, setV] = useState(0);
  useEffect(() => {
    if (!active) {
      setV(0);
      return;
    }
    const from = to > 1000 ? 1900 : 0;
    const t0 = performance.now();
    let raf = 0;
    const tick = (t: number) => {
      const p = Math.min(1, (t - t0) / ms);
      setV(Math.round(from + (to - from) * (1 - Math.pow(1 - p, 3))));
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [to, active, ms]);
  return v;
}

function Side({
  side,
  e,
  stat,
  revealed,
  winner,
  onPick,
}: {
  side: "a" | "b";
  e: Entity;
  stat: StatKey;
  revealed: boolean;
  winner: boolean;
  onPick: () => void;
}) {
  const value = e.attrs[stat] as number;
  const shown = useCountUp(value, revealed);
  const parts = e.name.split(" ");
  const first = parts[0];
  const last = parts.slice(1).join(" ");
  const isA = side === "a";
  return (
    <button
      onClick={onPick}
      disabled={revealed}
      aria-label={`Pick ${e.name}`}
      className={`group absolute inset-0 transition-[filter,opacity] duration-500 ${isA ? "split-a bg-livery text-ink" : "split-b bg-[#17171c] text-white"} ${
        revealed && !winner ? "opacity-60 saturate-50" : ""
      }`}
    >
      <div
        className={`absolute flex w-full flex-col justify-between p-5 md:inset-y-0 md:h-auto md:w-[41%] md:p-10 ${
          isA
            ? "left-0 top-0 h-[41%] items-start text-left"
            : "bottom-0 right-0 h-[41%] items-end text-right"
        }`}
      >
        <span className="font-mono text-[11px] uppercase tracking-[0.2em] opacity-60">
          {e.code} · {e.sub}
        </span>
        <span className="block transition-transform duration-500 group-enabled:group-hover:scale-[1.04]" style={{ transformOrigin: isA ? "left center" : "right center" }}>
          <span className="block font-serif text-2xl italic leading-none md:text-3xl">{first}</span>
          <span
            className="block text-[clamp(2.1rem,5.2vw,4.6rem)] font-black uppercase leading-[0.86] tracking-tighter"
            style={{ fontVariationSettings: '"wdth" 78' }}
          >
            {last}
          </span>
        </span>
        <span className="flex flex-col" style={{ alignItems: isA ? "flex-start" : "flex-end" }}>
          {revealed ? (
            <>
              <span
                className="text-[clamp(3rem,7.5vw,6.5rem)] font-black leading-[0.8] tabular-nums tracking-tighter"
                style={{ fontVariationSettings: '"wdth" 90' }}
              >
                {shown}
              </span>
              <span className="mt-2 flex items-center gap-2 font-mono text-[11px] font-bold uppercase tracking-[0.2em]">
                {STATS[stat].label}
                {winner && (
                  <span className={`skew-tag px-2.5 py-1 ${isA ? "bg-black text-pop" : "bg-go text-black"}`}>✓ winner</span>
                )}
              </span>
            </>
          ) : (
            <>
              <span className="text-[clamp(3rem,7.5vw,6.5rem)] font-black leading-[0.8] opacity-25">?</span>
              <span className="mt-2 font-mono text-[11px] uppercase tracking-[0.2em] opacity-60">tap to pick</span>
            </>
          )}
        </span>
      </div>
    </button>
  );
}

export function Showdown() {
  const [round, setRound] = useState<Round>(makeRound);
  const [picked, setPicked] = useState<"a" | "b" | null>(null);
  const [streak, setStreak] = useState(0);
  const [over, setOver] = useState(false);
  const timer = useRef<number | null>(null);
  const best = useStats().showdownBest;

  useEffect(() => () => void (timer.current && clearTimeout(timer.current)), []);

  const pick = (s: "a" | "b") => {
    if (picked || over) return;
    setPicked(s);
    if (winnerOf(round) === s) {
      const ns = streak + 1;
      setStreak(ns);
      recordShowdown(ns);
      timer.current = window.setTimeout(() => {
        setRound(makeRound());
        setPicked(null);
      }, 1900);
    } else {
      setOver(true);
    }
  };

  const restart = () => {
    setRound(makeRound());
    setPicked(null);
    setStreak(0);
    setOver(false);
  };

  const w = winnerOf(round);

  return (
    <div>
      <div className="mb-5 flex flex-wrap items-end justify-between gap-4">
        <h4
          className="text-[clamp(1.6rem,3.6vw,2.8rem)] font-black uppercase leading-none tracking-tight"
          style={{ fontVariationSettings: '"wdth" 90' }}
        >
          {STATS[round.stat].q}
        </h4>
        <div className="flex gap-6 font-mono text-[11px] uppercase tracking-[0.2em]">
          <span>
            Streak <b className="ml-1 text-2xl tabular-nums text-pop">{streak}</b>
          </span>
          <span className="opacity-60">
            Best <b className="ml-1 text-2xl tabular-nums">{Math.max(best, streak)}</b>
          </span>
        </div>
      </div>

      <div className="relative h-[620px] overflow-hidden bg-black md:h-[460px]">
        <Side side="a" e={round.a} stat={round.stat} revealed={!!picked} winner={w === "a"} onPick={() => pick("a")} />
        <Side side="b" e={round.b} stat={round.stat} revealed={!!picked} winner={w === "b"} onPick={() => pick("b")} />
        <div className="pointer-events-none absolute left-1/2 top-1/2 z-10 -translate-x-1/2 -translate-y-1/2 -rotate-6 bg-pop px-4 py-2 text-2xl font-black italic tracking-tight text-black shadow-xl">
          VS
        </div>
      </div>

      <div className="mt-4 flex min-h-[44px] flex-wrap items-center justify-between gap-3 font-mono text-[11px] uppercase tracking-[0.2em]">
        {over ? (
          <>
            <span className="text-[#ff6a5e]">Wrong call — final streak {streak}</span>
            <button onClick={restart} className="skew-tag bg-pop px-5 py-3 font-bold text-black transition-transform hover:translate-x-0.5">
              Restart ↻
            </button>
          </>
        ) : picked ? (
          <span className="text-go">Correct — next matchup incoming…</span>
        ) : (
          <span className="opacity-60">Pick a side. One wrong call and you’re in the barriers.</span>
        )}
      </div>
    </div>
  );
}
