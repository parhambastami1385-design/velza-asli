import { useEffect, useRef } from 'react';

export function GalaxyBackground() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReduced =
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let width = 0;
    let height = 0;
    let dpr = 1;
    let rafId = 0;

    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth || 1280;
      height = window.innerHeight || 800;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    window.addEventListener('resize', resize);

    const STAR_COUNT = 280;
    const ARMS = 3;
    const stars = Array.from({ length: STAR_COUNT }, (_, i) => {
      const arm = i % ARMS;
      const radius = 35 + Math.pow(Math.random(), 0.72) * 760;
      const spinAngle = radius * 0.0068;
      const branchAngle = (arm / ARMS) * Math.PI * 2;
      const scatter = (Math.random() - 0.5) * (0.45 + radius * 0.0007);
      return {
        radius,
        angle: branchAngle + spinAngle + scatter,
        y: (Math.random() - 0.5) * (40 + radius * 0.14),
        size: 0.9 + Math.random() * 2.1,
        twinkleSpeed: 1.2 + Math.random() * 2.8,
        twinklePhase: Math.random() * Math.PI * 2,
        isSilver: radius < 260 && Math.random() < 0.35,
      };
    });

    const NODE_COUNT = 48;
    const nodes = Array.from({ length: NODE_COUNT }, () => {
      const radius = 120 + Math.random() * 680;
      const angle = Math.random() * Math.PI * 2;
      return {
        bx: Math.cos(angle) * radius,
        by: (Math.random() - 0.5) * 420,
        bz: Math.sin(angle) * radius,
        ax: 45 + Math.random() * 85,
        ay: 35 + Math.random() * 75,
        az: 45 + Math.random() * 85,
        sx: 0.2 + Math.random() * 0.45,
        sy: 0.18 + Math.random() * 0.42,
        sz: 0.22 + Math.random() * 0.45,
        px: Math.random() * Math.PI * 2,
        py: Math.random() * Math.PI * 2,
        pz: Math.random() * Math.PI * 2,
      };
    });

    let pointerX = 0;
    let pointerY = 0;
    const onMouseMove = (e: MouseEvent) => {
      pointerX = (e.clientX / (width || 1) - 0.5) * 0.35;
      pointerY = (e.clientY / (height || 1) - 0.5) * 0.22;
    };
    window.addEventListener('mousemove', onMouseMove, { passive: true });

    const FOCAL = 580;
    const MAX_DIST = 310;
    const MAX_DIST_SQ = MAX_DIST * MAX_DIST;
    const startTime = performance.now();

    const drawFrame = (now: number) => {
      const t = (now - startTime) * 0.001;
      ctx.clearRect(0, 0, width, height);

      const cx = width * 0.5;
      const cy = height * 0.48;

      const coreGrad = ctx.createRadialGradient(cx, cy, 8, cx, cy, Math.min(width, height) * 0.48);
      coreGrad.addColorStop(0, 'rgba(255, 255, 255, 0.10)');
      coreGrad.addColorStop(0.35, 'rgba(255, 255, 255, 0.04)');
      coreGrad.addColorStop(1, 'rgba(9, 9, 11, 0)');
      ctx.fillStyle = coreGrad;
      ctx.fillRect(0, 0, width, height);

      const rotY = t * 0.08 + pointerX;
      const tiltX = 0.52 + Math.sin(t * 0.09) * 0.08 + pointerY;
      const cosY = Math.cos(rotY);
      const sinY = Math.sin(rotY);
      const cosX = Math.cos(tiltX);
      const sinX = Math.sin(tiltX);

      for (let i = 0; i < STAR_COUNT; i++) {
        const s = stars[i];
        const curAngle = s.angle + t * (0.04 + 14 / (s.radius + 80));
        const sx = Math.cos(curAngle) * s.radius;
        const sz0 = Math.sin(curAngle) * s.radius;
        const sy0 = s.y;

        const rx = sx * cosY - sz0 * sinY;
        const rz1 = sx * sinY + sz0 * cosY;
        const ry = sy0 * cosX - rz1 * sinX;
        const rz = sy0 * sinX + rz1 * cosX;

        const depth = FOCAL + rz + 620;
        if (depth <= 40) continue;
        const scale = FOCAL / depth;
        const px = cx + rx * scale;
        const py = cy + ry * scale;
        if (px < -20 || px > width + 20 || py < -20 || py > height + 20) continue;

        const twinkle = 0.55 + 0.45 * Math.sin(t * s.twinkleSpeed + s.twinklePhase);
        const alpha = Math.min(0.9, scale * twinkle * 0.85);
        ctx.fillStyle = s.isSilver
          ? `rgba(220, 220, 230, ${alpha.toFixed(3)})`
          : `rgba(255, 255, 255, ${alpha.toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(px, py, Math.max(0.7, s.size * scale), 0, Math.PI * 2);
        ctx.fill();
      }

      const projected: Array<{ x: number; y: number; rx: number; ry: number; rz: number; scale: number } | null> =
        new Array(NODE_COUNT);

      for (let i = 0; i < NODE_COUNT; i++) {
        const n = nodes[i];
        const ox = n.bx + Math.sin(t * n.sx + n.px) * n.ax;
        const oy = n.by + Math.cos(t * n.sy + n.py) * n.ay;
        const oz = n.bz + Math.sin(t * n.sz + n.pz) * n.az;

        const rx = ox * cosY - oz * sinY;
        const rz1 = ox * sinY + oz * cosY;
        const ry = oy * cosX - rz1 * sinX;
        const rz = oy * sinX + rz1 * cosX;

        const depth = FOCAL + rz + 620;
        if (depth <= 40) {
          projected[i] = null;
          continue;
        }
        const scale = FOCAL / depth;
        projected[i] = { x: cx + rx * scale, y: cy + ry * scale, rx, ry, rz, scale };
      }

      ctx.lineCap = 'round';
      for (let i = 0; i < NODE_COUNT; i++) {
        const a = projected[i];
        if (!a) continue;
        for (let j = i + 1; j < NODE_COUNT; j++) {
          const b = projected[j];
          if (!b) continue;
          const dx = a.rx - b.rx;
          const dy = a.ry - b.ry;
          const dz = a.rz - b.rz;
          const dSq = dx * dx + dy * dy + dz * dz;
          if (dSq < MAX_DIST_SQ) {
            const distRatio = 1 - Math.sqrt(dSq) / MAX_DIST;
            const avgScale = (a.scale + b.scale) * 0.5;
            const alpha = Math.min(0.45, distRatio * avgScale * 0.55);
            if (alpha > 0.03) {
              ctx.strokeStyle = `rgba(255, 255, 255, ${alpha.toFixed(3)})`;
              ctx.lineWidth = Math.max(1.1, avgScale * 2.2);
              ctx.beginPath();
              ctx.moveTo(a.x, a.y);
              ctx.lineTo(b.x, b.y);
              ctx.stroke();
            }
          }
        }
      }

      for (let i = 0; i < NODE_COUNT; i++) {
        const p = projected[i];
        if (!p) continue;
        const dotAlpha = Math.min(0.75, p.scale * 0.78);
        ctx.fillStyle = `rgba(255, 255, 255, ${dotAlpha.toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(p.x, p.y, Math.max(1.5, p.scale * 2.8), 0, Math.PI * 2);
        ctx.fill();
      }

      if (!prefersReduced) {
        rafId = window.requestAnimationFrame(drawFrame);
      }
    };

    if (prefersReduced) {
      drawFrame(startTime);
    } else {
      rafId = window.requestAnimationFrame(drawFrame);
    }

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
      window.removeEventListener('mousemove', onMouseMove);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="fixed inset-0 w-full h-full pointer-events-none z-0"
      aria-hidden="true"
    />
  );
}
