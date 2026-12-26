import { useEffect, useRef } from 'react';
import { ATMOSPHERE_LIST, ATMOSPHERE_PALETTES } from '../data/themes';
import type { AtmosphereId, SurfaceStyle } from '../types';

interface LivingThemeBackdropProps {
  atmosphere: AtmosphereId;
  surface: SurfaceStyle;
  lightIntensity: number; // 0 to 100
}

interface DustParticle {
  x: number;
  y: number;
  r: number;
  vx: number;
  vy: number;
  alpha: number;
  phase: number;
  isBokeh: boolean;
}

interface StarParticle {
  x: number;
  y: number;
  r: number;
  layer: number; // 0, 1, 2
  speed: number;
  phase: number;
  hue: string;
}

interface ShootingStar {
  x: number;
  y: number;
  vx: number;
  vy: number;
  length: number;
  life: number;
  maxLife: number;
}

interface SeaGlint {
  x: number;
  y: number;
  size: number;
  phase: number;
  speed: number;
}

interface OceanBubble {
  x: number;
  y: number;
  r: number;
  vy: number;
  wobbleAmp: number;
  wobbleSpeed: number;
  phase: number;
  isBio: boolean;
}

interface FallingLeaf {
  x: number;
  y: number;
  size: number;
  vx: number;
  vy: number;
  rot: number;
  rotSpeed: number;
  swayAmp: number;
  phase: number;
  color: string;
}

interface ForestFirefly {
  x: number;
  y: number;
  r: number;
  angle: number;
  speed: number;
  phase: number;
}

/**
 * LivingThemeBackdrop
 * - Full-bleed uploaded photographic art for all 6 themes (/themes/theme-*.jpg) with slow Ken Burns drift
 * - Dedicated 60fps HTML5 Canvas + layered volumetric SVG/CSS living animations tailored to each theme
 */
