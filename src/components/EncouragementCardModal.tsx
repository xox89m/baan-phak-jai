import { useState } from 'react';
import type { CharacterId, EncouragementCard, ThemeMode } from '../types';
import { downloadCardAsImage } from '../utils/cardCanvas';
import { CompanionMascot } from './CompanionMascot';
import {
  CheckMarkIcon,
  CopyDocIcon,
  DownloadCardIcon,
  ResetLoopIcon,
  WashiTapeStrip,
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
      <div className="relative pt-3">
        {/* Decorative handmade washi tape holding the stationery postcard */}
        <div
          className="pointer-events-none absolute top-0 left-1/2 z-10 -translate-x-1/2 -rotate-1"
          aria-hidden="true"
        >
          <WashiTapeStrip tone="peach" className="h-6 w-28 opacity-90" />
        </div>

        <div className="journal-ruled-paper relative overflow-hidden rounded-2xl border border-[#dfd2be] bg-[#faf4e8] px-5 pt-7 pb-6 text-center shadow-inner sm:px-8 sm:pt-8 sm:pb-7 dark:border-[#443b33] dark:bg-[#231f1b]">
          {/* Subtle inner postcard double frame */}
          <div
            className="pointer-events-none absolute inset-2.5 rounded-xl border border-dashed border-[#d9c8b0]/75 dark:border-[#433a31]/80"
            aria-hidden="true"
          />

          {isLoading || !card ? (
            <div className="relative flex min-h-[240px] flex-col items-center justify-center gap-3">
              <CompanionMascot
                characterId={characterId}
                characterName={characterName}
                emotion="cheering"
                isThinking
                size="sm"
              />
              <p className="text-sm text-[#6b5d52] dark:text-[#beb1a0]">
                {characterName}กำลังเขียนการ์ดอุ่นๆ ให้เธอสักครู่นะ...
              </p>
            </div>
          ) : (
            <div className="relative flex flex-col items-center">
              <CompanionMascot
                characterId={characterId}
                characterName={characterName}
                emotion="cheering"
                size="sm"
                className="-mt-1 mb-2"
              />

              <h3 className="font-display text-lg font-semibold text-[#a8593f] dark:text-[#e9b392]">
                {card.title}
              </h3>

              <div className="my-3 h-px w-14 bg-[#d6c2a8] dark:bg-[#4b4036]" />

              <blockquote className="font-display max-w-md text-lg leading-[1.75] font-medium text-[#352c26] sm:text-xl dark:text-[#f2e8d8]">
                “{card.quote}”
              </blockquote>

              <p className="mt-4 max-w-md rounded-xl border border-[#e8dcc9] bg-[#fffdf8]/88 px-4 py-3 text-[15px] leading-[1.85] text-[#55483f] dark:border-[#3d352e] dark:bg-[#2d2721]/85 dark:text-[#dfd3c2]">
                {card.gentleReminder}
              </p>

              <p className="font-display mt-4 text-sm font-medium text-[#a35940] dark:text-[#e4a27e]">
                {card.signature}
              </p>
            </div>
          )}
        </div>
      </div>

      <div className="mt-5 grid grid-cols-1 gap-2.5 sm:grid-cols-3">
        <button
          type="button"
          disabled={isLoading || !card}
          onClick={handleCopy}
          className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-2xl bg-[#b56549] px-4 py-2.5 text-sm font-medium text-white shadow-sm transition-all hover:bg-[#9f553c] disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#b56549] dark:bg-[#e4a27e] dark:text-[#1e1a17] dark:hover:bg-[#eeb291]"
        >
          {copied ? <CheckMarkIcon className="h-4 w-4" /> : <CopyDocIcon className="h-4 w-4" />}
          <span className="whitespace-nowrap">{copied ? 'คัดลอกแล้ว' : 'คัดลอกข้อความ'}</span>
        </button>

        <button
          type="button"
          disabled={isLoading || !card || savingImage}
          onClick={handleDownload}
          className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-2xl border border-[#dfd2be] bg-[#fffdf8] px-4 py-2.5 text-sm font-medium text-[#463a32] transition-colors hover:bg-[#f5ece0] disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#b56549] dark:border-[#433b33] dark:bg-[#312b25] dark:text-[#f2e8d8] dark:hover:bg-[#3c342d]"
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
          className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-2xl border border-[#e4d7c4] bg-transparent px-3.5 py-2.5 text-sm font-medium text-[#6b5d52] transition-colors hover:bg-[#f4ebdc] disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#b56549] dark:border-[#3e362f] dark:text-[#cfc2b1] dark:hover:bg-[#332c26]"
        >
          <ResetLoopIcon className={`h-4 w-4 ${isLoading ? 'animate-spin' : ''}`} />
          <span className="whitespace-nowrap">สุ่มการ์ดใหม่</span>
        </button>
      </div>
    </ModalShell>
  );
}
