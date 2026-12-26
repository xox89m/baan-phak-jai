import { useEffect, useState } from 'react';

/**
 * Generates an optical curved-bezel displacement map PNG Data URL using an offscreen canvas.
 * - Center stays strictly neutral (R=128, G=128) so Thai typography has ZERO distortion.
 * - Perimeter bezel encodes convex refraction normals in R (X) and G (Y) channels for SVG <feDisplacementMap>.
 */
function buildCurvedBezelDisplacementMap(size: number, bezelRatio: number): string {
  if (typeof document === 'undefined') return '';
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (!ctx) return '';

  const img = ctx.createImageData(size, size);
  const data = img.data;
  const cornerRadius = Math.max(0.12, bezelRatio * 1.35);

  for (let y = 0; y < size; y += 1) {
    const v = (y + 0.5) / size; // 0..1
    const nyCoord = v * 2 - 1; // -1..1
    for (let x = 0; x < size; x += 1) {
      const u = (x + 0.5) / size; // 0..1
      const nxCoord = u * 2 - 1; // -1..1

      // Signed distance inside a rounded-rectangle squircle boundary (0 at outer edge, positive inside)
      const qx = Math.abs(nxCoord) - (1 - cornerRadius);
      const qy = Math.abs(nyCoord) - (1 - cornerRadius);
      const outX = Math.max(qx, 0);
      const outY = Math.max(qy, 0);
      const outsideDist = Math.hypot(outX, outY);
      const insideDist = Math.min(Math.max(qx, qy), 0);
      const sdf = outsideDist + insideDist - cornerRadius; // negative inside, 0 on border
      const distFromEdge = Math.max(0, -sdf);

      let r = 128;
      let g = 128;

      if (distFromEdge < bezelRatio) {
        // Normalized bezel depth t: 1 right at outer rim -> 0 at inner flat glass plane
        const t = 1 - distFromEdge / bezelRatio;
        // Smooth convex Snell-like bezel curve
        const bend = Math.pow(Math.sin(t * Math.PI * 0.5), 1.65);

        // Outward surface normal direction at perimeter
        let dirX = 0;
        let dirY = 0;
        if (qx > 0 && qy > 0) {
          const len = Math.hypot(qx, qy) || 1;
          dirX = (qx / len) * Math.sign(nxCoord);
          dirY = (qy / len) * Math.sign(nyCoord);
        } else if (qx > qy) {
          dirX = Math.sign(nxCoord);
        } else {
          dirY = Math.sign(nyCoord);
        }

        // Encode refraction vector into Red (X) & Green (Y) channels around neutral 128
        r = Math.max(0, Math.min(255, Math.round(128 - dirX * bend * 120)));
        g = Math.max(0, Math.min(255, Math.round(128 - dirY * bend * 120)));
      }

      const idx = (y * size + x) * 4;
      data[idx] = r;
      data[idx + 1] = g;
      data[idx + 2] = 128;
      data[idx + 3] = 255;
    }
  }

  ctx.putImageData(img, 0, 0);
  return canvas.toDataURL('image/png');
}

/**
 * LiquidGlassFilters
 * 1) Injects real SVG <feDisplacementMap> filters (#liquid-glass-chrome & #liquid-glass-card)
 *    with offscreen-canvas-computed curved-lens bezel maps (crystal-clear flat center).
 * 2) Detects Chromium SVG-in-backdrop-filter support so Safari/Firefox gracefully use frosted fallback.
 * 3) Runs a single lightweight delegated pointer tracker for interactive specular sheen on .glass-interactive controls.
 */
export function LiquidGlassFilters() {
  const [chromeMapUrl, setChromeMapUrl] = useState<string>('');
  const [cardMapUrl, setCardMapUrl] = useState<string>('');

  useEffect(() => {
    setChromeMapUrl(buildCurvedBezelDisplacementMap(128, 0.2));
    setCardMapUrl(buildCurvedBezelDisplacementMap(128, 0.1));

    // Only Chromium-family browsers render SVG filter URLs inside CSS backdrop-filter reliably;
    // Safari & Firefox smoothly fall back to pure blur + saturate + brightness + specular rim.
    const ua = navigator.userAgent;
    const isChromium =
      /Chrome|Chromium|Edg|OPR|Brave/i.test(ua) && !/Firefox|FxiOS/i.test(ua);
    if (isChromium) {
      document.documentElement.classList.add('supports-liquid-svg');
    } else {
      document.documentElement.classList.remove('supports-liquid-svg');
    }

    // Delegated interactive specular sheen tracker for all .glass-interactive surfaces & buttons
    let rafPending = false;
    let lastTarget: HTMLElement | null = null;
    let lastClientX = 0;
    let lastClientY = 0;

    const updateSpecular = () => {
      rafPending = false;
      if (!lastTarget) return;
      const rect = lastTarget.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      const x = Math.max(0, Math.min(rect.width, lastClientX - rect.left));
      const y = Math.max(0, Math.min(rect.height, lastClientY - rect.top));
      lastTarget.style.setProperty('--specular-x', `${x.toFixed(1)}px`);
      lastTarget.style.setProperty('--specular-y', `${y.toFixed(1)}px`);
    };

    const handlePointer = (e: PointerEvent) => {
      if (document.documentElement.dataset.surface !== 'glass') return;
      const target = (e.target as HTMLElement | null)?.closest<HTMLElement>('.glass-interactive');
      if (!target) return;
      lastTarget = target;
      lastClientX = e.clientX;
      lastClientY = e.clientY;
      if (!rafPending) {
        rafPending = true;
        window.requestAnimationFrame(updateSpecular);
      }
    };

    window.addEventListener('pointermove', handlePointer, { passive: true });
    window.addEventListener('pointerdown', handlePointer, { passive: true });

    return () => {
      window.removeEventListener('pointermove', handlePointer);
      window.removeEventListener('pointerdown', handlePointer);
    };
  }, []);

  if (!chromeMapUrl || !cardMapUrl) {
    return null;
  }

  return (
    <svg
      aria-hidden="true"
      width="0"
      height="0"
      className="pointer-events-none fixed -top-96 -left-96 h-0 w-0 overflow-hidden"
    >
      <defs>
        {/* Clear Luminous Chrome Filter (Nav bar, controls, Mini-Player, companion stamps) */}
        <filter
          id="liquid-glass-chrome"
          x="0%"
          y="0%"
          width="100%"
          height="100%"
          colorInterpolationFilters="sRGB"
        >
          <feImage
            href={chromeMapUrl}
            result="chromeDispMap"
            preserveAspectRatio="none"
            x="0"
            y="0"
            width="100%"
            height="100%"
          />
          <feDisplacementMap
            in="SourceGraphic"
            in2="chromeDispMap"
            scale="7"
            xChannelSelector="R"
            yChannelSelector="G"
          />
        </filter>

        {/* Adaptive Reading Card Filter (Edge-only gentle refraction, flat distortion-free center) */}
        <filter
          id="liquid-glass-card"
          x="0%"
          y="0%"
          width="100%"
          height="100%"
          colorInterpolationFilters="sRGB"
        >
          <feImage
            href={cardMapUrl}
            result="cardDispMap"
            preserveAspectRatio="none"
            x="0"
            y="0"
            width="100%"
            height="100%"
          />
          <feDisplacementMap
            in="SourceGraphic"
            in2="cardDispMap"
            scale="3.5"
            xChannelSelector="R"
            yChannelSelector="G"
          />
        </filter>
      </defs>
    </svg>
  );
}
