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
    buttonLabel: 'ชวนเห่าทักทาย',
    action: 'barking',
    bubbles: ['โฮ่ง!', 'บ๊อก! บ๊อก!', 'โฮ่ง~ อยู่ตรงนี้นะ'],
    durationMs: 1850,
  },
  bird: {
    buttonLabel: 'ชวนบินและร้องจิ๊บ',
    action: 'chirping',
    bubbles: ['จิ๊บ~', 'จิ๊บๆ วันนี้ไม่รีบนะ', 'จิ๊บ~ พักปีกกันเถอะ'],
    durationMs: 1950,
  },
  hamster: {
    buttonLabel: 'ชวนแทะเมล็ด',
    action: 'munching',
    bubbles: ['งุบงับ~', 'กรุบกรับ อร่อยจัง', 'งุบงับ แบ่งให้ครึ่งนึงนะ'],
    durationMs: 2200,
  },
  cloud: {
    buttonLabel: 'จิบโกโก้อุ่น',
    action: 'sipping',
    bubbles: ['อุ่นจังเลย~', 'จิบโกโก้พักใจกันนะ', 'หอมโกโก้อุ่นๆ~'],
    durationMs: 2200,
  },
};

function getLiveActivityLabel(
  characterId: CharacterId,
  characterName: string,
  action: CompanionAction,
  emotion: NongMekEmotion,
  isThinking: boolean
): string {
  if (emotion === 'petting') {
    return `${characterName}กำลังเคลิ้มตอนโดนลูบหัว`;
  }
  if (isThinking) {
    return `${characterName}กำลังตั้งใจฟังและคิดคำตอบ`;
  }
  switch (action) {
    case 'walking':
      if (characterId === 'cloud') return `${characterName}กำลังลอยตามลม`;
      if (characterId === 'bird') return `${characterName}กำลังกระโดดเดินเล่น`;
      if (characterId === 'hamster') return `${characterName}กำลังวิ่งเตาะแตะ`;
      return `${characterName}กำลังเดินวนเล่น`;
    case 'flying':
      return `${characterName}กำลังบินเล่น`;
    case 'barking':
      return `${characterName}กำลังเห่าเรียก`;
    case 'chirping':
      return `${characterName}กำลังร้องจิ๊บๆ`;
    case 'munching':
      return `${characterName}กำลังแทะเมล็ด`;
    case 'sipping':
      return `${characterName}กำลังจิบโกโก้อุ่น`;
    default:
      return 'แตะที่ว่างเรียกน้อง · แตะตัวลูบหัว';
  }
}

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

  const [posX, setPosX] = useState(50);
  const [altitude, setAltitude] = useState(() => (characterId === 'cloud' ? 14 : 0));
  const [facing, setFacing] = useState<'left' | 'right'>('right');
  const [action, setAction] = useState<CompanionAction>('idle');
  const [stageBubble, setStageBubble] = useState<string | null>(null);
  const [ripples, setRipples] = useState<TapRipple[]>([]);

  // Mutable animation state held in refs for smooth 60fps requestAnimationFrame motion
  const stateRef = useRef({
    x: 50,
    targetX: 50,
    altitude: characterId === 'cloud' ? 14 : 0,
    isMoving: false,
    userDirected: false,
    isFlightArc: false,
    moveStartX: 50,
    moveDuration: 2000,
    moveElapsed: 0,
    speedPctPerSec: 18,
    trickUntil: 0,
    nextAutoAt: Date.now() + 2600,
    bubbleIdx: 0,
    rippleSeq: 0,
  });

  const bubbleTimerRef = useRef<number | null>(null);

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

  // Reset stage smoothly when switching character
  useEffect(() => {
    const s = stateRef.current;
    s.x = 50;
    s.targetX = 50;
    s.isMoving = false;
    s.userDirected = false;
    s.isFlightArc = false;
    s.altitude = characterId === 'cloud' ? 14 : 0;
    s.trickUntil = 0;
    s.nextAutoAt = Date.now() + 2200;
    setPosX(50);
    setAltitude(s.altitude);
    setFacing('right');
    setAction('idle');
    setStageBubble(null);
  }, [characterId]);

  useEffect(() => {
    return () => {
      if (bubbleTimerRef.current) {
        window.clearTimeout(bubbleTimerRef.current);
      }
    };
  }, []);

  // Command companion to move smoothly to a target X percentage on the stage
  const commandMoveTo = useCallback(
    (destX: number, forceFlight = false, fromUser = false) => {
      const s = stateRef.current;
      const clampedX = Math.max(15, Math.min(85, destX));
      const dist = Math.abs(clampedX - s.x);
      if (dist < 2) return;

      s.moveStartX = s.x;
      s.targetX = clampedX;
      s.moveElapsed = 0;
      s.isMoving = true;
      s.userDirected = fromUser;
      s.trickUntil = 0;

      const willFly =
        characterId === 'cloud' ||
        (characterId === 'bird' && (forceFlight || dist > 24 || Math.random() < 0.58));

      s.isFlightArc = characterId === 'bird' && willFly;

      // Natural species speed
      const speed =
        characterId === 'hamster'
          ? 27
          : characterId === 'bird'
            ? willFly
              ? 30
              : 21
            : characterId === 'dog'
              ? 19
              : 14; // cloud floats slowly

      s.moveDuration = Math.max(850, (dist / speed) * 1000);
      setFacing(clampedX >= s.x ? 'right' : 'left');
      const isBirdFlying = willFly && characterId === 'bird';
      setAction(isBirdFlying ? 'flying' : 'walking');

      characterAudio.play(characterId, isBirdFlying ? 'fly' : 'walk', { force: fromUser });
    },
    [characterId]
  );

  // Trigger species-specific lively trick (autonomous or user-clicked)
  const triggerSignatureTrick = useCallback(
    (fromUser = false) => {
      const s = stateRef.current;
      const meta = TRICK_META[characterId];

      // For bird, if clicked by user and currently on ground, do a cute flight loop first 45% of the time or chirp!
      if (characterId === 'bird' && fromUser && Math.random() < 0.45) {
        const dest = s.x > 50 ? 22 + Math.random() * 16 : 62 + Math.random() * 16;
        commandMoveTo(dest, true, true);
        const line = meta.bubbles[s.bubbleIdx % meta.bubbles.length];
        s.bubbleIdx += 1;
        showTemporaryBubble(line, 1900);
        characterAudio.play('bird', 'trick', { force: true });
        s.nextAutoAt = Date.now() + 4200;
        return;
      }

      s.isMoving = false;
      s.userDirected = false;
      s.isFlightArc = false;
      s.trickUntil = Date.now() + meta.durationMs;
      s.nextAutoAt = Date.now() + meta.durationMs + 3200 + Math.random() * 2400;

      const line = meta.bubbles[s.bubbleIdx % meta.bubbles.length];
      s.bubbleIdx += 1;

      setAction(meta.action);
      showTemporaryBubble(line, meta.durationMs);

      characterAudio.play(characterId, 'trick', { force: fromUser });
    },
    [characterId, commandMoveTo, showTemporaryBubble]
  );

  // Main 60fps autonomous living loop (pauses autonomous roaming during petting/AI reply, while always honoring user tap-to-move)
  useEffect(() => {
    let rafId = 0;
    let lastTime = performance.now();

    const step = (now: number) => {
      const dt = Math.min(60, now - lastTime);
      lastTime = now;
      const s = stateRef.current;
      const wallNow = Date.now();

      // Pause autonomous roaming while being petted or thinking/replying, unless user explicitly tapped stage/roam
      if ((emotion === 'petting' || isThinking) && !(s.isMoving && s.userDirected)) {
        if (s.isMoving) {
          s.isMoving = false;
          s.userDirected = false;
          s.isFlightArc = false;
          setAction('idle');
        }
        const restingAlt = characterId === 'cloud' ? 14 + Math.sin(now / 900) * 5 : 0;
        s.altitude = s.altitude + (restingAlt - s.altitude) * 0.12;
        setAltitude(s.altitude);
        rafId = window.requestAnimationFrame(step);
        return;
      }

      // Active movement toward waypoint
      if (s.isMoving) {
        s.moveElapsed += dt;
        const rawT = Math.min(1, s.moveElapsed / s.moveDuration);
        // Smooth ease-in-out cubic
        const easeT =
          rawT < 0.5 ? 4 * rawT * rawT * rawT : 1 - Math.pow(-2 * rawT + 2, 3) / 2;

        const nextX = s.moveStartX + (s.targetX - s.moveStartX) * easeT;
        s.x = nextX;
        setPosX(nextX);

        if (characterId === 'cloud') {
          // Graceful floating sine breeze curve
          s.altitude = 18 + Math.sin(rawT * Math.PI * 2 + now / 1200) * 11;
        } else if (s.isFlightArc) {
          // Parabolic soaring arc up into the stage sky then smooth landing
          s.altitude = Math.sin(rawT * Math.PI) * (compact ? 32 : 44);
        } else if (characterId === 'bird') {
          // Cute rhythmic ground hopping
          s.altitude = Math.abs(Math.sin(rawT * Math.PI * 5)) * 10;
        } else {
          s.altitude = 0;
        }
        setAltitude(s.altitude);

        if (rawT >= 1) {
          s.isMoving = false;
          s.userDirected = false;
          s.isFlightArc = false;
          const settledAlt = characterId === 'cloud' ? 14 : 0;
          s.altitude = settledAlt;
          setAltitude(settledAlt);
          setAction('idle');

          // High chance to do a cute species expression right after arriving!
          if (Math.random() < 0.48) {
            s.nextAutoAt = wallNow + 700;
          } else {
            s.nextAutoAt = wallNow + 2600 + Math.random() * 2200;
          }
        }
      } else {
        // Gentle idle altitude floating for Nong Mek
        if (characterId === 'cloud') {
          const floatAlt = 14 + Math.sin(now / 950) * 6;
          s.altitude = floatAlt;
          setAltitude(floatAlt);
        } else if (s.altitude > 0.4) {
          s.altitude *= 0.85;
          setAltitude(s.altitude);
        }

        // End signature trick once duration elapses
        if (s.trickUntil > 0 && wallNow >= s.trickUntil) {
          s.trickUntil = 0;
          setAction('idle');
        }

        // Autonomous decision timer
        if (s.trickUntil === 0 && wallNow >= s.nextAutoAt) {
          const roll = Math.random();
          if (roll < 0.62) {
            // Pick a fresh destination comfortably away from current X
            let nextTarget = 18 + Math.random() * 64;
            if (Math.abs(nextTarget - s.x) < 18) {
              nextTarget = s.x > 50 ? 18 + Math.random() * 24 : 58 + Math.random() * 24;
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
  }, [characterId, compact, emotion, isThinking, commandMoveTo, triggerSignatureTrick]);

  // Tap empty stage area -> companion turns and walks/flies/floats right to that spot!
  const handleStageTap = (e: React.MouseEvent<HTMLDivElement>) => {
    const el = stageRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const xPct = Math.max(12, Math.min(88, ((e.clientX - rect.left) / rect.width) * 100));
    const yPct = Math.max(15, Math.min(88, ((e.clientY - rect.top) / rect.height) * 100));

    const nextId = stateRef.current.rippleSeq + 1;
    stateRef.current.rippleSeq = nextId;
    setRipples((prev) => [...prev.slice(-2), { id: nextId, xPct, yPct }]);
    window.setTimeout(() => {
      setRipples((prev) => prev.filter((r) => r.id !== nextId));
    }, 760);

    // If tapping high up for bird, encourage soaring flight!
    const tappedHigh = yPct < 48;
    commandMoveTo(xPct, tappedHigh, true);
  };

  const handleRoamNow = () => {
    const curX = stateRef.current.x;
    const dest = curX > 50 ? 18 + Math.random() * 22 : 60 + Math.random() * 22;
    commandMoveTo(dest, characterId === 'bird', true);
  };

  const trickMeta = TRICK_META[characterId];
  const visibleBubble = petReply ?? stageBubble;
  // Shadow shrinks and softens naturally as altitude rises
  const shadowScale = Math.max(0.42, 1 - altitude / 85);
  const shadowOpacity = Math.max(0.1, 0.28 - altitude / 190);

  return (
    <div className="flex flex-col">
      {/* INTERACTIVE LIVING STAGE ARENA */}
      <div
        ref={stageRef}
        onClick={handleStageTap}
        role="region"
        aria-label={`พื้นที่เดินเล่นของ${characterName} แตะที่ว่างเพื่อเรียกให้เดินมาหา หรือแตะที่ตัวน้องเพื่อลูบหัว`}
        className={`relative w-full cursor-pointer overflow-hidden rounded-[22px] border border-[var(--border-hairline)] select-none transition-colors duration-500 ${
          compact ? 'h-[186px]' : 'h-[234px]'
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

        {/* Stage top bar: Live activity status (left) + Independent Character SFX toggle (right) */}
        <div className="pointer-events-none absolute top-2.5 right-2.5 left-3 z-10 flex items-center justify-between gap-2">
          <span className="truncate text-[11.5px] font-medium text-[var(--ink-secondary)]">
            {getLiveActivityLabel(characterId, characterName, action, emotion, isThinking)}
          </span>

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onToggleSfx();
            }}
            aria-pressed={sfxEnabled}
            aria-label={sfxEnabled ? 'ปิดเสียงเอฟเฟกต์ของน้อง' : 'เปิดเสียงเอฟเฟกต์ของน้อง'}
            title={sfxEnabled ? 'เสียงน้องเปิดอยู่ (แยกจากเพลงพื้นหลัง)' : 'เสียงน้องปิดอยู่'}
            className={`pointer-events-auto inline-flex min-h-[30px] shrink-0 items-center gap-1 rounded-full border px-2.5 py-1 text-[11px] font-medium whitespace-nowrap transition-all focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)] ${
              sfxEnabled
                ? 'border-[var(--accent-border)] bg-[var(--accent-soft)] text-[var(--ink-primary)]'
                : 'sanctuary-subtle text-[var(--ink-muted)] hover:text-[var(--ink-primary)]'
            }`}
          >
            {sfxEnabled ? (
              <VolumeOnIcon className="h-3.5 w-3.5 shrink-0 text-[var(--accent)]" />
            ) : (
              <VolumeOffIcon className="h-3.5 w-3.5 shrink-0" />
            )}
            <span>{sfxEnabled ? 'เสียงน้อง: เปิด' : 'เสียงน้อง: ปิด'}</span>
          </button>
        </div>

        {/* Optical tap ripples */}
        {ripples.map((r) => (
          <span
            key={r.id}
            aria-hidden="true"
            className="animate-stage-ripple pointer-events-none absolute h-9 w-9 rounded-full border-2 border-[var(--accent)]"
            style={{ left: `${r.xPct}%`, top: `${r.yPct}%` }}
          />
        ))}

        {/* Altitude-reactive dynamic ground shadow following companion X */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute bottom-4 -translate-x-1/2 rounded-full bg-black/50 blur-[5px]"
          style={{
            left: `${posX}%`,
            width: compact ? '66px' : '82px',
            height: '12px',
            opacity: shadowOpacity,
            transform: `translateX(-50%) scale(${shadowScale})`,
            transition: 'opacity 120ms linear',
          }}
        />

        {/* Autonomous Moving Companion Container */}
        <div
          className="absolute bottom-3 flex flex-col items-center"
          style={{
            left: `${posX}%`,
            transform: `translate(-50%, ${-altitude}px)`,
            willChange: 'transform, left',
          }}
        >
          {/* Upright Speech / Sound Bubble (never mirrored even when facing left!) */}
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

      {/* Quiet, mature stage interaction row (all >= 40px touch targets, single-line) */}
      <div className="mt-3 flex flex-wrap items-center justify-center gap-2">
        <button
          type="button"
          onClick={() => {
            stateRef.current.isMoving = false;
            setAction('idle');
            onPet();
          }}
          className="sanctuary-subtle inline-flex min-h-[40px] items-center gap-1.5 rounded-full px-3.5 py-1.5 text-[12.5px] font-medium whitespace-nowrap text-[var(--ink-primary)] transition-all hover:border-[var(--accent-border)] hover:bg-[var(--accent-soft)] active:scale-[0.97] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"
        >
          <SparkleHeartIcon className="h-3.5 w-3.5 text-[var(--accent)]" />
          <span>ลูบหัวปลอบ</span>
        </button>

        <button
          type="button"
          onClick={() => triggerSignatureTrick(true)}
          className="sanctuary-subtle inline-flex min-h-[40px] items-center gap-1.5 rounded-full px-3.5 py-1.5 text-[12.5px] font-medium whitespace-nowrap text-[var(--ink-primary)] transition-all hover:border-[var(--accent-border)] hover:bg-[var(--accent-soft)] active:scale-[0.97] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"
        >
          <SparkleActionIcon className="h-3.5 w-3.5 text-[var(--accent)]" />
          <span>{trickMeta.buttonLabel}</span>
        </button>

        <button
          type="button"
          onClick={handleRoamNow}
          className="sanctuary-subtle inline-flex min-h-[40px] items-center gap-1.5 rounded-full px-3.5 py-1.5 text-[12.5px] font-medium whitespace-nowrap text-[var(--ink-primary)] transition-all hover:border-[var(--accent-border)] hover:bg-[var(--accent-soft)] active:scale-[0.97] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"
        >
          <PawWalkIcon className="h-3.5 w-3.5 text-[var(--accent)]" />
          <span>ชวนเดินเล่น</span>
        </button>
      </div>
    </div>
  );
}
