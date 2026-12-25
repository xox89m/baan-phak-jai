import { useEffect, useState } from 'react';
import type { BreathPhase, CharacterId } from '../types';
import { CompanionMascot } from './CompanionMascot';
import { PauseBarsIcon, PlayTriangleIcon, ResetLoopIcon } from './CustomIcons';
import { ModalShell } from './ModalShell';

interface BreathingModalProps {
  isOpen: boolean;
  characterId: CharacterId;
  characterName: string;
  onClose: () => void;
}

const PHASE_DURATION = 4;

const PHASE_COPY: Record<BreathPhase, { label: string; hint: string }> = {
  idle: {
    label: 'พร้อมพักหายใจไปด้วยกันไหม',
    hint: 'หายใจเข้า 4 วินาที · กลั้นไว้ 4 วินาที · ผ่อนออก 4 วินาที',
  },
  inhale: {
    label: 'ค่อยๆ หายใจเข้าลึกๆ...',
    hint: 'รับลมหายใจอุ่นๆ เข้ามาช้าๆ นะ',
  },
  hold: {
    label: 'กลั้นไว้เบาๆ สักครู่...',
    hint: 'ปล่อยไหล่สบายๆ ไม่ต้องเกร็งนะ',
  },
  exhale: {
    label: 'ค่อยๆ ผ่อนลมหายใจออก...',
    hint: 'ปล่อยความหนักอึ้งออกไปพร้อมลมหายใจนะ',
  },
};

export function BreathingModal({
  isOpen,
  characterId,
  characterName,
  onClose,
}: BreathingModalProps) {
  const [isRunning, setIsRunning] = useState(false);
  const [phase, setPhase] = useState<BreathPhase>('idle');
  const [secondsLeft, setSecondsLeft] = useState(PHASE_DURATION);
  const [completedCycles, setCompletedCycles] = useState(0);

  useEffect(() => {
    if (!isOpen) {
      setIsRunning(false);
      setPhase('idle');
      setSecondsLeft(PHASE_DURATION);
      setCompletedCycles(0);
    }
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen || !isRunning) return;

    if (phase === 'idle') {
      setPhase('inhale');
      setSecondsLeft(PHASE_DURATION);
    }

    const timer = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev > 1) return prev - 1;

        setPhase((currentPhase) => {
          if (currentPhase === 'inhale') return 'hold';
          if (currentPhase === 'hold') return 'exhale';
          setCompletedCycles((c) => c + 1);
          return 'inhale';
        });
        return PHASE_DURATION;
      });
    }, 1000);

    return () => window.clearInterval(timer);
  }, [isOpen, isRunning, phase]);

  const info = PHASE_COPY[phase];

  const handleToggle = () => {
    if (!isRunning && phase === 'idle') {
      setPhase('inhale');
      setSecondsLeft(PHASE_DURATION);
    }
    setIsRunning((r) => !r);
  };

  const handleReset = () => {
    setIsRunning(false);
    setPhase('idle');
    setSecondsLeft(PHASE_DURATION);
    setCompletedCycles(0);
  };

  return (
    <ModalShell
      isOpen={isOpen}
      title="หายใจลึกๆ ด้วยกันนะ"
      subtitle={`จังหวะ 4-4-4 ช้าๆ พร้อม${characterName}`}
      onClose={onClose}
      maxWidthClass="max-w-lg"
    >
      <div className="flex flex-col items-center justify-center">
        <div className="relative my-3 flex h-56 w-56 items-center justify-center sm:h-64 sm:w-64">
          <div
            className={`absolute inset-0 rounded-full transition-transform duration-[4000ms] ease-in-out ${
              phase === 'inhale' || phase === 'hold' ? 'scale-105' : 'scale-85'
            }`}
            style={{
              background:
                'radial-gradient(circle, rgba(var(--accent-rgb), 0.24) 0%, rgba(var(--accent-rgb), 0.06) 65%, transparent 100%)',
            }}
          />
          <div
            className={`absolute inset-5 rounded-full border-2 border-dashed transition-transform duration-[4000ms] ease-in-out ${
              phase === 'inhale' || phase === 'hold'
                ? 'scale-105 border-[var(--accent)]'
                : 'scale-85 border-[var(--border-strong)]'
            }`}
          />

          <CompanionMascot
            characterId={characterId}
            characterName={characterName}
            emotion={phase === 'idle' ? 'greeting' : 'empathy'}
            breathPhase={isRunning ? phase : 'idle'}
            size="md"
          />
        </div>

        <div className="mt-3 min-h-[78px] text-center">
          <div className="flex items-center justify-center gap-3">
            <p className="font-display text-xl font-semibold text-[var(--accent)]">
              {info.label}
            </p>
            {isRunning && (
              <span className="font-display text-2xl font-bold text-[var(--ink-primary)] tabular-nums">
                {secondsLeft}
              </span>
            )}
          </div>
          <p className="prose-reading mt-1.5 text-[var(--ink-secondary)]">
            {info.hint}
          </p>
        </div>

        <p className="mt-2 text-[12.5px] text-[var(--ink-muted)] tabular-nums">
          หายใจครบแล้ว {completedCycles} รอบ
          {completedCycles >= 3
            ? ' · เก่งมากเลยนะ ใจค่อยๆ เบาลงแล้วใช่ไหม'
            : ' · แนะนำอย่างน้อย 3 รอบ'}
        </p>

        <div className="mt-6 flex w-full flex-col gap-2.5 sm:flex-row sm:justify-center">
          <button
            type="button"
            onClick={handleToggle}
            className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-full bg-[var(--accent)] px-6 py-2.5 text-[14px] font-semibold text-[var(--accent-fg)] shadow-sm transition-all hover:brightness-95 active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"
          >
            {isRunning ? <PauseBarsIcon className="h-4 w-4" /> : <PlayTriangleIcon className="h-4 w-4" />}
            <span className="whitespace-nowrap">
              {isRunning ? 'พักชั่วคราว' : phase === 'idle' ? 'เริ่มหายใจไปด้วยกัน' : 'ทำต่อ'}
            </span>
          </button>

          <button
            type="button"
            onClick={handleReset}
            className="sanctuary-subtle inline-flex min-h-[46px] items-center justify-center gap-2 rounded-full px-5 py-2.5 text-[14px] font-medium text-[var(--ink-primary)] transition-colors hover:border-[var(--border-strong)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"
          >
            <ResetLoopIcon className="h-4 w-4" />
            <span className="whitespace-nowrap">เริ่มใหม่</span>
          </button>
        </div>
      </div>
    </ModalShell>
  );
}
