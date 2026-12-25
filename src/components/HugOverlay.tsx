import type { CharacterId } from '../types';
import { CompanionMascot } from './CompanionMascot';
import { SparkleHeartIcon } from './CustomIcons';
import { ModalShell } from './ModalShell';

interface HugOverlayProps {
  isOpen: boolean;
  characterId: CharacterId;
  characterName: string;
  message: string;
  hugCount: number;
  onHugAgain: () => void;
  onClose: () => void;
}

export function HugOverlay({
  isOpen,
  characterId,
  characterName,
  message,
  hugCount,
  onHugAgain,
  onClose,
}: HugOverlayProps) {
  return (
    <ModalShell
      isOpen={isOpen}
      title={`กอดอุ่นๆ จาก${characterName}`}
      subtitle="ตรงนี้ปลอดภัยและไม่รีบร้อน พักซบก่อนได้เลยนะ"
      onClose={onClose}
      maxWidthClass="max-w-md"
    >
      <div className="flex flex-col items-center text-center">
        <CompanionMascot
          characterId={characterId}
          characterName={characterName}
          emotion="hugging"
          size="lg"
        />

        <div className="mt-3 w-full rounded-2xl border border-[#e9decb] bg-[#f9f3e8]/80 px-5 py-4 dark:border-[#3d352e] dark:bg-[#221e1a]/70">
          <p className="text-[15px] leading-[1.85] text-[#352c26] sm:text-base dark:text-[#f2e8d8]">
            “{message}”
          </p>
        </div>

        <p className="mt-3 text-xs text-[#7c6d60] tabular-nums dark:text-[#b5a796]">
          รับกอดปลอบไปแล้ว {hugCount} ครั้งในวันนี้
        </p>

        <div className="mt-6 flex w-full flex-col gap-2.5 sm:flex-row sm:justify-center">
          <button
            type="button"
            onClick={onHugAgain}
            className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-2xl bg-[#b56549] px-5 py-2.5 text-sm font-medium text-white shadow-sm transition-all hover:bg-[#9f553c] active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#b56549] dark:bg-[#e4a27e] dark:text-[#1e1a17] dark:hover:bg-[#eeb291]"
          >
            <SparkleHeartIcon className="h-4 w-4" />
            <span className="whitespace-nowrap">ขอกอดแน่นๆ อีกที</span>
          </button>

          <button
            type="button"
            onClick={onClose}
            className="inline-flex min-h-[46px] items-center justify-center rounded-2xl border border-[#dfd2be] bg-[#fffdf8] px-5 py-2.5 text-sm font-medium text-[#52453b] transition-colors hover:bg-[#f5ece0] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#b56549] dark:border-[#433b33] dark:bg-[#312b25] dark:text-[#ece2d2] dark:hover:bg-[#3c342d]"
          >
            <span className="whitespace-nowrap">อุ่นใจขึ้นแล้ว</span>
          </button>
        </div>
      </div>
    </ModalShell>
  );
}
