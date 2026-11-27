"use client";

import { VelocityMarquee } from "./VelocityMarquee";

export function Footer() {
  const words = ["See you on the grid", "Lights out", "Box box", "Gridle"];
  return (
    <footer className="relative z-10 bg-tarmac pt-16 text-white">
      <VelocityMarquee
        speed={-1.6}
        repeat={3}
        items={words.map((w, i) => (
          <span key={i} className="flex items-center">
            <span
              className="stroke-text px-6 text-[clamp(3.5rem,11vw,10rem)] font-black uppercase leading-none tracking-tighter"
              style={{ fontVariationSettings: '"wdth" 100' }}
            >
              {w}
            </span>
            <span className="h-4 w-4 rotate-45 bg-pop" />
          </span>
        ))}
      />
      <div className="kerb mt-16 h-3" />
      <div className="mx-auto flex max-w-[1280px] flex-col gap-6 px-5 py-10 font-mono text-[11px] uppercase leading-relaxed tracking-[0.18em] text-white/50 md:flex-row md:items-end md:justify-between md:px-10">
        <p className="max-w-[60ch]">
          Gridle is an unofficial fan-made motorsport tribute. Not affiliated with Formula 1, the FIA or any team. Stats are
          approximate career snapshots through the 2024 season.
        </p>
        <p className="shrink-0">
          Original concept{" "}
          <a
            href="https://github.com/Anshuljain22/Gridle"
            target="_blank"
            rel="noreferrer"
            className="text-pop underline underline-offset-4 hover:text-white"
          >
            Anshuljain22/Gridle ↗
          </a>
        </p>
      </div>
    </footer>
  );
}
