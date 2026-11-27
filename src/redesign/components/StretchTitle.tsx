"use client";

import { useEffect, useRef } from "react";

const MIN = 64;
const MAX = 125;

/**
 * Giant title whose letters morph along the font's width axis —
 * a slow idle wave, and a swell toward the pointer.
 */
export function StretchTitle({ text = "GRIDLE" }: { text?: string }) {
  const letters = text.split("");
  const wrapRef = useRef<HTMLHeadingElement>(null);
  const refs = useRef<(HTMLSpanElement | null)[]>([]);

  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const cur = letters.map(() => 90);
    const pointer = { x: 0, y: 0, active: false, pa: 0 };
    let visible = true;
    let raf = 0;

    const onMove = (e: PointerEvent) => {
      pointer.x = e.clientX;
      pointer.y = e.clientY;
      pointer.active = e.pointerType !== "touch";
    };
    const onLeave = () => (pointer.active = false);
    window.addEventListener("pointermove", onMove, { passive: true });
    document.addEventListener("pointerleave", onLeave);

    const io = new IntersectionObserver(([en]) => (visible = en.isIntersecting));
    if (wrapRef.current) io.observe(wrapRef.current);

    const tick = (t: number) => {
      raf = requestAnimationFrame(tick);
      if (!visible || reduce) return;
      pointer.pa += ((pointer.active ? 1 : 0) - pointer.pa) * 0.06;
      const rects = refs.current.map((el) => el?.getBoundingClientRect());
      letters.forEach((_, i) => {
        const el = refs.current[i];
        const r = rects[i];
        if (!el || !r) return;
        const idle = 92 + Math.sin(t / 850 + i * 0.95) * 22;
        const cx = r.left + r.width / 2;
        const cy = r.top + r.height / 2;
        const d = Math.hypot(pointer.x - cx, (pointer.y - cy) * 0.55);
        const f = Math.exp(-(d * d) / (2 * 230 * 230));
        const hot = MIN + (MAX - MIN) * f;
        const target = idle + (hot - idle) * pointer.pa;
        cur[i] += (target - cur[i]) * 0.14;
        el.style.fontVariationSettings = `"wdth" ${cur[i].toFixed(1)}`;
      });
    };
    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      window.removeEventListener("pointermove", onMove);
      document.removeEventListener("pointerleave", onLeave);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [text]);

  return (
    <h1
      ref={wrapRef}
      aria-label={text}
      className="flex w-full select-none justify-between font-black uppercase leading-[0.78] tracking-[-0.03em] text-ink"
      style={{
        fontSize: "min(21.5vw, 44svh)",
        textShadow: "0.028em 0.028em 0 rgb(0 0 0 / 0.2)",
      }}
    >
      {letters.map((ch, i) => (
        <span
          key={i}
          aria-hidden
          ref={(el) => {
            refs.current[i] = el;
          }}
          className="inline-block"
          style={{ fontVariationSettings: '"wdth" 92' }}
        >
          {ch}
        </span>
      ))}
    </h1>
  );
}
