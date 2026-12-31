import { useEffect, useRef } from 'react';

const PATH =
  'M667 527c-227,-121 -287,-207 -303,-229 202,-102 726,-144 726,-144 -123,82 -283,216 -422,373zm-30 201c187,105 466,223 879,326l12 3c-597,477 -1355,265 -890,-329zm-89 -53c-707,977 679,1373 1489,272 -453,-86 -844,-169 -1265,-367 248,-243 445,-348 743,-504 24,-13 46,-24 47,-24 -190,-52 -993,2 -1314,174 -98,53 -29,174 32,229 22,20 91,108 269,220z';

function startOrb(canvas: HTMLCanvasElement, getThinking: () => boolean | undefined) {
  const ctx = canvas.getContext('2d');
  if (!ctx) return () => { };
  const off = document.createElement('canvas');
  off.width = 106;
  off.height = 85;
  const o = off.getContext('2d');
  if (!o) return () => { };
  o.scale(0.05, 0.05);
  o.fill(new Path2D(PATH));
  const data = o.getImageData(0, 0, 106, 85).data;
  const px: [number, number][] = [];
  for (let i = 3; i < data.length; i += 4) {
    if (data[i] > 128) px.push([((i >> 2) % 106) * 2.8 + 13, Math.floor((i >> 2) / 106) * 2.8 + 41]);
  }
  const N = 700;
  const dots = Array.from({ length: N }, (_, i) => {
    const y = 1 - (2 * (i + 0.5)) / N;
    return { y, r: Math.sqrt(1 - y * y), a: i * 2.39996, to: px[Math.floor((i * px.length) / N)] };
  });
  const still = window.matchMedia('(prefers-reduced-motion: reduce)');
  let frame = 0;
  let mix = 0;
  const draw = (ms: number) => {
    const thinking = getThinking();
    const goal = thinking === undefined ? (ms % 8000 > 3500 ? 1 : 0) : thinking ? 0 : 1;
    mix = still.matches ? 1 : mix + (goal - mix) * 0.06;
    ctx.clearRect(0, 0, 320, 320);
    // ctx.fillStyle = '#f26522';
    ctx.fillStyle = '#f26a21';
    for (const d of dots) {
      const a = d.a + ms / 1800;
      const z = Math.sin(a) * d.r;
      const sx = 160 + Math.cos(a) * d.r * 130;
      const sy = 160 + d.y * 130;
      ctx.globalAlpha = (0.35 + 0.65 * ((z + 1) / 2)) * (1 - mix) + mix;
      ctx.beginPath();
      ctx.arc(sx + (d.to[0] - sx) * mix, sy + (d.to[1] - sy) * mix, 2.2, 0, 7);
      ctx.fill();
    }
    frame = requestAnimationFrame(draw);
  };
  frame = requestAnimationFrame(draw);
  return () => cancelAnimationFrame(frame);
}

export default function ParticleMonogram({
  thinking,
  size = 160,
  className,
}: {
  thinking?: boolean;
  size?: number | string;
  className?: string;
}) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const state = useRef(thinking);
  state.current = thinking;
  useEffect(() => {
    if (!canvas.current) return;
    return startOrb(canvas.current, () => state.current);
  }, []);
  return (
    <canvas
      ref={canvas}
      width={320}
      height={320}
      className={className}
      style={{ width: size, height: size }}
      aria-hidden="true"
    />
  );
}
