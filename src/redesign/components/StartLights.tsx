"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { recordReaction, useStats } from "../lib/store";

type Phase = "arming" | "hold" | "go" | "done" | "jump" | "slow";

function rate(ms: number) {
  if (ms < 190) return "Superhuman. Check for a cheat code.";
  if (ms < 230) return "Pole-sitter reflexes.";
  if (ms < 300) return "Front-row launch.";
  if (ms < 400) return "Solid midfield getaway.";
  return "Bogged down. Pit-lane start.";
}

/** The five-light gantry. It doubles as a reaction-time test. */
export function StartLights() {
  const [lit, setLit] = useState(0);
  const [phase, setPhase] = useState<Phase>("arming");
  const [time, setTime] = useState<number | null>(null);
  const t0 = useRef(0);
  const timers = useRef<number[]>([]);
  const stats = useStats();

  const clear = () => {
    timers.current.forEach((t) => window.clearTimeout(t));
    timers.current = [];
  };

  const run = useCallback(() => {
    clear();
    setLit(0);
    setTime(null);
    setPhase("arming");
    for (let i = 1; i <= 5; i++) {
      timers.current.push(window.setTimeout(() => setLit(i), 600 + i * 620));
    }
    const allOn = 600 + 5 * 620;
    timers.current.push(window.setTimeout(() => setPhase("hold"), allOn));
    timers.current.push(
      window.setTimeout(
        () => {
          setLit(0);
          setPhase("go");
          t0.current = performance.now();
        },
        allOn + 500 + Math.random() * 2200,
      ),
    );
  }, []);

  useEffect(() => {
    run();
    return clear;
  }, [run]);

  const press = () => {
    if (phase === "go") {
      const ms = Math.round(performance.now() - t0.current);
      setTime(ms);
      if (ms > 2500) {
        setPhase("slow");
      } else {
        setPhase("done");
        recordReaction(ms);
      }
    } else if (phase === "arming" || phase === "hold") {
      clear();
      setPhase("jump");
    } else {
      run();
    }
  };

  const caption: Record<Phase, string> = {
    arming: "Lights are coming on…",
    hold: "Hold your nerve…",
    go: "GO! GO! GO!",
    done: `${time} ms`,
    jump: "Jump start",
    slow: "Asleep at the wheel",
  };

  return (
    <div className="flex w-full max-w-[420px] flex-col items-stretch gap-3">
      <button
        onClick={press}
        aria-label="Start lights. Press the moment they go out."
        className="group relative -rotate-2 rounded-[22px] bg-black p-2.5 shadow-[0_24px_60px_-18px_rgba(0,0,0,0.65)] outline-none transition-transform duration-300 hover:rotate-0 focus-visible:ring-4 focus-visible:ring-white/70"
      >
        {/* cables */}
        <span className="absolute -top-10 left-8 h-10 w-[3px] bg-black/70" />
        <span className="absolute -top-10 right-8 h-10 w-[3px] bg-black/70" />
        <div className="flex gap-2">
          {[1, 2, 3, 4, 5].map((i) => {
            const on = lit >= i;
            return (
              <div key={i} className="flex flex-1 flex-col gap-2 rounded-2xl bg-[#101012] p-2">
                {[0, 1].map((r) => (
                  <span
                    key={r}
                    className="aspect-square w-full rounded-full transition-[background,box-shadow] duration-75"
                    style={{
                      background: on ? "radial-gradient(circle at 35% 30%, #ff9a8a, #ff1a1a 45%, #b00000)" : "#2a0a0a",
                      boxShadow: on
                        ? "0 0 26px 6px rgba(255,30,30,.75), inset 0 0 8px rgba(255,255,255,.35)"
                        : "inset 0 3px 6px rgba(0,0,0,.8)",
                    }}
                  />
                ))}
              </div>
            );
          })}
        </div>
        <AnimatePresence>
          {phase === "go" && (
            <motion.span
              initial={{ scale: 0.6, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 flex items-center justify-center rounded-[22px] bg-[#19e68c] text-5xl font-black uppercase tracking-tighter text-black"
              style={{ fontVariationSettings: '"wdth" 100' }}
            >
              GO!
            </motion.span>
          )}
        </AnimatePresence>
      </button>

      <div className="flex items-end justify-between gap-4 pl-1 font-mono text-[11px] uppercase tracking-[0.16em]">
        <div>
          <div className="opacity-60">
            {phase === "done" ? rate(time ?? 999) : phase === "jump" ? "+5s penalty. Tap to retry." : phase === "slow" ? "Tap to retry." : "Tap the gantry when they go out"}
          </div>
          <div
            className={`mt-1 text-2xl font-black normal-case tracking-tight ${phase === "go" ? "animate-pulse" : ""}`}
            style={{ fontVariationSettings: '"wdth" 100' }}
          >
            {caption[phase]}
          </div>
        </div>
        <div className="shrink-0 text-right">
          <div className="opacity-60">Personal best</div>
          <div className="text-lg font-bold tabular-nums">{stats.bestReaction ? `${stats.bestReaction}ms` : "—"}</div>
        </div>
      </div>
    </div>
  );
}
