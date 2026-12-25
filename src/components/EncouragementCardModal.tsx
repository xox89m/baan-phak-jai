import { useState } from 'react';
import type { CharacterId, EncouragementCard, ThemeMode } from '../types';
import { downloadCardAsImage } from '../utils/cardCanvas';
import { CompanionMascot } from './CompanionMascot';
import {
  CheckMarkIcon,
  CopyDocIcon,
  DownloadCardIcon,
  ResetLoopIcon,
} from './CustomIcons';
import { ModalShell } from './ModalShell';

interface EncouragementCardModalProps {
  isOpen: boolean;
  card: EncouragementCard | null;
  isLoading: boolean;
  theme: ThemeMode;
  characterId: CharacterId;
  characterName: string;
  onRefresh: () => void;
  onClose: () => void;
}

export function EncouragementCardModal({
  isOpen,
  card,
  isLoading,
  theme,
  characterId,
  characterName,
  onRefresh,
  onClose,
}: EncouragementCardModalProps) {
  const [copied, setCopied] = useState(false);
  const [savingImage, setSavingImage] = useState(false);

  const todayThai = new Date().toLocaleDateString('th-TH', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });

  const handleCopy = async () => {
    if (!card) return;
    const textToCopy = `${card.title}\n\n“${card.quote}”\n\n${card.gentleReminder}\n${card.signature} (บ้านพักใจ)`;
    try {
      await navigator.clipboard.writeText(textToCopy);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      const el = document.createElement('textarea');
      el.value = textToCopy;
      document.body.appendChild(el);
      el.select();
      document.execCommand('copy');
      document.body.removeChild(el);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    }
  };

  const handleDownload = async () => {
    if (!card || savingImage) return;
    setSavingImage(true);
    try {
      await downloadCardAsImage(card, theme, characterId);
    } finally {
      setSavingImage(false);
    }
  };

  return (
    <ModalShell
      isOpen={isOpen}
      title="การ์ดกำลังใจวันนี้สำหรับเธอ"
      subtitle={`บ้านพักใจ · ${todayThai}`}
      onClose={onClose}
      maxWidthClass="max-w-lg"
    >
      <div className="relative overflow-hidden rounded-2xl border border-[#ead4c5] bg-gradient-to-br from-[#fdf5eb] via-[#fcebe0] to-[#efe8fa] p-5 text-center shadow-inner sm:p-7 dark:border-[#42385c] dark:from-[#262038] dark:via-[#2c2440] dark:to-[#332742]">
        {isLoading || !card ? (
          <div className="flex min-h-[240px] flex-col items-center justify-center gap-3">
            <CompanionMascot
              characterId={characterId}
              characterName={characterName}
              emotion="cheering"
              size="sm"
            />
            <p className="text-sm text-[#6e5c5c] dark:text-[#c7bad6]">
              {characterName}กำลังเขียนการ์ดอุ่นๆ ให้เธอสักครู่นะ...
            </p>
          </div>
        ) : (
          <div className="flex flex-col items-center">
            <CompanionMascot
              characterId={characterId}
              characterName={characterName}
              emotion="cheering"
              size="sm"
              className="-mt-1 mb-2"
            />

            <h3 className="font-display text-lg font-semibold text-[#b8694e] dark:text-[#f2b89a]">
              {card.title}
            </h3>

            <div className="my-3 h-px w-12 bg-[#d9a993]/50 dark:bg-[#f2b89a]/30" />

            <blockquote className="font-display text-lg leading-relaxed font-medium text-[#3b2f2f] sm:text-xl dark:text-[#f6efe9]">
              “{card.quote}”
            </blockquote>

            <p className="mt-4 rounded-xl bg-white/70 px-4 py-3 text-sm leading-relaxed text-[#5c4949] dark:bg-[#1a1628]/55 dark:text-[#dfd4ee]">
              {card.gentleReminder}
            </p>

            <p className="font-display mt-4 text-sm font-medium text-[#a86048] dark:text-[#f2b89a]">
              {card.signature}
            </p>
          </div>
        )}
      </div>

      <div className="mt-5 grid grid-cols-1 gap-2.5 sm:grid-cols-3">
        <button
          type="button"
          disabled={isLoading || !card}
          onClick={handleCopy}
          className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-2xl bg-[#c97a5d] px-4 py-2.5 text-sm font-medium text-white shadow-sm transition-all hover:bg-[#b5684c] disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#c97a5d] dark:bg-[#e5a284] dark:text-[#1f1829] dark:hover:bg-[#f0b499]"
        >
          {copied ? <CheckMarkIcon className="h-4 w-4" /> : <CopyDocIcon className="h-4 w-4" />}
          <span className="whitespace-nowrap">{copied ? 'คัดลอกแล้ว' : 'คัดลอกข้อความ'}</span>
        </button>

        <button
          type="button"
          disabled={isLoading || !card || savingImage}
          onClick={handleDownload}
          className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-2xl border border-[#dfc9bc] bg-[#fffdf9] px-4 py-2.5 text-sm font-medium text-[#4a3b3b] transition-colors hover:bg-[#f8ede5] disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#c97a5d] dark:border-[#42395c] dark:bg-[#2a243d] dark:text-[#efe7f5] dark:hover:bg-[#352e4c]"
        >
          <DownloadCardIcon className="h-4 w-4" />
          <span className="whitespace-nowrap">
            {savingImage ? 'กำลังบันทึก...' : 'บันทึกรูปการ์ด'}
          </span>
        </button>

        <button
          type="button"
          disabled={isLoading}
          onClick={onRefresh}
          className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-2xl border border-[#e6d7ce] bg-transparent px-3.5 py-2.5 text-sm font-medium text-[#756280] transition-colors hover:bg-[#f1ebf8] disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#c97a5d] dark:border-[#3c3454] dark:text-[#c7bad8] dark:hover:bg-[#302945]"
        >
          <ResetLoopIcon className={`h-4 w-4 ${isLoading ? 'animate-spin' : ''}`} />
          <span className="whitespace-nowrap">สุ่มการ์ดใหม่</span>
        </button>
      </div>
    </ModalShell>
  );
}
