import React, { useEffect, useRef } from 'react';
import { Sparkles } from 'lucide-react';
import { MemoryOrb } from '../types/memory';
import { EMOTION_MAP } from '../data/emotions';

interface OrbPhysicsPitProps {
  orbs: MemoryOrb[];
  onSelectOrb: (orb: MemoryOrb) => void;
}

interface BallBody {
  orb: MemoryOrb;
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  c1: string;
  c2: string;
  c3: string;
  glow: string;
}

export const OrbPhysicsPit: React.FC<OrbPhysicsPitProps> = ({
  orbs,
  onSelectOrb,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const ballsRef = useRef<BallBody[]>([]);
  const dragRef = useRef<{
    ball: BallBody | null;
    startX: number;
    startY: number;
    lastX: number;
    lastY: number;
    moved: boolean;
  }>({ ball: null, startX: 0, startY: 0, lastX: 0, lastY: 0, moved: false });
  const selectCbRef = useRef(onSelectOrb);
  selectCbRef.current = onSelectOrb;

  const displayOrbs = orbs.slice(-78);

  const shakeBalls = () => {
    for (const b of ballsRef.current) {
      b.vx += (Math.random() - 0.5) * 14;
      b.vy -= 8 + Math.random() * 11;
    }
  };

  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = container.clientWidth;
    let height = container.clientHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resize = () => {
      if (!container || !canvas) return;
      width = Math.max(240, container.clientWidth);
      height = Math.max(220, container.clientHeight);
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
    };
    resize();

    // Determine nice radius based on count so they stack like a lush marble pit
    const count = Math.max(1, displayOrbs.length);
    const areaPerBall = (width * height * 0.56) / count;
    const baseRadius = Math.max(15, Math.min(27, Math.sqrt(areaPerBall / Math.PI)));

    ballsRef.current = displayOrbs.map((orb, idx) => {
      const sorted = [...orb.emotions].sort((a, b) => b.percent - a.percent);
      const e1 = sorted[0] ? EMOTION_MAP[sorted[0].id] : null;
      const e2 = sorted[1] ? EMOTION_MAP[sorted[1].id] : null;
      const e3 = sorted[2] ? EMOTION_MAP[sorted[2].id] : null;
      const r = baseRadius * (0.9 + ((idx * 17) % 10) * 0.02);
      const cols = Math.max(4, Math.floor(width / (r * 2.1)));
      const col = idx % cols;
      const row = Math.floor(idx / cols);
      return {
        orb,
        x: r + 8 + col * ((width - r * 2 - 16) / Math.max(1, cols - 1)) + (Math.random() - 0.5) * 6,
        y: Math.max(r + 6, height - r - 10 - row * (r * 1.95) - Math.random() * 40),
        vx: (Math.random() - 0.5) * 2.2,
        vy: Math.random() * 1.5,
        r,
        c1: e1?.color ?? '#6366f1',
        c2: e2?.color ?? e1?.secondaryColor ?? '#ec4899',
        c3: e3?.color ?? '#1e1b4b',
        glow: e1?.glow ?? 'rgba(139,92,246,0.45)',
      };
    });

    let rafId = 0;
    const gravity = 0.42;
    const friction = 0.992;
    const wallBounce = 0.48;

    const step = () => {
      const balls = ballsRef.current;
      const dragged = dragRef.current.ball;

      // Integrate velocity
      for (const b of balls) {
        if (b === dragged) continue;
        b.vy += gravity;
        b.vx *= friction;
        b.vy *= friction;
        b.x += b.vx;
        b.y += b.vy;

        // Walls
        if (b.x - b.r < 2) {
          b.x = b.r + 2;
          b.vx = Math.abs(b.vx) * wallBounce;
        } else if (b.x + b.r > width - 2) {
          b.x = width - b.r - 2;
          b.vx = -Math.abs(b.vx) * wallBounce;
        }

        if (b.y + b.r > height - 2) {
          b.y = height - b.r - 2;
          b.vy = -Math.abs(b.vy) * wallBounce;
          b.vx *= 0.94;
          if (Math.abs(b.vy) < 0.35) b.vy = 0;
        } else if (b.y - b.r < 2) {
          b.y = b.r + 2;
          b.vy = Math.abs(b.vy) * wallBounce;
        }
      }

      // Pairwise circle-circle collisions (3 solver passes for stable marble stacking!)
      for (let pass = 0; pass < 3; pass++) {
        for (let i = 0; i < balls.length; i++) {
          const a = balls[i];
          for (let j = i + 1; j < balls.length; j++) {
            const b = balls[j];
            const dx = b.x - a.x;
            const dy = b.y - a.y;
            const minDist = a.r + b.r + 1.2;
            const distSq = dx * dx + dy * dy;
            if (distSq < minDist * minDist && distSq > 0.0001) {
              const dist = Math.sqrt(distSq);
              const nx = dx / dist;
              const ny = dy / dist;
              const overlap = (minDist - dist) * 0.52;

              if (a !== dragged) {
                a.x -= nx * overlap;
                a.y -= ny * overlap;
              }
              if (b !== dragged) {
                b.x += nx * overlap;
                b.y += ny * overlap;
              }

              const rvx = b.vx - a.vx;
              const rvy = b.vy - a.vy;
              const velAlongNormal = rvx * nx + rvy * ny;
              if (velAlongNormal < 0) {
                const restitution = 0.32;
                const jImpulse = -(1 + restitution) * velAlongNormal * 0.5;
                const ix = jImpulse * nx;
                const iy = jImpulse * ny;
                if (a !== dragged) {
                  a.vx -= ix;
                  a.vy -= iy;
                }
                if (b !== dragged) {
                  b.vx += ix;
                  b.vy += iy;
                }
              }
            }
          }
        }
      }

      // Render glowing 3D crystal orbs
      ctx.save();
      ctx.scale(dpr, dpr);
      ctx.clearRect(0, 0, width, height);

      for (const b of balls) {
        // Dark base
        ctx.beginPath();
        ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
        ctx.fillStyle = '#0c0b16';
        ctx.fill();

        // Primary emotion radial glow
        const g1 = ctx.createRadialGradient(
          b.x - b.r * 0.3,
          b.y - b.r * 0.25,
          b.r * 0.08,
          b.x,
          b.y,
          b.r
        );
        g1.addColorStop(0, b.c1);
        g1.addColorStop(0.65, b.c2);
        g1.addColorStop(1, '#090814');

        ctx.beginPath();
        ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
        ctx.fillStyle = g1;
        ctx.fill();

        // Secondary blend bottom-right
        const g2 = ctx.createRadialGradient(
          b.x + b.r * 0.35,
          b.y + b.r * 0.35,
          b.r * 0.05,
          b.x + b.r * 0.2,
          b.y + b.r * 0.2,
          b.r * 0.9
        );
        g2.addColorStop(0, `${b.c2}cc`);
        g2.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.beginPath();
        ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
        ctx.fillStyle = g2;
        ctx.fill();

        // Glass specular crescent highlight
        const spec = ctx.createRadialGradient(
          b.x - b.r * 0.34,
          b.y - b.r * 0.38,
          b.r * 0.04,
          b.x - b.r * 0.28,
          b.y - b.r * 0.32,
          b.r * 0.46
        );
        spec.addColorStop(0, 'rgba(255,255,255,0.85)');
        spec.addColorStop(0.45, 'rgba(255,255,255,0.22)');
        spec.addColorStop(1, 'rgba(255,255,255,0)');
        ctx.beginPath();
        ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
        ctx.fillStyle = spec;
        ctx.fill();

        // Subtle crystal rim
        ctx.beginPath();
        ctx.arc(b.x, b.y, b.r - 0.5, 0, Math.PI * 2);
        ctx.strokeStyle = 'rgba(255,255,255,0.22)';
        ctx.lineWidth = 1;
        ctx.stroke();
      }

      ctx.restore();
      rafId = requestAnimationFrame(step);
    };

    rafId = requestAnimationFrame(step);

    const ro = new ResizeObserver(resize);
    ro.observe(container);

    return () => {
      cancelAnimationFrame(rafId);
      ro.disconnect();
    };
  }, [displayOrbs.length]);

  const getPointerPos = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const rect = canvasRef.current!.getBoundingClientRect();
    return { x: e.clientX - rect.left, y: e.clientY - rect.top };
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const pos = getPointerPos(e);
    const balls = ballsRef.current;
    for (let i = balls.length - 1; i >= 0; i--) {
      const b = balls[i];
      const dx = pos.x - b.x;
      const dy = pos.y - b.y;
      if (dx * dx + dy * dy <= (b.r + 4) * (b.r + 4)) {
        dragRef.current = {
          ball: b,
          startX: pos.x,
          startY: pos.y,
          lastX: pos.x,
          lastY: pos.y,
          moved: false,
        };
        e.currentTarget.setPointerCapture(e.pointerId);
        return;
      }
    }
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const drag = dragRef.current;
    if (!drag.ball) return;
    const pos = getPointerPos(e);
    if (Math.hypot(pos.x - drag.startX, pos.y - drag.startY) > 6) {
      drag.moved = true;
    }
    drag.ball.vx = (pos.x - drag.lastX) * 0.75;
    drag.ball.vy = (pos.y - drag.lastY) * 0.75;
    drag.ball.x = pos.x;
    drag.ball.y = pos.y;
    drag.lastX = pos.x;
    drag.lastY = pos.y;
  };

  const handlePointerUp = () => {
    const drag = dragRef.current;
    if (drag.ball && !drag.moved) {
      selectCbRef.current(drag.ball.orb);
    }
    dragRef.current.ball = null;
  };

  return (
    <div
      ref={containerRef}
      className="relative flex-1 min-h-[270px] w-full overflow-hidden rounded-t-[32px] bg-gradient-to-b from-white/[0.03] to-black/60 border-t border-white/[0.1]"
    >
      {displayOrbs.length === 0 ? (
        <div className="h-full flex flex-col items-center justify-center text-center px-8 text-white/45 text-xs">
          Biriktirdiğin tüm anı küreleri burada birbirine çarpıp yuvarlanacak.
        </div>
      ) : (
        <>
          <canvas
            ref={canvasRef}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerCancel={handlePointerUp}
            className="w-full h-full touch-none cursor-grab active:cursor-grabbing"
          />

          <button
            type="button"
            onClick={shakeBalls}
            className="absolute top-3 right-3.5 inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-black/55 hover:bg-black/75 border border-white/15 backdrop-blur-xl text-[11px] font-medium text-white/95 active:scale-95 transition shadow-lg"
          >
            <Sparkles className="w-3.5 h-3.5 text-amber-300" />
            Küreleri Çalkala
          </button>

          <span className="pointer-events-none absolute top-3 left-3.5 px-3 py-1.5 rounded-full bg-black/55 border border-white/10 backdrop-blur-xl text-[11px] text-white/70">
            Sürükle, fırlat veya dokun
          </span>
        </>
      )}
    </div>
  );
};
