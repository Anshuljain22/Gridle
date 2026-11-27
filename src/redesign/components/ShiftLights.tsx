"use client";

import { MAX_LAPS } from "../lib/game";

const COLORS = ["#19e68c", "#ff3355", "#b266ff"];
const ledColor = (i: number) => COLORS[Math.floor(i / 5)];

export function ShiftLights({ used, state }: { used: number; state: "playing" | "won" | "lost" }) {
  const lit = Math.round((used / MAX_LAPS) * 15);
  const rpm = Math.round((lit / 15) * 100);
  return (
    <div className="w-full">
      <div className="grid gap-[clamp(4px,1vw,12px)]" style={{ gridTemplateColumns: "repeat(15, minmax(0, 1fr))" }}>
        {Array.from({ length: 15 }).map((_, i) => {
          const on = i < lit;
          let color = ledColor(i);
          let anim: string | undefined;
          let opacity = on ? 1 : 0.14;
          if (state === "won") {
            color = COLORS[0];
            opacity = 1;
            anim = `ledflash 0.56s steps(1) ${i % 2 ? "0.28s" : "0s"} infinite`;
          } else if (state === "lost") {
            color = i % 2 ? "#ff3355" : "#ffb703";
            opacity = 1;
            anim = `ledflash 0.8s steps(1) ${i % 2 ? "0.4s" : "0s"} infinite`;
          } else if (used === 0) {
            anim = `sweep 2.6s ease-in-out ${i * 0.1}s infinite`;
          }
          return (
            <span
              key={i}
              className="aspect-square rounded-full transition-all duration-300"
              style={{
                background: `radial-gradient(circle at 35% 30%, #fff9, ${color} 40%, ${color})`,
                opacity,
                animation: anim,
                boxShadow: on || state !== "playing" ? `0 0 18px 3px ${color}aa` : "none",
                transitionDelay: on ? `${i * 25}ms` : "0ms",
              }}
            />
          );
        })}
      </div>
      <div className="mt-3 flex justify-between font-mono text-[10px] uppercase tracking-[0.22em] text-white/40">
        <span>RPM {String(rpm).padStart(3, "0")}%</span>
        <span>
          {state === "won" ? "P1 · pole position" : state === "lost" ? "DNF · session over" : `${MAX_LAPS - used} laps in the tank`}
        </span>
      </div>
    </div>
  );
}
