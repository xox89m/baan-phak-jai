import { useState } from 'react';
import { MEMORY_CATEGORY_LABELS } from '../data/comfortContent';
import type { CharacterId, MemoryCategory, NewMemoryDraft, UserMemory } from '../types';
import {
  CharacterAvatarIcon,
  CloudSyncIcon,
  GoogleGIcon,
  MemoryBookIcon,
  PlusAddIcon,
  SpinnerRingIcon,
  TrashBinIcon,
} from './CustomIcons';
import { ModalShell } from './ModalShell';

interface MemoryModalProps {
  isOpen: boolean;
  onClose: () => void;
  characterId: CharacterId;
  characterName: string;
  memories: UserMemory[];
  lastSummary: string;
  isSignedIn: boolean;
  userEmail?: string | null;
  isAuthLoading?: boolean;
  authError?: string | null;
  onGoogleSignIn: () => void;
  onAddMemory: (draft: NewMemoryDraft) => Promise<void> | void;
  onDeleteMemory: (memoryId: string) => Promise<void> | void;
  onClearChat: () => Promise<void> | void;
  onClearMemories: () => Promise<void> | void;
}

const CATEGORY_OPTIONS: MemoryCategory[] = [
  'profile',
  'life',
  'work',
  'preference',
  'relationship',
  'feeling',
  'other',
];

