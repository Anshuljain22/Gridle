"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { motion } from "motion/react";

export interface Livery {
  id: string;
  name: string;
  tag: string;
  bg: string;
  ink: string;
  pop: string;
}

export const liveries: Livery[] = [
  { id: "ferrari", name: "Scuderia Ferrari", tag: "Rosso Corsa", bg: "#e10600", ink: "#fff3e0", pop: "#ffd800" },
  { id: "mclaren", name: "McLaren", tag: "Papaya", bg: "#ff8000", ink: "#101010", pop: "#ff8000" },
  { id: "mercedes", name: "Mercedes-AMG", tag: "Silver & Teal", bg: "#00d2be", ink: "#06100f", pop: "#00d2be" },
  { id: "redbull", name: "Red Bull Racing", tag: "Midnight Navy", bg: "#14224d", ink: "#f4efe3", pop: "#ffc906" },
  { id: "aston", name: "Aston Martin", tag: "British Racing Green", bg: "#04483e", ink: "#e9f6dd", pop: "#cedc00" },
  { id: "williams", name: "Williams", tag: "Heritage Blue", bg: "#0a46d6", ink: "#ffffff", pop: "#5cc8ff" },
];

interface Ctx {
  livery: Livery;
  setLivery: (id: string, x: number, y: number) => void;
}

const LiveryCtx = createContext<Ctx>({ livery: liveries[0], setLivery: () => {} });
export const useLivery = () => useContext(LiveryCtx);

function applyVars(l: Livery) {
  const r = document.documentElement.style;
  r.setProperty("--bg", l.bg);
  r.setProperty("--ink", l.ink);
  r.setProperty("--pop", l.pop);
  document.querySelector('meta[name="theme-color"]')?.setAttribute("content", l.bg);
}

export function LiveryProvider({ children }: { children: ReactNode }) {
  const [id, setId] = useState("ferrari");
  const [wipe, setWipe] = useState<{ x: number; y: number; to: Livery; key: number } | null>(null);

  useEffect(() => {
    try {
      const saved = localStorage.getItem("gridle:livery");
      if (saved && liveries.some((l) => l.id === saved)) {
        setId(saved);
      }
    } catch {
      /* ignore */
    }
  }, []);

  const livery = useMemo(() => liveries.find((l) => l.id === id) ?? liveries[0], [id]);

  useEffect(() => {
    applyVars(livery);
    try {
      localStorage.setItem("gridle:livery", livery.id);
    } catch {
      /* ignore */
    }
  }, [livery]);

  const setLivery = useCallback(
    (next: string, x: number, y: number) => {
      if (next === id || wipe) return;
      const to = liveries.find((l) => l.id === next);
      if (to) setWipe({ x, y, to, key: Date.now() });
    },
    [id, wipe],
  );

  return (
    <LiveryCtx.Provider value={{ livery, setLivery }}>
      {children}
      {wipe && (
        <motion.div
          key={wipe.key}
          className="pointer-events-none fixed inset-0 z-[100]"
          style={{ background: wipe.to.bg }}
          initial={{ clipPath: `circle(0px at ${wipe.x}px ${wipe.y}px)` }}
          animate={{ clipPath: `circle(160vmax at ${wipe.x}px ${wipe.y}px)` }}
          transition={{ duration: 0.75, ease: [0.7, 0, 0.2, 1] }}
          onAnimationComplete={() => {
            setId(wipe.to.id);
            requestAnimationFrame(() => requestAnimationFrame(() => setWipe(null)));
          }}
        >
          <div
            className="absolute inset-0 flex items-center justify-center"
            style={{ color: wipe.to.ink }}
          >
            <span
              className="text-[14vw] font-black uppercase leading-none tracking-tighter opacity-90"
              style={{ fontVariationSettings: '"wdth" 75' }}
            >
              {wipe.to.name.split(" ")[0]}
            </span>
          </div>
        </motion.div>
      )}
    </LiveryCtx.Provider>
  );
}
