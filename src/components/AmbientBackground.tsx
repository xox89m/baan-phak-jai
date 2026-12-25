import { ATMOSPHERE_PALETTES } from '../data/themes';
import type { AtmosphereId, SurfaceStyle } from '../types';

interface AmbientBackgroundProps {
  atmosphere: AtmosphereId;
  surface: SurfaceStyle;
  lightIntensity: number; // 0 to 100
}

const STAR_FIELD = [
  { left: '8%', top: '11%', size: 2.2, delay: '0s', dur: '3.4s' },
  { left: '19%', top: '24%', size: 1.8, delay: '1.1s', dur: '4.1s' },
  { left: '29%', top: '9%', size: 2.6, delay: '2.1s', dur: '3.6s' },
  { left: '42%', top: '18%', size: 1.9, delay: '0.7s', dur: '4.8s' },
  { left: '54%', top: '12%', size: 2.8, delay: '1.8s', dur: '3.2s' },
  { left: '66%', top: '22%', size: 2, delay: '0.4s', dur: '4.5s' },
  { left: '77%', top: '10%', size: 2.5, delay: '2.6s', dur: '3.8s' },
  { left: '89%', top: '19%', size: 2.1, delay: '1.4s', dur: '4.2s' },
  { left: '14%', top: '44%', size: 1.7, delay: '2.2s', dur: '5.1s' },
  { left: '38%', top: '39%', size: 2.2, delay: '0.9s', dur: '4.3s' },
  { left: '72%', top: '38%', size: 1.8, delay: '1.7s', dur: '4.7s' },
  { left: '92%', top: '47%', size: 2.4, delay: '0.2s', dur: '3.9s' },
];

const FLOATING_MOTES = [
  { left: '10%', top: '28%', size: 4.5, delay: '0s', duration: '9.2s' },
  { left: '24%', top: '68%', size: 3.5, delay: '1.8s', duration: '8.4s' },
  { left: '41%', top: '34%', size: 5, delay: '0.9s', duration: '10.1s' },
  { left: '58%', top: '76%', size: 4, delay: '2.5s', duration: '8.8s' },
  { left: '74%', top: '24%', size: 4.5, delay: '1.2s', duration: '11.2s' },
  { left: '86%', top: '58%', size: 5, delay: '3.1s', duration: '9.5s' },
];

const OCEAN_BUBBLES = [
  { left: '14%', bottom: '8%', size: 6, delay: '0s', duration: '12s' },
  { left: '28%', bottom: '12%', size: 4, delay: '2.4s', duration: '10.5s' },
  { left: '48%', bottom: '6%', size: 7, delay: '4.1s', duration: '13.5s' },
  { left: '67%', bottom: '14%', size: 5, delay: '1.5s', duration: '11.2s' },
  { left: '84%', bottom: '9%', size: 6.5, delay: '3.6s', duration: '12.8s' },
];

