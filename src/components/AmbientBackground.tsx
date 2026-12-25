import type { ThemeMode } from '../types';

interface AmbientBackgroundProps {
  theme: ThemeMode;
}

const FIREFLIES = [
  { left: '9%', top: '24%', size: 4.5, delay: '0s', duration: '8.5s' },
  { left: '21%', top: '66%', size: 3.5, delay: '1.6s', duration: '7.4s' },
  { left: '34%', top: '32%', size: 5, delay: '0.8s', duration: '9.4s' },
  { left: '52%', top: '78%', size: 4, delay: '2.4s', duration: '8.1s' },
  { left: '68%', top: '20%', size: 4.5, delay: '1.2s', duration: '10.2s' },
  { left: '82%', top: '54%', size: 5, delay: '3.1s', duration: '7.8s' },
  { left: '90%', top: '28%', size: 4, delay: '0.5s', duration: '8.9s' },
];

const STARS = [
  { left: '12%', top: '10%', size: 2.2, delay: '0s' },
  { left: '28%', top: '14%', size: 1.8, delay: '1.2s' },
  { left: '46%', top: '8%', size: 2.6, delay: '2.4s' },
  { left: '65%', top: '12%', size: 2, delay: '0.6s' },
  { left: '83%', top: '15%', size: 2.4, delay: '1.9s' },
];

export function AmbientBackground({ theme }: AmbientBackgroundProps) {
  const isTwilight = theme === 'twilight';

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 -z-10 overflow-hidden transition-colors duration-700"
    >
      {/* Warm Cotton / Parchment Paper (Daylight) vs Warm Lamp-lit Desk Ink Paper (Twilight) */}
      <div
        className={`absolute inset-0 transition-colors duration-700 ${
          isTwilight
            ? 'bg-gradient-to-b from-[#1e1b18] via-[#1a1714] to-[#151210]'
            : 'bg-gradient-to-b from-[#f7f1e5] via-[#f4ecdd] to-[#efe5d3]'
        }`}
      />

      {/* Subtle SVG feTurbulence Tactile Paper Fiber Grain */}
      <svg
        className={`absolute inset-0 h-full w-full ${
          isTwilight ? 'opacity-[0.045] mix-blend-screen' : 'opacity-[0.042] mix-blend-multiply'
        }`}
        xmlns="http://www.w3.org/2000/svg"
      >
        <filter id="paperGrainFilter">
          <feTurbulence
            type="fractalNoise"
            baseFrequency="0.82"
            numOctaves="3"
            stitchTiles="stitch"
          />
          <feColorMatrix type="saturate" values="0" />
        </filter>
        <rect width="100%" height="100%" filter="url(#paperGrainFilter)" />
      </svg>

      {/* Soft warm reading-lamp glow (Twilight) or sunlit window watercolor wash (Daylight) */}
      <div
        className={`absolute -top-32 -left-24 h-[460px] w-[460px] rounded-full blur-3xl transition-colors duration-700 ${
          isTwilight ? 'bg-[#d99b6a]/10' : 'bg-[#f2cfb3]/38'
        }`}
      />
      <div
        className={`absolute top-1/3 -right-24 h-[440px] w-[440px] rounded-full blur-3xl transition-colors duration-700 ${
          isTwilight ? 'bg-[#b59472]/8' : 'bg-[#e6dac6]/50'
        }`}
      />
      <div
        className={`absolute -bottom-32 left-1/3 h-[420px] w-[420px] rounded-full blur-3xl transition-colors duration-700 ${
          isTwilight ? 'bg-[#8f6c50]/10' : 'bg-[#eedcc9]/45'
        }`}
      />

      {/* Soft watercolor storybook drifting clouds */}
      <svg
        viewBox="0 0 1440 420"
        fill="none"
        className="animate-drift-cloud absolute top-12 -left-20 w-[122%] max-w-none opacity-45 dark:opacity-10"
      >
        <path
          d="M90 190C90 155 120 128 158 130C173 96 212 75 254 84C284 62 332 66 356 96C395 96 426 125 426 162C426 196 398 220 362 220H145C114 220 90 208 90 190Z"
          fill={isTwilight ? '#8c7a69' : '#fffdf8'}
        />
        <path
          d="M940 130C940 100 966 78 998 80C1012 50 1048 34 1084 42C1112 22 1154 28 1174 54C1208 55 1234 80 1234 112C1234 142 1210 162 1178 162H986C958 162 940 148 940 130Z"
          fill={isTwilight ? '#9a8470' : '#fffcf5'}
        />
      </svg>

      {/* Cozy Twilight Stars & Warm Crescent Moon */}
      {isTwilight && (
        <div className="absolute inset-0">
          <svg
            viewBox="0 0 80 80"
            className="animate-float-slow absolute top-20 right-[10%] h-12 w-12 opacity-35"
          >
            <path
              d="M48 14C34.2 14 23 25.2 23 39C23 52.8 34.2 64 48 64C53.6 64 58.8 62.1 63 58.9C59.8 60.1 56.3 60.8 52.7 60.8C39.9 60.8 29.5 50.4 29.5 37.6C29.5 27.6 35.8 19.1 44.7 15.8C45.8 15.1 46.9 14.5 48 14Z"
              fill="#f3cfa0"
            />
          </svg>
          {STARS.map((star, i) => (
            <span
              key={i}
              className="animate-twinkle absolute rounded-full bg-[#f5dfc0]"
              style={{
                left: star.left,
                top: star.top,
                width: `${star.size}px`,
                height: `${star.size}px`,
                animationDelay: star.delay,
              }}
            />
          ))}
        </div>
      )}

      {/* Subtle warm lamp-lit dust motes / fireflies */}
      {FIREFLIES.map((particle, idx) => (
        <span
          key={idx}
          className={`absolute rounded-full ${
            isTwilight
              ? 'animate-firefly bg-[#f5d59c] shadow-[0_0_10px_2px_rgba(245,213,156,0.4)]'
              : 'animate-sunmote bg-[#e2b692]/60 shadow-[0_0_8px_1px_rgba(226,182,146,0.3)]'
          }`}
          style={{
            left: particle.left,
            top: particle.top,
            width: `${particle.size}px`,
            height: `${particle.size}px`,
            animationDelay: particle.delay,
            animationDuration: particle.duration,
          }}
        />
      ))}
    </div>
  );
}
