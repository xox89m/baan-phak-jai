import { useCallback, useEffect, useRef, useState } from 'react';
import type { CharacterId, CompanionAction, NongMekEmotion } from '../types';
import { characterAudio } from '../utils/characterAudio';
import { CompanionMascot } from './CompanionMascot';
import {
  PawWalkIcon,
  SparkleActionIcon,
  SparkleHeartIcon,
  VolumeOffIcon,
  VolumeOnIcon,
} from './CustomIcons';

interface CompanionStageProps {
  characterId: CharacterId;
  characterName: string;
  emotion: NongMekEmotion;
  isThinking?: boolean;
  petReply: string | null;
  onPet: () => void;
  sfxEnabled: boolean;
  onToggleSfx: () => void;
  compact?: boolean;
}

interface TapRipple {
  id: number;
  xPct: number;
  yPct: number;
}

const TRICK_META: Record<
  CharacterId,
  {
    buttonLabel: string;
    action: CompanionAction;
    bubbles: string[];
    durationMs: number;
  }
> = {
  dog: {
    buttonLabel: 'เห่าทัก',
    action: 'barking',
    bubbles: ['โฮ่ง!', 'บ๊อก! บ๊อก!', 'โฮ่ง~ อยู่ตรงนี้นะ'],
    durationMs: 1850,
  },
  bird: {
    buttonLabel: 'บินร้อง',
    action: 'chirping',
    bubbles: ['จิ๊บ~', 'จิ๊บๆ วันนี้ไม่รีบนะ', 'จิ๊บ~ พักปีกกันเถอะ'],
    durationMs: 1950,
  },
  hamster: {
    buttonLabel: 'แทะเมล็ด',
    action: 'munching',
    bubbles: ['งุบงับ~', 'กรุบกรับ อร่อยจัง', 'งุบงับ แบ่งให้ครึ่งนึงนะ'],
    durationMs: 2200,
  },
  cloud: {
    buttonLabel: 'จิบโกโก้',
    action: 'sipping',
    bubbles: ['อุ่นจังเลย~', 'จิบโกโก้พักใจกันนะ', 'หอมโกโก้อุ่นๆ~'],
    durationMs: 2200,
  },
};

const FACING_FLIP_THRESHOLD_PX = 16;

