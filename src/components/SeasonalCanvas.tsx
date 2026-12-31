import { useEffect, useRef } from 'react';
import { SeasonIntensity, SeasonSpeed, SeasonTheme } from '../types/velza';

interface SeasonalCanvasProps {
  season: SeasonTheme;
  intensity: SeasonIntensity;
  speed: SeasonSpeed;
  embedded?: boolean;
  className?: string;
}

export function getSeasonMeta(season: SeasonTheme) {
  switch (season) {
    case 'spring':
      return {
        icon: 'local_florist',
        title: 'بهار',
        heroBadge: 'نسخه بهاری ولزا مارکت • مرجع رسمی محصولات تلگرام',
        shortLabel: 'نسخه بهاری ولزا مارکت',
        checkoutBadge: 'نسخه بهاری • تسویه حساب امن',
        trackingBadge: 'نسخه بهاری • پیگیری لحظه‌ای سفارش',
        profileBadge: 'نسخه بهاری • حساب کاربری ولزا',
      };
    case 'summer':
      return {
        icon: 'wb_sunny',
        title: 'تابستان',
        heroBadge: 'نسخه تابستانی ولزا مارکت • مرجع رسمی محصولات تلگرام',
        shortLabel: 'نسخه تابستانی ولزا مارکت',
        checkoutBadge: 'نسخه تابستانی • تسویه حساب امن',
        trackingBadge: 'نسخه تابستانی • پیگیری لحظه‌ای سفارش',
        profileBadge: 'نسخه تابستانی • حساب کاربری ولزا',
      };
    case 'autumn':
      return {
        icon: 'eco',
        title: 'پاییز',
        heroBadge: 'نسخه پاییزی ولزا مارکت • مرجع رسمی محصولات تلگرام',
        shortLabel: 'نسخه پاییزی ولزا مارکت',
        checkoutBadge: 'نسخه پاییزی • تسویه حساب امن',
        trackingBadge: 'نسخه پاییزی • پیگیری لحظه‌ای سفارش',
        profileBadge: 'نسخه پاییزی • حساب کاربری ولزا',
      };
    case 'none':
      return {
        icon: 'auto_awesome',
        title: 'بدون افکت',
        heroBadge: 'مرجع رسمی محصولات دیجیتال تلگرام',
        shortLabel: 'حالت کلاسیک بدون افکت',
        checkoutBadge: 'تسویه حساب امن ولزا',
        trackingBadge: 'پیگیری لحظه‌ای سفارش',
        profileBadge: 'حساب کاربری ولزا',
      };
    case 'winter':
    default:
      return {
        icon: 'ac_unit',
        title: 'زمستان',
        heroBadge: 'نسخه زمستانی ولزا مارکت • مرجع رسمی محصولات تلگرام',
        shortLabel: 'نسخه زمستانی ولزا مارکت',
        checkoutBadge: 'نسخه زمستانی • تسویه حساب امن',
        trackingBadge: 'نسخه زمستانی • پیگیری لحظه‌ای سفارش',
        profileBadge: 'نسخه زمستانی • حساب کاربری ولزا',
      };
  }
}

