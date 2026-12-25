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

        <p className="mt-3 text-base leading-relaxed text-[#4b3b3b] dark:text-[#efe7f5]">
          “{message}”
        </p>

        <p className="mt-3 text-xs text-[#8a7676] tabular-nums dark:text-[#a89ab8]">
          รับกอดปลอบไปแล้ว {hugCount} ครั้งในวันนี้
        </p>

        <div className="mt-6 flex w-full flex-col gap-2.5 sm:flex-row sm:justify-center">
          <button
            type="button"
            onClick={onHugAgain}
            className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-2xl bg-[#c97a5d] px-5 py-2.5 text-sm font-medium text-white shadow-sm transition-all hover:bg-[#b5684c] active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#c97a5d] dark:bg-[#e5a284] dark:text-[#1f1829] dark:hover:bg-[#f0b499]"
          >
            <SparkleHeartIcon className="h-4 w-4" />
            <span className="whitespace-nowrap">ขอกอดแน่นๆ อีกที</span>
          </button>

          <button
            type="button"
            onClick={onClose}
            className="inline-flex min-h-[46px] items-center justify-center rounded-2xl border border-[#e3d1c4] px-5 py-2.5 text-sm font-medium text-[#5e4d4d] transition-colors hover:bg-[#f7ece4] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#c97a5d] dark:border-[#3e3756] dark:text-[#d5cae4] dark:hover:bg-[#2d2740]"
          >
            <span className="whitespace-nowrap">อุ่นใจขึ้นแล้ว</span>
          </button>
        </div>
      </div>
    </ModalShell>
  );
}
