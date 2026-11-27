"use client";

import { useEffect, useMemo, useRef, useState } from "react";

const GROUND = 246;
const U = 230; // free-stream speed in design units / s

type TrackKey = "monaco" | "silverstone" | "monza";
const TRACKS: Record<TrackKey, { name: string; base: number; wc: number; ws: number; note: string }> = {
  monaco: { name: "Monaco", base: 76, wc: 6, ws: 0.01, note: "Slow corners. Downforce is king." },
  silverstone: { name: "Silverstone", base: 88, wc: 4, ws: 0.05, note: "Fast sweepers. Find the balance." },
  monza: { name: "Monza", base: 81, wc: 2.2, ws: 0.11, note: "Temple of speed. Shave the drag." },
};

function evalSetup(fw: number, rw: number, rh: number, track: TrackKey) {
  const lift = (a: number, stall: number) => (a <= stall ? a / stall : 1 - (0.55 * (a - stall)) / (45 - stall));
  const fl = lift(fw, 28);
  const rl = lift(rw, 32);
  let floor = (80 - rh) / 60;
  const porpoise = rh < 30;
  if (porpoise) floor *= 0.78;
  const df = 1000 * fl + 1450 * rl + 1900 * floor;
  const drag =
    0.75 +
    0.22 * Math.pow(fw / 40, 1.6) +
    0.5 * Math.pow(rw / 45, 1.6) +
    (rw > 32 ? (0.12 * (rw - 32)) / 13 : 0) +
    0.08 * floor;
  const v = 330 * Math.pow(1.1 / drag, 1 / 3);
  const g = 2 + (df / 1000) * 0.7;
  const t = TRACKS[track];
  const lap = t.base - t.wc * Math.sqrt(g - 2) - t.ws * (v - 300);
  return { df, drag, v, g, lap, stalled: rw > 32 || fw > 28, porpoise };
}

const bestCache: Partial<Record<TrackKey, { fw: number; rw: number; rh: number; lap: number }>> = {};
function bestSetup(track: TrackKey) {
  const hit = bestCache[track];
  if (hit) return hit;
  let best = { fw: 0, rw: 0, rh: 80, lap: Infinity };
  for (let fw = 0; fw <= 40; fw += 2)
    for (let rw = 0; rw <= 45; rw += 3)
      for (let rh = 20; rh <= 80; rh += 5) {
        const lap = evalSetup(fw, rw, rh, track).lap;
        if (lap < best.lap) best = { fw, rw, rh, lap };
      }
  bestCache[track] = best;
  return best;
}

function fmtLap(s: number) {
  const m = Math.floor(s / 60);
  const rest = s - m * 60;
  return `${m}:${rest.toFixed(3).padStart(6, "0")}`;
}

interface C {
  x: number;
  y: number;
  r: number;
  w: number;
}

function geometry(rh: number) {
  const shift = ((rh - 20) / 60) * 12;
  return { shift, by: GROUND - 22 - shift };
}

function buildCircles(fw: number, rw: number, rh: number): C[] {
  const { shift, by } = geometry(rh);
  const base: C[] = [
    { x: 275, y: by - 2, r: 8, w: 0.5 },
    { x: 300, y: by - 7, r: 11, w: 0.5 },
    { x: 335, y: by - 12, r: 14, w: 0.5 },
    { x: 375, y: by - 18, r: 16, w: 0.5 },
    { x: 415, y: by - 28, r: 17, w: 0.5 },
    { x: 450, y: by - 34, r: 19, w: 0.5 },
    { x: 492, y: by - 26, r: 17, w: 0.5 },
    { x: 530, y: by - 16, r: 14, w: 0.5 },
    { x: 318, y: GROUND - 28, r: 28, w: 0.6 },
    { x: 505, y: GROUND - 31, r: 31, w: 0.6 },
  ];
  const fa = (fw * Math.PI) / 180;
  const fx = 246;
  const fy = GROUND - 9 - shift * 0.6;
  for (let d = 0; d <= 60; d += 15) base.push({ x: fx + Math.cos(fa) * d, y: fy - Math.sin(fa) * d, r: 3.6, w: 0.9 });
  const ra = (rw * Math.PI) / 180;
  const rx = 548;
  const ry = by - 64;
  for (let d = 0; d <= 48; d += 12) base.push({ x: rx + Math.cos(ra) * d, y: ry - Math.sin(ra) * d, r: 3.4, w: 0.9 });
  for (let k = 0; k < 4; k++) base.push({ x: 553, y: by - 18 - (k * (by - 18 - ry)) / 3, r: 2.4, w: 0.6 });
  const out = [...base];
  for (const c of base) out.push({ x: c.x, y: 2 * GROUND - c.y, r: c.r, w: c.w });
  return out;
}

