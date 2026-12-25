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
      <div className="journal-ruled-paper sanctuary-subtle relative overflow-hidden rounded-[22px] px-5 pt-7 pb-6 text-center sm:px-8 sm:pt-8 sm:pb-7">
        {/* Subtle inner editorial hairline frame */}
        <div
          className="pointer-events-none absolute inset-2.5 rounded-[16px] border border-[var(--border-hairline)]"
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
            <p className="prose-reading text-[var(--ink-secondary)]">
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

            <h3 className="font-display text-lg font-semibold text-[var(--accent)]">
              {card.title}
            </h3>

            <div className="my-3 h-px w-14 bg-[var(--border-strong)]" />

            <blockquote className="font-display max-w-md text-lg leading-[1.75] font-semibold text-[var(--ink-primary)] sm:text-xl">
              “{card.quote}”
            </blockquote>

            <p className="prose-reading mt-4 max-w-md rounded-[16px] border border-[var(--border-hairline)] bg-[var(--step-tint-bg)] px-4 py-3 text-[var(--ink-primary)]">
              {card.gentleReminder}
            </p>

            <p className="font-display mt-4 text-sm font-medium text-[var(--accent)]">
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
          className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-full bg-[var(--accent)] px-4 py-2.5 text-[14px] font-semibold text-[var(--accent-fg)] shadow-sm transition-all hover:brightness-95 disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"
        >
          {copied ? <CheckMarkIcon className="h-4 w-4" /> : <CopyDocIcon className="h-4 w-4" />}
          <span className="whitespace-nowrap">{copied ? 'คัดลอกแล้ว' : 'คัดลอกข้อความ'}</span>
        </button>

        <button
          type="button"
          disabled={isLoading || !card || savingImage}
          onClick={handleDownload}
          className="sanctuary-subtle inline-flex min-h-[46px] items-center justify-center gap-2 rounded-full px-4 py-2.5 text-[14px] font-medium text-[var(--ink-primary)] transition-colors hover:border-[var(--border-strong)] disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"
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
          className="sanctuary-subtle inline-flex min-h-[46px] items-center justify-center gap-2 rounded-full px-3.5 py-2.5 text-[14px] font-medium text-[var(--ink-secondary)] transition-colors hover:border-[var(--border-strong)] hover:text-[var(--ink-primary)] disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"
        >
          <ResetLoopIcon className={`h-4 w-4 ${isLoading ? 'animate-spin' : ''}`} />
          <span className="whitespace-nowrap">สุ่มการ์ดใหม่</span>
        </button>
      </div>
    </ModalShell>
  );
}
