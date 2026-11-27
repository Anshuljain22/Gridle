"use client";

import { useEffect, useState } from "react";
import { motion } from "motion/react";
import { StretchTitle } from "./StretchTitle";
import { StartLights } from "./StartLights";
import { VelocityMarquee } from "./VelocityMarquee";
import { msToReset, pad } from "../lib/game";

const TRACK =
  "M 160 520 C 80 470 90 330 190 290 C 270 258 300 330 380 300 C 470 265 430 130 560 110 C 690 90 760 190 720 280 C 690 345 620 350 640 420 C 660 490 800 470 860 540 C 905 595 840 640 760 640 L 280 640 C 200 640 190 560 160 520 Z";

function Countdown() {
  const [ms, setMs] = useState(msToReset());
  useEffect(() => {
    const id = setInterval(() => setMs(msToReset()), 1000);
    return () => clearInterval(id);
  }, []);
  const s = Math.floor(ms / 1000);
  return (
    <span className="tabular-nums">
      {pad(Math.floor(s / 3600))}:{pad(Math.floor((s % 3600) / 60))}:{pad(s % 60)}
    </span>
  );
}

function CircuitBackdrop() {
  return (
    <svg
      viewBox="0 0 1000 700"
      className="pointer-events-none absolute -right-[28vw] top-[6svh] z-0 w-[150vw] max-w-none text-ink md:-right-[6vw] md:w-[74vw]"
      fill="none"
      aria-hidden
    >
      <motion.path
        d={TRACK}
        stroke="#fff"
        strokeOpacity={0.2}
        strokeWidth={60}
        strokeDasharray="16 16"
        initial={{ pathLength: 0 }}
        animate={{ pathLength: 1 }}
        transition={{ duration: 2.8, ease: "easeInOut", delay: 0.2 }}
      />
      <motion.path
        d={TRACK}
        stroke="#000"
        strokeOpacity={0.24}
        strokeWidth={42}
        strokeLinejoin="round"
        initial={{ pathLength: 0 }}
        animate={{ pathLength: 1 }}
        transition={{ duration: 2.8, ease: "easeInOut", delay: 0.2 }}
      />
      <path d={TRACK} stroke="currentColor" strokeOpacity={0.5} strokeWidth={2} strokeDasharray="10 16" />
      {/* cars */}
      <g>
        <rect x={-15} y={-6} width={30} height={12} rx={5} fill="var(--pop)" />
        <rect x={-15} y={-6} width={30} height={12} rx={5} fill="none" stroke="#000" strokeOpacity={0.5} />
        <animateMotion dur="9s" repeatCount="indefinite" rotate="auto" path={TRACK} />
      </g>
      <g>
        <rect x={-15} y={-6} width={30} height={12} rx={5} fill="currentColor" />
        <animateMotion dur="9s" begin="-1.3s" repeatCount="indefinite" rotate="auto" path={TRACK} />
      </g>
      <g>
        <rect x={-15} y={-6} width={30} height={12} rx={5} fill="#000" fillOpacity={0.8} />
        <animateMotion dur="9s" begin="-2.6s" repeatCount="indefinite" rotate="auto" path={TRACK} />
      </g>
    </svg>
  );
}

const band = (words: string[], dark: boolean) =>
  words.map((w, i) => (
    <span key={i} className="flex items-center">
      <span
        className="px-5 text-[clamp(1.1rem,2.2vw,1.7rem)] font-black uppercase tracking-tight"
        style={{ fontVariationSettings: '"wdth" 112' }}
      >
        {w}
      </span>
      <span className={`h-2.5 w-2.5 rotate-45 ${dark ? "bg-pop" : "bg-black"}`} />
    </span>
  ));

export function Hero() {
  return (
    <section
      id="top"
      className="grain relative isolate flex min-h-[100svh] flex-col overflow-hidden bg-livery text-ink transition-colors duration-500"
    >
      <CircuitBackdrop />

      <div className="relative z-10 flex flex-1 flex-col justify-between gap-6 px-5 pb-48 pt-24 md:px-10 md:pb-56">
        <div className="flex items-center justify-between font-mono text-[11px] uppercase tracking-[0.2em]">
          <span className="flex items-center gap-2.5">
            <span className="relative flex h-2 w-2">
              <span className="absolute inset-0 animate-[pulse-ring_1.6s_ease-out_infinite] rounded-full bg-current" />
              <span className="relative h-2 w-2 rounded-full bg-current" />
            </span>
            Daily grid resets in <Countdown />
          </span>
          <span className="hidden opacity-70 md:inline">Unofficial F1 fan game · Free forever</span>
        </div>

        <StretchTitle />

        <div className="grid items-end gap-12 md:grid-cols-[1.2fr_1fr]">
          <div>
            <motion.p
              initial={{ y: 30, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.5, duration: 0.8, ease: [0.2, 0.7, 0.2, 1] }}
              className="max-w-[18ch] font-serif text-[clamp(2.2rem,4.8vw,4.6rem)] italic leading-[0.98] tracking-tight"
            >
              Seven laps to find the mystery driver, team or circuit.
            </motion.p>
            <motion.div
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.8, duration: 0.7 }}
              className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-4"
            >
              <a
                href="#play"
                className="skew-flag group relative inline-flex items-center gap-3 bg-black py-4 pl-7 pr-12 text-lg font-black uppercase tracking-tight text-pop transition-transform duration-300 hover:translate-x-1"
                style={{ fontVariationSettings: '"wdth" 110' }}
              >
                Take the green flag
                <span className="inline-block transition-transform duration-300 group-hover:translate-y-1">↓</span>
              </a>
              <span className="font-mono text-[11px] uppercase leading-relaxed tracking-[0.18em] opacity-75">
                3 categories · 6 liveries
                <br />
                3 side sessions · 0 sign-ups
              </span>
            </motion.div>
          </div>
          <div className="md:justify-self-end">
            <StartLights />
          </div>
        </div>
      </div>

      {/* crossing ribbons */}
      <div className="pointer-events-none absolute inset-x-0 bottom-0 z-20 h-48 overflow-hidden md:h-56">
        <div className="absolute -inset-x-16 bottom-14 -rotate-[4deg] bg-black py-2.5 text-pop shadow-[0_10px_30px_rgba(0,0,0,.35)]">
          <VelocityMarquee
            speed={-2.2}
            items={band(["Seven laps", "One mystery", "Lights out", "And away we go", "Box box", "Purple sector"], true)}
          />
        </div>
        <div className="absolute -inset-x-16 bottom-12 rotate-[3.2deg] bg-white py-2.5 text-black shadow-[0_10px_30px_rgba(0,0,0,.25)]">
          <VelocityMarquee
            speed={2.6}
            items={band(["Daily grand prix", "Free practice", "Wind tunnel", "Career timeline", "Showdown", "Superlicense"], false)}
          />
        </div>
        <div className="kerb absolute inset-x-0 bottom-0 h-3" />
      </div>
    </section>
  );
}
