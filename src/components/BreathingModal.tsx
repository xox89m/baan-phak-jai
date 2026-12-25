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
              phase === 'inhale' || phase === 'hold'
                ? 'scale-105 bg-gradient-to-br from-[#f6d9c2]/65 via-[#e8efe2]/65 to-[#f7e7d4]/65 dark:from-[#e4a27e]/20 dark:via-[#9fb499]/18 dark:to-[#d9b282]/18'
                : 'scale-85 bg-gradient-to-br from-[#f6d9c2]/35 via-[#e8efe2]/35 to-[#f7e7d4]/35 dark:from-[#e4a27e]/10 dark:via-[#9fb499]/10 dark:to-[#d9b282]/10'
            }`}
          />
          <div
            className={`absolute inset-6 rounded-full border-2 border-dashed transition-transform duration-[4000ms] ease-in-out ${
              phase === 'inhale'
                ? 'scale-105 border-[#c98061]/65 dark:border-[#e4a27e]/55'
                : phase === 'hold'
                  ? 'scale-105 border-[#879f81]/70 dark:border-[#a9c2a2]/60'
                  : 'scale-85 border-[#dcccb7]/80 dark:border-[#4b4239]'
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

        <div className="mt-3 min-h-[76px] text-center">
          <div className="flex items-center justify-center gap-3">
            <p className="font-display text-xl font-semibold text-[#a8593f] dark:text-[#e9b392]">
              {info.label}
            </p>
            {isRunning && (
              <span className="font-display text-2xl font-bold text-[#5d7758] tabular-nums dark:text-[#b7d0b1]">
                {secondsLeft}
              </span>
            )}
          </div>
          <p className="mt-1.5 text-sm leading-[1.75] text-[#6b5d52] dark:text-[#beb1a0]">
            {info.hint}
          </p>
        </div>

        <p className="mt-2 text-xs text-[#7c6d60] tabular-nums dark:text-[#a89b8b]">
          หายใจครบแล้ว {completedCycles} รอบ
          {completedCycles >= 3
            ? ' · เก่งมากเลยนะ ใจค่อยๆ เบาลงแล้วใช่ไหม'
            : ' · แนะนำอย่างน้อย 3 รอบ'}
        </p>

        <div className="mt-6 flex w-full flex-col gap-2.5 sm:flex-row sm:justify-center">
          <button
            type="button"
            onClick={handleToggle}
            className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-2xl bg-[#b56549] px-6 py-2.5 text-sm font-medium text-white shadow-sm transition-all hover:bg-[#9f553c] active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#b56549] dark:bg-[#e4a27e] dark:text-[#1e1a17] dark:hover:bg-[#eeb291]"
          >
            {isRunning ? <PauseBarsIcon className="h-4 w-4" /> : <PlayTriangleIcon className="h-4 w-4" />}
            <span className="whitespace-nowrap">
              {isRunning ? 'พักชั่วคราว' : phase === 'idle' ? 'เริ่มหายใจไปด้วยกัน' : 'ทำต่อ'}
            </span>
          </button>

          <button
            type="button"
            onClick={handleReset}
            className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-2xl border border-[#dfd2be] bg-[#fffdf8] px-4 py-2.5 text-sm font-medium text-[#52453b] transition-colors hover:bg-[#f5ece0] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#b56549] dark:border-[#433b33] dark:bg-[#312b25] dark:text-[#ece2d2] dark:hover:bg-[#3c342d]"
          >
            <ResetLoopIcon className="h-4 w-4" />
            <span className="whitespace-nowrap">เริ่มใหม่</span>
          </button>
        </div>
      </div>
    </ModalShell>
  );
}
