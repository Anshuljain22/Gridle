"use client";

import { useState, type ReactNode } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Showdown } from "./Showdown";
import { Career } from "./Career";
import { WindTunnel } from "./WindTunnel";

interface Session {
  id: string;
  n: string;
  title: string;
  blurb: string;
  live: boolean;
  node?: ReactNode;
}

const SESSIONS: Session[] = [
  {
    id: "showdown",
    n: "01",
    title: "Driver Showdown",
    blurb: "Two drivers, one question. One wrong call and you’re in the barriers.",
    live: true,
    node: <Showdown />,
  },
  {
    id: "career",
    n: "02",
    title: "Career Timeline",
    blurb: "Rebuild a driver’s career, team by team, in the right order.",
    live: true,
    node: <Career />,
  },
  {
    id: "wind",
    n: "03",
    title: "Wind Tunnel",
    blurb: "Dial in the wings. Watch the air bend. Trade downforce for top speed.",
    live: true,
    node: <WindTunnel />,
  },
  {
    id: "apex",
    n: "04",
    title: "Apex Sleuth",
    blurb: "Name the Grand Prix from a single corner silhouette.",
    live: false,
  },
  {
    id: "radio",
    n: "05",
    title: "Team Radio Quiz",
    blurb: "Which driver, which race? Name it from the radio message.",
    live: false,
  },
];

function Garage({ s }: { s: Session }) {
  return (
    <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
      <div>
        <p className="font-mono text-[11px] uppercase tracking-[0.25em] text-pop">In scrutineering</p>
        <p className="mt-2 max-w-[34ch] font-serif text-3xl italic leading-tight">{s.blurb}</p>
      </div>
      <div className="w-full max-w-md">
        <div className="mb-2 flex justify-between font-mono text-[10px] uppercase tracking-[0.22em] text-white/50">
          <span>Build progress</span>
          <span>Pit lane opens soon</span>
        </div>
        <div className="relative h-3 overflow-hidden bg-white/10">
          <motion.div
            className="kerb absolute inset-y-0 left-0"
            initial={{ width: "0%" }}
            whileInView={{ width: s.id === "apex" ? "68%" : "41%" }}
            viewport={{ once: true }}
            transition={{ duration: 1.4, ease: [0.2, 0.7, 0.2, 1] }}
          />
        </div>
      </div>
    </div>
  );
}

export function Sessions() {
  const [open, setOpen] = useState<string | null>("wind");

  return (
    <section
      id="sessions"
      className="dotgrid relative z-10 -mt-[4vw] bg-paper pb-[calc(4vw+5rem)] pt-[calc(4vw+6rem)] text-[#0e0e0e] [clip-path:polygon(0_4vw,100%_0,100%_100%,0_100%)]"
    >
      <div className="mx-auto max-w-[1280px] px-5 md:px-10">
        <p className="font-mono text-[11px] uppercase tracking-[0.3em] text-[#0e0e0e]/60">03 — Side sessions</p>
        <h2
          className="mt-4 max-w-[12ch] text-[clamp(3.4rem,11vw,10rem)] font-black uppercase leading-[0.84] tracking-tighter"
          style={{ fontVariationSettings: '"wdth" 76' }}
        >
          Beyond{" "}
          <span className="font-serif font-normal normal-case italic tracking-normal text-livery" style={{ fontVariationSettings: "normal" }}>
            the
          </span>{" "}
          grid.
        </h2>
        <p className="mt-6 max-w-[46ch] text-lg leading-snug text-[#0e0e0e]/70">
          Warm-up laps for when the daily is done. Pick a session — each one opens right here in the pit lane.
        </p>

        <div className="mt-16 border-b-2 border-[#0e0e0e]">
          {SESSIONS.map((s) => {
            const isOpen = open === s.id;
            return (
              <div key={s.id} className="border-t-2 border-[#0e0e0e]">
                <button
                  onClick={() => setOpen(isOpen ? null : s.id)}
                  aria-expanded={isOpen}
                  className={`group relative flex w-full items-center gap-4 overflow-hidden py-5 text-left before:absolute before:inset-0 before:origin-left before:bg-livery before:transition-transform before:duration-500 before:ease-[cubic-bezier(.7,0,.2,1)] md:gap-8 md:py-7 ${
                    isOpen ? "before:scale-x-100" : "before:scale-x-0 hover:before:scale-x-100"
                  }`}
                >
                  <span
                    className={`relative z-10 w-8 shrink-0 pl-1 font-mono text-xs transition-colors md:pl-3 ${isOpen ? "text-ink" : "group-hover:text-ink"}`}
                  >
                    {s.n}
                  </span>
                  <span
                    className={`relative z-10 text-[clamp(2.3rem,7.4vw,6.6rem)] font-black uppercase leading-[0.92] tracking-tighter transition-[font-variation-settings,color,transform] duration-500 ${
                      isOpen
                        ? "text-ink [font-variation-settings:'wdth'_112]"
                        : "[font-variation-settings:'wdth'_72] group-hover:translate-x-3 group-hover:text-ink group-hover:[font-variation-settings:'wdth'_112]"
                    }`}
                  >
                    {s.title}
                  </span>
                  <span
                    className={`relative z-10 ml-auto hidden max-w-[22ch] text-sm leading-snug transition-colors xl:block ${
                      isOpen ? "text-ink" : "text-[#0e0e0e]/60 group-hover:text-ink"
                    }`}
                  >
                    {s.blurb}
                  </span>
                  <span
                    className={`skew-tag relative z-10 ml-auto shrink-0 px-3 py-1.5 font-mono text-[10px] font-bold uppercase tracking-[0.18em] xl:ml-0 ${
                      s.live ? "bg-black text-pop" : "bg-[#0e0e0e]/10 text-[#0e0e0e]/60"
                    }`}
                  >
                    {s.live ? "● Live" : "Garage"}
                  </span>
                  <span
                    className={`relative z-10 mr-1 flex h-10 w-10 shrink-0 items-center justify-center rounded-full border-2 text-2xl leading-none transition-all duration-500 md:mr-3 ${
                      isOpen
                        ? "rotate-45 border-ink text-ink"
                        : "border-[#0e0e0e] group-hover:rotate-90 group-hover:border-ink group-hover:text-ink"
                    }`}
                    aria-hidden
                  >
                    +
                  </span>
                </button>

                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.6, ease: [0.2, 0.7, 0.2, 1] }}
                      className="overflow-hidden"
                    >
                      <div className="bg-tarmac px-5 py-10 text-white md:px-10 md:py-14">
                        {s.node ?? <Garage s={s} />}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
