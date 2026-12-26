import { useCallback, useEffect, useRef, useState, type CSSProperties } from 'react';

export interface SanctuaryHeroProps {
  isSignedIn: boolean;
  isAuthLoading?: boolean;
  isMusicPlaying?: boolean;
  onEnterChat: () => void;
  onOpenCompanions: () => void;
  onOpenThemes: () => void;
  onOpenMemoryBook: () => void;
  onPlayPhoneNumber: () => void;
  onGoogleSignIn: () => void;
}

const HERO_IMAGES = [
  { src: '/themes/theme-warm.jpg', alt: 'Warm sanctuary daylight atmosphere' },
  { src: '/themes/theme-nature.jpg', alt: 'Quiet forest stillness atmosphere' },
  { src: '/themes/theme-starry.jpg', alt: 'Night sky sanctuary atmosphere' },
] as const;

const WORDMARK_GLYPHS: Array<{
  char: string;
  variant: 'italic' | 'sans' | 'serif';
  measureProbe?: boolean;
}> = [
  { char: 'p', variant: 'italic' },
  { char: 'h', variant: 'sans', measureProbe: true },
  { char: 'a', variant: 'serif' },
  { char: 'k', variant: 'sans' },
  { char: 'j', variant: 'italic' },
  { char: 'a', variant: 'serif' },
  { char: 'i', variant: 'sans' },
];

const MAX_RIPPLES = 160;
const RIPPLE_MAX_AGE = 2.6;
const RIPPLE_FADE_START = 2.0;
const RIPPLE_DROP_THROTTLE_MS = 15;
const RIPPLE_ROTATION_SPEED = 0.5;
const RIPPLE_ANGLE_STEP = 2.4;

/* ============================================================================
   WEBGL 2 TWO-PASS LIQUID RIPPLE SHADERS (EXACT SPEC EQUATIONS)
   ============================================================================ */

const FIELD_VERT_SRC = `#version 300 es
precision highp float;

layout(location = 0) in vec2 aQuad;
layout(location = 1) in vec4 aRipplePosRadStr; // xy: centerCssPx, z: radiusCssPx, w: strength
layout(location = 2) in float aRippleAngle;

uniform vec2 uViewport;

out vec2 vLocal;
out float vStrength;
out float vAngle;

void main() {
  // Expand quad slightly (1.16x) so angularly distorted edge (r * 0.88 = 1.0 -> r = 1.136) never clips
  vec2 local = aQuad * 1.16;
  vec2 cssPos = aRipplePosRadStr.xy + local * aRipplePosRadStr.z;
  vec2 ndc = vec2(
    (cssPos.x / max(uViewport.x, 1.0)) * 2.0 - 1.0,
    1.0 - (cssPos.y / max(uViewport.y, 1.0)) * 2.0
  );
  vLocal = local;
  vStrength = aRipplePosRadStr.w;
  vAngle = aRippleAngle;
  gl_Position = vec4(ndc, 0.0, 1.0);
}
`;

const FIELD_FRAG_SRC = `#version 300 es
precision highp float;

in vec2 vLocal;
in float vStrength;
in float vAngle;

uniform float uEncodeScale;

out vec4 fragColor;

void main() {
  float r = length(vLocal);
  float a = atan(vLocal.y, vLocal.x) + vAngle;
  float rd = r * (1.0 + 0.07 * sin(3.0 * a) + 0.05 * sin(5.0 * a + 1.7));

  // Smooth falloff from 1 at r=0.5 to 0 at r=1.0, times mix from 0.45 at center to 1.0 at r=0.55
  float outer = 1.0 - smoothstep(0.5, 1.0, rd);
  float inner = mix(0.45, 1.0, smoothstep(0.0, 0.55, rd));
  float val = outer * inner * vStrength * uEncodeScale;
  fragColor = vec4(val, 0.0, 0.0, 1.0);
}
`;

const SCENE_VERT_SRC = `#version 300 es
precision highp float;

layout(location = 0) in vec2 aPos;

void main() {
  gl_Position = vec4(aPos, 0.0, 1.0);
}
`;

