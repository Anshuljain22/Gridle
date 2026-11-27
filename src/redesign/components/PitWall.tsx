"use client";

import { useEffect, useRef, useState } from "react";
import { MAX_LAPS, pad } from "../lib/game";

const GLYPHS = "▒░#%&*+=<>/\\01";

function Decrypt({ text }: { text: string }) {
  const [out, setOut] = useState(text);
  useEffect(() => {
    let f = 0;
    const total = 24;
    const id = setInterval(() => {
      f++;
      const reveal = Math.floor((text.length * f) / total);
      setOut(
        text
          .split("")
          .map((c, i) => (c === " " || i < reveal ? c : GLYPHS[Math.floor(Math.random() * GLYPHS.length)]))
          .join(""),
      );
      if (f >= total) {
        clearInterval(id);
        setOut(text);
      }
    }, 34);
    return () => clearInterval(id);
  }, [text]);
  return <>{out}</>;
}

const RADIO = {
  start: [
    "Radio check. Loud and clear. Go find it.",
    "Stay out, stay out. Tyres are in the window.",
    "Plan A. Just you, me, and the data.",
  ],
  hot: [
    "Purple sector! Keep it flat, keep it flat.",
    "That's a strong lap. We're getting close.",
    "Gap is closing — it's coming to you.",
  ],
  cold: [
    "Okay, that was off the pace. Let it go.",
    "Copy. Different line next lap, please.",
    "Negative delta everywhere. Think again.",
  ],
  late: [
    "Last laps. No mistakes now.",
    "Fuel is critical. Make this one count.",
    "Box, box… no — stay out. It's all on you.",
  ],
  done: ["Great job today. Debrief in ten.", "Stop the car. Stop the car. We'll talk later."],
};

function pick<T>(a: T[]) {
  return a[Math.floor(Math.random() * a.length)];
}

export function PitWall({
  hints,
  laps,
  finished,
  lastHits,
}: {
  hints: string[];
  laps: number;
  finished: boolean;
  lastHits: number | null;
}) {
  const [line, setLine] = useState("");
  const [full, setFull] = useState("");
  const [talking, setTalking] = useState(false);
  const timer = useRef<number | null>(null);

  useEffect(() => () => void (timer.current && clearInterval(timer.current)), []);

  const transmit = () => {
    let src: string[];
    if (finished) src = RADIO.done;
    else if (lastHits === null) src = RADIO.start;
    else if (laps >= 5 && Math.random() > 0.5) src = RADIO.late;
    else if (lastHits >= 3) src = RADIO.hot;
    else if (lastHits <= 1) src = RADIO.cold;
    else src = RADIO.start;
    const msg = pick(src);
    if (timer.current) clearInterval(timer.current);
    setFull(msg);
    setLine("");
    setTalking(true);
    let i = 0;
    timer.current = window.setInterval(() => {
      i++;
      setLine(msg.slice(0, i));
      if (i >= msg.length) {
        if (timer.current) clearInterval(timer.current);
        window.setTimeout(() => setTalking(false), 500);
      }
    }, 28);
  };

  return (
    <aside className="lg:sticky lg:top-24">
      <div className="flex items-center justify-between border-b border-white/15 pb-3 font-mono text-[11px] uppercase tracking-[0.22em] text-white/50">
        <span>Pit wall · Sector intel</span>
        <span className="text-pop">
          {pad(Math.min(laps, MAX_LAPS))}/{pad(MAX_LAPS)}
        </span>
      </div>

      <ol className="mt-2">
        {hints.map((h, i) => {
          const open = laps >= i + 1 || finished;
          return (
            <li key={i} className="flex gap-4 border-b border-white/[0.07] py-3.5">
              <span
                className={`w-7 shrink-0 font-mono text-xs font-bold ${open ? "text-pop" : "text-white/25"}`}
              >
                S{i + 1}
              </span>
              {open ? (
                <p className="font-mono text-[13px] leading-snug text-white/90">
                  <Decrypt text={h} />
                </p>
              ) : (
                <p className="flex-1 font-mono text-[13px] leading-snug text-white/25">
                  <span className="tracking-[0.3em]">▒▒▒▒▒▒▒▒▒▒</span>
                  <span className="ml-2 text-[10px] uppercase tracking-[0.18em]">after lap {i + 1}</span>
                </p>
              )}
            </li>
          );
        })}
      </ol>

      <div className="mt-6">
        <button
          onClick={transmit}
          className="group flex w-full items-center gap-4 text-left"
          aria-label="Open pit-to-car radio"
        >
          <span className="relative flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-pop text-black transition-transform group-hover:scale-105 group-active:scale-95">
            {talking && <span className="absolute inset-0 animate-[pulse-ring_1.1s_ease-out_infinite] rounded-full bg-pop" />}
            <svg viewBox="0 0 24 24" className="relative h-5 w-5" fill="currentColor">
              <path d="M12 14a3 3 0 0 0 3-3V5a3 3 0 1 0-6 0v6a3 3 0 0 0 3 3Zm5-3a5 5 0 0 1-10 0H5a7 7 0 0 0 6 6.92V21h2v-3.08A7 7 0 0 0 19 11h-2Z" />
            </svg>
          </span>
          <span className="flex-1">
            <span className="block font-mono text-[11px] uppercase tracking-[0.2em] text-white/50">Pit-to-car radio</span>
            <span className="flex h-7 items-center gap-[3px]">
              {Array.from({ length: 26 }).map((_, i) => (
                <span
                  key={i}
                  className="h-full w-[3px] origin-center rounded-full bg-pop"
                  style={{
                    transform: talking ? undefined : "scaleY(0.18)",
                    animation: talking ? `wave ${0.5 + (i % 5) * 0.12}s ease-in-out ${i * 0.04}s infinite` : undefined,
                    opacity: talking ? 1 : 0.4,
                  }}
                />
              ))}
            </span>
          </span>
        </button>
        <p className="mt-3 min-h-[3.2rem] font-serif text-[1.35rem] italic leading-tight text-white/90" aria-live="polite">
          {line ? `“${line}${line.length < full.length ? "▌" : ""}${line.length >= full.length ? "”" : ""}` : <span className="text-white/30">Tap to open the radio…</span>}
        </p>
      </div>
    </aside>
  );
}
