import React, { useEffect, useRef } from 'react';

interface FireworksCanvasProps {
  active: boolean;
  heartsBurst?: boolean;
  intensity?: 'celebration' | 'finale';
}

interface Spark {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  color: string;
  size: number;
  kind: 'spark' | 'heart';
}

const COLORS = ['#f29bc0', '#b789eb', '#f0d2a8', '#ffdae9', '#d8b4fe'];

function drawHeart(ctx: CanvasRenderingContext2D, x: number, y: number, size: number, color: string, alpha: number) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(size / 10, size / 10);
  ctx.globalAlpha = alpha;
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(0, 3);
  ctx.bezierCurveTo(0, 0, -5, 0, -5, 3);
  ctx.bezierCurveTo(-5, 6.5, 0, 9, 0, 11);
  ctx.bezierCurveTo(0, 9, 5, 6.5, 5, 3);
  ctx.bezierCurveTo(5, 0, 0, 0, 0, 3);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

export const FireworksCanvas: React.FC<FireworksCanvasProps> = ({
  active,
  heartsBurst = false,
  intensity = 'celebration',
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (!active) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const isMobile = window.innerWidth < 768;
    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resize();
    window.addEventListener('resize', resize);

    const sparks: Spark[] = [];
    const maxParticles = intensity === 'finale' ? (isMobile ? 180 : 340) : isMobile ? 110 : 210;

    const spawnFirework = (cx?: number, cy?: number) => {
      if (sparks.length > maxParticles) return;
      const x = cx ?? (0.15 + Math.random() * 0.7) * canvas.width;
      const y = cy ?? (0.14 + Math.random() * 0.42) * canvas.height;
      const baseColor = COLORS[Math.floor(Math.random() * COLORS.length)];
      const count = intensity === 'finale' ? (isMobile ? 24 : 38) : isMobile ? 18 : 26;

      for (let i = 0; i < count; i++) {
        const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.16;
        const speed = 1.6 + Math.random() * 3.8;
        sparks.push({
          x,
          y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 0.35,
          life: 0,
          maxLife: 58 + Math.random() * 44,
          color: i % 4 === 0 ? '#f0d2a8' : baseColor,
          size: 2.2 + Math.random() * 2.2,
          kind: 'spark',
        });
      }
    };

    const spawnHearts = (count: number) => {
      for (let i = 0; i < count; i++) {
        sparks.push({
          x: canvas.width * (0.2 + Math.random() * 0.6),
          y: canvas.height * (0.65 + Math.random() * 0.25),
          vx: (Math.random() - 0.5) * 3.6,
          vy: -2.6 - Math.random() * 3.8,
          life: 0,
          maxLife: 110 + Math.random() * 70,
          color: COLORS[Math.floor(Math.random() * COLORS.length)],
          size: 8 + Math.random() * 8,
          kind: 'heart',
        });
      }
    };

    // Initial dramatic bursts
    spawnFirework(canvas.width * 0.28, canvas.height * 0.28);
    spawnFirework(canvas.width * 0.72, canvas.height * 0.25);
    if (heartsBurst) {
      spawnHearts(isMobile ? 36 : 70);
    }

    const interval = window.setInterval(() => {
      spawnFirework();
      if (heartsBurst && sparks.length < maxParticles - 25) {
        spawnHearts(isMobile ? 8 : 16);
      }
    }, intensity === 'finale' ? 950 : 1450);

    let raf = 0;
    const render = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      for (let i = sparks.length - 1; i >= 0; i--) {
        const s = sparks[i];
        s.life += 1;
        if (s.life >= s.maxLife) {
          sparks.splice(i, 1);
          continue;
        }
        const progress = s.life / s.maxLife;
        const alpha = 1 - Math.pow(progress, 1.5);

        s.x += s.vx;
        s.y += s.vy;
        if (s.kind === 'spark') {
          s.vy += 0.042;
          s.vx *= 0.985;
          ctx.globalAlpha = alpha;
          ctx.fillStyle = s.color;
          ctx.beginPath();
          ctx.arc(s.x, s.y, s.size * (1 - progress * 0.4), 0, Math.PI * 2);
          ctx.fill();
        } else {
          s.vy += 0.015;
          s.vx += Math.sin(s.life * 0.09 + i) * 0.04;
          drawHeart(ctx, s.x, s.y, s.size * (1 - progress * 0.2), s.color, alpha * 0.9);
        }
      }

      ctx.globalAlpha = 1;
      raf = requestAnimationFrame(render);
    };

    raf = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(raf);
      clearInterval(interval);
      window.removeEventListener('resize', resize);
    };
  }, [active, heartsBurst, intensity]);

  if (!active) return null;

  return (
    <canvas
      ref={canvasRef}
      className="pointer-events-none fixed inset-0 z-30 h-full w-full"
      aria-hidden="true"
    />
  );
};