const SCENE_FRAG_SRC = `#version 300 es
precision highp float;

uniform sampler2D uField;
uniform sampler2D uTex0;
uniform sampler2D uTex1;
uniform sampler2D uTex2;
uniform vec2 uCanvasSize;
uniform vec2 uViewport;
uniform float uScale;
uniform float uDecodeScale;
uniform vec4 uRect0;
uniform vec4 uRect1;
uniform vec4 uRect2;
uniform vec3 uImgAspects;
uniform vec3 uTexLoaded;

out vec4 fragColor;

const float TWO_PI = 6.28318530718;
const vec3 LUMA_WEIGHTS = vec3(0.2126, 0.7152, 0.0722);

vec2 computeCoverUv(vec2 localUv, vec2 frameSize, float imgAspect) {
  float frameAspect = frameSize.x / max(frameSize.y, 1.0);
  vec2 uv = localUv;
  if (frameAspect > imgAspect) {
    float ratio = imgAspect / frameAspect;
    uv.y = (localUv.y - 0.5) * ratio + 0.5;
  } else {
    float ratio = frameAspect / imgAspect;
    uv.x = (localUv.x - 0.5) * ratio + 0.5;
  }
  return uv;
}

float computeCrispMask(vec2 localUv) {
  vec2 distToEdge = min(localUv, 1.0 - localUv);
  vec2 fw = max(fwidth(localUv), vec2(1e-5));
  vec2 edgeAlpha = clamp(distToEdge / fw + 0.5, 0.0, 1.0);
  return edgeAlpha.x * edgeAlpha.y;
}

void main() {
  vec2 screenUv = gl_FragCoord.xy / max(uCanvasSize, vec2(1.0));
  vec2 cssPos = vec2(screenUv.x * uViewport.x, (1.0 - screenUv.y) * uViewport.y);

  float v = texture(uField, screenUv).r * uDecodeScale;
  vec2 displacedCss = cssPos + vec2(sin(TWO_PI * v), cos(TWO_PI * v)) * v * 150.0 * uScale;

  vec3 color = vec3(0.0);

  // Frame 0 (Left)
  vec2 local0 = (displacedCss - uRect0.xy) / max(uRect0.zw, vec2(1.0));
  vec2 cover0 = computeCoverUv(local0, uRect0.zw, uImgAspects.x);
  vec2 dx0 = dFdx(cover0);
  vec2 dy0 = dFdy(cover0);
  float mask0 = computeCrispMask(local0) * uTexLoaded.x;
  if (mask0 > 0.001) {
    vec3 rgb0 = textureGrad(uTex0, clamp(cover0, vec2(0.001), vec2(0.999)), dx0, dy0).rgb;
    float luma0 = dot(rgb0, LUMA_WEIGHTS);
    color = mix(color, vec3(luma0), mask0);
  }

  // Frame 1 (Center)
  vec2 local1 = (displacedCss - uRect1.xy) / max(uRect1.zw, vec2(1.0));
  vec2 cover1 = computeCoverUv(local1, uRect1.zw, uImgAspects.y);
  vec2 dx1 = dFdx(cover1);
  vec2 dy1 = dFdy(cover1);
  float mask1 = computeCrispMask(local1) * uTexLoaded.y;
  if (mask1 > 0.001) {
    vec3 rgb1 = textureGrad(uTex1, clamp(cover1, vec2(0.001), vec2(0.999)), dx1, dy1).rgb;
    float luma1 = dot(rgb1, LUMA_WEIGHTS);
    color = mix(color, vec3(luma1), mask1);
  }

  // Frame 2 (Right)
  vec2 local2 = (displacedCss - uRect2.xy) / max(uRect2.zw, vec2(1.0));
  vec2 cover2 = computeCoverUv(local2, uRect2.zw, uImgAspects.z);
  vec2 dx2 = dFdx(cover2);
  vec2 dy2 = dFdy(cover2);
  float mask2 = computeCrispMask(local2) * uTexLoaded.z;
  if (mask2 > 0.001) {
    vec3 rgb2 = textureGrad(uTex2, clamp(cover2, vec2(0.001), vec2(0.999)), dx2, dy2).rgb;
    float luma2 = dot(rgb2, LUMA_WEIGHTS);
    color = mix(color, vec3(luma2), mask2);
  }

  fragColor = vec4(color, 1.0);
}
`;

function compileShader(gl: WebGL2RenderingContext, type: number, source: string): WebGLShader | null {
  const shader = gl.createShader(type);
  if (!shader) return null;
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    console.warn('WebGL2 shader compile error:', gl.getShaderInfoLog(shader));
    gl.deleteShader(shader);
    return null;
  }
  return shader;
}

function createProgram(
  gl: WebGL2RenderingContext,
  vertSrc: string,
  fragSrc: string
): WebGLProgram | null {
  const vs = compileShader(gl, gl.VERTEX_SHADER, vertSrc);
  const fs = compileShader(gl, gl.FRAGMENT_SHADER, fragSrc);
  if (!vs || !fs) return null;
  const program = gl.createProgram();
  if (!program) return null;
  gl.attachShader(program, vs);
  gl.attachShader(program, fs);
  gl.linkProgram(program);
  gl.deleteShader(vs);
  gl.deleteShader(fs);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    console.warn('WebGL2 program link error:', gl.getProgramInfoLog(program));
    gl.deleteProgram(program);
    return null;
  }
  return program;
}

interface RippleItem {
  x: number;
  y: number;
  bornAt: number;
  initAngle: number;
}

interface FrameRect {
  left: number;
  top: number;
  width: number;
  height: number;
}

function DiagonalArrowSvg() {
  return (
    <svg
      width="11"
      height="11"
      viewBox="0 0 12 12"
      fill="none"
      className="shrink-0"
      aria-hidden="true"
    >
      <path
        d="M2.5 9.5L9.5 2.5M9.5 2.5H4M9.5 2.5V8"
        stroke="currentColor"
        strokeWidth="1.3"
        strokeLinecap="square"
        strokeLinejoin="miter"
      />
    </svg>
  );
}

