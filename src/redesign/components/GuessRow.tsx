"use client";

import { motion } from "motion/react";
import type { CellResult, Column, Entity } from "../lib/types";
import { pad } from "../lib/game";

const stateClass = {
  hit: "bg-go text-black",
  near: "bg-amber text-black",
  miss: "bg-[#1e1e24] text-white/85",
} as const;

export function GuessRow({
  lap,
  entity,
  cols,
  results,
  isTarget,
}: {
  lap: number;
  entity: Entity;
  cols: Column[];
  results: CellResult[];
  isTarget: boolean;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: [0.2, 0.7, 0.2, 1] }}
      className="py-4"
    >
      <div className="mb-2.5 flex flex-wrap items-baseline gap-x-4 gap-y-1">
        <span className="font-mono text-xs tracking-[0.2em] text-white/35">L{pad(lap)}</span>
        <span
          className={`text-3xl font-black uppercase leading-none tracking-tight md:text-[2.6rem] ${
            isTarget ? "text-go" : "text-white"
          }`}
          style={{ fontVariationSettings: '"wdth" 86' }}
        >
          {entity.name}
        </span>
        <span className="font-mono text-[11px] uppercase tracking-[0.18em] text-white/35">
          {entity.code} · {entity.sub}
        </span>
      </div>
      <div className="grid grid-cols-3 gap-1.5 md:flex md:gap-0" style={{ perspective: 800 }}>
        {cols.map((col, i) => {
          const r = results[i];
          return (
            <motion.div
              key={col.key}
              initial={{ rotateX: -90, opacity: 0 }}
              animate={{ rotateX: 0, opacity: 1 }}
              transition={{ delay: 0.15 + i * 0.14, duration: 0.5, ease: [0.2, 0.8, 0.2, 1] }}
              style={{ transformOrigin: "50% 100%" }}
              className={`skew-cell flex min-h-[68px] flex-col justify-between py-2 pl-4 pr-5 md:-ml-[10px] md:flex-1 md:first:ml-0 ${stateClass[r.state]}`}
            >
              <span className="font-mono text-[9px] uppercase tracking-[0.2em] opacity-60">{col.label}</span>
              <span className="flex items-end justify-between gap-1">
                <span
                  className={
                    col.kind === "num"
                      ? "text-[1.6rem] font-black leading-none tabular-nums tracking-tight"
                      : "break-words text-[0.95rem] font-extrabold uppercase leading-[1.05] tracking-tight"
                  }
                >
                  {r.value}
                </span>
                {r.dir && <span className="pb-0.5 text-base leading-none">{r.dir === "up" ? "▲" : "▼"}</span>}
              </span>
            </motion.div>
          );
        })}
      </div>
    </motion.div>
  );
}

export function GhostRow({ lap }: { lap: number }) {
  return (
    <div className="flex items-center gap-4 border-b border-dashed border-white/10 py-4 font-mono text-xs uppercase tracking-[0.2em] text-white/20">
      <span>L{pad(lap)}</span>
      <span className="h-px flex-1 bg-gradient-to-r from-white/10 to-transparent" />
      <span>awaiting telemetry</span>
    </div>
  );
}
