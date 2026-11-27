"use client";

import { useRef, type ReactNode } from "react";
import {
  motion,
  useAnimationFrame,
  useMotionValue,
  useScroll,
  useSpring,
  useTransform,
  useVelocity,
} from "motion/react";

const wrap = (min: number, max: number, v: number) => {
  const r = max - min;
  return ((((v - min) % r) + r) % r) + min;
};

/** A marquee that speeds up — and reverses — with your scroll velocity. */
export function VelocityMarquee({
  items,
  speed = -3,
  className = "",
  repeat = 4,
}: {
  items: ReactNode[];
  speed?: number;
  className?: string;
  repeat?: number;
}) {
  const baseX = useMotionValue(0);
  const { scrollY } = useScroll();
  const velocity = useVelocity(scrollY);
  const smooth = useSpring(velocity, { damping: 50, stiffness: 400 });
  const factor = useTransform(smooth, [0, 1000], [0, 5], { clamp: false });
  const x = useTransform(baseX, (v) => `${wrap(-50, 0, v)}%`);
  const dir = useRef(1);

  useAnimationFrame((_, delta) => {
    let move = dir.current * speed * (delta / 1000);
    const f = factor.get();
    if (f < 0) dir.current = -1;
    else if (f > 0) dir.current = 1;
    move += dir.current * move * f;
    baseX.set(baseX.get() + move);
  });

  const half = (k: number) => (
    <div key={k} className="flex shrink-0 items-center" aria-hidden={k === 1}>
      {Array.from({ length: repeat }).flatMap((_, r) =>
        items.map((it, i) => (
          <span key={`${r}-${i}`} className="flex shrink-0 items-center">
            {it}
          </span>
        )),
      )}
    </div>
  );

  return (
    <div className={`overflow-hidden whitespace-nowrap ${className}`}>
      <motion.div style={{ x }} className="flex w-max items-center">
        {half(0)}
        {half(1)}
      </motion.div>
    </div>
  );
}