export function SanctuaryHero({
  isSignedIn,
  isAuthLoading = false,
  isMusicPlaying = false,
  onEnterChat,
  onOpenCompanions,
  onOpenThemes,
  onOpenMemoryBook,
  onPlayPhoneNumber,
  onGoogleSignIn,
}: SanctuaryHeroProps) {
  const heroRef = useRef<HTMLElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const frameRefs = useRef<Array<HTMLDivElement | null>>([null, null, null]);
  const probeStrutRef = useRef<HTMLSpanElement | null>(null);

  const [isRevealed, setIsRevealed] = useState(false);
  const [isWebglReady, setIsWebglReady] = useState(false);
  const [activeRowIndex, setActiveRowIndex] = useState(0);
  const [guideLinesY, setGuideLinesY] = useState<{ xHeightY: number; baselineY: number } | null>(
    null
  );

  const linkItems = [
    { id: 'chat', label: 'Enter Chat', action: onEnterChat },
    { id: 'companions', label: 'Companions', action: onOpenCompanions },
    { id: 'music', label: 'Phone Number', action: onPlayPhoneNumber },
    { id: 'themes', label: 'Liquid Themes', action: onOpenThemes },
    { id: 'memory', label: 'Memory Book', action: onOpenMemoryBook },
  ];

  // Measure real baseline and x-height of the upright sans letter in the Wordmark
  const measureTypographyGuides = useCallback(() => {
    const heroEl = heroRef.current;
    const strutEl = probeStrutRef.current;
    if (!heroEl || !strutEl) return;

    const heroRect = heroEl.getBoundingClientRect();
    const strutRect = strutEl.getBoundingClientRect();
    if (strutRect.height <= 0 || heroRect.height <= 0) return;

    const xHeightY = strutRect.top - heroRect.top;
    const baselineY = strutRect.bottom - heroRect.top;
    setGuideLinesY({ xHeightY, baselineY });
  }, []);

  // First-load reveal choreography + 4s guaranteed fallback
  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReduced) {
      setIsRevealed(true);
      measureTypographyGuides();
      return;
    }

    let revealed = false;
    const revealNow = () => {
      if (revealed) return;
      revealed = true;
      setIsRevealed(true);
      window.requestAnimationFrame(measureTypographyGuides);
    };

    const fallbackTimer = window.setTimeout(revealNow, 4000);

    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(() => {
        window.requestAnimationFrame(() => {
          measureTypographyGuides();
          revealNow();
        });
      });
    } else {
      window.requestAnimationFrame(revealNow);
    }

    return () => {
      window.clearTimeout(fallbackTimer);
    };
  }, [measureTypographyGuides]);

  // Keep baseline & x-height horizontal drafting lines synchronized on resize
  useEffect(() => {
    measureTypographyGuides();
    const handleResize = () => {
      window.requestAnimationFrame(measureTypographyGuides);
    };
    window.addEventListener('resize', handleResize);
    let observer: ResizeObserver | null = null;
    if (heroRef.current && typeof ResizeObserver !== 'undefined') {
      observer = new ResizeObserver(handleResize);
      observer.observe(heroRef.current);
    }
    return () => {
      window.removeEventListener('resize', handleResize);
      observer?.disconnect();
    };
  }, [measureTypographyGuides]);

  // WebGL 2 Two-Pass Liquid Ripple Engine
  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) {
      setIsWebglReady(false);
      return;
    }

    const canvas = canvasRef.current;
    const heroEl = heroRef.current;
    if (!canvas || !heroEl) return;

    const gl = canvas.getContext('webgl2', {
      alpha: false,
      antialias: false,
      depth: false,
      stencil: false,
      powerPreference: 'high-performance',
      preserveDrawingBuffer: false,
    });

    if (!gl) {
      setIsWebglReady(false);
      return;
    }

    const fieldProg = createProgram(gl, FIELD_VERT_SRC, FIELD_FRAG_SRC);
    const sceneProg = createProgram(gl, SCENE_VERT_SRC, SCENE_FRAG_SRC);
    if (!fieldProg || !sceneProg) {
      setIsWebglReady(false);
      return;
    }

    // Check half-float color buffer renderability with clean RGBA8 fallback
    const hasFloatBuf = Boolean(gl.getExtension('EXT_color_buffer_float'));
    const hasHalfFloatBuf = Boolean(gl.getExtension('EXT_color_buffer_half_float'));
    let useHalfFloat = hasFloatBuf || hasHalfFloatBuf;
    let encodeScale = 1.0;
    let decodeScale = 1.0;

    // Static unit quad VBO
    const quadVerts = new Float32Array([
      -1, -1, 1, -1, -1, 1,
      -1, 1, 1, -1, 1, 1,
    ]);
    const quadVbo = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, quadVbo);
    gl.bufferData(gl.ARRAY_BUFFER, quadVerts, gl.STATIC_DRAW);

    // Instance buffers for Pass 1 (max 160 ripples)
    const instancePosRadStr = new Float32Array(MAX_RIPPLES * 4);
    const instanceAngle = new Float32Array(MAX_RIPPLES);
    const instPosRadStrVbo = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, instPosRadStrVbo);
    gl.bufferData(gl.ARRAY_BUFFER, instancePosRadStr.byteLength, gl.DYNAMIC_DRAW);

    const instAngleVbo = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, instAngleVbo);
    gl.bufferData(gl.ARRAY_BUFFER, instanceAngle.byteLength, gl.DYNAMIC_DRAW);

    // Field VAO
    const fieldVao = gl.createVertexArray();
    gl.bindVertexArray(fieldVao);

    gl.bindBuffer(gl.ARRAY_BUFFER, quadVbo);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    gl.vertexAttribDivisor(0, 0);

    gl.bindBuffer(gl.ARRAY_BUFFER, instPosRadStrVbo);
    gl.enableVertexAttribArray(1);
    gl.vertexAttribPointer(1, 4, gl.FLOAT, false, 0, 0);
    gl.vertexAttribDivisor(1, 1);

    gl.bindBuffer(gl.ARRAY_BUFFER, instAngleVbo);
    gl.enableVertexAttribArray(2);
    gl.vertexAttribPointer(2, 1, gl.FLOAT, false, 0, 0);
    gl.vertexAttribDivisor(2, 1);

    // Scene VAO
    const sceneVao = gl.createVertexArray();
    gl.bindVertexArray(sceneVao);
    gl.bindBuffer(gl.ARRAY_BUFFER, quadVbo);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    gl.bindVertexArray(null);

    // Field FBO + texture
    const fieldFbo = gl.createFramebuffer();
    const fieldTex = gl.createTexture();
    let fieldW = 1;
    let fieldH = 1;
    let cssW = 1;
    let cssH = 1;
    let canvasW = 1;
    let canvasH = 1;

    const allocateFieldTarget = (w: number, h: number) => {
      fieldW = Math.max(1, Math.round(w * 0.5));
      fieldH = Math.max(1, Math.round(h * 0.5));

      gl.bindTexture(gl.TEXTURE_2D, fieldTex);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);

      if (useHalfFloat) {
        gl.texImage2D(
          gl.TEXTURE_2D,
          0,
          gl.RGBA16F,
          fieldW,
          fieldH,
          0,
          gl.RGBA,
          gl.HALF_FLOAT,
          null
        );
        gl.bindFramebuffer(gl.FRAMEBUFFER, fieldFbo);
        gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, fieldTex, 0);
        if (gl.checkFramebufferStatus(gl.FRAMEBUFFER) !== gl.FRAMEBUFFER_COMPLETE) {
          useHalfFloat = false;
        } else {
          encodeScale = 1.0;
          decodeScale = 1.0;
        }
      }

      if (!useHalfFloat) {
        gl.texImage2D(
          gl.TEXTURE_2D,
          0,
          gl.RGBA8,
          fieldW,
          fieldH,
          0,
          gl.RGBA,
          gl.UNSIGNED_BYTE,
          null
        );
        gl.bindFramebuffer(gl.FRAMEBUFFER, fieldFbo);
        gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, fieldTex, 0);
        encodeScale = 0.25;
        decodeScale = 4.0;
      }

      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    };

    // Uniform locations
    const uFieldViewport = gl.getUniformLocation(fieldProg, 'uViewport');
    const uFieldEncodeScale = gl.getUniformLocation(fieldProg, 'uEncodeScale');

    const uSceneField = gl.getUniformLocation(sceneProg, 'uField');
    const uSceneTex0 = gl.getUniformLocation(sceneProg, 'uTex0');
    const uSceneTex1 = gl.getUniformLocation(sceneProg, 'uTex1');
    const uSceneTex2 = gl.getUniformLocation(sceneProg, 'uTex2');
    const uSceneCanvasSize = gl.getUniformLocation(sceneProg, 'uCanvasSize');
    const uSceneViewport = gl.getUniformLocation(sceneProg, 'uViewport');
    const uSceneScale = gl.getUniformLocation(sceneProg, 'uScale');
    const uSceneDecodeScale = gl.getUniformLocation(sceneProg, 'uDecodeScale');
    const uSceneRect0 = gl.getUniformLocation(sceneProg, 'uRect0');
    const uSceneRect1 = gl.getUniformLocation(sceneProg, 'uRect1');
    const uSceneRect2 = gl.getUniformLocation(sceneProg, 'uRect2');
    const uSceneImgAspects = gl.getUniformLocation(sceneProg, 'uImgAspects');
    const uSceneTexLoaded = gl.getUniformLocation(sceneProg, 'uTexLoaded');

    // Create 3 image textures with mipmaps
    const imgTextures: Array<WebGLTexture | null> = [null, null, null];
    const imgAspects = [0.78, 0.78, 0.78];
    const texLoadedFlags = [0, 0, 0];
    let loadedCount = 0;

    // 1x1 black placeholder pixel so texture units are valid immediately
    const blackPixel = new Uint8Array([0, 0, 0, 255]);
    for (let i = 0; i < 3; i += 1) {
      const tex = gl.createTexture();
      imgTextures[i] = tex;
      gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, blackPixel);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    }

    // Photo rects & ripple state
    const rects: FrameRect[] = [
      { left: 0, top: 0, width: 1, height: 1 },
      { left: 0, top: 0, width: 1, height: 1 },
      { left: 0, top: 0, width: 1, height: 1 },
    ];
    let rippleScale = 1.0;

    const measureRectsAndResize = () => {
      const heroBox = heroEl.getBoundingClientRect();
      cssW = Math.max(1, heroBox.width);
      cssH = Math.max(1, heroBox.height);

      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const rawW = Math.round(cssW * dpr);
      const rawH = Math.round(cssH * dpr);
      if (rawW > 3000) {
        const ratio = 3000 / rawW;
        canvasW = 3000;
        canvasH = Math.max(1, Math.round(rawH * ratio));
      } else {
        canvasW = Math.max(1, rawW);
        canvasH = Math.max(1, rawH);
      }

      if (canvas.width !== canvasW || canvas.height !== canvasH) {
        canvas.width = canvasW;
        canvas.height = canvasH;
        allocateFieldTarget(cssW, cssH);
      }

      let avgPhotoH = 500;
      let validHeights = 0;
      let heightSum = 0;
      for (let i = 0; i < 3; i += 1) {
        const el = frameRefs.current[i];
        if (!el) continue;
        const r = el.getBoundingClientRect();
        rects[i] = {
          left: r.left - heroBox.left,
          top: r.top - heroBox.top,
          width: Math.max(1, r.width),
          height: Math.max(1, r.height),
        };
        if (r.height > 10) {
          heightSum += r.height;
          validHeights += 1;
        }
      }
      if (validHeights > 0) {
        avgPhotoH = heightSum / validHeights;
      }
      rippleScale = Math.max(0.45, Math.min(1.8, avgPhotoH / 500));
    };

    const ripples: RippleItem[] = [];
    let lastSpawnAngle = 0;
    let lastDropTime = 0;
    let lastPointerX = -9999;
    let lastPointerY = -9999;
    let rafId: number | null = null;
    let isDisposed = false;

    // Intro auto-sweep state (launches at 900ms, sweeps 1.3s)
    let sweepActive = false;
    let sweepStartTime = 0;
    let lastSweepDropTime = 0;

    const renderFrame = (nowMs: number) => {
      if (isDisposed) return;

      // Update intro sweep if active
      if (sweepActive) {
        const elapsed = nowMs - sweepStartTime;
        const progress = Math.min(1, elapsed / 1300);

        if (nowMs - lastSweepDropTime >= 22) {
          lastSweepDropTime = nowMs;
          const isPortraitMobile = cssW < 600 && cssH >= cssW;
          let sx: number;
          let sy: number;

          if (isPortraitMobile) {
            // Follow zigzag centers across the 3 frames
            const c0x = rects[0].left + rects[0].width * 0.5;
            const c0y = rects[0].top + rects[0].height * 0.5;
            const c1x = rects[1].left + rects[1].width * 0.5;
            const c1y = rects[1].top + rects[1].height * 0.5;
            const c2x = rects[2].left + rects[2].width * 0.5;
            const c2y = rects[2].top + rects[2].height * 0.5;

            if (progress < 0.5) {
              const p = progress * 2;
              sx = c0x + (c1x - c0x) * p;
              sy = c0y + (c1y - c0y) * p + rects[0].height * 0.18 * Math.sin(6.8 * progress);
            } else {
              const p = (progress - 0.5) * 2;
              sx = c1x + (c2x - c1x) * p;
              sy = c1y + (c2y - c1y) * p + rects[1].height * 0.18 * Math.sin(6.8 * progress);
            }
          } else {
            const startX = rects[0].left + rects[0].width * 0.08;
            const endX = rects[2].left + rects[2].width * 0.92;
            const centerY = rects[1].top + rects[1].height * 0.5;
            sx = startX + (endX - startX) * progress;
            sy = centerY + rects[1].height * 0.22 * Math.sin(6.8 * progress);
          }

          lastSpawnAngle += RIPPLE_ANGLE_STEP;
          if (ripples.length >= MAX_RIPPLES) {
            ripples.shift();
          }
          ripples.push({ x: sx, y: sy, bornAt: nowMs, initAngle: lastSpawnAngle });
        }

        if (progress >= 1) {
          sweepActive = false;
        }
      }

      // Prune expired ripples and pack active instance buffers
      let activeCount = 0;
      for (let i = ripples.length - 1; i >= 0; i -= 1) {
        const ageSec = (nowMs - ripples[i].bornAt) * 0.001;
        if (ageSec >= RIPPLE_MAX_AGE) {
          ripples.splice(i, 1);
        }
      }

      for (let i = 0; i < ripples.length && activeCount < MAX_RIPPLES; i += 1) {
        const rip = ripples[i];
        const t = Math.max(0, (nowMs - rip.bornAt) * 0.001);
        const diameter = (600 - 410 * Math.exp(-t / 0.9)) * rippleScale;
        const radius = diameter * 0.5;

        let strength = 0.5 * Math.exp(-t / 0.33);
        if (t > RIPPLE_FADE_START) {
          const k = Math.min(1, Math.max(0, (t - RIPPLE_FADE_START) / (RIPPLE_MAX_AGE - RIPPLE_FADE_START)));
          const smooth = k * k * (3 - 2 * k);
          strength *= 1 - smooth;
        }

        if (strength <= 0.0005) continue;

        const base4 = activeCount * 4;
        instancePosRadStr[base4] = rip.x;
        instancePosRadStr[base4 + 1] = rip.y;
        instancePosRadStr[base4 + 2] = radius;
        instancePosRadStr[base4 + 3] = strength;
        instanceAngle[activeCount] = rip.initAngle + RIPPLE_ROTATION_SPEED * t;
        activeCount += 1;
      }

      // PASS 1: Render Ripple Field into half-resolution FBO with additive blending
      gl.bindFramebuffer(gl.FRAMEBUFFER, fieldFbo);
      gl.viewport(0, 0, fieldW, fieldH);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);

      if (activeCount > 0) {
        gl.enable(gl.BLEND);
        gl.blendFunc(gl.ONE, gl.ONE);
        gl.useProgram(fieldProg);
        gl.uniform2f(uFieldViewport, cssW, cssH);
        gl.uniform1f(uFieldEncodeScale, encodeScale);

        gl.bindBuffer(gl.ARRAY_BUFFER, instPosRadStrVbo);
        gl.bufferSubData(gl.ARRAY_BUFFER, 0, instancePosRadStr.subarray(0, activeCount * 4));

        gl.bindBuffer(gl.ARRAY_BUFFER, instAngleVbo);
        gl.bufferSubData(gl.ARRAY_BUFFER, 0, instanceAngle.subarray(0, activeCount));

        gl.bindVertexArray(fieldVao);
        gl.drawArraysInstanced(gl.TRIANGLES, 0, 6, activeCount);
        gl.disable(gl.BLEND);
      }

      // PASS 2: Render Scene (3 luminance-greyscale cover photos refracted by Ripple Field)
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      gl.viewport(0, 0, canvasW, canvasH);
      gl.useProgram(sceneProg);

      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, fieldTex);
      gl.uniform1i(uSceneField, 0);

      gl.activeTexture(gl.TEXTURE1);
      gl.bindTexture(gl.TEXTURE_2D, imgTextures[0]);
      gl.uniform1i(uSceneTex0, 1);

      gl.activeTexture(gl.TEXTURE2);
      gl.bindTexture(gl.TEXTURE_2D, imgTextures[1]);
      gl.uniform1i(uSceneTex1, 2);

      gl.activeTexture(gl.TEXTURE3);
      gl.bindTexture(gl.TEXTURE_2D, imgTextures[2]);
      gl.uniform1i(uSceneTex2, 3);

      gl.uniform2f(uSceneCanvasSize, canvasW, canvasH);
      gl.uniform2f(uSceneViewport, cssW, cssH);
      gl.uniform1f(uSceneScale, rippleScale);
      gl.uniform1f(uSceneDecodeScale, decodeScale);
      gl.uniform4f(uSceneRect0, rects[0].left, rects[0].top, rects[0].width, rects[0].height);
      gl.uniform4f(uSceneRect1, rects[1].left, rects[1].top, rects[1].width, rects[1].height);
      gl.uniform4f(uSceneRect2, rects[2].left, rects[2].top, rects[2].width, rects[2].height);
      gl.uniform3f(uSceneImgAspects, imgAspects[0], imgAspects[1], imgAspects[2]);
      gl.uniform3f(uSceneTexLoaded, texLoadedFlags[0], texLoadedFlags[1], texLoadedFlags[2]);

      gl.bindVertexArray(sceneVao);
      gl.drawArrays(gl.TRIANGLES, 0, 6);
      gl.bindVertexArray(null);

      // Stop RAF loop immediately when idle (no active ripples and no sweep running)
      if (ripples.length > 0 || sweepActive) {
        rafId = window.requestAnimationFrame(renderFrame);
      } else {
        rafId = null;
      }
    };

    const ensureLoopRunning = () => {
      if (rafId === null && !isDisposed) {
        rafId = window.requestAnimationFrame(renderFrame);
      }
    };

    const spawnRippleAt = (clientX: number, clientY: number, force = false) => {
      const now = performance.now();
      if (!force && now - lastDropTime < RIPPLE_DROP_THROTTLE_MS) return;

      const dx = clientX - lastPointerX;
      const dy = clientY - lastPointerY;
      if (!force && dx * dx + dy * dy <= 1) return;

      lastPointerX = clientX;
      lastPointerY = clientY;
      lastDropTime = now;

      const heroBox = heroEl.getBoundingClientRect();
      const x = clientX - heroBox.left;
      const y = clientY - heroBox.top;
      if (x < -120 || y < -120 || x > heroBox.width + 120 || y > heroBox.height + 120) return;

      lastSpawnAngle += RIPPLE_ANGLE_STEP;
      if (ripples.length >= MAX_RIPPLES) {
        ripples.shift();
      }
      ripples.push({ x, y, bornAt: now, initAngle: lastSpawnAngle });
      ensureLoopRunning();
    };

    // Load 3 same-origin theme images into WebGL 2 mipmapped textures
    HERO_IMAGES.forEach((item, index) => {
      const img = new Image();
      img.decoding = 'async';
      img.onload = () => {
        if (isDisposed) return;
        const tex = imgTextures[index];
        if (!tex) return;
        imgAspects[index] = img.naturalWidth / Math.max(1, img.naturalHeight);
        texLoadedFlags[index] = 1;
        loadedCount += 1;

        gl.bindTexture(gl.TEXTURE_2D, tex);
        gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
        gl.generateMipmap(gl.TEXTURE_2D);

        measureRectsAndResize();
        if (loadedCount === 3) {
          setIsWebglReady(true);
        }
        ensureLoopRunning();
      };
      img.src = item.src;
    });

    measureRectsAndResize();
    ensureLoopRunning();

    // Launch automatic opening sweep across the 3 frames at 900ms
    const introSweepTimer = window.setTimeout(() => {
      if (isDisposed) return;
      measureRectsAndResize();
      sweepActive = true;
      sweepStartTime = performance.now();
      lastSweepDropTime = 0;
      ensureLoopRunning();
    }, 900);

    // Window-wide pointer & passive touch ripple listeners
    const handlePointerMove = (e: PointerEvent) => {
      if (e.pointerType === 'touch') return;
      spawnRippleAt(e.clientX, e.clientY, false);
    };
    const handleTouchMove = (e: TouchEvent) => {
      const t = e.touches[0];
      if (t) spawnRippleAt(t.clientX, t.clientY, false);
    };
    const handleTouchStart = (e: TouchEvent) => {
      const t = e.touches[0];
      if (t) spawnRippleAt(t.clientX, t.clientY, true);
    };
    const handleResize = () => {
      measureRectsAndResize();
      ensureLoopRunning();
    };

    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    window.addEventListener('touchmove', handleTouchMove, { passive: true });
    window.addEventListener('touchstart', handleTouchStart, { passive: true });
    window.addEventListener('resize', handleResize);

    let resizeObserver: ResizeObserver | null = null;
    if (typeof ResizeObserver !== 'undefined') {
      resizeObserver = new ResizeObserver(handleResize);
      resizeObserver.observe(heroEl);
    }

    return () => {
      isDisposed = true;
      window.clearTimeout(introSweepTimer);
      if (rafId !== null) window.cancelAnimationFrame(rafId);
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('touchmove', handleTouchMove);
      window.removeEventListener('touchstart', handleTouchStart);
      window.removeEventListener('resize', handleResize);
      resizeObserver?.disconnect();

      gl.deleteProgram(fieldProg);
      gl.deleteProgram(sceneProg);
      gl.deleteVertexArray(fieldVao);
      gl.deleteVertexArray(sceneVao);
      gl.deleteBuffer(quadVbo);
      gl.deleteBuffer(instPosRadStrVbo);
      gl.deleteBuffer(instAngleVbo);
      gl.deleteFramebuffer(fieldFbo);
      gl.deleteTexture(fieldTex);
      imgTextures.forEach((t) => {
        if (t) gl.deleteTexture(t);
      });
    };
  }, []);

  useEffect(() => {
    const raf = window.requestAnimationFrame(() => {
      measureTypographyGuides();
      window.dispatchEvent(new Event('resize'));
    });
    return () => window.cancelAnimationFrame(raf);
  }, [isMusicPlaying, measureTypographyGuides]);

  return (
    <section
      ref={heroRef}
      aria-label="หน้าปก บ้านพักใจ"
      data-revealed={isRevealed ? 'true' : 'false'}
      data-webgl-ready={isWebglReady ? 'true' : 'false'}
      data-music-active={isMusicPlaying ? 'true' : 'false'}
      className="phakjai-hero"
    >
      {/* Hidden SVG Luminance Greyscale Filter (0.2126, 0.7152, 0.0722) matching WebGL shader */}
      <svg
        width="0"
        height="0"
        className="pointer-events-none absolute h-0 w-0 overflow-hidden"
        aria-hidden="true"
      >
        <defs>
          <filter id="phakjai-luma-grey">
            <feColorMatrix
              type="matrix"
              values="0.2126 0.7152 0.0722 0 0  0.2126 0.7152 0.0722 0 0  0.2126 0.7152 0.0722 0 0  0 0 0 1 0"
            />
          </filter>
        </defs>
      </svg>

      {/* LAYER 1: 3 Same-Origin Monochrome Photo Frames (DOM geometry source + no-WebGL fallback) */}
      <div className="phakjai-frames" aria-hidden="true">
        {HERO_IMAGES.map((img, idx) => (
          <div
            key={img.src}
            ref={(el) => {
              frameRefs.current[idx] = el;
            }}
            className={`phakjai-frame phakjai-frame--${idx}`}
          >
            <img src={img.src} alt={img.alt} loading="eager" decoding="async" />
          </div>
        ))}
      </div>

      {/* LAYER 2: WebGL 2 Liquid Ripple Canvas */}
      <canvas ref={canvasRef} className="phakjai-webgl-canvas" aria-hidden="true" />

      {/* LAYER 3: Mixed-Style Monochrome Wordmark "phakjai" with mix-blend-mode: difference */}
      <div className="phakjai-wordmark" aria-label="phakjai">
        {WORDMARK_GLYPHS.map((glyph, idx) => (
          <span
            key={`${glyph.char}-${idx}`}
            className={`phakjai-glyph phakjai-glyph--${glyph.variant}`}
            style={{ '--glyph-delay': `${idx * 45}ms` } as CSSProperties}
          >
            {glyph.char}
            {glyph.measureProbe && (
              <span
                ref={probeStrutRef}
                aria-hidden="true"
                className="inline-block w-0 align-baseline"
                style={{ height: '1ex' }}
              />
            )}
          </span>
        ))}
      </div>

      {/* LAYER 4: Precision SVG Drafting Guides */}
      <div className="phakjai-guides-wrap" aria-hidden="true">
        <svg
          className="phakjai-guides-svg"
          viewBox="0 0 1440 900"
          fill="none"
          preserveAspectRatio="xMidYMid meet"
        >
          {/* Inner circle r=507 (opacity .48) */}
          <circle
            cx="720"
            cy="450"
            r="507"
            stroke="#FFFFFF"
            strokeWidth="1"
            strokeDasharray="6 4.5"
            strokeOpacity="0.48"
            vectorEffect="non-scaling-stroke"
          />
          {/* Outer circle r=680 (opacity .24) */}
          <circle
            cx="720"
            cy="450"
            r="680"
            stroke="#FFFFFF"
            strokeWidth="1"
            strokeDasharray="6 4.5"
            strokeOpacity="0.24"
            vectorEffect="non-scaling-stroke"
          />
          {/* Vertical center guide x=720 (opacity .18) */}
          <line
            x1="720"
            y1="-1400"
            x2="720"
            y2="2300"
            stroke="#FFFFFF"
            strokeWidth="1"
            strokeDasharray="6 4.5"
            strokeOpacity="0.18"
            vectorEffect="non-scaling-stroke"
          />
          {/* 45-degree diagonals through (720, 450) (opacity .18) */}
          <line
            x1="-980"
            y1="-1250"
            x2="2420"
            y2="2150"
            stroke="#FFFFFF"
            strokeWidth="1"
            strokeDasharray="6 4.5"
            strokeOpacity="0.18"
            vectorEffect="non-scaling-stroke"
          />
          <line
            x1="2420"
            y1="-1250"
            x2="-980"
            y2="2150"
            stroke="#FFFFFF"
            strokeWidth="1"
            strokeDasharray="6 4.5"
            strokeOpacity="0.18"
            vectorEffect="non-scaling-stroke"
          />
        </svg>

        {/* Full-width horizontal baseline & x-height guides measured from real upright sans glyph */}
        {guideLinesY && (
          <svg className="phakjai-guides-hlines" fill="none">
            <line
              x1="0"
              y1={guideLinesY.xHeightY}
              x2="100%"
              y2={guideLinesY.xHeightY}
              stroke="#FFFFFF"
              strokeWidth="1"
              strokeDasharray="6 4.5"
              strokeOpacity="0.15"
            />
            <line
              x1="0"
              y1={guideLinesY.baselineY}
              x2="100%"
              y2={guideLinesY.baselineY}
              stroke="#FFFFFF"
              strokeWidth="1"
              strokeDasharray="6 4.5"
              strokeOpacity="0.15"
            />
          </svg>
        )}
      </div>

      {/* LAYER 5: Editorial Corner Navigation, Link List, and CTA */}
      <div className="phakjai-ui-layer">
        {/* Top-Left Vertical Menu (hovering dims siblings to 45% in 250ms) */}
        <nav
          aria-label="เมนูหลักหน้าปก"
          className="phakjai-corner phakjai-corner--tl phakjai-hover-group"
        >
          <button
            type="button"
            onClick={onEnterChat}
            className="phakjai-micro whitespace-nowrap"
            style={{ '--micro-delay': '60ms' } as CSSProperties}
          >
            SANCTUARY
          </button>
          <button
            type="button"
            onClick={onOpenCompanions}
            className="phakjai-micro whitespace-nowrap"
            style={{ '--micro-delay': '82ms' } as CSSProperties}
          >
            COMPANIONS
          </button>
          <button
            type="button"
            onClick={onOpenThemes}
            className="phakjai-micro whitespace-nowrap"
            style={{ '--micro-delay': '104ms' } as CSSProperties}
          >
            THEMES
          </button>
          <button
            type="button"
            onClick={onOpenMemoryBook}
            className="phakjai-micro whitespace-nowrap"
            style={{ '--micro-delay': '126ms' } as CSSProperties}
          >
            MEMORY / BOOK
          </button>
          <a
            href="tel:0659126024"
            className="phakjai-micro whitespace-nowrap tabular-nums"
            style={{ '--micro-delay': '148ms' } as CSSProperties}
          >
            065-912-6024
          </a>
        </nav>

        {/* Top-Center Editorial Caption */}
        <div
          className="phakjai-corner phakjai-corner--tc phakjai-micro"
          style={{ '--micro-delay': '170ms' } as CSSProperties}
        >
          <p className="whitespace-nowrap">A QUIET PLACE TO REST</p>
          <p className="whitespace-nowrap opacity-75">FOR HEAVY HEARTS</p>
        </div>

        {/* Top-Right Actions (hovering dims siblings to 45% in 250ms) */}
        <nav
          aria-label="เมนูลัดหน้าปก"
          className="phakjai-corner phakjai-corner--tr phakjai-hover-group"
        >
          <button
            type="button"
            onClick={onPlayPhoneNumber}
            className="phakjai-micro whitespace-nowrap"
            style={{ '--micro-delay': '192ms' } as CSSProperties}
          >
            PHONE NUMBER
          </button>
          <button
            type="button"
            disabled={isAuthLoading}
            onClick={isSignedIn ? onEnterChat : onGoogleSignIn}
            className="phakjai-micro whitespace-nowrap disabled:opacity-60"
            style={{ '--micro-delay': '214ms' } as CSSProperties}
          >
            {isSignedIn ? 'GOOGLE SYNCED' : isAuthLoading ? 'SIGNING IN...' : 'GOOGLE LOGIN'}
          </button>
          <button
            type="button"
            onClick={onEnterChat}
            className="phakjai-micro whitespace-nowrap"
            style={{ '--micro-delay': '236ms' } as CSSProperties}
          >
            ENTER CHAT
          </button>
        </nav>

        {/* Left 5-Row Link List with Live Difference Sliding Highlight Bar */}
        <nav
          aria-label="ทางลัดเข้าสู่บ้านพักใจ"
          className="phakjai-link-list phakjai-micro"
          style={{ '--micro-delay': '260ms', '--row-h': '28px' } as CSSProperties}
          onMouseLeave={() => setActiveRowIndex(0)}
        >
          <div className="phakjai-link-list-inner">
            <div
              aria-hidden="true"
              className="phakjai-link-highlight"
              style={{ transform: `translateY(${activeRowIndex * 28}px)` }}
            />
            {linkItems.map((item, idx) => (
              <button
                key={item.id}
                type="button"
                onMouseEnter={() => setActiveRowIndex(idx)}
                onFocus={() => setActiveRowIndex(idx)}
                onClick={item.action}
                className="phakjai-link-row"
              >
                <span className="truncate">{item.label}</span>
                <DiagonalArrowSvg />
              </button>
            ))}
          </div>
        </nav>

        {/* Bottom-Center Editorial CTA ("Enter sanctuary" in Archivo wdth 113) */}
        <div
          className="phakjai-cta-wrap phakjai-micro"
          style={{ '--micro-delay': '290ms' } as CSSProperties}
        >
          <button
            type="button"
            onClick={onEnterChat}
            className="phakjai-cta-btn focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
          >
            Enter sanctuary
          </button>
          <p className="phakjai-cta-sub">BAAN PHAK JAI · WE ARE READY TO LISTEN</p>
        </div>

        {/* Bottom-Left Comfort Phone Strip */}
        <div
          className="phakjai-corner phakjai-corner--bl phakjai-hover-group phakjai-micro"
          style={{ '--micro-delay': '315ms' } as CSSProperties}
        >
          <a href="tel:0659126024" className="whitespace-nowrap tabular-nums">
            CALL 065-912-6024
          </a>
          <span aria-hidden="true">·</span>
          <a href="tel:1323" className="whitespace-nowrap tabular-nums">
            1323
          </a>
        </div>

        {/* Bottom-Right Copyright */}
        <div
          className="phakjai-corner phakjai-corner--br phakjai-micro"
          style={{ '--micro-delay': '340ms' } as CSSProperties}
        >
          <span className="whitespace-nowrap tabular-nums">BAAN PHAK JAI &copy; 2026</span>
        </div>
      </div>
    </section>
  );
}
