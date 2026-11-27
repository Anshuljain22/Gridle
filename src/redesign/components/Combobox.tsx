"use client";

import { useMemo, useRef, useState } from "react";
import type { CategoryDef, Entity } from "../lib/types";

const norm = (s: string) =>
  s
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();

export function Combobox({
  def,
  exclude,
  onPick,
}: {
  def: CategoryDef;
  exclude: string[];
  onPick: (e: Entity) => void;
}) {
  const [q, setQ] = useState("");
  const [open, setOpen] = useState(false);
  const [idx, setIdx] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  const results = useMemo(() => {
    const s = norm(q.trim());
    const pool = def.entities.filter((e) => !exclude.includes(e.id));
    if (!s) return [...pool].sort((a, b) => a.name.localeCompare(b.name)).slice(0, 6);
    return pool
      .map((e) => {
        const n = norm(e.name);
        const hay = `${n} ${norm(e.sub)} ${norm(e.code)}`;
        if (!hay.includes(s)) return null;
        const score = n.startsWith(s) ? 0 : n.split(" ").some((w) => w.startsWith(s)) ? 1 : 2;
        return { e, score };
      })
      .filter((x): x is { e: Entity; score: number } => !!x)
      .sort((a, b) => a.score - b.score || a.e.name.localeCompare(b.e.name))
      .slice(0, 6)
      .map((x) => x.e);
  }, [q, def, exclude]);

  const pick = (e: Entity | undefined) => {
    if (!e) return;
    onPick(e);
    setQ("");
    setIdx(0);
    inputRef.current?.focus();
  };

  return (
    <div className="relative">
      <div className="flex items-end gap-4 border-b-2 border-white/20 transition-colors focus-within:border-pop">
        <span className="mb-3 hidden font-mono text-xs uppercase tracking-[0.2em] text-pop sm:block">▸ Input</span>
        <input
          ref={inputRef}
          value={q}
          onChange={(e) => {
            setQ(e.target.value);
            setIdx(0);
            setOpen(true);
          }}
          onFocus={() => setOpen(true)}
          onBlur={() => setTimeout(() => setOpen(false), 120)}
          onKeyDown={(e) => {
            if (e.key === "ArrowDown") {
              e.preventDefault();
              setIdx((i) => Math.min(i + 1, results.length - 1));
            } else if (e.key === "ArrowUp") {
              e.preventDefault();
              setIdx((i) => Math.max(i - 1, 0));
            } else if (e.key === "Enter") {
              e.preventDefault();
              pick(results[idx]);
            } else if (e.key === "Escape") {
              setOpen(false);
            }
          }}
          placeholder={def.placeholder}
          spellCheck={false}
          autoComplete="off"
          aria-label={`Guess a ${def.noun}`}
          className="w-full min-w-0 bg-transparent pb-2 text-[clamp(1.8rem,4.6vw,3.6rem)] font-black uppercase leading-none tracking-tight text-white caret-[var(--pop)] outline-none"
          style={{ fontVariationSettings: '"wdth" 88' }}
        />
        <button
          onClick={() => pick(results[idx])}
          className="skew-tag mb-2 shrink-0 bg-pop px-5 py-3 font-mono text-xs font-bold uppercase tracking-[0.2em] text-black transition-transform hover:translate-x-0.5 active:scale-95"
        >
          Send
        </button>
      </div>

      {open && results.length > 0 && (
        <ul
          role="listbox"
          className="absolute inset-x-0 top-full z-30 mt-1 overflow-hidden bg-[#111114] shadow-[0_30px_60px_-10px_rgba(0,0,0,.8)] ring-1 ring-white/10"
        >
          {results.map((e, i) => (
            <li
              key={e.id}
              role="option"
              aria-selected={i === idx}
              onMouseDown={(ev) => {
                ev.preventDefault();
                pick(e);
              }}
              onMouseEnter={() => setIdx(i)}
              className={`flex cursor-pointer items-center gap-4 border-l-4 px-4 py-3 transition-colors ${
                i === idx ? "border-pop bg-white/[0.07]" : "border-transparent"
              }`}
            >
              <span className="w-6 font-mono text-xs text-white/35">P{i + 1}</span>
              <span className="w-11 font-mono text-xs font-bold tracking-widest text-pop">{e.code}</span>
              <span className="truncate text-lg font-extrabold uppercase tracking-tight text-white">{e.name}</span>
              <span className="ml-auto hidden truncate font-mono text-[11px] uppercase tracking-wider text-white/40 sm:block">
                {e.sub}
              </span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