export function MemoryModal({
  isOpen,
  onClose,
  characterId,
  characterName,
  memories,
  lastSummary,
  isSignedIn,
  userEmail,
  isAuthLoading = false,
  authError,
  onGoogleSignIn,
  onAddMemory,
  onDeleteMemory,
  onClearChat,
  onClearMemories,
}: MemoryModalProps) {
  const [newFact, setNewFact] = useState('');
  const [newCategory, setNewCategory] = useState<MemoryCategory>('life');
  const [isAdding, setIsAdding] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [confirmAction, setConfirmAction] = useState<'chat' | 'memories' | null>(null);
  const [isResetting, setIsResetting] = useState(false);
  const [statusNotice, setStatusNotice] = useState<string | null>(null);

  const handleAddSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newFact.trim().slice(0, 300);
    if (!trimmed || isAdding) return;

    setIsAdding(true);
    setStatusNotice(null);
    try {
      await onAddMemory({
        fact: trimmed,
        category: newCategory,
        importance: 4,
      });
      setNewFact('');
      setStatusNotice(`บันทึกความจำใหม่ให้${characterName}เรียบร้อยแล้ว`);
    } finally {
      setIsAdding(false);
    }
  };

  const handleDeleteOne = async (memoryId: string) => {
    if (deletingId) return;
    setDeletingId(memoryId);
    setStatusNotice(null);
    try {
      await onDeleteMemory(memoryId);
    } finally {
      setDeletingId(null);
    }
  };

  const handleConfirmReset = async () => {
    if (!confirmAction || isResetting) return;
    setIsResetting(true);
    setStatusNotice(null);
    try {
      if (confirmAction === 'chat') {
        await onClearChat();
        setStatusNotice('ล้างประวัติแชททั้งหมดเรียบร้อยแล้ว');
      } else {
        await onClearMemories();
        setStatusNotice('ล้างสมุดความทรงจำทั้งหมดเรียบร้อยแล้ว');
      }
      setConfirmAction(null);
    } finally {
      setIsResetting(false);
    }
  };

  return (
    <ModalShell
      isOpen={isOpen}
      title={`สมุดความทรงจำของ${characterName}`}
      subtitle="เรื่องราวสำคัญที่จำไว้เพื่อคุยกันได้อย่างต่อเนื่องและเป็นธรรมชาติ"
      onClose={onClose}
      maxWidthClass="max-w-2xl"
      contrastSurface
    >
      <div className="space-y-5">
        {/* Sync Status Card */}
        <div className="flex flex-col gap-3 rounded-[20px] border border-[#DECDB8] bg-[#F3EADB] px-4 py-3.5 sm:flex-row sm:items-center sm:justify-between dark:border-white/15 dark:bg-[#242B3D]/90">
          <div className="flex min-w-0 items-center gap-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl border border-[#DFCEBA] bg-[#FFFDF8] text-[var(--accent)] dark:border-white/15 dark:bg-[#1B2234]">
              {isSignedIn ? (
                <CloudSyncIcon className="h-5 w-5" />
              ) : (
                <CharacterAvatarIcon characterId={characterId} className="h-8 w-8" />
              )}
            </span>
            <div className="min-w-0">
              <p className="font-display text-[14.5px] font-semibold text-[#2C241E] dark:text-[#F5EFE6]">
                {isSignedIn
                  ? 'จำบน Cloud Firestore แล้ว'
                  : 'บันทึกไว้ในเครื่องนี้ (โหมด Guest)'}
              </p>
              <p className="truncate text-[12.5px] text-[#5B4C41] dark:text-[#C8D4E6]">
                {isSignedIn
                  ? userEmail || 'ซิงค์ความทรงจำและประวัติแชทข้ามเครื่องอัตโนมัติ'
                  : `ล็อกอิน Google เพื่อให้${characterName}จำเธอได้ทุกเครื่องและข้ามวัน`}
              </p>
            </div>
          </div>

          {!isSignedIn && (
            <button
              type="button"
              disabled={isAuthLoading}
              onClick={onGoogleSignIn}
              className="inline-flex min-h-[44px] shrink-0 items-center justify-center gap-2 rounded-full border border-[#D4C2AD] bg-[#FFFDF8] px-4 py-2 text-[13px] font-semibold text-[#2C241E] shadow-xs transition-colors hover:border-[var(--accent)] hover:bg-[#FAF2E6] disabled:opacity-60 dark:border-white/20 dark:bg-[#1B2234] dark:text-[#F5EFE6] dark:hover:border-[var(--accent)] dark:hover:bg-[#2B354D]"
            >
              {isAuthLoading ? (
                <SpinnerRingIcon className="h-4 w-4 text-[var(--accent)]" />
              ) : (
                <GoogleGIcon className="h-4 w-4 shrink-0" />
              )}
              <span>เข้าสู่ระบบด้วย Google</span>
            </button>
          )}
        </div>

        {authError && (
          <div
            role="alert"
            className="rounded-[16px] border border-[#D98B7C] bg-[#FDF1EE] px-4 py-3 text-[13px] leading-relaxed text-[#7E2D22] dark:border-[#E28D7D]/40 dark:bg-[#3A2224] dark:text-[#FFD6CE]"
          >
            {authError}
          </div>
        )}

        {statusNotice && (
          <div className="rounded-[16px] border border-[var(--accent-border)] bg-[var(--accent-soft)] px-4 py-2.5 text-[13px] font-medium text-[#2C241E] dark:text-[#F5EFE6]">
            {statusNotice}
          </div>
        )}

        {/* Last Session Summary */}
        {lastSummary.trim() && (
          <div className="rounded-[18px] border border-[#DFCEBA] bg-[#FFFDF8] px-4 py-3.5 dark:border-white/15 dark:bg-[#242B3D]/90">
            <p className="text-[12px] font-semibold text-[var(--accent)]">
              สรุปเรื่องที่คุยกันครั้งล่าสุด
            </p>
            <p className="prose-reading mt-1 text-[14.5px] text-[#2C241E] dark:text-[#F5EFE6]">
              {lastSummary}
            </p>
          </div>
        )}

        {/* Manual Add Memory Form */}
        <form
          onSubmit={handleAddSubmit}
          className="rounded-[20px] border border-[#DFCEBA] bg-[#FFFDF8] p-4 dark:border-white/15 dark:bg-[#242B3D]/90"
        >
          <label
            htmlFor="add-memory-fact"
            className="block text-[13.5px] font-semibold text-[#2C241E] dark:text-[#F5EFE6]"
          >
            เพิ่มเรื่องที่อยากให้{characterName}จำไว้เอง
          </label>
          <div className="mt-2.5 flex flex-col gap-2.5 sm:flex-row">
            <input
              id="add-memory-fact"
              type="text"
              maxLength={300}
              value={newFact}
              onChange={(e) => setNewFact(e.target.value)}
              placeholder="เช่น เลี้ยงแมวชื่อส้ม, ชอบดื่มมัทฉะ, กำลังทำโปรเจกต์จบ..."
              className="min-h-[44px] flex-1 rounded-[14px] border border-[#D8C6B2] bg-[#FAF5EA] px-3.5 py-2 text-[14px] text-[#2C241E] placeholder:text-[#7D6E61] focus:border-[var(--accent)] focus:outline-none dark:border-white/15 dark:bg-[#192031] dark:text-[#F5EFE6] dark:placeholder:text-[#9AA8C2]"
            />
            <div className="flex gap-2">
              <label htmlFor="add-memory-category" className="sr-only">
                หมวดหมู่ความทรงจำ
              </label>
              <select
                id="add-memory-category"
                value={newCategory}
                onChange={(e) => setNewCategory(e.target.value as MemoryCategory)}
                className="min-h-[44px] rounded-[14px] border border-[#D8C6B2] bg-[#FAF5EA] px-3 py-2 text-[13px] font-medium text-[#2C241E] focus:border-[var(--accent)] focus:outline-none dark:border-white/15 dark:bg-[#192031] dark:text-[#F5EFE6]"
              >
                {CATEGORY_OPTIONS.map((cat) => (
                  <option key={cat} value={cat}>
                    {MEMORY_CATEGORY_LABELS[cat]}
                  </option>
                ))}
              </select>

              <button
                type="submit"
                disabled={isAdding || !newFact.trim()}
                className="inline-flex min-h-[44px] shrink-0 items-center justify-center gap-1.5 rounded-[14px] bg-[var(--accent)] px-4 py-2 text-[13.5px] font-semibold text-[var(--accent-fg)] transition-all hover:brightness-95 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {isAdding ? (
                  <SpinnerRingIcon className="h-4 w-4" />
                ) : (
                  <PlusAddIcon className="h-4 w-4" />
                )}
                <span>เพิ่ม</span>
              </button>
            </div>
          </div>
        </form>

        {/* Saved Memories List */}
        <div>
          <div className="mb-2.5 flex items-center justify-between gap-2 px-0.5">
            <div className="flex items-center gap-2">
              <MemoryBookIcon className="h-4 w-4 text-[var(--accent)]" />
              <h3 className="font-display text-[15px] font-semibold text-[#2C241E] dark:text-[#F5EFE6]">
                สิ่งที่{characterName}จำเกี่ยวกับเธอ
              </h3>
            </div>
            <span className="text-[12.5px] font-medium text-[#6C5D51] tabular-nums dark:text-[#A9B7CE]">
              {memories.length} รายการ
            </span>
          </div>

          {memories.length === 0 ? (
            <div className="rounded-[18px] border border-dashed border-[#D8C6B2] bg-[#F7F0E2] px-4 py-6 text-center dark:border-white/15 dark:bg-[#1F273B]">
              <p className="font-display text-[14.5px] font-semibold text-[#2C241E] dark:text-[#F5EFE6]">
                ยังไม่มีบันทึกในสมุดความทรงจำ
              </p>
              <p className="mt-1 text-[13px] leading-relaxed text-[#5E4F44] dark:text-[#C4D0E2]">
                แค่ลองคุยกับ{characterName}ตามปกติ เมื่อเธอเล่าเรื่องสำคัญ (เช่น ชื่อสัตว์เลี้ยง สิ่งที่ชอบ หรือเรื่องที่กำลังเจอ) น้องจะค่อยๆ จดจำไว้ให้อัตโนมัติ หรือพิมพ์เพิ่มเองด้านบนได้เลย
              </p>
            </div>
          ) : (
            <ul className="space-y-2">
              {memories.map((mem) => (
                <li
                  key={mem.id}
                  className="flex items-start justify-between gap-3 rounded-[16px] border border-[#DFCEBA] bg-[#FFFDF8] px-4 py-3 dark:border-white/15 dark:bg-[#242B3D]/90"
                >
                  <div className="min-w-0 flex-1">
                    <p className="text-[11.5px] font-semibold text-[var(--accent)]">
                      {MEMORY_CATEGORY_LABELS[mem.category] ?? MEMORY_CATEGORY_LABELS.other}
                    </p>
                    <p className="prose-reading mt-0.5 text-[14.5px] text-[#2C241E] dark:text-[#F5EFE6]">
                      {mem.fact}
                    </p>
                  </div>
                  <button
                    type="button"
                    disabled={deletingId === mem.id}
                    onClick={() => handleDeleteOne(mem.id)}
                    aria-label={`ลบความจำ: ${mem.fact}`}
                    title="ลบความจำนี้"
                    className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-transparent text-[#7D6E61] transition-colors hover:border-[#D98B7C]/50 hover:bg-[#FDF1EE] hover:text-[#B44332] disabled:opacity-40 dark:text-[#A9B7CE] dark:hover:bg-[#3A2224] dark:hover:text-[#FFB4A7]"
                  >
                    {deletingId === mem.id ? (
                      <SpinnerRingIcon className="h-4 w-4" />
                    ) : (
                      <TrashBinIcon className="h-4 w-4" />
                    )}
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Privacy Controls with Inline 2-Step Confirmation */}
        <div className="border-t border-[#DFCEBA] pt-4 dark:border-white/15">
          <p className="text-[12.5px] font-semibold text-[#5E4F44] dark:text-[#C4D0E2]">
            จัดการความเป็นส่วนตัวและข้อมูลของคุณ
          </p>

          {confirmAction ? (
            <div className="mt-2.5 flex flex-col gap-3 rounded-[16px] border border-[#D98B7C] bg-[#FDF1EE] px-4 py-3 sm:flex-row sm:items-center sm:justify-between dark:border-[#E28D7D]/40 dark:bg-[#3A2224]">
              <p className="text-[13.5px] font-medium text-[#7E2D22] dark:text-[#FFD6CE]">
                {confirmAction === 'chat'
                  ? 'ยืนยันล้างประวัติแชททั้งหมด? (สมุดความทรงจำยังคงอยู่)'
                  : 'ยืนยันล้างความทรงจำทั้งหมด? ข้อมูลที่ลบจะไม่สามารถกู้คืนได้'}
              </p>
              <div className="flex shrink-0 items-center gap-2">
                <button
                  type="button"
                  disabled={isResetting}
                  onClick={() => setConfirmAction(null)}
                  className="inline-flex min-h-[40px] items-center justify-center rounded-full border border-[#D4C2AD] bg-[#FFFDF8] px-4 py-1.5 text-[13px] font-medium text-[#2C241E] dark:border-white/20 dark:bg-[#242B3D] dark:text-[#F5EFE6]"
                >
                  ยกเลิก
                </button>
                <button
                  type="button"
                  disabled={isResetting}
                  onClick={handleConfirmReset}
                  className="inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-full bg-[#C0493B] px-4 py-1.5 text-[13px] font-semibold text-white hover:brightness-95 disabled:opacity-60"
                >
                  {isResetting && <SpinnerRingIcon className="h-3.5 w-3.5" />}
                  <span>ยืนยันลบ</span>
                </button>
              </div>
            </div>
          ) : (
            <div className="mt-2.5 flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={() => setConfirmAction('chat')}
                className="inline-flex min-h-[42px] items-center gap-1.5 rounded-full border border-[#D4C2AD] bg-[#F2E9DA] px-4 py-2 text-[13px] font-medium text-[#3A2F27] transition-colors hover:border-[#C0493B] hover:text-[#B44332] dark:border-white/15 dark:bg-[#242B3D]/90 dark:text-[#F0EBE1] dark:hover:border-[#E28D7D] dark:hover:text-[#FFB4A7]"
              >
                <TrashBinIcon className="h-3.5 w-3.5" />
                <span>ล้างประวัติแชท</span>
              </button>

              <button
                type="button"
                disabled={memories.length === 0}
                onClick={() => setConfirmAction('memories')}
                className="inline-flex min-h-[42px] items-center gap-1.5 rounded-full border border-[#D4C2AD] bg-[#F2E9DA] px-4 py-2 text-[13px] font-medium text-[#3A2F27] transition-colors hover:border-[#C0493B] hover:text-[#B44332] disabled:opacity-45 dark:border-white/15 dark:bg-[#242B3D]/90 dark:text-[#F0EBE1] dark:hover:border-[#E28D7D] dark:hover:text-[#FFB4A7]"
              >
                <TrashBinIcon className="h-3.5 w-3.5" />
                <span>ล้างความทรงจำทั้งหมด</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </ModalShell>
  );
}
