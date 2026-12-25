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
                ? 'scale-105 bg-gradient-to-br from-[#f8d7c4]/65 via-[#e9dff9]/65 to-[#fce7d8]/65 dark:from-[#f2b89a]/22 dark:via-[#a894e0]/22 dark:to-[#d99b82]/22'
                : 'scale-85 bg-gradient-to-br from-[#f8d7c4]/35 via-[#e9dff9]/35 to-[#fce7d8]/35 dark:from-[#f2b89a]/10 dark:via-[#a894e0]/10 dark:to-[#d99b82]/10'
            }`}
          />
          <div
            className={`absolute inset-6 rounded-full border-2 transition-transform duration-[4000ms] ease-in-out ${
              phase === 'inhale'
                ? 'scale-105 border-[#dc8e71]/60 dark:border-[#f2b89a]/55'
                : phase === 'hold'
                  ? 'scale-105 border-[#9d8bd1]/70 dark:border-[#c3b3f0]/65'
                  : 'scale-85 border-[#e3c8ba]/70 dark:border-[#4b4268]'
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

        <div className="mt-3 min-h-[72px] text-center">
          <div className="flex items-center justify-center gap-3">
            <p className="font-display text-xl font-semibold text-[#b8694e] dark:text-[#f2b89a]">
              {info.label}
            </p>
            {isRunning && (
              <span className="font-display text-2xl font-bold text-[#6f5ca8] tabular-nums dark:text-[#cbbcf2]">
                {secondsLeft}
              </span>
            )}
          </div>
          <p className="mt-1 text-sm text-[#6e5c5c] dark:text-[#c0b4ce]">{info.hint}</p>
        </div>

        <p className="mt-2 text-xs text-[#8a7676] tabular-nums dark:text-[#a698b8]">
          หายใจครบแล้ว {completedCycles} รอบ
          {completedCycles >= 3
            ? ' · เก่งมากเลยนะ ใจค่อยๆ เบาลงแล้วใช่ไหม'
            : ' · แนะนำอย่างน้อย 3 รอบ'}
        </p>

        <div className="mt-6 flex w-full flex-col gap-2.5 sm:flex-row sm:justify-center">
          <button
            type="button"
            onClick={handleToggle}
            className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-2xl bg-[#c97a5d] px-6 py-2.5 text-sm font-medium text-white shadow-sm transition-all hover:bg-[#b5684c] active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#c97a5d] dark:bg-[#e5a284] dark:text-[#1f1829] dark:hover:bg-[#f0b499]"
          >
            {isRunning ? <PauseBarsIcon className="h-4 w-4" /> : <PlayTriangleIcon className="h-4 w-4" />}
            <span className="whitespace-nowrap">
              {isRunning ? 'พักชั่วคราว' : phase === 'idle' ? 'เริ่มหายใจไปด้วยกัน' : 'ทำต่อ'}
            </span>
          </button>

          <button
            type="button"
            onClick={handleReset}
            className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-2xl border border-[#e3d1c4] bg-transparent px-4 py-2.5 text-sm font-medium text-[#5e4d4d] transition-colors hover:bg-[#f7ece4] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#c97a5d] dark:border-[#3e3756] dark:text-[#d5cae4] dark:hover:bg-[#2d2740]"
          >
            <ResetLoopIcon className="h-4 w-4" />
            <span className="whitespace-nowrap">เริ่มใหม่</span>
          </button>
        </div>
      </div>
    </ModalShell>
  );
}
