import { useEffect, useMemo, useState } from 'react';
import {
  MEMORY_CATEGORY_LABELS,
  MOOD_LABELS,
  MOOD_OPTIONS,
} from '../data/comfortContent';
import type {
  CharacterId,
  DailyMoodEntry,
  MemoryCategory,
  MoodId,
  NewMemoryDraft,
  UserMemory,
} from '../types';
import {
  CalendarMoodIcon,
  CharacterAvatarIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  CloudSyncIcon,
  GoogleGIcon,
  MemoryBookIcon,
  MoodDotIcon,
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
  moods: DailyMoodEntry[];
  lastSummary: string;
  isSignedIn: boolean;
  userEmail?: string | null;
  isAuthLoading?: boolean;
  authError?: string | null;
  onGoogleSignIn: () => void;
  onAddMemory: (draft: NewMemoryDraft) => Promise<void> | void;
  onDeleteMemory: (memoryId: string) => Promise<void> | void;
  onSaveMood: (dateKey: string, mood: MoodId, note: string | null) => Promise<void> | void;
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

const WEEKDAY_HEADERS = ['อา.', 'จ.', 'อ.', 'พ.', 'พฤ.', 'ศ.', 'ส.'];

function getLocalTodayDateKey(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function makeDateKey(year: number, monthIndex: number, day: number): string {
  return `${year}-${String(monthIndex + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
}

function formatThaiDateFull(dateKey: string): string {
  const [yStr, mStr, dStr] = dateKey.split('-');
  const y = Number(yStr);
  const m = Number(mStr);
  const d = Number(dStr);
  if (!y || !m || !d) return dateKey;
  return new Date(y, m - 1, d).toLocaleDateString('th-TH', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
}

function formatThaiMonthYear(year: number, monthIndex: number): string {
  return new Date(year, monthIndex, 1).toLocaleDateString('th-TH', {
    month: 'long',
    year: 'numeric',
  });
}

export function MemoryModal({
  isOpen,
  onClose,
  characterId,
  characterName,
  memories,
  moods,
  lastSummary,
  isSignedIn,
  userEmail,
  isAuthLoading = false,
  authError,
  onGoogleSignIn,
  onAddMemory,
  onDeleteMemory,
  onSaveMood,
  onClearChat,
  onClearMemories,
}: MemoryModalProps) {
  const [activeTab, setActiveTab] = useState<'memories' | 'moods'>('memories');
  const [newFact, setNewFact] = useState('');
  const [newCategory, setNewCategory] = useState<MemoryCategory>('life');
  const [isAdding, setIsAdding] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [confirmAction, setConfirmAction] = useState<'chat' | 'memories' | null>(null);
  const [isResetting, setIsResetting] = useState(false);
  const [statusNotice, setStatusNotice] = useState<string | null>(null);

  // Daily Mood Calendar state
  const todayKey = getLocalTodayDateKey();
  const initialDate = new Date();
  const [viewYear, setViewYear] = useState<number>(initialDate.getFullYear());
  const [viewMonth, setViewMonth] = useState<number>(initialDate.getMonth());
  const [selectedDateKey, setSelectedDateKey] = useState<string>(todayKey);
  const [moodNoteDraft, setMoodNoteDraft] = useState<string>('');
  const [isSavingMood, setIsSavingMood] = useState<boolean>(false);
  const [moodNotice, setMoodNotice] = useState<string | null>(null);

  const moodByDate = useMemo(() => {
    const map = new Map<string, DailyMoodEntry>();
    moods.forEach((entry) => map.set(entry.date, entry));
    return map;
  }, [moods]);

  const todayEntry = moodByDate.get(todayKey) ?? null;
  const selectedEntry = moodByDate.get(selectedDateKey) ?? null;

  // Sync today's note draft when modal opens or today's cloud entry updates
  useEffect(() => {
    if (isOpen) {
      setMoodNoteDraft(todayEntry?.note ?? '');
      setMoodNotice(null);
    }
  }, [isOpen, todayEntry?.note]);

  const moodOptionById = useMemo(() => {
    return Object.fromEntries(MOOD_OPTIONS.map((opt) => [opt.id, opt])) as Record<
      MoodId,
      (typeof MOOD_OPTIONS)[number]
    >;
  }, []);

  const calendarCells = useMemo(() => {
    const firstDayWeekday = new Date(viewYear, viewMonth, 1).getDay();
    const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
    const cells: Array<{ day: number | null; dateKey: string | null }> = [];
    for (let i = 0; i < firstDayWeekday; i += 1) {
      cells.push({ day: null, dateKey: null });
    }
    for (let day = 1; day <= daysInMonth; day += 1) {
      cells.push({ day, dateKey: makeDateKey(viewYear, viewMonth, day) });
    }
    return cells;
  }, [viewYear, viewMonth]);

  const handlePrevMonth = () => {
    if (viewMonth === 0) {
      setViewYear((y) => y - 1);
      setViewMonth(11);
    } else {
      setViewMonth((m) => m - 1);
    }
  };

  const handleNextMonth = () => {
    if (viewMonth === 11) {
      setViewYear((y) => y + 1);
      setViewMonth(0);
    } else {
      setViewMonth((m) => m + 1);
    }
  };

  const handleTapTodayMood = async (moodId: MoodId) => {
    if (isSavingMood) return;
    setIsSavingMood(true);
    setMoodNotice(null);
    try {
      const trimmedNote = moodNoteDraft.trim().slice(0, 160);
      await onSaveMood(todayKey, moodId, trimmedNote || null);
      setSelectedDateKey(todayKey);
      setMoodNotice(`บันทึกอารมณ์วันนี้ (${MOOD_LABELS[moodId]}) เรียบร้อยแล้ว`);
    } catch {
      setMoodNotice('บันทึกอารมณ์ไม่สำเร็จชั่วคราว ลองใหม่อีกครั้งนะ');
    } finally {
      setIsSavingMood(false);
    }
  };

  const handleSaveTodayNote = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!todayEntry || isSavingMood) return;
    setIsSavingMood(true);
    setMoodNotice(null);
    try {
      const trimmedNote = moodNoteDraft.trim().slice(0, 160);
      await onSaveMood(todayKey, todayEntry.mood, trimmedNote || null);
      setSelectedDateKey(todayKey);
      setMoodNotice('อัปเดตโน้ตอารมณ์วันนี้เรียบร้อยแล้ว');
    } catch {
      setMoodNotice('บันทึกโน้ตไม่สำเร็จชั่วคราว ลองใหม่อีกครั้งนะ');
    } finally {
      setIsSavingMood(false);
    }
  };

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
      title={
        activeTab === 'memories'
          ? `สมุดความทรงจำของ${characterName}`
          : 'ปฏิทินอารมณ์รายวัน'
      }
      subtitle={
        activeTab === 'memories'
          ? 'เรื่องราวสำคัญที่จำไว้เพื่อคุยกันได้อย่างต่อเนื่องและเป็นธรรมชาติ'
          : `แตะบันทึกความรู้สึกแต่ละวัน เพื่อให้${characterName}คอยสังเกตและดูแลใจเธออย่างอ่อนโยน`
      }
      onClose={onClose}
      maxWidthClass="max-w-2xl"
      contrastSurface
    >
      <div className="space-y-5">
        {/* Clean 2-Tab Switcher: ความทรงจำ | อารมณ์รายวัน */}
        <div
          role="tablist"
          aria-label="เลือกดูสมุดความทรงจำหรือปฏิทินอารมณ์รายวัน"
          className="grid grid-cols-2 gap-1.5 rounded-full border border-[#DECDB8] bg-[#EFE6D6] p-1 dark:border-white/15 dark:bg-[#192031]"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'memories'}
            onClick={() => setActiveTab('memories')}
            className={`flex min-h-[42px] items-center justify-center gap-2 rounded-full px-3 py-2 text-[13.5px] font-semibold whitespace-nowrap transition-all ${
              activeTab === 'memories'
                ? 'bg-[var(--accent)] text-[var(--accent-fg)] shadow-xs'
                : 'text-[#5B4C41] hover:text-[#2C241E] dark:text-[#C4D0E2] dark:hover:text-white'
            }`}
          >
            <MemoryBookIcon className="h-4 w-4 shrink-0" />
            <span>ความทรงจำ</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'moods'}
            onClick={() => setActiveTab('moods')}
            className={`flex min-h-[42px] items-center justify-center gap-2 rounded-full px-3 py-2 text-[13.5px] font-semibold whitespace-nowrap transition-all ${
              activeTab === 'moods'
                ? 'bg-[var(--accent)] text-[var(--accent-fg)] shadow-xs'
                : 'text-[#5B4C41] hover:text-[#2C241E] dark:text-[#C4D0E2] dark:hover:text-white'
            }`}
          >
            <CalendarMoodIcon className="h-4 w-4 shrink-0" />
            <span>อารมณ์รายวัน</span>
          </button>
        </div>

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
                  ? userEmail || 'ซิงค์ความทรงจำและอารมณ์รายวันข้ามเครื่องอัตโนมัติ'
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

        {/* =================================================================
            TAB 1: LONG-TERM MEMORIES & PRIVACY CONTROLS
            ================================================================= */}
        {activeTab === 'memories' && (
          <div className="space-y-5">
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
        )}

        {/* =================================================================
            TAB 2: DAILY MOOD CHECK-IN & MONTHLY PASTEL-DOT CALENDAR
            ================================================================= */}
        {activeTab === 'moods' && (
          <div className="space-y-4">
            {/* 1-Tap Check-In Card for Today */}
            <div className="rounded-[20px] border border-[#DFCEBA] bg-[#FFFDF8] p-4 dark:border-white/15 dark:bg-[#242B3D]/90">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="font-display text-[15px] font-semibold text-[#2C241E] dark:text-[#F5EFE6]">
                  วันนี้เธอรู้สึกยังไงบ้าง?
                </p>
                <span className="text-[12px] font-medium text-[#6C5D51] dark:text-[#A9B7CE]">
                  {formatThaiDateFull(todayKey)}
                </span>
              </div>

              {/* 5 Pastel Custom SVG Moods */}
              <div
                role="group"
                aria-label="เลือกอารมณ์ของวันนี้"
                className="mt-3 grid grid-cols-5 gap-1.5 sm:gap-2"
              >
                {MOOD_OPTIONS.map((opt) => {
                  const isSelected = todayEntry?.mood === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      disabled={isSavingMood}
                      onClick={() => void handleTapTodayMood(opt.id)}
                      aria-pressed={isSelected}
                      style={
                        isSelected
                          ? {
                              backgroundColor: opt.softBg,
                              borderColor: opt.borderColor,
                            }
                          : undefined
                      }
                      className={`flex min-h-[72px] flex-col items-center justify-center gap-1.5 rounded-[16px] border px-1 py-2 text-center transition-all active:scale-[0.97] disabled:opacity-60 ${
                        isSelected
                          ? 'border-2 shadow-xs'
                          : 'border-[#E4D6C4] bg-[#FAF5EA] hover:border-[#CBB69D] dark:border-white/12 dark:bg-[#1B2234] dark:hover:border-white/25'
                      }`}
                    >
                      <MoodDotIcon mood={opt.id} className="h-7 w-7 sm:h-8 sm:w-8" />
                      <span className="text-[12px] font-semibold text-[#2C241E] dark:text-[#F5EFE6]">
                        {opt.label}
                      </span>
                    </button>
                  );
                })}
              </div>

              {/* Optional Short Note for Today */}
              <form onSubmit={handleSaveTodayNote} className="mt-3 flex flex-col gap-2 sm:flex-row">
                <label htmlFor="daily-mood-note" className="sr-only">
                  โน้ตสั้นๆ สำหรับอารมณ์วันนี้
                </label>
                <input
                  id="daily-mood-note"
                  type="text"
                  maxLength={160}
                  value={moodNoteDraft}
                  onChange={(e) => setMoodNoteDraft(e.target.value)}
                  placeholder="เขียนโน้ตสั้นๆ ถึงวันนี้ได้นะ (ข้ามได้)..."
                  className="min-h-[42px] flex-1 rounded-[14px] border border-[#D8C6B2] bg-[#FAF5EA] px-3.5 py-2 text-[13.5px] text-[#2C241E] placeholder:text-[#7D6E61] focus:border-[var(--accent)] focus:outline-none dark:border-white/15 dark:bg-[#192031] dark:text-[#F5EFE6] dark:placeholder:text-[#9AA8C2]"
                />
                <button
                  type="submit"
                  disabled={isSavingMood || !todayEntry}
                  className="inline-flex min-h-[42px] shrink-0 items-center justify-center gap-1.5 rounded-[14px] bg-[var(--accent)] px-4 py-2 text-[13px] font-semibold whitespace-nowrap text-[var(--accent-fg)] transition-all hover:brightness-95 disabled:cursor-not-allowed disabled:opacity-45"
                >
                  {isSavingMood && <SpinnerRingIcon className="h-3.5 w-3.5" />}
                  <span>บันทึกโน้ต</span>
                </button>
              </form>

              {moodNotice ? (
                <p className="mt-2 text-[12.5px] font-medium text-[var(--accent)]">{moodNotice}</p>
              ) : !todayEntry ? (
                <p className="mt-2 text-[12px] text-[#6C5D51] dark:text-[#A9B7CE]">
                  แตะเลือกอารมณ์ด้านบน 1 ครั้งเพื่อบันทึกวันนี้ได้เลย
                </p>
              ) : null}
            </div>

            {/* Monthly Pastel-Dot Calendar Grid */}
            <div className="rounded-[20px] border border-[#DFCEBA] bg-[#FFFDF8] p-4 dark:border-white/15 dark:bg-[#242B3D]/90">
              {/* Month Navigation Header */}
              <div className="mb-3 flex items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={handlePrevMonth}
                  aria-label="เดือนก่อนหน้า"
                  className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#DFCEBA] bg-[#FAF5EA] text-[#2C241E] transition-colors hover:border-[var(--accent)] dark:border-white/15 dark:bg-[#1B2234] dark:text-[#F5EFE6]"
                >
                  <ChevronLeftIcon className="h-4 w-4" />
                </button>

                <h3 className="font-display text-[15px] font-semibold text-[#2C241E] dark:text-[#F5EFE6]">
                  {formatThaiMonthYear(viewYear, viewMonth)}
                </h3>

                <button
                  type="button"
                  onClick={handleNextMonth}
                  aria-label="เดือนถัดไป"
                  className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#DFCEBA] bg-[#FAF5EA] text-[#2C241E] transition-colors hover:border-[var(--accent)] dark:border-white/15 dark:bg-[#1B2234] dark:text-[#F5EFE6]"
                >
                  <ChevronRightIcon className="h-4 w-4" />
                </button>
              </div>

              {/* Weekday Labels */}
              <div className="mb-1.5 grid grid-cols-7 gap-1 text-center text-[11.5px] font-medium text-[#7A6B5E] dark:text-[#9AA8C2]">
                {WEEKDAY_HEADERS.map((label) => (
                  <span key={label} className="py-1">
                    {label}
                  </span>
                ))}
              </div>

              {/* Calendar Day Cells */}
              <div className="grid grid-cols-7 gap-1">
                {calendarCells.map((cell, idx) => {
                  if (!cell.day || !cell.dateKey) {
                    return <div key={`empty-${idx}`} className="h-11" aria-hidden="true" />;
                  }
                  const entry = moodByDate.get(cell.dateKey);
                  const moodOpt = entry ? moodOptionById[entry.mood] : null;
                  const isToday = cell.dateKey === todayKey;
                  const isSelected = cell.dateKey === selectedDateKey;

                  return (
                    <button
                      key={cell.dateKey}
                      type="button"
                      onClick={() => setSelectedDateKey(cell.dateKey!)}
                      aria-label={`${formatThaiDateFull(cell.dateKey)}${
                        entry ? ` อารมณ์${MOOD_LABELS[entry.mood]}` : ''
                      }`}
                      aria-pressed={isSelected}
                      className={`flex h-11 flex-col items-center justify-center gap-0.5 rounded-[12px] border text-[13px] font-medium tabular-nums transition-all ${
                        isSelected
                          ? 'border-[var(--accent)] bg-[var(--accent-soft)] font-semibold text-[#2C241E] dark:text-[#F5EFE6]'
                          : isToday
                            ? 'border-[#CBB69D] bg-[#FAF5EA] text-[#2C241E] dark:border-white/25 dark:bg-[#1B2234] dark:text-[#F5EFE6]'
                            : 'border-transparent text-[#3D3128] hover:bg-[#F5ECDD] dark:text-[#D9E2F0] dark:hover:bg-white/5'
                      }`}
                    >
                      <span className="leading-none">{cell.day}</span>
                      <span
                        className="h-2 w-2 rounded-full transition-transform"
                        style={{
                          backgroundColor: moodOpt ? moodOpt.dotColor : 'transparent',
                        }}
                        aria-hidden="true"
                      />
                    </button>
                  );
                })}
              </div>

              {/* Selected Day Detail Card */}
              <div className="mt-3.5 rounded-[16px] border border-[#E5D7C5] bg-[#FAF5EA] px-3.5 py-3 dark:border-white/12 dark:bg-[#1B2234]">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[12px] font-semibold text-[#6C5D51] dark:text-[#A9B7CE]">
                    {formatThaiDateFull(selectedDateKey)}
                  </span>
                  {selectedEntry && (
                    <span className="inline-flex items-center gap-1.5 text-[12.5px] font-semibold text-[#2C241E] dark:text-[#F5EFE6]">
                      <MoodDotIcon mood={selectedEntry.mood} className="h-4.5 w-4.5" />
                      <span>{MOOD_LABELS[selectedEntry.mood]}</span>
                    </span>
                  )}
                </div>

                {selectedEntry ? (
                  <p className="prose-reading mt-1.5 text-[14px] text-[#2C241E] dark:text-[#F5EFE6]">
                    {selectedEntry.note?.trim()
                      ? selectedEntry.note
                      : `บันทึกไว้ว่าวันนี้รู้สึก${MOOD_LABELS[selectedEntry.mood]} (ไม่ได้เขียนโน้ตเพิ่มเติม)`}
                  </p>
                ) : (
                  <p className="mt-1 text-[13px] text-[#7A6B5E] dark:text-[#9AA8C2]">
                    ยังไม่มีบันทึกอารมณ์ในวันนี้
                  </p>
                )}
              </div>

              {/* Compact Legend */}
              <div className="mt-3 flex flex-wrap items-center justify-center gap-x-3.5 gap-y-1.5 text-[11.5px] text-[#6C5D51] dark:text-[#A9B7CE]">
                {MOOD_OPTIONS.map((opt) => (
                  <span key={opt.id} className="inline-flex items-center gap-1.5">
                    <span
                      className="h-2.5 w-2.5 rounded-full"
                      style={{ backgroundColor: opt.dotColor }}
                      aria-hidden="true"
                    />
                    <span>{opt.label}</span>
                  </span>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </ModalShell>
  );
}