export function LivingThemeBackdrop({
  atmosphere,
  surface,
  lightIntensity,
}: LivingThemeBackdropProps) {
  const palette = ATMOSPHERE_PALETTES[atmosphere];
  const intensity = Math.max(0, Math.min(1, lightIntensity / 100));
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const intensityRef = useRef(intensity);
  intensityRef.current = intensity;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = window.innerWidth;
    let height = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener('resize', resize);

    // Theme-specific particle pools initialized once per atmosphere switch
    const dustPool: DustParticle[] = [];
    const starPool: StarParticle[] = [];
    const shootingStars: ShootingStar[] = [];
    const seaGlints: SeaGlint[] = [];
    const oceanBubbles: OceanBubble[] = [];
    const leafPool: FallingLeaf[] = [];
    const fireflyPool: ForestFirefly[] = [];

    if (atmosphere === 'warm') {
      for (let i = 0; i < 42; i += 1) {
        const isBokeh = i < 12;
        dustPool.push({
          x: Math.random() * width,
          y: Math.random() * height,
          r: isBokeh ? 10 + Math.random() * 22 : 1.4 + Math.random() * 2.8,
          vx: (isBokeh ? 4 : 8) + Math.random() * 10,
          vy: -(3 + Math.random() * 9),
          alpha: isBokeh ? 0.08 + Math.random() * 0.14 : 0.25 + Math.random() * 0.5,
          phase: Math.random() * Math.PI * 2,
          isBokeh,
        });
      }
    } else if (atmosphere === 'minimal') {
      for (let i = 0; i < 24; i += 1) {
        dustPool.push({
          x: Math.random() * width,
          y: Math.random() * height,
          r: 1.2 + Math.random() * 2.4,
          vx: 3 + Math.random() * 6,
          vy: -1.5 - Math.random() * 4,
          alpha: 0.15 + Math.random() * 0.28,
          phase: Math.random() * Math.PI * 2,
          isBokeh: i < 6,
        });
      }
    } else if (atmosphere === 'starry') {
      const hues = ['#FFFFFF', '#DCE8FF', '#F8E7C2', '#C5D4FF'];
      for (let i = 0; i < 95; i += 1) {
        const layer = i % 3;
        starPool.push({
          x: Math.random() * width,
          y: Math.random() * height * 0.86,
          r: layer === 2 ? 1.8 + Math.random() * 1.4 : layer === 1 ? 1.1 + Math.random() * 0.9 : 0.7 + Math.random() * 0.7,
          layer,
          speed: 0.8 + Math.random() * 2.4,
          phase: Math.random() * Math.PI * 2,
          hue: hues[i % hues.length],
        });
      }
    } else if (atmosphere === 'sea') {
      for (let i = 0; i < 58; i += 1) {
        seaGlints.push({
          x: Math.random() * width,
          y: height * (0.34 + Math.random() * 0.44),
          size: 1.5 + Math.random() * 3.8,
          phase: Math.random() * Math.PI * 2,
          speed: 1.6 + Math.random() * 2.8,
        });
      }
    } else if (atmosphere === 'ocean') {
      for (let i = 0; i < 52; i += 1) {
        const isBio = i >= 28;
        oceanBubbles.push({
          x: Math.random() * width,
          y: Math.random() * height,
          r: isBio ? 1.5 + Math.random() * 2.6 : 2.2 + Math.random() * 6.2,
          vy: isBio ? -(5 + Math.random() * 10) : -(16 + Math.random() * 28),
          wobbleAmp: isBio ? 18 + Math.random() * 24 : 8 + Math.random() * 16,
          wobbleSpeed: 0.8 + Math.random() * 1.4,
          phase: Math.random() * Math.PI * 2,
          isBio,
        });
      }
    } else if (atmosphere === 'nature') {
      const leafColors = [
        'rgba(102, 146, 98, 0.56)',
        'rgba(136, 174, 114, 0.52)',
        'rgba(172, 192, 128, 0.48)',
        'rgba(82, 124, 86, 0.45)',
      ];
      for (let i = 0; i < 18; i += 1) {
        leafPool.push({
          x: Math.random() * width,
          y: Math.random() * height,
          size: 6 + Math.random() * 8,
          vx: 10 + Math.random() * 16,
          vy: 14 + Math.random() * 18,
          rot: Math.random() * Math.PI * 2,
          rotSpeed: (Math.random() - 0.5) * 1.1,
          swayAmp: 16 + Math.random() * 24,
          phase: Math.random() * Math.PI * 2,
          color: leafColors[i % leafColors.length],
        });
      }
      for (let i = 0; i < 28; i += 1) {
        fireflyPool.push({
          x: Math.random() * width,
          y: Math.random() * height,
          r: 1.8 + Math.random() * 2.6,
          angle: Math.random() * Math.PI * 2,
          speed: 8 + Math.random() * 14,
          phase: Math.random() * Math.PI * 2,
        });
      }
    }

    let rafId = 0;
    let lastTime = performance.now();
    let nextShootingStarAt = lastTime + 1800;

    const drawFrame = (now: number) => {
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;
      const t = now / 1000;
      const activeStrength = 0.2 + intensityRef.current * 0.8;

      ctx.clearRect(0, 0, width, height);

      if (atmosphere === 'warm') {
        // Golden sunlit dust motes & warm dreamy bokeh drifting through diagonal sunbeams
        for (const p of dustPool) {
          p.x += (p.vx + Math.sin(t * 0.6 + p.phase) * 6) * dt;
          p.y += (p.vy + Math.cos(t * 0.5 + p.phase) * 4) * dt;
          if (p.x > width + 40) p.x = -30;
          if (p.y < -40) p.y = height + 30;

          // Brighter shimmer inside diagonal sunlight corridor
          const diag = Math.abs(p.x / width - 0.35 - (p.y / height) * 0.25);
          const beamBoost = Math.max(0.45, 1.35 - diag * 1.4);
          const pulse = 0.65 + 0.35 * Math.sin(t * 1.4 + p.phase);
          const a = Math.min(0.85, p.alpha * beamBoost * pulse * activeStrength);

          if (p.isBokeh) {
            const grad = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r);
            grad.addColorStop(0, `rgba(255, 240, 200, ${a})`);
            grad.addColorStop(0.65, `rgba(246, 204, 148, ${a * 0.45})`);
            grad.addColorStop(1, 'rgba(246, 204, 148, 0)');
            ctx.fillStyle = grad;
            ctx.beginPath();
            ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
            ctx.fill();
          } else {
            ctx.fillStyle = `rgba(255, 244, 214, ${a})`;
            ctx.beginPath();
            ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
            ctx.fill();
          }
        }
      } else if (atmosphere === 'minimal') {
        // Gentle daylight brightness breath & ultra-calm architectural light motes
        const lightShift = 0.045 * (0.5 + 0.5 * Math.sin(t * 0.45)) * activeStrength;
        const skyGrad = ctx.createLinearGradient(0, 0, width * 0.85, height * 0.85);
        skyGrad.addColorStop(0, `rgba(255, 255, 252, ${lightShift * 1.7})`);
        skyGrad.addColorStop(0.55, `rgba(248, 246, 240, ${lightShift * 0.4})`);
        skyGrad.addColorStop(1, 'rgba(220, 218, 212, 0)');
        ctx.fillStyle = skyGrad;
        ctx.fillRect(0, 0, width, height);

        for (const p of dustPool) {
          p.x += (p.vx + Math.sin(t * 0.4 + p.phase) * 3) * dt;
          p.y += p.vy * dt;
          if (p.x > width + 20) p.x = -20;
          if (p.y < -20) p.y = height + 20;
          const a = p.alpha * (0.6 + 0.4 * Math.sin(t * 1.1 + p.phase)) * activeStrength;
          ctx.fillStyle = `rgba(255, 255, 250, ${a})`;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.isBokeh ? p.r * 2.2 : p.r, 0, Math.PI * 2);
          ctx.fill();
        }
      } else if (atmosphere === 'starry') {
        // Multi-layer twinkling stars
        for (const s of starPool) {
          const twinkle = 0.28 + 0.72 * (0.5 + 0.5 * Math.sin(t * s.speed + s.phase));
          const a = twinkle * activeStrength;
          ctx.save();
          ctx.globalAlpha = a;
          ctx.fillStyle = s.hue;
          ctx.beginPath();
          ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
          ctx.fill();

          // Soft 4-point cross sparkle on bright foreground stars
          if (s.layer === 2 && twinkle > 0.72) {
            const len = s.r * 4.2 * twinkle;
            ctx.strokeStyle = s.hue;
            ctx.lineWidth = 0.8;
            ctx.beginPath();
            ctx.moveTo(s.x - len, s.y);
            ctx.lineTo(s.x + len, s.y);
            ctx.moveTo(s.x, s.y - len);
            ctx.lineTo(s.x, s.y + len);
            ctx.stroke();
          }
          ctx.restore();
        }

        // Periodic shooting stars streaking across the sky
        if (now >= nextShootingStarAt && shootingStars.length < 2) {
          const fromRight = Math.random() > 0.35;
          const startX = fromRight ? width * (0.45 + Math.random() * 0.5) : width * (0.1 + Math.random() * 0.4);
          const startY = height * (0.05 + Math.random() * 0.32);
          const speed = 420 + Math.random() * 240;
          const angle = fromRight ? Math.PI * (0.74 + Math.random() * 0.1) : Math.PI * (0.16 + Math.random() * 0.1);
          shootingStars.push({
            x: startX,
            y: startY,
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed,
            length: 110 + Math.random() * 90,
            life: 0,
            maxLife: 0.75 + Math.random() * 0.45,
          });
          nextShootingStarAt = now + 2800 + Math.random() * 4200;
        }

        for (let i = shootingStars.length - 1; i >= 0; i -= 1) {
          const st = shootingStars[i];
          st.life += dt;
          st.x += st.vx * dt;
          st.y += st.vy * dt;

          const progress = st.life / st.maxLife;
          if (progress >= 1) {
            shootingStars.splice(i, 1);
            continue;
          }

          const fade = Math.sin(progress * Math.PI);
          const mag = Math.hypot(st.vx, st.vy) || 1;
          const tailX = st.x - (st.vx / mag) * st.length * fade;
          const tailY = st.y - (st.vy / mag) * st.length * fade;

          const grad = ctx.createLinearGradient(st.x, st.y, tailX, tailY);
          grad.addColorStop(0, `rgba(255, 252, 240, ${0.95 * fade * activeStrength})`);
          grad.addColorStop(0.35, `rgba(182, 208, 255, ${0.55 * fade * activeStrength})`);
          grad.addColorStop(1, 'rgba(182, 208, 255, 0)');

          ctx.strokeStyle = grad;
          ctx.lineWidth = 2.1;
          ctx.lineCap = 'round';
          ctx.beginPath();
          ctx.moveTo(st.x, st.y);
          ctx.lineTo(tailX, tailY);
          ctx.stroke();

          ctx.fillStyle = `rgba(255, 255, 255, ${0.95 * fade * activeStrength})`;
          ctx.beginPath();
          ctx.arc(st.x, st.y, 2.2, 0, Math.PI * 2);
          ctx.fill();
        }
      } else if (atmosphere === 'sea') {
        // Soft rolling translucent sea-foam waves reaching shore
        for (let w = 0; w < 3; w += 1) {
          const cycle = ((t * 0.14 + w * 0.33) % 1);
          const waveY = height * (0.58 + cycle * 0.36);
          const waveAlpha = Math.sin(cycle * Math.PI) * 0.24 * activeStrength;

          ctx.beginPath();
          for (let x = 0; x <= width; x += 28) {
            const yOffset =
              Math.sin(x * 0.008 + t * 1.1 + w * 2) * 10 +
              Math.cos(x * 0.017 - t * 0.7) * 5;
            if (x === 0) {
              ctx.moveTo(x, waveY + yOffset);
            } else {
              ctx.lineTo(x, waveY + yOffset);
            }
          }
          ctx.strokeStyle = `rgba(255, 255, 255, ${waveAlpha})`;
          ctx.lineWidth = 4 + (1 - cycle) * 4;
          ctx.lineCap = 'round';
          ctx.stroke();
        }

        // Sunlit sparkles dancing on turquoise water surface
        for (const g of seaGlints) {
          const shimmer = Math.pow(0.5 + 0.5 * Math.sin(t * g.speed + g.phase), 3);
          if (shimmer < 0.12) continue;
          const gx = g.x + Math.sin(t * 0.7 + g.phase) * 8;
          const a = shimmer * 0.78 * activeStrength;
          ctx.save();
          ctx.globalAlpha = a;
          ctx.fillStyle = '#FFFFFF';
          ctx.beginPath();
          ctx.ellipse(gx, g.y, g.size * 1.9, g.size * 0.55, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
      } else if (atmosphere === 'ocean') {
        // Rising translucent air bubbles with crescent highlights + glowing bioluminescent motes
        for (const b of oceanBubbles) {
          b.y += b.vy * dt;
          const drawX = b.x + Math.sin(t * b.wobbleSpeed + b.phase) * b.wobbleAmp;

          if (b.y < -20) {
            b.y = height + 20;
            b.x = Math.random() * width;
          }

          if (b.isBio) {
            const glow = 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(t * 1.8 + b.phase));
            const grad = ctx.createRadialGradient(drawX, b.y, 0, drawX, b.y, b.r * 3.8);
            grad.addColorStop(0, `rgba(146, 245, 240, ${0.8 * glow * activeStrength})`);
            grad.addColorStop(0.45, `rgba(74, 214, 216, ${0.32 * glow * activeStrength})`);
            grad.addColorStop(1, 'rgba(74, 214, 216, 0)');
            ctx.fillStyle = grad;
            ctx.beginPath();
            ctx.arc(drawX, b.y, b.r * 3.8, 0, Math.PI * 2);
            ctx.fill();
          } else {
            const a = 0.42 * activeStrength;
            ctx.strokeStyle = `rgba(182, 240, 248, ${a})`;
            ctx.fillStyle = `rgba(148, 232, 245, ${a * 0.24})`;
            ctx.lineWidth = 1.1;
            ctx.beginPath();
            ctx.arc(drawX, b.y, b.r, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();

            // Tiny bubble specular highlight dot
            ctx.fillStyle = `rgba(255, 255, 255, ${a * 1.3})`;
            ctx.beginPath();
            ctx.arc(drawX - b.r * 0.32, b.y - b.r * 0.32, Math.max(0.8, b.r * 0.24), 0, Math.PI * 2);
            ctx.fill();
          }
        }
      } else if (atmosphere === 'nature') {
        // Gentle translucent falling leaves drifting on forest breeze
        for (const lf of leafPool) {
          lf.y += lf.vy * dt;
          lf.x += (lf.vx + Math.sin(t * 1.1 + lf.phase) * lf.swayAmp) * dt;
          lf.rot += lf.rotSpeed * dt;

          if (lf.y > height + 30 || lf.x > width + 40) {
            lf.y = -24;
            lf.x = Math.random() * width * 0.9;
          }

          ctx.save();
          ctx.translate(lf.x, lf.y);
          ctx.rotate(lf.rot + Math.sin(t * 1.5 + lf.phase) * 0.35);
          ctx.globalAlpha = 0.72 * activeStrength;
          ctx.fillStyle = lf.color;
          ctx.beginPath();
          ctx.moveTo(0, -lf.size);
          ctx.quadraticCurveTo(lf.size * 0.78, 0, 0, lf.size);
          ctx.quadraticCurveTo(-lf.size * 0.78, 0, 0, -lf.size);
          ctx.fill();
          // Delicate leaf center vein
          ctx.strokeStyle = 'rgba(255, 252, 236, 0.35)';
          ctx.lineWidth = 0.75;
          ctx.beginPath();
          ctx.moveTo(0, -lf.size * 0.75);
          ctx.lineTo(0, lf.size * 0.75);
          ctx.stroke();
          ctx.restore();
        }

        // Drifting forest fireflies / sunlit pollen motes
        for (const f of fireflyPool) {
          f.angle += (Math.sin(t * 0.7 + f.phase) * 0.9) * dt;
          f.x += Math.cos(f.angle) * f.speed * dt;
          f.y += Math.sin(f.angle) * f.speed * dt - 3 * dt;

          if (f.x < -20) f.x = width + 20;
          if (f.x > width + 20) f.x = -20;
          if (f.y < -20) f.y = height + 20;
          if (f.y > height + 20) f.y = -20;

          const glow = 0.3 + 0.7 * (0.5 + 0.5 * Math.sin(t * 2.1 + f.phase));
          const grad = ctx.createRadialGradient(f.x, f.y, 0, f.x, f.y, f.r * 4.5);
          grad.addColorStop(0, `rgba(255, 248, 196, ${0.85 * glow * activeStrength})`);
          grad.addColorStop(0.5, `rgba(218, 236, 152, ${0.32 * glow * activeStrength})`);
          grad.addColorStop(1, 'rgba(218, 236, 152, 0)');
          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.arc(f.x, f.y, f.r * 4.5, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      rafId = window.requestAnimationFrame(drawFrame);
    };

    rafId = window.requestAnimationFrame(drawFrame);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
    };
  }, [atmosphere]);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 -z-10 overflow-hidden transition-colors duration-700"
      style={{ background: palette.canvasGradient }}
    >
      {/* 1. FULL-BLEED PHOTOGRAPHIC ART BACKDROPS WITH SMOOTH CROSSFADE & KEN BURNS DRIFT */}
      {ATMOSPHERE_LIST.map((item) => {
        const isCurrent = item.id === atmosphere;
        return (
          <img
            key={item.id}
            src={item.imagePath}
            alt=""
            decoding="async"
            loading={isCurrent ? 'eager' : 'lazy'}
            className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-1000 ease-out ${
              isCurrent ? 'animate-ken-burns opacity-100' : 'opacity-0'
            }`}
          />
        );
      })}

      {/* 2. ADAPTIVE ATMOSPHERIC SCRIM VEIL (Preserves rich photo color while ensuring legible UI) */}
      <div
        className="absolute inset-0 transition-all duration-700"
        style={{ background: palette.backdropVeil }}
      />

      {/* 3. THEME-SPECIFIC VOLUMETRIC SVG / CSS LIGHT & SHADOW LAYER */}
      {atmosphere === 'warm' && (
        <div
          className="absolute inset-0 transition-opacity duration-500"
          style={{ opacity: 0.25 + intensity * 0.75 }}
        >
          <div
            className="animate-ray-sway absolute -top-36 left-[6%] h-[138%] w-[280px] origin-top blur-2xl"
            style={{
              background:
                'linear-gradient(180deg, rgba(255, 240, 206, 0.44) 0%, rgba(255, 224, 176, 0.14) 55%, transparent 100%)',
            }}
          />
          <div
            className="animate-ray-sway absolute -top-40 left-[38%] h-[132%] w-[230px] origin-top blur-2xl"
            style={{
              animationDelay: '-5.5s',
              background:
                'linear-gradient(180deg, rgba(255, 236, 196, 0.36) 0%, rgba(246, 206, 168, 0.1) 52%, transparent 100%)',
            }}
          />
        </div>
      )}

      {atmosphere === 'minimal' && (
        <div
          className="absolute inset-0 transition-opacity duration-500"
          style={{ opacity: 0.22 + intensity * 0.78 }}
        >
          {/* Soft swaying window mullion & botanical leaf shadow cast across plaster */}
          <svg
            viewBox="0 0 1200 800"
            preserveAspectRatio="xMidYMid slice"
            className="animate-komorebi absolute -top-10 -left-10 h-[112%] w-[112%] opacity-35"
          >
            <g style={{ filter: 'blur(22px)' }}>
              <rect x="120" y="-40" width="22" height="900" transform="rotate(14 120 0)" fill="rgba(48, 46, 42, 0.14)" />
              <rect x="480" y="-40" width="18" height="900" transform="rotate(14 480 0)" fill="rgba(48, 46, 42, 0.11)" />
              <rect x="-40" y="300" width="1300" height="18" transform="rotate(10 600 300)" fill="rgba(48, 46, 42, 0.10)" />
              <ellipse cx="860" cy="210" rx="150" ry="42" transform="rotate(-24 860 210)" fill="rgba(54, 52, 46, 0.14)" />
              <ellipse cx="980" cy="310" rx="120" ry="34" transform="rotate(12 980 310)" fill="rgba(54, 52, 46, 0.12)" />
              <ellipse cx="770" cy="340" rx="105" ry="30" transform="rotate(-38 770 340)" fill="rgba(54, 52, 46, 0.11)" />
            </g>
          </svg>
        </div>
      )}

      {atmosphere === 'starry' && (
        <div
          className="absolute inset-0 transition-opacity duration-500"
          style={{ opacity: 0.28 + intensity * 0.72 }}
        >
          {/* Subtle aurora & moonlight breathing glow */}
          <div
            className="animate-orb-a absolute -top-24 left-[12%] h-[360px] w-[540px] rounded-full blur-[110px]"
            style={{
              background:
                'radial-gradient(ellipse, rgba(114, 152, 238, 0.24) 0%, rgba(164, 146, 224, 0.10) 50%, transparent 74%)',
            }}
          />
          <div
            className="animate-orb-b absolute top-[14%] right-[8%] h-[320px] w-[420px] rounded-full blur-[100px]"
            style={{
              background:
                'radial-gradient(ellipse, rgba(242, 224, 174, 0.18) 0%, rgba(132, 168, 240, 0.08) 55%, transparent 75%)',
            }}
          />
        </div>
      )}

      {atmosphere === 'sea' && (
        <div
          className="absolute inset-0 transition-opacity duration-500"
          style={{ opacity: 0.25 + intensity * 0.75 }}
        >
          {/* Wispy sunlit coastal clouds drifting softly across the upper sky */}
          <div
            className="animate-cloud-drift absolute top-[6%] left-[-12%] h-28 w-[340px] rounded-full blur-3xl"
            style={{ background: 'rgba(255, 255, 255, 0.42)' }}
          />
          <div
            className="animate-cloud-drift absolute top-[14%] left-[25%] h-24 w-[280px] rounded-full blur-3xl"
            style={{ background: 'rgba(255, 255, 255, 0.34)', animationDelay: '-14s' }}
          />
        </div>
      )}

      {atmosphere === 'ocean' && (
        <div
          className="absolute inset-0 transition-opacity duration-500"
          style={{ opacity: 0.3 + intensity * 0.7 }}
        >
          {/* Underwater volumetric sunlit god-rays swaying gently from surface */}
          <div
            className="animate-underwater-ray absolute -top-28 left-[10%] h-[118%] w-[200px] origin-top blur-2xl"
            style={{
              background:
                'linear-gradient(180deg, rgba(132, 236, 246, 0.32) 0%, rgba(62, 186, 202, 0.10) 60%, transparent 100%)',
            }}
          />
          <div
            className="animate-underwater-ray absolute -top-28 left-[44%] h-[122%] w-[260px] origin-top blur-2xl"
            style={{
              animationDelay: '-4.2s',
              background:
                'linear-gradient(180deg, rgba(112, 228, 224, 0.28) 0%, rgba(44, 160, 184, 0.08) 58%, transparent 100%)',
            }}
          />
          <div
            className="animate-underwater-ray absolute -top-28 left-[75%] h-[114%] w-[190px] origin-top blur-2xl"
            style={{
              animationDelay: '-7.5s',
              background:
                'linear-gradient(180deg, rgba(126, 232, 248, 0.26) 0%, rgba(36, 138, 170, 0.07) 56%, transparent 100%)',
            }}
          />
        </div>
      )}

      {atmosphere === 'nature' && (
        <div
          className="absolute inset-0 transition-opacity duration-500"
          style={{ opacity: 0.25 + intensity * 0.75 }}
        >
          {/* Komorebi dappled forest sunlight shafts swaying gently */}
          <div
            className="animate-ray-sway absolute -top-32 left-[14%] h-[130%] w-[210px] origin-top blur-2xl"
            style={{
              background:
                'linear-gradient(180deg, rgba(255, 250, 214, 0.36) 0%, rgba(214, 232, 178, 0.12) 55%, transparent 100%)',
            }}
          />
          <div
            className="animate-ray-sway absolute -top-36 left-[58%] h-[128%] w-[240px] origin-top blur-2xl"
            style={{
              animationDelay: '-6s',
              background:
                'linear-gradient(180deg, rgba(252, 248, 210, 0.30) 0%, rgba(198, 222, 166, 0.10) 52%, transparent 100%)',
            }}
          />
        </div>
      )}

      {/* 4. 60FPS HTML5 CANVAS LIVING PARTICLE & LIGHT SIMULATION LAYER */}
      <canvas
        ref={canvasRef}
        className="absolute inset-0 h-full w-full"
      />

      {/* 5. SUBTLE PAPER GRAIN OVERLAY WHEN PAPER SURFACE IS CHOSEN */}
      {surface === 'paper' && (
        <svg
          className={`absolute inset-0 h-full w-full ${
            palette.isDark
              ? 'opacity-[0.035] mix-blend-screen'
              : 'opacity-[0.04] mix-blend-multiply'
          }`}
          xmlns="http://www.w3.org/2000/svg"
        >
          <filter id="sanctuaryGrainFilter">
            <feTurbulence
              type="fractalNoise"
              baseFrequency="0.82"
              numOctaves="3"
              stitchTiles="stitch"
            />
            <feColorMatrix type="saturate" values="0" />
          </filter>
          <rect width="100%" height="100%" filter="url(#sanctuaryGrainFilter)" />
        </svg>
      )}
    </div>
  );
}
