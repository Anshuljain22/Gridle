"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { careers, teamColors, type Stint } from "../data/careers";
import { shuffled } from "../lib/game";
import { readableInk } from "../lib/color";

const LIVES = 3;

function Chip({ s, onClick, wrong, placed }: { s: Stint; onClick?: () => void; wrong?: boolean; placed?: boolean }) {
  const bg = teamColors[s.team] ?? "#888";
  return (
    <motion.button
      layout
      layoutId={`chip-${s.team}`}
      onClick={onClick}
      disabled={!onClick}
      transition={{ type: "spring", stiffness: 420, damping: 34 }}
      className={`skew-flag flex flex-col items-start justify-center py-3 pl-5 pr-9 text-left ${
        onClick ? "cursor-pointer transition-[filter] hover:brightness-110" : ""
      } ${wrong ? "animate-shake" : ""}`}
      style={{ background: bg, color: readableInk(bg) }}
    >
      <span className="text-lg font-black uppercase leading-none tracking-tight" style={{ fontVariationSettings: '"wdth" 90' }}>
        {s.team}
      </span>
      {placed && <span className="mt-1 font-mono text-[11px] font-bold tracking-widest opacity-75">{s.years}</span>}
    </motion.button>
  );
}

function newPool(stints: Stint[]) {
  let p = shuffled(stints);
  let guard = 0;
  while (p.every((s, i) => s === stints[i]) && guard++ < 10) p = shuffled(stints);
  return p;
}

export function Career() {
  const [order] = useState(() => shuffled(careers.map((_, i) => i)));
  const [n, setN] = useState(0);
  const career = careers[order[n % order.length]];
  const [placed, setPlaced] = useState<Stint[]>([]);
  const [pool, setPool] = useState<Stint[]>(() => newPool(career.stints));
  const [lives, setLives] = useState(LIVES);
  const [wrongId, setWrongId] = useState<string | null>(null);
  const [solved, setSolved] = useState(0);
  const timer = useRef<number | null>(null);

  useEffect(() => () => void (timer.current && clearTimeout(timer.current)), []);

  const done = placed.length === career.stints.length;
  const dead = lives <= 0;

  const choose = (s: Stint) => {
    if (done || dead) return;
    const expected = career.stints[placed.length];
    if (s.team === expected.team) {
      setPlaced((p) => [...p, s]);
      setPool((p) => p.filter((x) => x.team !== s.team));
      if (placed.length + 1 === career.stints.length) setSolved((v) => v + 1);
    } else {
      const nl = lives - 1;
      setLives(nl);
      setWrongId(s.team);
      if (timer.current) clearTimeout(timer.current);
      timer.current = window.setTimeout(() => setWrongId(null), 500);
      if (nl <= 0) {
        // reveal the truth
        window.setTimeout(() => {
          setPlaced(career.stints);
          setPool([]);
        }, 650);
      }
    }
  };

  const next = () => {
    const nn = n + 1;
    const c = careers[order[nn % order.length]];
    setN(nn);
    setPlaced([]);
    setPool(newPool(c.stints));
    setLives(LIVES);
    setWrongId(null);
  };

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-5">
        <div>
          <p className="font-mono text-[11px] uppercase tracking-[0.22em] opacity-60">Whose career is this? · {career.nat}</p>
          <h4
            className="mt-1 text-[clamp(2.2rem,5.4vw,4.6rem)] font-black uppercase leading-[0.9] tracking-tighter"
            style={{ fontVariationSettings: '"wdth" 82' }}
          >
            {career.driver}
          </h4>
          <p className="mt-2 font-serif text-xl italic opacity-80">Tap the teams in the order they raced for them — first seat first.</p>
        </div>
        <div className="flex items-center gap-6 font-mono text-[11px] uppercase tracking-[0.2em]">
          <span className="flex items-center gap-1.5">
            Tyres
            {Array.from({ length: LIVES }).map((_, i) => (
              <span
                key={i}
                className="h-5 w-5 rounded-full border-[5px] transition-all duration-300"
                style={{
                  borderColor: i < lives ? "var(--pop)" : "rgba(255,255,255,.18)",
                  background: i < lives ? "#000" : "transparent",
                }}
              />
            ))}
          </span>
          <span>
            Solved <b className="ml-1 text-2xl tabular-nums text-pop">{solved}</b>
          </span>
        </div>
      </div>

      {/* timeline */}
      <div className="relative mt-10">
        <div className="absolute left-0 right-0 top-[22px] hidden h-[3px] bg-white/15 md:block" />
        <motion.div
          className="absolute left-0 top-[22px] hidden h-[3px] bg-pop md:block"
          animate={{ width: `${(placed.length / career.stints.length) * 100}%` }}
          transition={{ type: "spring", stiffness: 120, damping: 20 }}
        />
        <div className="timeline-grid relative" style={{ "--n": career.stints.length } as React.CSSProperties}>
          {career.stints.map((_, i) => {
            const s = placed[i];
            return (
              <div key={i} className="flex min-w-0 items-center gap-4 md:block">
                <div className="flex items-center gap-2 md:mb-3">
                  <span
                    className={`flex h-[46px] w-[46px] items-center justify-center rounded-full border-2 font-mono text-sm font-bold transition-colors ${
                      s ? "border-pop bg-pop text-black" : "border-white/25 bg-[#0e0e12] text-white/50"
                    }`}
                  >
                    {i + 1}
                  </span>
                </div>
                <div className="min-h-[68px]">
                  {s ? (
                    <Chip s={s} placed />
                  ) : (
                    <div className="skew-flag flex h-[68px] items-center bg-white/[0.06] pl-5 font-mono text-[11px] uppercase tracking-[0.2em] text-white/30">
                      seat {i + 1}
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* pool */}
      <div className="mt-10 min-h-[100px]">
        <p className="mb-3 font-mono text-[11px] uppercase tracking-[0.22em] opacity-50">Team garage</p>
        <div className="flex flex-wrap gap-3">
          <AnimatePresence>
            {pool.map((s) => (
              <Chip key={s.team} s={s} onClick={() => choose(s)} wrong={wrongId === s.team} />
            ))}
          </AnimatePresence>
        </div>
      </div>

      <div className="mt-8 flex min-h-[48px] flex-wrap items-center justify-between gap-3 font-mono text-[11px] uppercase tracking-[0.2em]">
        {done ? (
          <>
            <span className={dead ? "text-[#ff6a5e]" : "text-go"}>
              {dead ? "Out of tyres — here’s the real order." : "Perfect stint order. Chequered flag!"}
            </span>
            <button onClick={next} className="skew-tag bg-pop px-5 py-3 font-bold text-black transition-transform hover:translate-x-0.5">
              Next driver →
            </button>
          </>
        ) : (
          <span className="opacity-60">A wrong pick costs a tyre.</span>
        )}
      </div>
    </div>
  );
}