export function CompanionStage({
  characterId,
  characterName,
  emotion,
  isThinking = false,
  petReply,
  onPet,
  sfxEnabled,
  onToggleSfx,
  compact = false,
}: CompanionStageProps) {
  const stageRef = useRef<HTMLDivElement | null>(null);
  const posBoxRef = useRef<HTMLDivElement | null>(null);
  const shadowRef = useRef<HTMLDivElement | null>(null);

  const [facing, setFacing] = useState<'left' | 'right'>('right');
  const [action, setAction] = useState<CompanionAction>('idle');
  const [stageBubble, setStageBubble] = useState<string | null>(null);
  const [ripples, setRipples] = useState<TapRipple[]>([]);

  // Mutable 60fps rAF state — drives DOM transform directly with translate3d (zero CSS transform transition fights & zero 60fps React re-renders)
  const stateRef = useRef({
    stageWidth: 320,
    xPct: 50,
    moveStartPct: 50,
    targetPct: 50,
    yPx: characterId === 'cloud' ? -12 : 0, // negative = upward
    isMoving: false,
    userDirected: false,
    isFlightArc: false,
    moveDuration: 2000,
    moveElapsed: 0,
    trickUntil: 0,
    nextAutoAt: Date.now() + 3800,
    bubbleIdx: 0,
    rippleSeq: 0,
  });

  const bubbleTimerRef = useRef<number | null>(null);

  const applyTransformsToDom = useCallback((xPct: number, yPx: number) => {
    const width = Math.max(160, stateRef.current.stageWidth);
    const xPx = (xPct / 100) * width;
    const altitude = Math.max(0, -yPx);

    if (posBoxRef.current) {
      posBoxRef.current.style.transform = `translate3d(${xPx.toFixed(2)}px, ${yPx.toFixed(2)}px, 0)`;
    }
    if (shadowRef.current) {
      // Ground shadow always stays anchored on the floor (y = 0) while gently reacting to height
      const shadowScale = Math.max(0.58, 1 - altitude / 95);
      const shadowOpacity = Math.max(0.12, 0.27 - altitude / 220);
      shadowRef.current.style.transform = `translate3d(${xPx.toFixed(2)}px, 0px, 0) translateX(-50%) scale(${shadowScale.toFixed(3)})`;
      shadowRef.current.style.opacity = shadowOpacity.toFixed(3);
    }
  }, []);

  const showTemporaryBubble = useCallback((text: string, ms: number) => {
    setStageBubble(text);
    if (bubbleTimerRef.current) {
      window.clearTimeout(bubbleTimerRef.current);
    }
    bubbleTimerRef.current = window.setTimeout(() => {
      setStageBubble(null);
      bubbleTimerRef.current = null;
    }, ms);
  }, []);

  // Track stage pixel width via ResizeObserver for accurate translate3d px coords & >16px facing threshold
  useEffect(() => {
    const el = stageRef.current;
    if (!el) return;

    const updateWidth = () => {
      const nextWidth = el.clientWidth;
      if (nextWidth > 0) {
        stateRef.current.stageWidth = nextWidth;
        applyTransformsToDom(stateRef.current.xPct, stateRef.current.yPx);
      }
    };

    updateWidth();

    if (typeof ResizeObserver !== 'undefined') {
      const observer = new ResizeObserver(updateWidth);
      observer.observe(el);
      return () => observer.disconnect();
    }

    window.addEventListener('resize', updateWidth);
    return () => window.removeEventListener('resize', updateWidth);
  }, [applyTransformsToDom]);

  // Reset stage calmly when switching companion
  useEffect(() => {
    const s = stateRef.current;
    s.xPct = 50;
    s.moveStartPct = 50;
    s.targetPct = 50;
    s.yPx = characterId === 'cloud' ? -12 : 0;
    s.isMoving = false;
    s.userDirected = false;
    s.isFlightArc = false;
    s.trickUntil = 0;
    s.nextAutoAt = Date.now() + 3400;
    applyTransformsToDom(s.xPct, s.yPx);
    setFacing('right');
    setAction('idle');
    setStageBubble(null);
  }, [characterId, applyTransformsToDom]);

  useEffect(() => {
    return () => {
      if (bubbleTimerRef.current) {
        window.clearTimeout(bubbleTimerRef.current);
      }
    };
  }, []);

  // Command companion to move smoothly to a target X percentage on the stage
  const commandMoveTo = useCallback(
    (destPct: number, forceFlight = false, fromUser = false) => {
      const s = stateRef.current;
      const clampedPct = Math.max(16, Math.min(84, destPct));
      const width = Math.max(160, s.stageWidth);
      const currentXPx = (s.xPct / 100) * width;
      const targetXPx = (clampedPct / 100) * width;
      const deltaPx = targetXPx - currentXPx;
      const absDeltaPx = Math.abs(deltaPx);

      if (absDeltaPx < 8) return;

      s.moveStartPct = s.xPct;
      s.targetPct = clampedPct;
      s.moveElapsed = 0;
      s.isMoving = true;
      s.userDirected = fromUser;
      s.trickUntil = 0;

      // Only flip facing when horizontal travel exceeds 16px (prevents jittery micro-flips)
      if (absDeltaPx > FACING_FLIP_THRESHOLD_PX) {
        setFacing(deltaPx > 0 ? 'right' : 'left');
      }

      const willFly =
        characterId === 'bird' && (forceFlight || absDeltaPx > width * 0.34 || Math.random() < 0.42);
      s.isFlightArc = willFly;

      // Calm, natural species speeds (% of stage per second)
      const speedPctPerSec =
        characterId === 'hamster'
          ? 21
          : characterId === 'bird'
            ? willFly
              ? 24
              : 17
            : characterId === 'dog'
              ? 15
              : 11; // cloud drifts slowly & serenely

      const distPct = Math.abs(clampedPct - s.xPct);
      s.moveDuration = Math.max(1150, Math.min(2800, (distPct / speedPctPerSec) * 1000));

      setAction(willFly ? 'flying' : 'walking');

      if (willFly) {
        characterAudio.play('bird', 'fly', { force: fromUser });
      } else if (characterId === 'cloud') {
        characterAudio.play('cloud', 'walk', { force: fromUser });
      }
    },
    [characterId]
  );

  // Trigger species-specific signature trick (autonomous or user-clicked)
  const triggerSignatureTrick = useCallback(
    (fromUser = false) => {
      const s = stateRef.current;
      const meta = TRICK_META[characterId];

      // For bird when clicked by user, occasionally take a graceful soaring flight arc with a chirp
      if (characterId === 'bird' && fromUser && Math.random() < 0.4) {
        const dest = s.xPct > 50 ? 22 + Math.random() * 14 : 64 + Math.random() * 14;
        commandMoveTo(dest, true, true);
        const line = meta.bubbles[s.bubbleIdx % meta.bubbles.length];
        s.bubbleIdx += 1;
        showTemporaryBubble(line, 1900);
        characterAudio.play('bird', 'trick', { force: true });
        s.nextAutoAt = Date.now() + 5200;
        return;
      }

      s.isMoving = false;
      s.userDirected = false;
      s.isFlightArc = false;
      s.trickUntil = Date.now() + meta.durationMs;
      // ~60% calm idle resting time between actions
      s.nextAutoAt = Date.now() + meta.durationMs + 4200 + Math.random() * 2800;

      const line = meta.bubbles[s.bubbleIdx % meta.bubbles.length];
      s.bubbleIdx += 1;

      setAction(meta.action);
      showTemporaryBubble(line, meta.durationMs);
      characterAudio.play(characterId, 'trick', { force: fromUser });
    },
    [characterId, commandMoveTo, showTemporaryBubble]
  );

  // Main 60fps requestAnimationFrame loop (smooth ease-in-out motion, ~60% calm idle rest, species physics)
  useEffect(() => {
    let rafId = 0;
    let lastTime = performance.now();

    const step = (now: number) => {
      const dt = Math.min(50, now - lastTime);
      lastTime = now;
      const s = stateRef.current;
      const wallNow = Date.now();

      // Pause autonomous roaming while being petted or thinking/replying, unless user explicitly tapped stage
      if ((emotion === 'petting' || isThinking) && !(s.isMoving && s.userDirected)) {
        if (s.isMoving) {
          s.isMoving = false;
          s.userDirected = false;
          s.isFlightArc = false;
          setAction('idle');
        }
        const restingY =
          characterId === 'cloud' ? -(12 + Math.sin(now / 1150) * 4) : 0;
        s.yPx = s.yPx + (restingY - s.yPx) * 0.14;
        applyTransformsToDom(s.xPct, s.yPx);
        rafId = window.requestAnimationFrame(step);
        return;
      }

      if (s.isMoving) {
        s.moveElapsed += dt;
        const rawT = Math.min(1, s.moveElapsed / s.moveDuration);
        // Smooth ease-in-out cubic curve
        const easeT =
          rawT < 0.5 ? 4 * rawT * rawT * rawT : 1 - Math.pow(-2 * rawT + 2, 3) / 2;

        s.xPct = s.moveStartPct + (s.targetPct - s.moveStartPct) * easeT;

        if (characterId === 'cloud') {
          // Slow gentle sine wave floating strictly between -8px and -16px
          s.yPx = -(12 + Math.sin(now / 1150) * 4);
        } else if (characterId === 'bird' && s.isFlightArc) {
          // Smooth parabolic flight arc up to max -34px, then soft landing to 0
          const maxArcPx = compact ? 28 : 34;
          s.yPx = -Math.sin(rawT * Math.PI) * maxArcPx;
        } else if (characterId === 'bird') {
          // Grounded small hops (CSS bird-hop provides gentle 7px hop so rAF keeps yPx = 0 to avoid double-bounce)
          s.yPx = 0;
        } else {
          // Dog & Hamster stay strictly grounded at y = 0 (subtle bounce <= 3px / 2.5px handled in CSS)
          s.yPx = 0;
        }

        applyTransformsToDom(s.xPct, s.yPx);

        if (rawT >= 1) {
          s.isMoving = false;
          s.userDirected = false;
          s.isFlightArc = false;
          s.yPx = characterId === 'cloud' ? -(12 + Math.sin(now / 1150) * 4) : 0;
          applyTransformsToDom(s.xPct, s.yPx);
          setAction('idle');

          // Rest calmly ~60% of the time before next autonomous move or trick
          s.nextAutoAt = wallNow + 4200 + Math.random() * 3200;
        }
      } else {
        if (characterId === 'cloud') {
          // Continuous slow gentle sine wave between -8px and -16px
          s.yPx = -(12 + Math.sin(now / 1150) * 4);
          applyTransformsToDom(s.xPct, s.yPx);
        } else if (Math.abs(s.yPx) > 0.25) {
          // Smooth settle back to ground y = 0
          s.yPx *= 0.84;
          if (Math.abs(s.yPx) <= 0.25) s.yPx = 0;
          applyTransformsToDom(s.xPct, s.yPx);
        }

        // End signature trick once duration elapses
        if (s.trickUntil > 0 && wallNow >= s.trickUntil) {
          s.trickUntil = 0;
          setAction('idle');
        }

        // Autonomous decision timer (calm pacing)
        if (s.trickUntil === 0 && wallNow >= s.nextAutoAt) {
          const roll = Math.random();
          if (roll < 0.62) {
            let nextTarget = 20 + Math.random() * 60;
            if (Math.abs(nextTarget - s.xPct) < 20) {
              nextTarget = s.xPct > 50 ? 20 + Math.random() * 22 : 58 + Math.random() * 22;
            }
            commandMoveTo(nextTarget, false, false);
          } else {
            triggerSignatureTrick(false);
          }
        }
      }

      rafId = window.requestAnimationFrame(step);
    };

    rafId = window.requestAnimationFrame(step);
    return () => window.cancelAnimationFrame(rafId);
  }, [characterId, compact, emotion, isThinking, commandMoveTo, triggerSignatureTrick, applyTransformsToDom]);

  // Tap empty stage area -> companion turns (if >16px away) and moves smoothly there
  const handleStageTap = (e: React.MouseEvent<HTMLDivElement>) => {
    const el = stageRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const xPct = Math.max(14, Math.min(86, ((e.clientX - rect.left) / rect.width) * 100));
    const yPct = Math.max(15, Math.min(88, ((e.clientY - rect.top) / rect.height) * 100));

    const nextId = stateRef.current.rippleSeq + 1;
    stateRef.current.rippleSeq = nextId;
    setRipples((prev) => [...prev.slice(-2), { id: nextId, xPct, yPct }]);
    window.setTimeout(() => {
      setRipples((prev) => prev.filter((r) => r.id !== nextId));
    }, 760);

    // If tapping higher in the stage for bird, soar in a gentle parabolic arc
    const tappedHigh = yPct < 46;
    commandMoveTo(xPct, tappedHigh, true);
  };

  const handleRoamNow = () => {
    const curPct = stateRef.current.xPct;
    const dest = curPct > 50 ? 20 + Math.random() * 20 : 60 + Math.random() * 20;
    commandMoveTo(dest, characterId === 'bird', true);
  };

  const trickMeta = TRICK_META[characterId];
  const visibleBubble = petReply ?? stageBubble;

  return (
    <div className="flex flex-col">
      {/* INTERACTIVE LIVING STAGE ARENA */}
      <div
        ref={stageRef}
        onClick={handleStageTap}
        role="region"
        aria-label={`พื้นที่เดินเล่นของ${characterName} แตะที่ว่างเพื่อเรียกให้เดินมาหา หรือแตะที่ตัวน้องเพื่อลูบหัว`}
        className={`relative w-full cursor-pointer overflow-hidden rounded-[22px] border border-[var(--border-hairline)] select-none transition-colors duration-500 ${
          compact ? 'h-[208px]' : 'h-[244px]'
        }`}
        style={{
          background:
            'linear-gradient(180deg, rgba(255,255,255,0.03) 0%, var(--stage-floor-bg) 100%)',
        }}
      >
        {/* Subtle horizon floor glow & ground hairline */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-[34%] border-t border-[var(--border-hairline)]/60"
          style={{
            background:
              'linear-gradient(180deg, rgba(var(--accent-rgb), 0.04) 0%, rgba(var(--accent-rgb), 0.11) 100%)',
          }}
        />

        {/* Minimal Character SFX Icon Toggle (top-right) */}
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onToggleSfx();
          }}
          aria-pressed={sfxEnabled}
          aria-label={sfxEnabled ? 'ปิดเสียงเอฟเฟกต์ของน้อง' : 'เปิดเสียงเอฟเฟกต์ของน้อง'}
          title={sfxEnabled ? 'เสียงน้องเปิดอยู่' : 'เสียงน้องปิดอยู่'}
          className={`absolute top-2.5 right-2.5 z-10 inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-full transition-all focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)] ${
            sfxEnabled
              ? 'ios26-pill-btn-active text-[var(--accent)] dark:text-white'
              : 'ios26-pill-btn text-[var(--ink-muted)] hover:text-[var(--ink-primary)] dark:text-white/75 dark:hover:text-white'
          }`}
        >
          {sfxEnabled ? (
            <VolumeOnIcon className="h-3.5 w-3.5" />
          ) : (
            <VolumeOffIcon className="h-3.5 w-3.5" />
          )}
        </button>

        {/* Optical tap ripples */}
        {ripples.map((r) => (
          <span
            key={r.id}
            aria-hidden="true"
            className="animate-stage-ripple pointer-events-none absolute h-9 w-9 rounded-full border-2 border-[var(--accent)]"
            style={{ left: `${r.xPct}%`, top: `${r.yPct}%` }}
          />
        ))}

        {/* Ground Shadow — strictly anchored on floor (y = 0) & driven via rAF translate3d without CSS transform transition */}
        <div
          ref={shadowRef}
          aria-hidden="true"
          className="pointer-events-none absolute bottom-4 left-0 rounded-full bg-black/50 blur-[5px]"
          style={{
            width: compact ? '68px' : '82px',
            height: '12px',
            opacity: 0.24,
            transform: 'translate3d(160px, 0px, 0) translateX(-50%) scale(1)',
            willChange: 'transform, opacity',
          }}
        />

        {/* Outer Position Box — strictly driven by rAF translate3d (ZERO CSS transition on transform!) */}
        <div
          ref={posBoxRef}
          className="absolute bottom-3.5 left-0"
          style={{
            transform: 'translate3d(160px, 0px, 0)',
            willChange: 'transform',
          }}
        >
          <div className="flex -translate-x-1/2 flex-col items-center">
            {/* Upright Speech / Sound Bubble — strictly outside the scaleX facing layer */}
            {visibleBubble && (
              <div
                role="status"
                aria-live="polite"
                className="sanctuary-elevated animate-fade-up pointer-events-none mb-1 max-w-[180px] rounded-2xl px-3 py-1.5 text-center text-[12px] leading-snug font-medium text-[var(--ink-primary)] shadow-md"
              >
                {visibleBubble}
              </div>
            )}

            <CompanionMascot
              characterId={characterId}
              characterName={characterName}
              emotion={emotion}
              action={action}
              facing={facing}
              isThinking={isThinking}
              size={compact ? 'sm' : 'md'}
              hideGroundShadow
              interactive
              compactPetBubble
              onPet={() => {
                stateRef.current.isMoving = false;
                stateRef.current.isFlightArc = false;
                setAction('idle');
                onPet();
              }}
            />
          </div>
        </div>
      </div>

      {/* iOS 26 Liquid Glass Capsule Stage Action Row */}
      <div className="mt-2.5 flex items-center justify-center gap-1.5">
        <button
          type="button"
          onClick={() => {
            stateRef.current.isMoving = false;
            stateRef.current.isFlightArc = false;
            setAction('idle');
            onPet();
          }}
          className="ios26-pill-btn glass-interactive inline-flex min-h-[38px] cursor-pointer items-center gap-1.5 rounded-full px-3.5 py-1 text-[12px] font-medium whitespace-nowrap text-[var(--ink-primary)] transition-all active:scale-[0.97] dark:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"
        >
          <SparkleHeartIcon className="h-3.5 w-3.5 text-[var(--accent)] dark:text-white" />
          <span>ลูบหัว</span>
        </button>

        <button
          type="button"
          onClick={() => triggerSignatureTrick(true)}
          className="ios26-pill-btn glass-interactive inline-flex min-h-[38px] cursor-pointer items-center gap-1.5 rounded-full px-3.5 py-1 text-[12px] font-medium whitespace-nowrap text-[var(--ink-primary)] transition-all active:scale-[0.97] dark:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"
        >
          <SparkleActionIcon className="h-3.5 w-3.5 text-[var(--accent)] dark:text-white" />
          <span>{trickMeta.buttonLabel}</span>
        </button>

        <button
          type="button"
          onClick={handleRoamNow}
          className="ios26-pill-btn glass-interactive inline-flex min-h-[38px] cursor-pointer items-center gap-1.5 rounded-full px-3.5 py-1 text-[12px] font-medium whitespace-nowrap text-[var(--ink-primary)] transition-all active:scale-[0.97] dark:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"
        >
          <PawWalkIcon className="h-3.5 w-3.5 text-[var(--accent)] dark:text-white" />
          <span>เดินเล่น</span>
        </button>
      </div>
    </div>
  );
}