interface Params {
  fw: number;
  rw: number;
  rh: number;
  df: number;
  drag: number;
}

function drawCar(ctx: CanvasRenderingContext2D, p: Params, t: number, bg: string, pop: string) {
  const { shift, by } = geometry(p.rh);
  // road
  ctx.fillStyle = "rgba(255,255,255,0.05)";
  ctx.fillRect(-400, GROUND, 1800, 120);
  ctx.strokeStyle = "rgba(255,255,255,0.35)";
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(-400, GROUND);
  ctx.lineTo(1400, GROUND);
  ctx.stroke();
  ctx.setLineDash([14, 18]);
  ctx.lineDashOffset = -t * 0.18;
  ctx.strokeStyle = "rgba(255,255,255,0.18)";
  ctx.beginPath();
  ctx.moveTo(-400, GROUND + 22);
  ctx.lineTo(1400, GROUND + 22);
  ctx.stroke();
  ctx.setLineDash([]);

  // body
  ctx.beginPath();
  const pts: [number, number][] = [
    [262, by + 3],
    [300, by - 6],
    [340, by - 12],
    [372, by - 18],
    [398, by - 26],
    [418, by - 42],
    [446, by - 45],
    [476, by - 37],
    [502, by - 27],
    [536, by - 21],
    [556, by - 19],
    [556, by + 7],
    [270, by + 9],
  ];
  pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
  ctx.closePath();
  ctx.fillStyle = bg;
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = "rgba(255,255,255,0.9)";
  ctx.stroke();
  // livery stripe
  ctx.beginPath();
  ctx.moveTo(330, by - 6);
  ctx.lineTo(450, by - 25);
  ctx.lineTo(540, by - 8);
  ctx.strokeStyle = "rgba(0,0,0,0.35)";
  ctx.lineWidth = 6;
  ctx.stroke();
  // halo
  ctx.beginPath();
  ctx.moveTo(398, by - 27);
  ctx.quadraticCurveTo(412, by - 50, 436, by - 46);
  ctx.strokeStyle = "#111";
  ctx.lineWidth = 3;
  ctx.stroke();

  // wheels
  const wheel = (cx: number, cy: number, r: number) => {
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.fillStyle = "#0a0a0b";
    ctx.fill();
    ctx.lineWidth = 3;
    ctx.strokeStyle = "rgba(255,255,255,0.85)";
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(cx, cy, r * 0.58, 0, Math.PI * 2);
    ctx.strokeStyle = pop;
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(-t * 0.012);
    ctx.strokeStyle = "rgba(255,255,255,0.55)";
    ctx.lineWidth = 2;
    for (let i = 0; i < 5; i++) {
      ctx.rotate((Math.PI * 2) / 5);
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(r * 0.55, 0);
      ctx.stroke();
    }
    ctx.restore();
  };
  wheel(318, GROUND - 28, 28);
  wheel(505, GROUND - 31, 31);

  // front wing
  const fa = (p.fw * Math.PI) / 180;
  const fx = 246;
  const fy = GROUND - 9 - shift * 0.6;
  ctx.lineCap = "round";
  ctx.strokeStyle = "#fff";
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(fx, fy);
  ctx.lineTo(fx + Math.cos(fa) * 62, fy - Math.sin(fa) * 62);
  ctx.stroke();
  ctx.lineWidth = 2;
  ctx.strokeStyle = "rgba(255,255,255,0.7)";
  ctx.beginPath();
  ctx.moveTo(fx + 30, fy - Math.sin(fa) * 30 + 1);
  ctx.lineTo(284, by + 4);
  ctx.stroke();

  // rear wing
  const ra = (p.rw * Math.PI) / 180;
  const rx = 548;
  const ry = by - 64;
  ctx.fillStyle = "rgba(255,255,255,0.12)";
  ctx.beginPath();
  if (typeof ctx.roundRect === "function") ctx.roundRect(rx - 4, ry - 24, 60, 40, 6);
  else ctx.rect(rx - 4, ry - 24, 60, 40);
  ctx.fill();
  ctx.strokeStyle = "#fff";
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(rx, ry);
  ctx.lineTo(rx + Math.cos(ra) * 50, ry - Math.sin(ra) * 50);
  ctx.stroke();
  ctx.strokeStyle = "rgba(255,255,255,0.8)";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(rx + 6, ry - 11);
  ctx.lineTo(rx + 6 + Math.cos(ra * 1.25) * 44, ry - 11 - Math.sin(ra * 1.25) * 44);
  ctx.stroke();
  ctx.strokeStyle = "rgba(255,255,255,0.7)";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(553, by - 18);
  ctx.lineTo(553, ry + 3);
  ctx.stroke();

  // force arrows
  const arrow = (x1: number, y1: number, x2: number, y2: number, color: string, label: string) => {
    const ang = Math.atan2(y2 - y1, x2 - x1);
    ctx.strokeStyle = color;
    ctx.fillStyle = color;
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(x2, y2);
    ctx.lineTo(x2 - Math.cos(ang - 0.45) * 11, y2 - Math.sin(ang - 0.45) * 11);
    ctx.lineTo(x2 - Math.cos(ang + 0.45) * 11, y2 - Math.sin(ang + 0.45) * 11);
    ctx.closePath();
    ctx.fill();
    ctx.font = '700 10px "JetBrains Var", monospace';
    ctx.fillText(label, x1 - 22, y1 - 8);
  };
  const dfLen = 8 + (p.df / 4500) * 70;
  arrow(446, by - 58 - dfLen, 446, by - 58, pop, "DOWNFORCE");
  const dragLen = 10 + ((p.drag - 0.75) / 0.9) * 60;
  arrow(572, by + 1, 572 + dragLen, by + 1, "#ffffff", "DRAG");
}

