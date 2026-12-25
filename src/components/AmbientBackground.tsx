import type { ThemeMode } from '../types';

interface AmbientBackgroundProps {
  theme: ThemeMode;
}

const FIREFLIES = [
  { left: '8%', top: '22%', size: 5, delay: '0s', duration: '8.5s' },
  { left: '19%', top: '64%', size: 4, delay: '1.6s', duration: '7.2s' },
  { left: '31%', top: '34%', size: 6, delay: '0.8s', duration: '9.4s' },
  { left: '47%', top: '78%', size: 4, delay: '2.4s', duration: '8.1s' },
  { left: '62%', top: '18%', size: 5, delay: '1.2s', duration: '10.2s' },
  { left: '74%', top: '52%', size: 6, delay: '3.1s', duration: '7.8s' },
  { left: '86%', top: '28%', size: 4, delay: '0.5s', duration: '8.9s' },
  { left: '91%', top: '72%', size: 5, delay: '2.0s', duration: '9.6s' },
  { left: '14%', top: '84%', size: 5, delay: '3.6s', duration: '8.3s' },
  { left: '54%', top: '44%', size: 4, delay: '4.1s', duration: '9.0s' },
];

const STARS = [
  { left: '12%', top: '10%', size: 2.5, delay: '0s' },
  { left: '26%', top: '14%', size: 2, delay: '1.2s' },
  { left: '42%', top: '8%', size: 3, delay: '2.4s' },
  { left: '58%', top: '13%', size: 2, delay: '0.6s' },
  { left: '71%', top: '9%', size: 2.5, delay: '1.9s' },
  { left: '84%', top: '16%', size: 3, delay: '3.0s' },
  { left: '93%', top: '11%', size: 2, delay: '1.4s' },
  { left: '6%', top: '32%', size: 2, delay: '2.1s' },
];

export function AmbientBackground({ theme }: AmbientBackgroundProps) {
  const isTwilight = theme === 'twilight';

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 -z-10 overflow-hidden transition-colors duration-700"
    >
      {/* Base warm atmospheric gradient */}
      <div
        className={`absolute inset-0 transition-opacity duration-700 ${
          isTwilight
            ? 'bg-gradient-to-b from-[#151222] via-[#1c182c] to-[#241e33]'
            : 'bg-gradient-to-b from-[#fdf8f2] via-[#fcf2e8] to-[#f2ecfa]'
        }`}
      />

      {/* Soft warm radial glows (peach & lavender) */}
      <div
        className={`absolute -top-28 -left-24 h-[440px] w-[440px] rounded-full blur-3xl transition-colors duration-700 ${
          isTwilight ? 'bg-[#a992e8]/12' : 'bg-[#f6cbb3]/42'
        }`}
      />
      <div
        className={`absolute top-1/3 -right-24 h-[460px] w-[460px] rounded-full blur-3xl transition-colors duration-700 ${
          isTwilight ? 'bg-[#e6a68a]/10' : 'bg-[#d8ccf2]/45'
        }`}
      />
      <div
        className={`absolute -bottom-32 left-1/3 h-[420px] w-[420px] rounded-full blur-3xl transition-colors duration-700 ${
          isTwilight ? 'bg-[#7d6bb3]/12' : 'bg-[#fce2d0]/50'
        }`}
      />

      {/* Soft drifting clouds */}
      <svg
        viewBox="0 0 1440 420"
        fill="none"
        className="animate-drift-cloud absolute top-10 -left-20 w-[125%] max-w-none opacity-65 dark:opacity-15"
      >
        <path
          d="M90 190C90 155 120 128 158 130C173 96 212 75 254 84C284 62 332 66 356 96C395 96 426 125 426 162C426 196 398 220 362 220H145C114 220 90 208 90 190Z"
          fill={isTwilight ? '#9a8cc2' : '#ffffff'}
        />
        <path
          d="M920 130C920 100 946 78 978 80C992 50 1028 34 1064 42C1092 22 1134 28 1154 54C1188 55 1214 80 1214 112C1214 142 1190 162 1158 162H966C938 162 920 148 920 130Z"
          fill={isTwilight ? '#b59ec9' : '#fffaf5'}
        />
      </svg>

      <svg
        viewBox="0 0 1440 360"
        fill="none"
        className="animate-drift-cloud-reverse absolute bottom-12 -right-24 w-[125%] max-w-none opacity-55 dark:opacity-12"
      >
        <path
          d="M520 220C520 185 550 160 588 162C606 126 648 106 692 116C724 94 774 100 798 130C838 132 868 162 868 198C868 232 838 254 802 254H574C542 254 520 240 520 220Z"
          fill={isTwilight ? '#8c7fb5' : '#ffffff'}
        />
        <path
          d="M1110 265C1110 240 1132 222 1158 224C1170 200 1200 188 1230 196C1252 180 1286 185 1302 206C1328 208 1348 228 1348 252C1348 274 1328 290 1302 290H1148C1124 290 1110 278 1110 265Z"
          fill={isTwilight ? '#a896cf' : '#fff9f2'}
        />
      </svg>

      {/* Twilight Stars & Crescent Moon */}
      {isTwilight && (
        <div className="absolute inset-0">
          {/* Gentle crescent moon */}
          <svg
            viewBox="0 0 80 80"
            className="animate-float-slow absolute top-20 right-[10%] h-14 w-14 opacity-45"
          >
            <path
              d="M48 14C34.2 14 23 25.2 23 39C23 52.8 34.2 64 48 64C53.6 64 58.8 62.1 63 58.9C59.8 60.1 56.3 60.8 52.7 60.8C39.9 60.8 29.5 50.4 29.5 37.6C29.5 27.6 35.8 19.1 44.7 15.8C45.8 15.1 46.9 14.5 48 14Z"
              fill="#f8d8a8"
            />
          </svg>

          {STARS.map((star, i) => (
            <span
              key={i}
              className="animate-twinkle absolute rounded-full bg-[#f9e7c8]"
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

      {/* Drifting Fireflies (Twilight) or Warm Sun Motes (Daylight) */}
      {FIREFLIES.map((particle, idx) => (
        <span
          key={idx}
          className={`absolute rounded-full ${
            isTwilight
              ? 'animate-firefly bg-[#fae0a2] shadow-[0_0_12px_3px_rgba(250,224,162,0.55)]'
              : 'animate-sunmote bg-[#f2b895]/70 shadow-[0_0_10px_2px_rgba(242,184,149,0.4)]'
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
