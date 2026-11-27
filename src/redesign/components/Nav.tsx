"use client";

import { motion, useScroll, useTransform } from "motion/react";
import { liveries, useLivery } from "../lib/livery";

export function LiverySwitcher() {
  const { livery, setLivery } = useLivery();
  return (
    <div className="flex items-center gap-1.5 rounded-full bg-tarmac/90 py-2 pl-3 pr-3 shadow-lg ring-1 ring-white/10 backdrop-blur-md sm:pr-4">
      {liveries.map((l) => {
        const active = l.id === livery.id;
        return (
          <button
            key={l.id}
            aria-label={`Switch to ${l.name} livery`}
            title={l.name}
            onClick={(e) => {
              const r = e.currentTarget.getBoundingClientRect();
              setLivery(l.id, r.left + r.width / 2, r.top + r.height / 2);
            }}
            className="relative h-5 w-5 rounded-full ring-1 ring-white/25 transition-transform duration-200 hover:scale-125"
            style={{ background: `linear-gradient(135deg, ${l.bg} 55%, ${l.pop} 55%)` }}
          >
            {active && (
              <motion.span
                layoutId="livery-ring"
                className="absolute -inset-[5px] rounded-full border-2 border-white"
                transition={{ type: "spring", stiffness: 500, damping: 30 }}
              />
            )}
          </button>
        );
      })}
      <span className="hidden w-[7.5rem] truncate pl-1.5 font-mono text-[10px] uppercase tracking-[0.18em] text-white/60 sm:block">
        {livery.tag}
      </span>
    </div>
  );
}

export function Nav() {
  const links = [
    ["Grid", "#top"],
    ["Cockpit", "#play"],
    ["Sessions", "#sessions"],
    ["Superlicense", "#license"],
  ];
  return (
    <>
      <div className="pointer-events-none fixed inset-x-0 top-0 z-50 flex items-center justify-between px-5 py-4 text-white mix-blend-difference md:px-10">
        <a
          href="#top"
          className="pointer-events-auto flex items-baseline gap-1 text-xl font-black uppercase tracking-tight"
          style={{ fontVariationSettings: '"wdth" 118' }}
        >
          Gridle
          <span className="inline-block h-2 w-2 rounded-full bg-white" />
        </a>
        <nav className="pointer-events-auto hidden gap-9 font-mono text-[11px] uppercase tracking-[0.22em] md:flex">
          {links.map(([l, h], i) => (
            <a key={h} href={h} className="group relative">
              <span className="opacity-50">0{i + 1}</span> {l}
              <span className="absolute -bottom-1 left-0 h-px w-0 bg-white transition-all duration-300 group-hover:w-full" />
            </a>
          ))}
        </nav>
        <div className="w-[88px] sm:w-[200px]" />
      </div>
      <div className="fixed right-4 top-3 z-[60] md:right-10">
        <LiverySwitcher />
      </div>
    </>
  );
}

const SECTORS = [
  ["S1", "#top"],
  ["S2", "#play"],
  ["S3", "#sessions"],
  ["FIN", "#license"],
];

export function ScrollRail() {
  const { scrollYProgress } = useScroll();
  const top = useTransform(scrollYProgress, [0, 1], ["0%", "100%"]);
  const pct = useTransform(scrollYProgress, (v) => `${String(Math.round(v * 100)).padStart(2, "0")}%`);
  return (
    <div className="pointer-events-none fixed right-5 top-1/2 z-40 hidden -translate-y-1/2 flex-col items-end gap-3 text-white mix-blend-difference lg:flex">
      <motion.span className="font-mono text-[10px] tracking-[0.2em]">{pct}</motion.span>
      <div className="relative h-[34vh] w-px bg-white/35">
        <motion.span
          style={{ top }}
          className="absolute -left-[5px] h-[11px] w-[11px] -translate-y-1/2 rounded-full bg-white"
        />
        {SECTORS.map(([l, h], i) => (
          <a
            key={h}
            href={h}
            className="pointer-events-auto absolute right-3 -translate-y-1/2 font-mono text-[9px] tracking-[0.2em] opacity-60 transition-opacity hover:opacity-100"
            style={{ top: `${(i / (SECTORS.length - 1)) * 100}%` }}
          >
            {l}
          </a>
        ))}
      </div>
      <span className="font-mono text-[9px] tracking-[0.3em] opacity-60 [writing-mode:vertical-rl]">LAP PROGRESS</span>
    </div>
  );
}