export function WindTunnel() {
  const [fw, setFw] = useState(14);
  const [rw, setRw] = useState(20);
  const [rh, setRh] = useState(46);
  const [track, setTrack] = useState<TrackKey>("silverstone");

  const res = evalSetup(fw, rw, rh, track);
  const best = useMemo(() => bestSetup(track), [track]);
  const gap = res.lap - best.lap;

  const wrapRef = useRef<HTMLDivElement>(null);
  const pcRef = useRef<HTMLCanvasElement>(null);
  const ccRef = useRef<HTMLCanvasElement>(null);
  const params = useRef<Params>({ fw, rw, rh, df: res.df, drag: res.drag });
  useEffect(() => {
    params.current = { fw, rw, rh, df: res.df, drag: res.drag };
  });

  useEffect(() => {
    const wrap = wrapRef.current!;
    const pc = pcRef.current!;
    const cc = ccRef.current!;
    const pctx = pc.getContext("2d")!;
    const cctx = cc.getContext("2d")!;
    const N = 620;
    const px = new Float32Array(N);
    const py = new Float32Array(N);
    let cw = 0;
    let ch = 0;
    let dpr = 1;
    let sc = 1;
    let ox = 0;
    let oy = 0;
    let xMin = -20;
    let xMax = 820;
    let yMin = 0;
    let visible = true;
    let raf = 0;
    let last = performance.now();
    let pop = "#ffd800";
    let bg = "#e10600";
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const readColors = () => {
      const cs = getComputedStyle(document.documentElement);
      pop = cs.getPropertyValue("--pop").trim() || pop;
      bg = cs.getPropertyValue("--bg").trim() || bg;
    };
    readColors();
    const colorTimer = setInterval(readColors, 400);

    const spawn = (i: number, anywhere: boolean) => {
      px[i] = anywhere ? xMin + Math.random() * (xMax - xMin) : xMin - Math.random() * 30;
      py[i] = yMin + 4 + Math.random() * (GROUND - 6 - yMin);
    };
    const layout = () => {
      const r = wrap.getBoundingClientRect();
      cw = r.width;
      ch = r.height;
      dpr = Math.min(2, window.devicePixelRatio || 1);
      for (const c of [pc, cc]) {
        c.width = Math.round(cw * dpr);
        c.height = Math.round(ch * dpr);
      }
      sc = Math.min(cw / 760, ch / 300);
      ox = cw / 2 - 400 * sc;
      oy = (ch - 300 * sc) / 2;
      xMin = -ox / sc - 20;
      xMax = (cw - ox) / sc + 20;
      yMin = -oy / sc;
      for (let i = 0; i < N; i++) spawn(i, true);
    };
    layout();
    const ro = new ResizeObserver(layout);
    ro.observe(wrap);
    const io = new IntersectionObserver(([e]) => (visible = e.isIntersecting));
    io.observe(wrap);

    const slow: number[] = [];
    const mid: number[] = [];
    const fast: number[] = [];

    const frame = (now: number) => {
      raf = requestAnimationFrame(frame);
      const dt = Math.min(0.033, (now - last) / 1000);
      last = now;
      if (!visible) return;
      const p = params.current;
      const cs = buildCircles(p.fw, p.rw, p.rh);

      slow.length = 0;
      mid.length = 0;
      fast.length = 0;
      const speed = reduce ? 0.25 : 1;
      for (let i = 0; i < N; i++) {
        let x = px[i];
        let y = py[i];
        let u = U;
        let v = 0;
        for (let k = 0; k < cs.length; k++) {
          const c = cs[k];
          let dx = x - c.x;
          let dy = y - c.y;
          let r2 = dx * dx + dy * dy;
          const R2 = c.r * c.r;
          if (r2 < R2 * 1.1) {
            const r = Math.sqrt(r2) || 1;
            x = c.x + (dx / r) * c.r * 1.12;
            y = c.y + (dy / r) * c.r * 1.12;
            dx = x - c.x;
            dy = y - c.y;
            r2 = dx * dx + dy * dy;
          }
          if (r2 > 62500) continue;
          const kk = (c.w * U * R2) / (r2 * r2);
          u -= kk * (dx * dx - dy * dy);
          v -= kk * 2 * dx * dy;
        }
        u = Math.max(U * 0.12, Math.min(U * 2.4, u));
        v = Math.max(-U * 1.6, Math.min(U * 1.6, v));
        const nx = x + u * dt * speed;
        let ny = y + v * dt * speed;
        if (ny > GROUND - 1) ny = GROUND - 1;
        const seg = u < U * 0.85 ? slow : u > U * 1.22 ? fast : mid;
        seg.push(x, y, nx, ny);
        px[i] = nx;
        py[i] = ny;
        if (nx > xMax || ny < yMin - 30) spawn(i, false);
      }

      // trails
      pctx.setTransform(1, 0, 0, 1, 0, 0);
      pctx.globalCompositeOperation = "destination-out";
      pctx.fillStyle = "rgba(0,0,0,0.13)";
      pctx.fillRect(0, 0, pc.width, pc.height);
      pctx.globalCompositeOperation = "source-over";
      pctx.setTransform(dpr * sc, 0, 0, dpr * sc, ox * dpr, oy * dpr);
      pctx.lineCap = "round";
      pctx.lineWidth = 1.7;
      const draw = (arr: number[], color: string) => {
        pctx.strokeStyle = color;
        pctx.beginPath();
        for (let i = 0; i < arr.length; i += 4) {
          pctx.moveTo(arr[i], arr[i + 1]);
          pctx.lineTo(arr[i + 2], arr[i + 3]);
        }
        pctx.stroke();
      };
      draw(slow, "rgba(110,200,255,0.8)");
      draw(mid, "rgba(255,255,255,0.55)");
      draw(fast, pop);

      // car
      cctx.setTransform(1, 0, 0, 1, 0, 0);
      cctx.clearRect(0, 0, cc.width, cc.height);
      cctx.setTransform(dpr * sc, 0, 0, dpr * sc, ox * dpr, oy * dpr);
      drawCar(cctx, p, now, bg, pop);
    };
    raf = requestAnimationFrame(frame);

    return () => {
      cancelAnimationFrame(raf);
      clearInterval(colorTimer);
      ro.disconnect();
      io.disconnect();
    };
  }, []);

  const tweenRef = useRef(0);
  const autoEngineer = () => {
    cancelAnimationFrame(tweenRef.current);
    const from = { fw, rw, rh };
    const t0 = performance.now();
    const step = (t: number) => {
      const p = Math.max(0, Math.min(1, (t - t0) / 700));
      const e = 1 - Math.pow(1 - p, 3);
      setFw(Math.round(from.fw + (best.fw - from.fw) * e));
      setRw(Math.round(from.rw + (best.rw - from.rw) * e));
      setRh(Math.round(from.rh + (best.rh - from.rh) * e));
      if (p < 1) tweenRef.current = requestAnimationFrame(step);
    };
    tweenRef.current = requestAnimationFrame(step);
  };
  useEffect(() => () => cancelAnimationFrame(tweenRef.current), []);

  const slider = (label: string, val: number, set: (n: number) => void, min: number, max: number, unit: string, hint: string) => (
    <label className="block">
      <span className="flex items-baseline justify-between font-mono text-[11px] uppercase tracking-[0.2em]">
        <span>{label}</span>
        <span className="text-xl font-bold tabular-nums text-pop">
          {val}
          <span className="ml-0.5 text-xs opacity-70">{unit}</span>
        </span>
      </span>
      <input
        type="range"
        min={min}
        max={max}
        value={val}
        onChange={(e) => set(+e.target.value)}
        className="mt-3 block w-full text-white"
        aria-label={label}
      />
      <span className="mt-2 block font-mono text-[10px] uppercase tracking-[0.18em] opacity-40">{hint}</span>
    </label>
  );

  const stat = (label: string, value: string, unit: string, tone?: string) => (
    <div>
      <div className="font-mono text-[10px] uppercase tracking-[0.22em] opacity-50">{label}</div>
      <div className="flex items-baseline gap-1.5">
        <span
          className={`text-[clamp(2rem,4.2vw,3.4rem)] font-black leading-none tabular-nums tracking-tighter ${tone ?? ""}`}
          style={{ fontVariationSettings: '"wdth" 92' }}
        >
          {value}
        </span>
        <span className="font-mono text-xs opacity-60">{unit}</span>
      </div>
    </div>
  );

  return (
    <div>
      <div ref={wrapRef} className="relative h-[clamp(240px,38vw,410px)] overflow-hidden bg-[#08080a] ring-1 ring-white/10">
        <canvas ref={pcRef} className="absolute inset-0 h-full w-full" />
        <canvas ref={ccRef} className="absolute inset-0 h-full w-full" />
        <div className="pointer-events-none absolute left-4 top-3 font-mono text-[10px] uppercase tracking-[0.22em] text-white/50">
          Air → 230 km/h · CFD-ish
        </div>
        <div className="pointer-events-none absolute right-4 top-3 flex flex-col items-end gap-1 font-mono text-[10px] font-bold uppercase tracking-[0.18em]">
          {res.stalled && <span className="bg-[#ff3b30] px-2 py-1 text-white">⚠ wing stalled — flow detached</span>}
          {res.porpoise && <span className="bg-amber px-2 py-1 text-black">⚠ porpoising — floor stalls</span>}
        </div>
      </div>

      <div className="mt-8 grid gap-10 lg:grid-cols-[1.05fr_1fr] lg:gap-16">
        <div className="space-y-7">
          {slider("Front wing angle", fw, setFw, 0, 40, "°", "More angle = more front grip, more drag")}
          {slider("Rear wing angle", rw, setRw, 0, 45, "°", "Beyond ~32° the wing stalls")}
          {slider("Ride height", rh, setRh, 20, 80, "mm", "Low = floor suction. Too low = porpoising")}
        </div>

        <div>
          <div className="grid grid-cols-2 gap-x-6 gap-y-7">
            {stat("Downforce", Math.round(res.df).toLocaleString(), "kg")}
            {stat("Top speed", Math.round(res.v).toString(), "km/h")}
            {stat("Cornering", res.g.toFixed(1), "G")}
            {stat("Drag index", res.drag.toFixed(2), "CdA")}
          </div>

          <div className="mt-8 border-t border-white/15 pt-5">
            <div className="flex flex-wrap gap-1.5">
              {(Object.keys(TRACKS) as TrackKey[]).map((k) => (
                <button
                  key={k}
                  onClick={() => setTrack(k)}
                  className={`skew-tag px-4 py-2.5 font-mono text-[11px] font-bold uppercase tracking-[0.18em] transition-colors ${
                    track === k ? "bg-pop text-black" : "bg-white/10 text-white/70 hover:bg-white/20"
                  }`}
                >
                  {TRACKS[k].name}
                </button>
              ))}
            </div>
            <p className="mt-3 font-serif text-lg italic opacity-80">{TRACKS[track].note}</p>
            <div className="mt-4 flex flex-wrap items-end justify-between gap-4">
              <div>
                <div className="font-mono text-[10px] uppercase tracking-[0.22em] opacity-50">Predicted lap</div>
                <div className="text-4xl font-black tabular-nums tracking-tight" style={{ fontVariationSettings: '"wdth" 92' }}>
                  {fmtLap(res.lap)}
                </div>
                <div className={`mt-1 font-mono text-xs font-bold ${gap < 0.06 ? "text-go" : gap < 0.6 ? "text-amber" : "text-[#ff6a5e]"}`}>
                  {gap < 0.06 ? "◆ Optimum setup — nothing left on the table" : `+${gap.toFixed(3)}s to the ideal setup`}
                </div>
              </div>
              <button
                onClick={autoEngineer}
                className="skew-tag bg-white px-5 py-3 font-mono text-[11px] font-bold uppercase tracking-[0.18em] text-black transition-transform hover:translate-x-0.5"
              >
                Ask the engineer ↯
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
