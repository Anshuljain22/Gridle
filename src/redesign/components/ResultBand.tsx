"use client";

import { useMemo, useState } from "react";
import { motion } from "motion/react";
import type { Entity } from "../lib/types";

const CONFETTI = ["#19e68c", "#ffd800", "#ffffff", "#ff3355", "#b266ff", "#5cc8ff"];

export function ResultBand({
  won,
  target,
  laps,
  noun,
  shareText,
  daily,
  onPractice,
}: {
  won: boolean;
  target: Entity;
  laps: number;
  noun: string;
  shareText: string;
  daily: boolean;
  onPractice: () => void;
}) {
  const [copied, setCopied] = useState(false);
  const bits = useMemo(
    () =>
      Array.from({ length: 46 }).map(() => ({
        left: Math.random() * 100,
        dx: (Math.random() - 0.5) * 220,
        rot: `${Math.floor(Math.random() * 900 - 450)}deg`,
        delay: Math.random() * 0.8,
        dur: 1.6 + Math.random() * 1.6,
        c: CONFETTI[Math.floor(Math.random() * CONFETTI.length)],
        s: 6 + Math.random() * 8,
      })),
    [],
  );

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(shareText);
    } catch {
      const t = document.createElement("textarea");
      t.value = shareText;
      document.body.appendChild(t);
      t.select();
      document.execCommand("copy");
      t.remove();
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  return (
    <motion.div
      initial={{ clipPath: "inset(0 100% 0 0)" }}
      animate={{ clipPath: "inset(0 0% 0 0)" }}
      transition={{ duration: 0.8, ease: [0.7, 0, 0.2, 1] }}
      className={`relative overflow-hidden text-black ${won ? "bg-go" : "bg-[#ff3b30]"}`}
    >
      {won && (
        <div className="pointer-events-none absolute inset-0">
          {bits.map((b, i) => (
            <span
              key={i}
              className="absolute top-0 block"
              style={
                {
                  left: `${b.left}%`,
                  width: b.s,
                  height: b.s * 0.6,
                  background: b.c,
                  "--dx": `${b.dx}px`,
                  "--rot": b.rot,
                  animation: `confetti ${b.dur}s ease-in ${b.delay}s both`,
                } as React.CSSProperties
              }
            />
          ))}
        </div>
      )}
      <div className="checker absolute inset-y-0 right-0 hidden w-24 opacity-90 sm:block" style={{ ["--s" as string]: "16px" }} />
      <div className="relative px-6 py-8 pr-6 sm:pr-32 md:px-10">
        <p className="font-mono text-xs font-bold uppercase tracking-[0.3em]">
          {won ? `P1 · Pole position · ${laps} ${laps === 1 ? "lap" : "laps"}` : "DNF · Session retired"}
        </p>
        <p className="mt-2 text-sm font-semibold opacity-70">
          {won ? `You found the mystery ${noun}.` : `The mystery ${noun} was…`}
        </p>
        <h3
          className="mt-1 text-[clamp(2.6rem,7.5vw,6rem)] font-black uppercase leading-[0.9] tracking-tighter"
          style={{ fontVariationSettings: '"wdth" 80' }}
        >
          {target.name}
        </h3>
        <p className="mt-1 font-mono text-xs uppercase tracking-[0.2em] opacity-70">
          {target.code} · {target.sub}
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          <button
            onClick={copy}
            className="skew-tag bg-black px-6 py-3 font-mono text-xs font-bold uppercase tracking-[0.2em] text-white transition-transform hover:translate-x-0.5"
          >
            {copied ? "Copied ✓" : "Copy result"}
          </button>
          <button
            onClick={onPractice}
            className="skew-tag bg-white/90 px-6 py-3 font-mono text-xs font-bold uppercase tracking-[0.2em] text-black transition-transform hover:translate-x-0.5"
          >
            {daily ? "Free practice →" : "New session →"}
          </button>
        </div>
      </div>
    </motion.div>
  );
}
