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

        <div className="mt-3 w-full rounded-[20px] border border-[var(--border-hairline)] bg-[var(--user-bubble-bg)] px-5 py-4">
          <p className="prose-reading text-[var(--ink-primary)]">
            “{message}”
          </p>
        </div>

        <p className="mt-3 text-[12.5px] text-[var(--ink-muted)] tabular-nums">
          รับกอดปลอบไปแล้ว {hugCount} ครั้งในวันนี้
        </p>

        <div className="mt-6 flex w-full flex-col gap-2.5 sm:flex-row sm:justify-center">
          <button
            type="button"
            onClick={onHugAgain}
            className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-full bg-[var(--accent)] px-6 py-2.5 text-[14px] font-semibold text-[var(--accent-fg)] shadow-sm transition-all hover:brightness-95 active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"
          >
            <SparkleHeartIcon className="h-4 w-4" />
            <span className="whitespace-nowrap">ขอกอดแน่นๆ อีกที</span>
          </button>

          <button
            type="button"
            onClick={onClose}
            className="sanctuary-subtle inline-flex min-h-[46px] items-center justify-center rounded-full px-6 py-2.5 text-[14px] font-medium text-[var(--ink-primary)] transition-colors hover:border-[var(--border-strong)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"
          >
            <span className="whitespace-nowrap">อุ่นใจขึ้นแล้ว</span>
          </button>
        </div>
      </div>
    </ModalShell>
  );
}