export function SeasonalCanvas({
  season,
  intensity,
  speed,
  embedded = false,
  className,
}: SeasonalCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let w = 0;
    let h = 0;
    let rafId = 0;

    const resize = () => {
      if (embedded && canvas.parentElement) {
        const rect = canvas.parentElement.getBoundingClientRect();
        w = canvas.width = Math.max(280, Math.round(rect.width || 600));
        h = canvas.height = Math.max(120, Math.round(rect.height || 120));
      } else {
        w = canvas.width = window.innerWidth;
        h = canvas.height = window.innerHeight;
      }
    };

    resize();
    if (season === 'none') {
      ctx.clearRect(0, 0, w, h);
      return;
    }

    const prefersReduced =
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const densityMul = intensity === 'low' ? 0.55 : intensity === 'high' ? 1.75 : 1;
    const alphaMul = intensity === 'low' ? 0.78 : intensity === 'high' ? 1.2 : 1;
    const speedMul = speed === 'slow' ? 0.6 : speed === 'fast' ? 1.65 : 1;
    const baseCount = embedded ? 28 : season === 'summer' ? 36 : 48;
    const count = Math.round(baseCount * densityMul);

    const createParticle = (startEdge: boolean) => {
      const isSummer = season === 'summer';
      return {
        x: Math.random() * (w || 1280),
        y: startEdge
          ? isSummer
            ? (h || 800) + (embedded ? 10 : 20)
            : -Math.random() * (embedded ? 10 : 40)
          : Math.random() * (h || 800),
        r:
          season === 'autumn'
            ? 2.6 + Math.random() * 3.0
            : season === 'spring'
            ? 2.0 + Math.random() * 2.4
            : 0.9 + Math.random() * 2.0,
        vy:
          (isSummer ? -(0.25 + Math.random() * 0.55) : 0.35 + Math.random() * 0.85) * speedMul,
        vx:
          (season === 'autumn'
            ? 0.25 + Math.random() * 0.45
            : (Math.random() - 0.5) * 0.35) * speedMul,
        alpha: Math.min(
          0.85,
          (isSummer ? 0.18 + Math.random() * 0.42 : 0.2 + Math.random() * 0.42) * alphaMul
        ),
        phase: Math.random() * Math.PI * 2,
        rot: Math.random() * Math.PI * 2,
        vRot: (Math.random() - 0.5) * 0.03 * speedMul,
      };
    };

    const particles = Array.from({ length: count }, () => createParticle(false));

    const drawParticle = (p: ReturnType<typeof createParticle>) => {
      ctx.save();
      ctx.translate(p.x, p.y);
      if (season === 'spring') {
        ctx.rotate(p.rot);
        ctx.beginPath();
        ctx.ellipse(0, 0, p.r * 1.4, p.r * 0.75, 0, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(245, 245, 247, ${p.alpha.toFixed(2)})`;
        ctx.fill();
      } else if (season === 'autumn') {
        ctx.rotate(p.rot);
        ctx.beginPath();
        ctx.moveTo(0, -p.r * 1.3);
        ctx.quadraticCurveTo(p.r * 1.2, 0, 0, p.r * 1.3);
        ctx.quadraticCurveTo(-p.r * 1.2, 0, 0, -p.r * 1.3);
        ctx.fillStyle = `rgba(212, 212, 216, ${p.alpha.toFixed(2)})`;
        ctx.fill();
      } else if (season === 'summer') {
        const pulse = 0.7 + 0.3 * Math.sin(p.phase * 2);
        ctx.beginPath();
        ctx.arc(0, 0, p.r * pulse, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(255, 255, 255, ${(p.alpha * pulse).toFixed(2)})`;
        ctx.fill();
      } else {
        ctx.beginPath();
        ctx.arc(0, 0, p.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(255, 255, 255, ${p.alpha.toFixed(2)})`;
        ctx.fill();
      }
      ctx.restore();
    };

    const drawStatic = () => {
      ctx.clearRect(0, 0, w, h);
      for (let i = 0; i < particles.length; i++) drawParticle(particles[i]);
    };

    const onResize = () => {
      resize();
      if (prefersReduced) drawStatic();
    };
    window.addEventListener('resize', onResize);

    if (prefersReduced) {
      drawStatic();
      return () => window.removeEventListener('resize', onResize);
    }

    const tick = () => {
      ctx.clearRect(0, 0, w, h);
      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        p.phase += 0.015;
        p.rot += p.vRot;
        p.y += p.vy;
        p.x += p.vx + Math.sin(p.phase) * 0.25;
        if ((season === 'summer' && p.y < -12) || (season !== 'summer' && p.y > h + 12)) {
          particles[i] = createParticle(true);
        } else if (p.x > w + 12) {
          p.x = -12;
        } else if (p.x < -12) {
          p.x = w + 12;
        }
        drawParticle(particles[i]);
      }
      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', onResize);
    };
  }, [season, intensity, speed, embedded]);

  if (season === 'none' && !embedded) return null;

  return (
    <canvas
      ref={canvasRef}
      className={
        className ||
        (embedded
          ? 'absolute inset-0 w-full h-full pointer-events-none'
          : 'fixed inset-0 w-full h-full pointer-events-none z-20')
      }
      aria-hidden="true"
    />
  );
}