export function AmbientBackground({
  atmosphere,
  surface,
  lightIntensity,
}: AmbientBackgroundProps) {
  const palette = ATMOSPHERE_PALETTES[atmosphere];
  const intensity = Math.max(0, Math.min(1, lightIntensity / 100));

  // Optical refraction orb colors tailored to each atmosphere so Liquid Glass catches real color depth
  const orbColors: Record<AtmosphereId, [string, string, string]> = {
    warm: ['rgba(235, 186, 134, 0.52)', 'rgba(222, 165, 146, 0.44)', 'rgba(182, 202, 174, 0.38)'],
    minimal: ['rgba(218, 214, 204, 0.52)', 'rgba(195, 205, 199, 0.40)', 'rgba(236, 232, 224, 0.56)'],
    starry: ['rgba(104, 132, 222, 0.34)', 'rgba(164, 140, 212, 0.22)', 'rgba(222, 198, 148, 0.16)'],
    sea: ['rgba(106, 196, 208, 0.42)', 'rgba(232, 211, 180, 0.45)', 'rgba(136, 208, 198, 0.36)'],
    ocean: ['rgba(44, 168, 192, 0.34)', 'rgba(46, 178, 152, 0.24)', 'rgba(28, 114, 168, 0.32)'],
    nature: ['rgba(138, 182, 142, 0.44)', 'rgba(214, 204, 164, 0.42)', 'rgba(108, 154, 124, 0.34)'],
  };

  const [orbA, orbB, orbC] = orbColors[atmosphere];

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 -z-10 overflow-hidden transition-colors duration-700"
      style={{ background: palette.canvasGradient }}
    >
      {/* Animated Atmospheric Optical Orbs — create real light refraction behind Liquid Glass cards */}
      <div
        className="absolute inset-0 transition-opacity duration-500"
        style={{ opacity: 0.25 + intensity * 0.75 }}
      >
        <div
          className="animate-orb-a absolute -top-28 -left-24 h-[460px] w-[460px] rounded-full blur-[88px] sm:h-[560px] sm:w-[560px]"
          style={{ background: `radial-gradient(circle, ${orbA} 0%, transparent 72%)` }}
        />
        <div
          className="animate-orb-b absolute top-1/4 -right-28 h-[440px] w-[440px] rounded-full blur-[96px] sm:h-[540px] sm:w-[540px]"
          style={{ background: `radial-gradient(circle, ${orbB} 0%, transparent 72%)` }}
        />
        <div
          className="animate-orb-a absolute -bottom-32 left-1/4 h-[420px] w-[420px] rounded-full blur-[90px] sm:h-[500px] sm:w-[500px]"
          style={{
            background: `radial-gradient(circle, ${orbC} 0%, transparent 72%)`,
            animationDelay: '-8s',
          }}
        />
      </div>

      {/* THEME 1: WARM — Angled golden-hour window sunbeams & warm floating dust motes */}
      {atmosphere === 'warm' && (
        <div
          className="absolute inset-0 transition-opacity duration-500"
          style={{ opacity: intensity }}
        >
          <div
            className="animate-ray-sway absolute -top-36 left-[8%] h-[135%] w-[260px] origin-top blur-2xl"
            style={{
              background:
                'linear-gradient(180deg, rgba(255, 236, 198, 0.46) 0%, rgba(255, 224, 178, 0.14) 55%, transparent 100%)',
            }}
          />
          <div
            className="animate-ray-sway absolute -top-40 left-[38%] h-[130%] w-[210px] origin-top blur-2xl"
            style={{
              animationDelay: '-5s',
              background:
                'linear-gradient(180deg, rgba(255, 232, 194, 0.36) 0%, rgba(246, 206, 168, 0.1) 50%, transparent 100%)',
            }}
          />
          {FLOATING_MOTES.map((m, i) => (
            <span
              key={i}
              className="animate-firefly absolute rounded-full bg-[#DFB07D]/70 shadow-[0_0_10px_2px_rgba(223,176,125,0.35)]"
              style={{
                left: m.left,
                top: m.top,
                width: `${m.size}px`,
                height: `${m.size}px`,
                animationDelay: m.delay,
                animationDuration: m.duration,
              }}
            />
          ))}
        </div>
      )}

      {/* THEME 2: MINIMAL — Architectural gallery soft skylight & quiet shadow plane */}
      {atmosphere === 'minimal' && (
        <div
          className="absolute inset-0 transition-opacity duration-500"
          style={{ opacity: intensity }}
        >
          <div
            className="absolute -top-24 right-[10%] h-[520px] w-[520px] rounded-full blur-[110px]"
            style={{
              background:
                'radial-gradient(circle, rgba(255, 255, 255, 0.85) 0%, rgba(255,255,255,0) 70%)',
            }}
          />
          <div
            className="animate-ray-sway absolute -top-32 left-[18%] h-[125%] w-[320px] origin-top blur-3xl"
            style={{
              background:
                'linear-gradient(180deg, rgba(255,255,255,0.52) 0%, rgba(220,218,210,0.14) 60%, transparent 100%)',
            }}
          />
        </div>
      )}

      {/* THEME 3: STARRY — Twinkling starfield, subtle shooting star, serene crescent moon */}
      {atmosphere === 'starry' && (
        <div
          className="absolute inset-0 transition-opacity duration-500"
          style={{ opacity: Math.max(0.25, intensity) }}
        >
          {/* Serene crescent moon */}
          <svg
            viewBox="0 0 88 88"
            className="animate-float-slow absolute top-14 right-[9%] h-14 w-14 opacity-55"
          >
            <defs>
              <radialGradient id="moonAura" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#E6D8B5" stopOpacity="0.4" />
                <stop offset="100%" stopColor="#E6D8B5" stopOpacity="0" />
              </radialGradient>
            </defs>
            <circle cx="44" cy="44" r="40" fill="url(#moonAura)" />
            <path
              d="M50 18C36.8 18 26 28.8 26 42C26 55.2 36.8 66 50 66C55.4 66 60.4 64.2 64.4 61.1C61.3 62.2 58 62.8 54.5 62.8C42.2 62.8 32.2 52.8 32.2 40.5C32.2 30.8 38.3 22.7 46.8 19.6C47.9 19 48.9 18.4 50 18Z"
              fill="#F3E5C2"
            />
          </svg>

          {/* Subtle shooting star */}
          <div
            className="animate-shooting-star absolute top-[18%] right-[16%] h-[1.5px] w-36 rounded-full"
            style={{
              background:
                'linear-gradient(90deg, rgba(240,245,255,0.95) 0%, rgba(154,180,245,0.35) 45%, transparent 100%)',
            }}
          />

          {/* Layered twinkling stars */}
          {STAR_FIELD.map((star, idx) => (
            <span
              key={idx}
              className="animate-twinkle absolute rounded-full bg-[#EDF2FF] shadow-[0_0_8px_1px_rgba(210,224,255,0.55)]"
              style={{
                left: star.left,
                top: star.top,
                width: `${star.size}px`,
                height: `${star.size}px`,
                animationDelay: star.delay,
                animationDuration: star.dur,
              }}
            />
          ))}
        </div>
      )}

      {/* THEME 4: SEA — Sunlit turquoise water-surface caustic shimmer & coastal sand warmth */}
      {atmosphere === 'sea' && (
        <div
          className="absolute inset-0 transition-opacity duration-500"
          style={{ opacity: intensity }}
        >
          <svg
            viewBox="0 0 1200 720"
            preserveAspectRatio="none"
            className="animate-caustic-wave absolute inset-0 h-full w-full opacity-45"
          >
            <path
              d="M-60 220C140 165 320 265 540 205C760 145 960 245 1260 185"
              stroke="rgba(255,255,255,0.75)"
              strokeWidth="26"
              strokeLinecap="round"
              fill="none"
              style={{ filter: 'blur(18px)' }}
            />
            <path
              d="M-40 440C180 390 380 490 620 420C860 350 1020 450 1260 400"
              stroke="rgba(128, 212, 222, 0.45)"
              strokeWidth="36"
              strokeLinecap="round"
              fill="none"
              style={{ filter: 'blur(24px)' }}
            />
            <path
              d="M-40 620C220 580 460 640 740 595C980 558 1120 610 1260 590"
              stroke="rgba(232, 210, 178, 0.55)"
              strokeWidth="44"
              strokeLinecap="round"
              fill="none"
              style={{ filter: 'blur(26px)' }}
            />
          </svg>
        </div>
      )}

      {/* THEME 5: OCEAN — Deep underwater sunlit god-rays & rising bioluminescent bubbles */}
      {atmosphere === 'ocean' && (
        <div
          className="absolute inset-0 transition-opacity duration-500"
          style={{ opacity: Math.max(0.25, intensity) }}
        >
          <div
            className="animate-underwater-ray absolute -top-24 left-[12%] h-[115%] w-[180px] origin-top blur-2xl"
            style={{
              background:
                'linear-gradient(180deg, rgba(114, 224, 236, 0.28) 0%, rgba(56, 172, 190, 0.08) 65%, transparent 100%)',
            }}
          />
          <div
            className="animate-underwater-ray absolute -top-24 left-[46%] h-[120%] w-[240px] origin-top blur-2xl"
            style={{
              animationDelay: '-4.2s',
              background:
                'linear-gradient(180deg, rgba(98, 216, 210, 0.24) 0%, rgba(44, 152, 174, 0.07) 60%, transparent 100%)',
            }}
          />
          <div
            className="animate-underwater-ray absolute -top-24 left-[76%] h-[110%] w-[170px] origin-top blur-2xl"
            style={{
              animationDelay: '-7.5s',
              background:
                'linear-gradient(180deg, rgba(116, 220, 238, 0.22) 0%, rgba(36, 134, 166, 0.06) 58%, transparent 100%)',
            }}
          />
          {OCEAN_BUBBLES.map((b, idx) => (
            <span
              key={idx}
              className="animate-bubble-rise absolute rounded-full border border-[#8EE3EE]/45 bg-[#8EE3EE]/18 shadow-[0_0_12px_2px_rgba(120,224,238,0.28)]"
              style={{
                left: b.left,
                bottom: b.bottom,
                width: `${b.size}px`,
                height: `${b.size}px`,
                animationDelay: b.delay,
                animationDuration: b.duration,
              }}
            />
          ))}
        </div>
      )}

      {/* THEME 6: NATURE — Komorebi dappled sunlight filtering through gentle leaf shadows */}
      {atmosphere === 'nature' && (
        <div
          className="absolute inset-0 transition-opacity duration-500"
          style={{ opacity: intensity }}
        >
          <svg
            viewBox="0 0 1200 800"
            preserveAspectRatio="xMidYMid slice"
            className="animate-komorebi absolute -top-12 -left-12 h-[112%] w-[112%] opacity-45"
          >
            <g style={{ filter: 'blur(26px)' }}>
              <ellipse cx="220" cy="140" rx="160" ry="70" transform="rotate(-18 220 140)" fill="rgba(72, 110, 78, 0.20)" />
              <ellipse cx="380" cy="210" rx="115" ry="52" transform="rotate(14 380 210)" fill="rgba(255, 248, 220, 0.56)" />
              <ellipse cx="890" cy="170" rx="185" ry="78" transform="rotate(16 890 170)" fill="rgba(68, 106, 76, 0.18)" />
              <ellipse cx="760" cy="290" rx="125" ry="58" transform="rotate(-12 760 290)" fill="rgba(255, 249, 224, 0.5)" />
              <ellipse cx="1020" cy="540" rx="165" ry="68" transform="rotate(-20 1020 540)" fill="rgba(74, 114, 82, 0.16)" />
              <ellipse cx="260" cy="590" rx="150" ry="64" transform="rotate(18 260 590)" fill="rgba(248, 244, 218, 0.48)" />
            </g>
          </svg>
        </div>
      )}

      {/* Subtle Paper Grain when Paper surface is chosen (or whisper grain on Warm) */}
      {(surface === 'paper' || atmosphere === 'warm') && (
        <svg
          className={`absolute inset-0 h-full w-full ${
            palette.isDark
              ? 'opacity-[0.035] mix-blend-screen'
              : surface === 'paper'
                ? 'opacity-[0.042] mix-blend-multiply'
                : 'opacity-[0.022] mix-blend-multiply'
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
