import { useEffect, useRef } from 'react';
import type { AtmosphereId } from '../types';

interface ChatLivingBackdropProps {
  atmosphere: AtmosphereId;
  lightIntensity: number; // 0 to 100
}

interface WarmOrb {
  x: number;
  y: number;
  r: number;
  vx: number;
  vy: number;
  phase: number;
  kind: 'bokeh' | 'mote';
}

interface MinimalRibbon {
  yRatio: number;
  angle: number;
  width: number;
  speed: number;
  phase: number;
  alpha: number;
}

interface StarPoint {
  x: number;
  y: number;
  r: number;
  phase: number;
  speed: number;
  tint: string;
}

interface ShootingStar {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  length: number;
}

interface OceanBubble {
  x: number;
  y: number;
  r: number;
  vy: number;
  swayPhase: number;
  swayAmp: number;
  alpha: number;
}

interface NatureLeaf {
  x: number;
  y: number;
  size: number;
  vx: number;
  vy: number;
  rot: number;
  vRot: number;
  swayPhase: number;
  alpha: number;
}

interface NatureFirefly {
  x: number;
  y: number;
  r: number;
  phaseX: number;
  phaseY: number;
  speedX: number;
  speedY: number;
  glowPhase: number;
}

/**
 * Gentle, theme-reactive HTML5 <canvas> living backdrop rendered directly INSIDE
 * the chat room card behind the message thread. Zero pointer interception and
 * automatic pause when tab is hidden.
 */
