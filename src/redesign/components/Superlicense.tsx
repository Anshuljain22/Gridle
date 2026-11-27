"use client";

import { motion } from "motion/react";
import { effectiveStreak, resetStats, useStats } from "../lib/store";
import { MAX_LAPS } from "../lib/game";

function Big({ label, value, unit }: { label: string; value: string | number; unit?: string }) {
  return (
    <div className="border-t-2 border-current/40 pt-4">
      <div className="font-mono text-[11px] uppercase tracking-[0.24em] opacity-70">{label}</div>
      <div className="mt-2 flex items-baseline gap-2">
        <span
          className="text-[clamp(3.4rem,8vw,7rem)] font-black leading-[0.82] tabular-nums tracking-tighter"
          style={{ fontVariationSettings: '"wdth" 84' }}
        >
          {value}
        </span>
        {unit && <span className="font-mono text-sm font-bold opacity-70">{unit}</span>}
      </div>
    </div>
  );
}

export function Superlicense() {
  const s = useStats();
  const streak = effectiveStreak(s);
  const rate = s.played ? Math.round((s.won / s.played) * 100) : 0;
  const max = Math.max(1, ...s.dist);

  const trophies = [
    { n: "First blood", d: "Win a daily", ok: s.won >= 1 },
    { n: "One-lap wonder", d: "Win on lap 1", ok: s.dist[0] > 0 },
    { n: "Hat-trick", d: "3-day streak", ok: s.best >= 3 },
    { n: "Iron week", d: "7-day streak", ok: s.best >= 7 },
    { n: "Lights-out legend", d: "React under 250ms", ok: !!s.bestReaction && s.bestReaction < 250 },
    { n: "Showdown ace", d: "5 in a row", ok: s.showdownBest >= 5 },
  ];

  return (
    <section
      id="license"
      className="grain relative z-20 -mt-[4vw] bg-livery pb-28 pt-[calc(4vw+6rem)] text-ink transition-colors duration-500 [clip-path:polygon(0_0,100%_4vw,100%_100%,0_100%)]"
    >
      <div className="relative mx-auto max-w-[1280px] px-5 md:px-10">
        <p className="font-mono text-[11px] uppercase tracking-[0.3em] opacity-80">04 — Superlicense</p>
        <h2
          className="mt-4 text-[clamp(3rem,10.5vw,9.5rem)] font-black uppercase leading-[0.84] tracking-tighter"
          style={{ fontVariationSettings: '"wdth" 80', textShadow: "0.03em 0.03em 0 rgb(0 0 0 / .2)" }}
        >
          Your race
          <br />
          <span className="font-serif font-normal normal-case italic tracking-normal" style={{ fontVariationSettings: "normal" }}>
            record.
          </span>
        </h2>

        <div className="mt-16 grid gap-x-10 gap-y-12 sm:grid-cols-2 lg:grid-cols-4">
          <Big label="Current streak" value={String(streak).padStart(2, "0")} unit="days" />
          <Big label="Sessions" value={String(s.played).padStart(2, "0")} />
          <Big label="Win rate" value={rate} unit="%" />
          <Big label="Best reaction" value={s.bestReaction ?? "—"} unit={s.bestReaction ? "ms" : undefined} />
        </div>

        <div className="mt-24 grid gap-16 lg:grid-cols-[1.1fr_1fr]">
          <div>
            <h3 className="font-mono text-[11px] uppercase tracking-[0.26em] opacity-80">Winning lap distribution</h3>
            <div className="mt-6 space-y-2.5">
              {s.dist.slice(0, MAX_LAPS).map((n, i) => (
                <div key={i} className="flex items-center gap-4">
                  <span className="w-8 font-mono text-xs font-bold">L{i + 1}</span>
                  <div className="relative h-9 flex-1">
                    <div className="absolute inset-0 skew-cell bg-black/15" />
                    <motion.div
                      className="skew-cell absolute inset-y-0 left-0 flex items-center justify-end bg-black pr-4 font-mono text-sm font-bold text-pop"
                      initial={{ width: 0 }}
                      whileInView={{ width: `${Math.max(n ? 9 : 0, (n / max) * 100)}%` }}
                      viewport={{ once: true }}
                      transition={{ duration: 0.9, delay: i * 0.07, ease: [0.2, 0.7, 0.2, 1] }}
                    >
                      {n > 0 ? n : ""}
                    </motion.div>
                  </div>
                </div>
              ))}
            </div>
            {s.won === 0 && (
              <p className="mt-6 font-serif text-2xl italic opacity-90">No laps on the board yet — go set a time.</p>
            )}
          </div>

          <div>
            <h3 className="font-mono text-[11px] uppercase tracking-[0.26em] opacity-80">Trophy room</h3>
            <div className="mt-6 flex flex-wrap gap-2.5">
              {trophies.map((t) => (
                <div
                  key={t.n}
                  className={`skew-tag px-5 py-3 transition-all ${
                    t.ok ? "bg-black text-pop" : "bg-black/10 text-current opacity-70"
                  }`}
                  title={t.d}
                >
                  <div className="text-lg font-black uppercase leading-none tracking-tight" style={{ fontVariationSettings: '"wdth" 92' }}>
                    {t.ok ? "★ " : "☆ "}
                    {t.n}
                  </div>
                  <div className="mt-1 font-mono text-[10px] uppercase tracking-[0.18em] opacity-70">{t.d}</div>
                </div>
              ))}
            </div>
            <p className="mt-8 font-mono text-[11px] uppercase leading-relaxed tracking-[0.18em] opacity-75">
              Records are stored in this browser only.
              <br />
              <button
                onClick={() => {
                  if (window.confirm("Wipe your superlicense stats? This can’t be undone.")) resetStats();
                }}
                className="mt-2 underline underline-offset-4 transition-opacity hover:opacity-70"
              >
                Wipe the data
              </button>
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