export function ChatLivingBackdrop({ atmosphere, lightIntensity }: ChatLivingBackdropProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const intensityRef = useRef(lightIntensity);

  useEffect(() => {
    intensityRef.current = lightIntensity;
  }, [lightIntensity]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d', { alpha: true });
    if (!ctx) return;

    let width = Math.max(1, canvas.clientWidth);
    let height = Math.max(1, canvas.clientHeight);
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      width = Math.max(1, Math.round(rect.width));
      height = Math.max(1, Math.round(rect.height));
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
    };

    resize();

    const resizeObserver =
      typeof ResizeObserver !== 'undefined' ? new ResizeObserver(() => resize()) : null;
    resizeObserver?.observe(canvas);

    // Seed theme-specific particles cleanly
    const warmOrbs: WarmOrb[] = Array.from({ length: 24 }, (_, i) => ({
      x: Math.random(),
      y: Math.random(),
      r: i < 8 ? 22 + Math.random() * 44 : 1.8 + Math.random() * 3.6,
      vx: 0.004 + Math.random() * 0.008,
      vy: -(0.005 + Math.random() * 0.011),
      phase: Math.random() * Math.PI * 2,
      kind: i < 8 ? 'bokeh' : 'mote',
    }));

    const minimalRibbons: MinimalRibbon[] = Array.from({ length: 6 }, (_, i) => ({
      yRatio: 0.1 + i * 0.16,
      angle: -0.26 + (i % 2 === 0 ? 0.04 : -0.04),
      width: 56 + (i % 3) * 34,
      speed: 0.25 + i * 0.06,
      phase: i * 1.15,
      alpha: i % 2 === 0 ? 0.16 : 0.11,
    }));

    const starPoints: StarPoint[] = Array.from({ length: 54 }, (_, i) => ({
      x: Math.random(),
      y: Math.random(),
      r: i % 7 === 0 ? 2.1 : 0.8 + Math.random() * 1.35,
      phase: Math.random() * Math.PI * 2,
      speed: 0.8 + Math.random() * 1.9,
      tint: i % 5 === 0 ? '255, 224, 178' : i % 3 === 0 ? '196, 222, 255' : '255, 252, 244',
    }));

    let shootingStar: ShootingStar | null = null;
    let nextShootAt = 2.8 + Math.random() * 4.5;

    const oceanBubbles: OceanBubble[] = Array.from({ length: 26 }, () => ({
      x: Math.random(),
      y: Math.random(),
      r: 2.2 + Math.random() * 7.5,
      vy: 0.016 + Math.random() * 0.028,
      swayPhase: Math.random() * Math.PI * 2,
      swayAmp: 6 + Math.random() * 14,
      alpha: 0.18 + Math.random() * 0.28,
    }));

    const natureLeaves: NatureLeaf[] = Array.from({ length: 12 }, () => ({
      x: Math.random(),
      y: Math.random(),
      size: 7 + Math.random() * 11,
      vx: 0.008 + Math.random() * 0.012,
      vy: 0.01 + Math.random() * 0.016,
      rot: Math.random() * Math.PI * 2,
      vRot: (Math.random() - 0.5) * 0.45,
      swayPhase: Math.random() * Math.PI * 2,
      alpha: 0.16 + Math.random() * 0.18,
    }));

    const natureFireflies: NatureFirefly[] = Array.from({ length: 14 }, () => ({
      x: 0.08 + Math.random() * 0.84,
      y: 0.12 + Math.random() * 0.78,
      r: 2.2 + Math.random() * 2.8,
      phaseX: Math.random() * Math.PI * 2,
      phaseY: Math.random() * Math.PI * 2,
      speedX: 0.25 + Math.random() * 0.35,
      speedY: 0.22 + Math.random() * 0.32,
      glowPhase: Math.random() * Math.PI * 2,
    }));

    let rafId = 0;
    let lastTs = performance.now();
    let elapsed = 0;

    const drawWarm = (dt: number, t: number, scale: number) => {
      // Soft diagonal breathing sunbeams
      const beamBreath = 0.78 + 0.22 * Math.sin(t * 0.42);
      ctx.save();
      ctx.translate(width * 0.18, -height * 0.1);
      ctx.rotate(0.42 + Math.sin(t * 0.18) * 0.025);
      for (let i = 0; i < 3; i++) {
        const bx = i * width * 0.28;
        const bw = width * (0.24 + i * 0.05);
        const grad = ctx.createLinearGradient(bx, 0, bx + bw, height * 1.15);
        grad.addColorStop(0, `rgba(255, 220, 152, ${(0.22 * beamBreath * scale).toFixed(3)})`);
        grad.addColorStop(0.55, `rgba(246, 192, 126, ${(0.1 * beamBreath * scale).toFixed(3)})`);
        grad.addColorStop(1, 'rgba(246, 192, 126, 0)');
        ctx.fillStyle = grad;
        ctx.fillRect(bx, 0, bw, height * 1.45);
      }
      ctx.restore();

      // Drifting warm bokeh & golden motes
      for (const orb of warmOrbs) {
        orb.x += orb.vx * dt;
        orb.y += orb.vy * dt;
        if (orb.y < -0.15) orb.y = 1.15;
        if (orb.x > 1.15) orb.x = -0.15;

        const px = orb.x * width + Math.sin(t * 0.5 + orb.phase) * (orb.kind === 'bokeh' ? 14 : 6);
        const py = orb.y * height;
        const pulse = 0.65 + 0.35 * Math.sin(t * 0.9 + orb.phase);

        const grad = ctx.createRadialGradient(px, py, 0, px, py, orb.r);
        if (orb.kind === 'bokeh') {
          grad.addColorStop(0, `rgba(255, 232, 178, ${(0.26 * pulse * scale).toFixed(3)})`);
          grad.addColorStop(0.55, `rgba(232, 174, 114, ${(0.11 * pulse * scale).toFixed(3)})`);
          grad.addColorStop(1, 'rgba(232, 174, 114, 0)');
        } else {
          grad.addColorStop(0, `rgba(255, 240, 200, ${(0.58 * pulse * scale).toFixed(3)})`);
          grad.addColorStop(1, 'rgba(255, 224, 160, 0)');
        }
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(px, py, orb.r, 0, Math.PI * 2);
        ctx.fill();
      }
    };

    const drawMinimal = (_dt: number, t: number, scale: number) => {
      // Soft swaying sunlight ribbons & botanical leaf shadows
      for (const rib of minimalRibbons) {
        const sway = Math.sin(t * rib.speed + rib.phase) * 26;
        const cy = rib.yRatio * height + sway;
        ctx.save();
        ctx.translate(width * 0.5, cy);
        ctx.rotate(rib.angle + Math.sin(t * 0.2 + rib.phase) * 0.03);
        const grad = ctx.createLinearGradient(0, -rib.width, 0, rib.width);
        grad.addColorStop(0, 'rgba(255, 255, 255, 0)');
        grad.addColorStop(0.5, `rgba(255, 255, 255, ${(rib.alpha * 1.45 * scale).toFixed(3)})`);
        grad.addColorStop(1, 'rgba(255, 255, 255, 0)');
        ctx.fillStyle = grad;
        ctx.fillRect(-width * 0.85, -rib.width, width * 1.7, rib.width * 2);
        ctx.restore();
      }

      // Subtle botanical branch shadows gently swaying at top-right & bottom-left
      const drawShadowCluster = (originX: number, originY: number, dir: number, phase: number) => {
        ctx.save();
        ctx.translate(originX, originY);
        const swayAngle = Math.sin(t * 0.42 + phase) * 0.055;
        ctx.rotate(swayAngle);
        for (let i = 0; i < 5; i++) {
          const lx = dir * (28 + i * 34);
          const ly = 20 + i * 24 + Math.cos(t * 0.55 + i) * 4;
          ctx.save();
          ctx.translate(lx, ly);
          ctx.rotate(dir * (0.45 + i * 0.16));
          const grad = ctx.createRadialGradient(0, 0, 2, 0, 0, 42);
          grad.addColorStop(0, `rgba(82, 92, 96, ${(0.095 * scale).toFixed(3)})`);
          grad.addColorStop(1, 'rgba(82, 92, 96, 0)');
          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.ellipse(0, 0, 44, 14, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
        ctx.restore();
      };

      drawShadowCluster(width * 0.96, -12, -1, 0.3);
      drawShadowCluster(width * 0.02, height * 0.46, 1, 2.2);
    };

    const drawStarry = (dt: number, t: number, scale: number) => {
      // Soft indigo-gold nebula wash breathing gently
      const neb = ctx.createRadialGradient(
        width * (0.28 + Math.sin(t * 0.14) * 0.05),
        height * (0.24 + Math.cos(t * 0.12) * 0.04),
        0,
        width * 0.3,
        height * 0.25,
        Math.max(width, height) * 0.65
      );
      neb.addColorStop(0, `rgba(116, 152, 232, ${(0.16 * scale).toFixed(3)})`);
      neb.addColorStop(0.55, `rgba(196, 168, 255, ${(0.06 * scale).toFixed(3)})`);
      neb.addColorStop(1, 'rgba(20, 28, 56, 0)');
      ctx.fillStyle = neb;
      ctx.fillRect(0, 0, width, height);

      // Twinkling micro-stars
      for (const s of starPoints) {
        const px = s.x * width;
        const py = s.y * height;
        const twinkle = 0.25 + 0.75 * Math.pow(0.5 + 0.5 * Math.sin(t * s.speed + s.phase), 1.6);
        const alpha = twinkle * 0.82 * scale;

        ctx.fillStyle = `rgba(${s.tint}, ${alpha.toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(px, py, s.r, 0, Math.PI * 2);
        ctx.fill();

        if (s.r > 1.7 && twinkle > 0.7) {
          ctx.strokeStyle = `rgba(${s.tint}, ${(alpha * 0.42).toFixed(3)})`;
          ctx.lineWidth = 0.75;
          ctx.beginPath();
          ctx.moveTo(px - s.r * 2.8, py);
          ctx.lineTo(px + s.r * 2.8, py);
          ctx.moveTo(px, py - s.r * 2.8);
          ctx.lineTo(px, py + s.r * 2.8);
          ctx.stroke();
        }
      }

      // Gentle occasional shooting star
      if (!shootingStar && t >= nextShootAt) {
        shootingStar = {
          x: width * (0.18 + Math.random() * 0.58),
          y: height * (0.06 + Math.random() * 0.34),
          vx: 260 + Math.random() * 140,
          vy: 110 + Math.random() * 70,
          life: 0,
          maxLife: 1.05 + Math.random() * 0.45,
          length: 78 + Math.random() * 52,
        };
        nextShootAt = t + 5.5 + Math.random() * 6.5;
      }

      if (shootingStar) {
        shootingStar.life += dt;
        shootingStar.x += shootingStar.vx * dt;
        shootingStar.y += shootingStar.vy * dt;
        const p = shootingStar.life / shootingStar.maxLife;
        if (p >= 1) {
          shootingStar = null;
        } else {
          const fade = Math.sin(p * Math.PI);
          const mag = Math.hypot(shootingStar.vx, shootingStar.vy) || 1;
          const tx = shootingStar.x - (shootingStar.vx / mag) * shootingStar.length;
          const ty = shootingStar.y - (shootingStar.vy / mag) * shootingStar.length;
          const grad = ctx.createLinearGradient(shootingStar.x, shootingStar.y, tx, ty);
          grad.addColorStop(0, `rgba(255, 248, 224, ${(0.82 * fade * scale).toFixed(3)})`);
          grad.addColorStop(1, 'rgba(180, 214, 255, 0)');
          ctx.strokeStyle = grad;
          ctx.lineWidth = 1.6;
          ctx.lineCap = 'round';
          ctx.beginPath();
          ctx.moveTo(shootingStar.x, shootingStar.y);
          ctx.lineTo(tx, ty);
          ctx.stroke();
        }
      }
    };

    const drawSea = (_dt: number, t: number, scale: number) => {
      // Shimmering turquoise caustic waves
      const bandCount = 6;
      for (let i = 0; i < bandCount; i++) {
        const baseY = height * (0.12 + i * 0.155);
        ctx.beginPath();
        for (let x = -16; x <= width + 16; x += 24) {
          const wave =
            Math.sin(x * 0.009 + t * (0.7 + i * 0.08) + i * 1.3) * 14 +
            Math.cos(x * 0.017 - t * 0.55 + i) * 7;
          const y = baseY + wave;
          if (x === -16) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.strokeStyle = `rgba(68, 198, 206, ${((0.14 + (i % 2) * 0.06) * scale).toFixed(3)})`;
        ctx.lineWidth = 18 + (i % 3) * 10;
        ctx.lineCap = 'round';
        ctx.stroke();

        ctx.strokeStyle = `rgba(232, 255, 252, ${((0.16 + (i % 2) * 0.07) * scale).toFixed(3)})`;
        ctx.lineWidth = 2.4;
        ctx.stroke();
      }
    };

    const drawOcean = (dt: number, t: number, scale: number) => {
      // Gently swaying underwater light shafts from the surface
      ctx.save();
      for (let i = 0; i < 4; i++) {
        const rx = width * (0.14 + i * 0.24) + Math.sin(t * 0.35 + i * 1.4) * 26;
        const rw = width * 0.16;
        const grad = ctx.createLinearGradient(rx, 0, rx + 50, height * 0.92);
        grad.addColorStop(0, `rgba(118, 224, 246, ${(0.18 * scale).toFixed(3)})`);
        grad.addColorStop(0.55, `rgba(74, 174, 218, ${(0.07 * scale).toFixed(3)})`);
        grad.addColorStop(1, 'rgba(30, 90, 140, 0)');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.moveTo(rx - rw * 0.3, 0);
        ctx.lineTo(rx + rw * 0.55, 0);
        ctx.lineTo(rx + rw * 1.15, height);
        ctx.lineTo(rx - rw * 0.05, height);
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();

      // Rising translucent bubbles
      for (const b of oceanBubbles) {
        b.y -= b.vy * dt;
        if (b.y < -0.08) {
          b.y = 1.08;
          b.x = Math.random();
        }
        const px = b.x * width + Math.sin(t * 1.15 + b.swayPhase) * b.swayAmp;
        const py = b.y * height;

        ctx.strokeStyle = `rgba(164, 236, 255, ${(b.alpha * scale).toFixed(3)})`;
        ctx.fillStyle = `rgba(140, 224, 248, ${(b.alpha * 0.24 * scale).toFixed(3)})`;
        ctx.lineWidth = 1.1;
        ctx.beginPath();
        ctx.arc(px, py, b.r, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        // Tiny specular highlight dot inside bubble
        ctx.fillStyle = `rgba(235, 252, 255, ${(b.alpha * 0.9 * scale).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(px - b.r * 0.32, py - b.r * 0.32, Math.max(0.8, b.r * 0.22), 0, Math.PI * 2);
        ctx.fill();
      }
    };

    const drawNature = (dt: number, t: number, scale: number) => {
      // Soft drifting translucent leaves
      for (const leaf of natureLeaves) {
        leaf.x += leaf.vx * dt;
        leaf.y += leaf.vy * dt;
        leaf.rot += leaf.vRot * dt;
        if (leaf.y > 1.12) {
          leaf.y = -0.1;
          leaf.x = Math.random() * 0.9;
        }
        if (leaf.x > 1.12) leaf.x = -0.1;

        const px = leaf.x * width + Math.sin(t * 0.9 + leaf.swayPhase) * 16;
        const py = leaf.y * height;

        ctx.save();
        ctx.translate(px, py);
        ctx.rotate(leaf.rot);
        ctx.fillStyle = `rgba(104, 156, 114, ${(leaf.alpha * scale).toFixed(3)})`;
        ctx.beginPath();
        ctx.ellipse(0, 0, leaf.size, leaf.size * 0.44, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = `rgba(220, 244, 214, ${(leaf.alpha * 0.55 * scale).toFixed(3)})`;
        ctx.lineWidth = 0.8;
        ctx.beginPath();
        ctx.moveTo(-leaf.size * 0.7, 0);
        ctx.lineTo(leaf.size * 0.7, 0);
        ctx.stroke();
        ctx.restore();
      }

      // Warm wandering fireflies
      for (const f of natureFireflies) {
        const px =
          (f.x + Math.sin(t * f.speedX + f.phaseX) * 0.08) * width;
        const py =
          (f.y + Math.cos(t * f.speedY + f.phaseY) * 0.07) * height;
        const glow = 0.32 + 0.68 * (0.5 + 0.5 * Math.sin(t * 1.65 + f.glowPhase));
        const haloR = f.r * 5.2;

        const grad = ctx.createRadialGradient(px, py, 0, px, py, haloR);
        grad.addColorStop(0, `rgba(255, 244, 174, ${(0.72 * glow * scale).toFixed(3)})`);
        grad.addColorStop(0.4, `rgba(214, 232, 134, ${(0.28 * glow * scale).toFixed(3)})`);
        grad.addColorStop(1, 'rgba(180, 214, 120, 0)');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(px, py, haloR, 0, Math.PI * 2);
        ctx.fill();
      }
    };

    const tick = (now: number) => {
      if (document.hidden) {
        lastTs = now;
        rafId = window.requestAnimationFrame(tick);
        return;
      }

      const dt = Math.min(0.05, Math.max(0.001, (now - lastTs) / 1000));
      lastTs = now;
      elapsed += dt;

      const scale = 0.42 + (Math.max(0, Math.min(100, intensityRef.current)) / 100) * 0.78;

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, width, height);

      switch (atmosphere) {
        case 'warm':
          drawWarm(dt, elapsed, scale);
          break;
        case 'minimal':
          drawMinimal(dt, elapsed, scale);
          break;
        case 'starry':
          drawStarry(dt, elapsed, scale);
          break;
        case 'sea':
          drawSea(dt, elapsed, scale);
          break;
        case 'ocean':
          drawOcean(dt, elapsed, scale);
          break;
        case 'nature':
          drawNature(dt, elapsed, scale);
          break;
      }

      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);

    return () => {
      window.cancelAnimationFrame(rafId);
      resizeObserver?.disconnect();
    };
  }, [atmosphere]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-0 h-full w-full rounded-[inherit]"
    />
  );
}
