import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  getCharacterProfile,
  getCompanionDisplayName,
  MEMORY_CATEGORY_LABELS,
} from '../data/comfortContent';
import {
  adminMarkUserRead,
  adminSendMessage,
  adminSetChatMode,
  adminSetTypingStatus,
  subscribeToAdminUserMemories,
  subscribeToUserMessages,
} from '../lib/firestoreStore';
import type { AdminUserRoom, ChatMessage, ChatMode, UserGender, UserMemory } from '../types';
import {
  AdminCareIcon,
  ArrowBackIcon,
  CharacterAvatarIcon,
  ChevronDownIcon,
  ChevronUpIcon,
  CloseXIcon,
  MemoryBookIcon,
  SendPaperPlaneIcon,
  SpinnerRingIcon,
  UserProfileIcon,
} from './CustomIcons';

interface AdminPanelModalProps {
  isOpen: boolean;
  onClose: () => void;
  rooms: AdminUserRoom[];
  currentAdminUid?: string;
}

function formatGenderThai(gender: UserGender): string {
  if (gender === 'female') return 'ผู้หญิง';
  if (gender === 'male') return 'ผู้ชาย';
  return 'กลางๆ';
}

function formatShortTime(ms: number): string {
  if (!ms) return '';
  const date = new Date(ms);
  const now = new Date();
  const sameDay =
    date.getDate() === now.getDate() &&
    date.getMonth() === now.getMonth() &&
    date.getFullYear() === now.getFullYear();

  if (sameDay) {
    return date.toLocaleTimeString('th-TH', { hour: '2-digit', minute: '2-digit' });
  }
  return date.toLocaleDateString('th-TH', { day: 'numeric', month: 'short' });
}

function getRoomDisplayName(room: AdminUserRoom): string {
  if (room.nickname.trim()) return room.nickname.trim();
  if (room.displayName?.trim()) return room.displayName.trim();
  if (room.email?.trim()) return room.email.split('@')[0];
  return 'ผู้ใช้บ้านพักใจ';
}

export function AdminPanelModal({
  isOpen,
  onClose,
  rooms,
  currentAdminUid,
}: AdminPanelModalProps) {
  const [selectedUid, setSelectedUid] = useState<string | null>(null);
  const [mobileView, setMobileView] = useState<'list' | 'chat'>('list');
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [memories, setMemories] = useState<UserMemory[]>([]);
  const [showMemories, setShowMemories] = useState(false);
  const [persona, setPersona] = useState<'owner' | 'companion'>('owner');
  const [replyText, setReplyText] = useState('');
  const [isSending, setIsSending] = useState(false);
  const [isTogglingMode, setIsTogglingMode] = useState(false);
  const [errorNotice, setErrorNotice] = useState<string | null>(null);
  const [brokenAvatars, setBrokenAvatars] = useState<Record<string, boolean>>({});
  const chatEndRef = useRef<HTMLDivElement | null>(null);
  const typingTargetUidRef = useRef<string | null>(null);
  const lastTypingSentMsRef = useRef<number>(0);
  const typingIdleTimerRef = useRef<number | null>(null);

  const clearAdminTyping = useCallback((explicitUid?: string | null) => {
    if (typingIdleTimerRef.current !== null) {
      window.clearTimeout(typingIdleTimerRef.current);
      typingIdleTimerRef.current = null;
    }
    const target = explicitUid ?? typingTargetUidRef.current;
    if (target) {
      if (!explicitUid || typingTargetUidRef.current === explicitUid) {
        typingTargetUidRef.current = null;
        lastTypingSentMsRef.current = 0;
      }
      void adminSetTypingStatus(target, false);
    }
  }, []);

  // Put rooms with unread messages first, then most recently updated
  const sortedRooms = useMemo(() => {
    return [...rooms].sort((a, b) => {
      if (a.hasUnreadForAdmin !== b.hasUnreadForAdmin) {
        return a.hasUnreadForAdmin ? -1 : 1;
      }
      const aTime = Math.max(a.lastMessageAtMs, a.updatedAtMs);
      const bTime = Math.max(b.lastMessageAtMs, b.updatedAtMs);
      return bTime - aTime;
    });
  }, [rooms]);

  const selectedRoom = useMemo(
    () => sortedRooms.find((r) => r.uid === selectedUid) ?? null,
    [sortedRooms, selectedUid]
  );

  const unreadCount = useMemo(
    () => sortedRooms.filter((r) => r.hasUnreadForAdmin).length,
    [sortedRooms]
  );

  // Auto-select first room on desktop when modal opens
  useEffect(() => {
    if (!isOpen) return;
    if (!selectedUid && sortedRooms.length > 0 && window.innerWidth >= 768) {
      setSelectedUid(sortedRooms[0].uid);
    }
  }, [isOpen, selectedUid, sortedRooms]);

  // Close on Escape
  useEffect(() => {
    if (!isOpen) return;
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', handleEsc);
    return () => document.removeEventListener('keydown', handleEsc);
  }, [isOpen, onClose]);

  // Real-time messages listener for the selected user room
  useEffect(() => {
    if (!isOpen || !selectedUid) {
      setMessages([]);
      return;
    }

    setErrorNotice(null);
    const unsub = subscribeToUserMessages(
      selectedUid,
      (list) => {
        setMessages(list);
      },
      () => {
        setErrorNotice('ไม่สามารถดึงประวัติแชทของลูกค้ารายนี้ได้ (ตรวจสอบสิทธิ์ Firestore Rules)');
      }
    );

    return () => unsub();
  }, [isOpen, selectedUid]);

  // Real-time memories listener only when selected room exists & panel is open
  useEffect(() => {
    if (!isOpen || !selectedUid) {
      setMemories([]);
      return;
    }

    const unsub = subscribeToAdminUserMemories(
      selectedUid,
      (list) => setMemories(list),
      () => {
        // Non-blocking: memories drawer will remain empty if unavailable
      }
    );

    return () => unsub();
  }, [isOpen, selectedUid]);

  // Auto-mark unread room as read when opened by admin
  useEffect(() => {
    if (!isOpen || !selectedRoom?.hasUnreadForAdmin) return;
    void adminMarkUserRead(selectedRoom.uid);
  }, [isOpen, selectedRoom?.uid, selectedRoom?.hasUnreadForAdmin]);

  // Auto-scroll live chat to bottom
  useEffect(() => {
    if (!isOpen || !selectedUid) return;
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
  }, [isOpen, selectedUid, messages.length]);

  // Clear typing status whenever modal closes or component unmounts
  useEffect(() => {
    if (!isOpen) {
      clearAdminTyping();
    }
  }, [isOpen, clearAdminTyping]);

  useEffect(() => {
    return () => {
      clearAdminTyping();
    };
  }, [clearAdminTyping]);

  if (!isOpen) return null;

  const handleSelectRoom = (room: AdminUserRoom) => {
    if (typingTargetUidRef.current && typingTargetUidRef.current !== room.uid) {
      clearAdminTyping(typingTargetUidRef.current);
    }
    setSelectedUid(room.uid);
    setMobileView('chat');
    setShowMemories(false);
    setErrorNotice(null);
    if (room.hasUnreadForAdmin) {
      void adminMarkUserRead(room.uid);
    }
  };

  const handleReplyTextChange = (nextValue: string) => {
    setReplyText(nextValue);
    if (!selectedRoom) return;

    const uid = selectedRoom.uid;
    if (!nextValue.trim()) {
      if (typingTargetUidRef.current === uid) {
        clearAdminTyping(uid);
      }
      return;
    }

    const now = Date.now();
    const switchedTarget = typingTargetUidRef.current !== uid;
    if (switchedTarget && typingTargetUidRef.current) {
      clearAdminTyping(typingTargetUidRef.current);
    }

    if (switchedTarget || now - lastTypingSentMsRef.current >= 2500) {
      typingTargetUidRef.current = uid;
      lastTypingSentMsRef.current = now;
      void adminSetTypingStatus(uid, true);
    }

    if (typingIdleTimerRef.current !== null) {
      window.clearTimeout(typingIdleTimerRef.current);
    }
    typingIdleTimerRef.current = window.setTimeout(() => {
      clearAdminTyping(uid);
    }, 5000);
  };

  const handleToggleChatMode = async (nextMode: ChatMode) => {
    if (!selectedRoom || isTogglingMode || selectedRoom.chatMode === nextMode) return;
    setIsTogglingMode(true);
    setErrorNotice(null);
    try {
      await adminSetChatMode(selectedRoom.uid, nextMode);
    } catch {
      setErrorNotice('เปลี่ยนโหมดตอบแชทไม่สำเร็จ กรุณาลองอีกครั้ง');
    } finally {
      setIsTogglingMode(false);
    }
  };

  const handleSendAdminReply = async () => {
    const trimmed = replyText.trim();
    if (!selectedRoom || !trimmed || isSending) return;
    if (typingIdleTimerRef.current !== null) {
      window.clearTimeout(typingIdleTimerRef.current);
      typingIdleTimerRef.current = null;
    }
    typingTargetUidRef.current = null;
    lastTypingSentMsRef.current = 0;

    setIsSending(true);
    setErrorNotice(null);
    try {
      const explicitSenderName = persona === 'owner' ? 'เจ้าของบ้านพักใจ' : null;
      await adminSendMessage({
        targetUid: selectedRoom.uid,
        text: trimmed,
        companionId: selectedRoom.companionId,
        senderName: explicitSenderName,
      });
      setReplyText('');
    } catch {
      setErrorNotice('ส่งข้อความไม่สำเร็จ กรุณาลองใหม่อีกครั้ง');
    } finally {
      setIsSending(false);
    }
  };

  const activeCompanion = selectedRoom ? getCharacterProfile(selectedRoom.companionId) : null;
  const activeCompanionName = selectedRoom
    ? getCompanionDisplayName(selectedRoom.companionId, selectedRoom.companionNames)
    : activeCompanion?.name ?? null;

  return (
    <div
      className="fixed inset-0 z-[65] flex items-end justify-center bg-black/55 backdrop-blur-sm md:items-center md:p-4"
      role="dialog"
      aria-modal="true"
      aria-label="ห้องดูแลแอดมิน"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="sanctuary-surface animate-fade-up flex h-[92dvh] w-full max-w-5xl flex-col overflow-hidden rounded-t-[26px] md:h-[86dvh] md:rounded-[28px]">
        {/* Mobile grab handle */}
        <div className="flex shrink-0 justify-center pt-2 md:hidden" aria-hidden="true">
          <div className="h-1.5 w-11 rounded-full bg-[var(--border-strong)]" />
        </div>

        {/* Sticky Top Header (always accessible >= 44px Close button on mobile) */}
        <div className="flex shrink-0 items-center justify-between gap-2 border-b border-[var(--border-hairline)] bg-[var(--surface-elevated)] px-4 py-3 md:px-6 md:py-3.5">
          <div className="flex min-w-0 items-center gap-2">
            {mobileView === 'chat' && selectedRoom ? (
              <button
                type="button"
                onClick={() => setMobileView('list')}
                className="sanctuary-subtle inline-flex min-h-[44px] shrink-0 items-center gap-1.5 rounded-full px-3 py-2 text-[13px] font-medium whitespace-nowrap text-[var(--ink-primary)] md:hidden"
              >
                <ArrowBackIcon className="h-4 w-4" />
                <span>รายชื่อ</span>
              </button>
            ) : (
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[var(--accent-border)] bg-[var(--accent-soft)] text-[var(--accent)]">
                <AdminCareIcon className="h-4.5 w-4.5" />
              </span>
            )}

            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <h2 className="font-display truncate text-[16px] font-semibold text-[var(--ink-primary)] md:text-[18px]">
                  {mobileView === 'chat' && selectedRoom
                    ? getRoomDisplayName(selectedRoom)
                    : 'ห้องดูแลแอดมิน'}
                </h2>
                {unreadCount > 0 && (
                  <span className="inline-flex h-5 min-w-[20px] shrink-0 items-center justify-center rounded-full bg-[var(--accent)] px-1.5 text-[11px] font-semibold text-[var(--accent-fg)] tabular-nums">
                    {unreadCount}
                  </span>
                )}
              </div>
              <p className="hidden truncate text-[12px] text-[var(--ink-secondary)] md:block">
                รับฟังและตอบแชทแทน AI แบบเรียลไทม์
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="ปิดห้องดูแลแอดมิน"
            className="sanctuary-subtle inline-flex min-h-[44px] min-w-[44px] shrink-0 items-center justify-center gap-1.5 rounded-full px-3.5 py-2 text-[13.5px] font-medium whitespace-nowrap text-[var(--ink-primary)] transition-colors hover:border-[var(--border-strong)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"
          >
            <CloseXIcon className="h-4 w-4" />
            <span>ปิด</span>
          </button>
        </div>

        {/* Body: Desktop 2-col (300px List | 1fr Live Chat) | Mobile view switcher */}
        <div className="grid min-h-0 flex-1 grid-cols-1 md:grid-cols-[300px_1fr]">
          {/* LEFT: USER ROOMS LIST */}
          <aside
            className={`min-h-0 flex-col border-[var(--border-hairline)] md:flex md:border-r ${
              mobileView === 'list' ? 'flex' : 'hidden md:flex'
            }`}
          >
            <div className="flex items-center justify-between border-b border-[var(--border-hairline)] px-4 py-2.5 text-[12px] font-medium text-[var(--ink-muted)]">
              <span>ห้องแชททั้งหมด ({sortedRooms.length})</span>
              {unreadCount > 0 && (
                <span className="text-[var(--accent)]">ใหม่ {unreadCount}</span>
              )}
            </div>

            <div className="flex-1 overflow-y-auto overscroll-contain p-2.5 space-y-1.5 pb-[calc(1rem+env(safe-area-inset-bottom))]">
              {sortedRooms.length === 0 ? (
                <div className="flex h-40 items-center justify-center px-4 text-center text-[13px] text-[var(--ink-muted)]">
                  ยังไม่มีห้องแชทของผู้ใช้ที่ล็อกอิน
                </div>
              ) : (
                sortedRooms.map((room) => {
                  const isActive = room.uid === selectedUid;
                  const name = getRoomDisplayName(room);
                  const showAvatar =
                    room.photoURL && room.photoURL.startsWith('https://') && !brokenAvatars[room.uid];
                  const isSelf = currentAdminUid === room.uid;
                  const latestMs = Math.max(room.lastMessageAtMs, room.updatedAtMs);

                  return (
                    <button
                      key={room.uid}
                      type="button"
                      onClick={() => handleSelectRoom(room)}
                      className={`flex w-full items-start gap-2.5 rounded-[16px] border p-2.5 text-left transition-all ${
                        isActive
                          ? 'border-[var(--accent)] bg-[var(--accent-soft)]'
                          : 'border-transparent hover:border-[var(--border-hairline)] hover:bg-[var(--surface-subtle)]'
                      }`}
                    >
                      <div className="relative shrink-0">
                        {showAvatar ? (
                          <img
                            src={room.photoURL!}
                            alt={name}
                            referrerPolicy="no-referrer"
                            onError={() =>
                              setBrokenAvatars((prev) => ({ ...prev, [room.uid]: true }))
                            }
                            className="h-10 w-10 rounded-full object-cover ring-1 ring-[var(--border-hairline)]"
                          />
                        ) : (
                          <span className="sanctuary-subtle flex h-10 w-10 items-center justify-center rounded-full text-[var(--accent)]">
                            <UserProfileIcon className="h-4.5 w-4.5" />
                          </span>
                        )}
                        {room.hasUnreadForAdmin && (
                          <span
                            aria-label="มีข้อความใหม่"
                            className="absolute -top-0.5 -right-0.5 h-3 w-3 rounded-full bg-[var(--accent)] ring-2 ring-[var(--surface-solid)]"
                          />
                        )}
                      </div>

                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-1.5">
                          <p className="truncate text-[13.5px] font-semibold text-[var(--ink-primary)]">
                            {name}
                            {isSelf && (
                              <span className="ml-1 text-[11px] font-normal text-[var(--ink-muted)]">
                                (คุณ)
                              </span>
                            )}
                          </p>
                          <span className="shrink-0 text-[11px] text-[var(--ink-muted)] tabular-nums">
                            {formatShortTime(latestMs)}
                          </span>
                        </div>

                        <p className="mt-0.5 truncate text-[12px] text-[var(--ink-secondary)]">
                          {room.lastMessagePreview || room.lastSummary || 'ยังไม่มีข้อความ'}
                        </p>

                        <div className="mt-1.5 flex items-center gap-1.5">
                          <span
                            className={`inline-flex items-center rounded-full px-2 py-0.5 text-[10.5px] font-medium ${
                              room.chatMode === 'admin'
                                ? 'bg-[var(--accent)] text-[var(--accent-fg)]'
                                : 'border border-[var(--border-hairline)] bg-[var(--surface-subtle)] text-[var(--ink-secondary)]'
                            }`}
                          >
                            {room.chatMode === 'admin' ? 'แอดมินตอบเอง' : 'AI'}
                          </span>
                          <span className="truncate text-[10.5px] text-[var(--ink-muted)]">
                            {getCompanionDisplayName(room.companionId, room.companionNames)}
                          </span>
                        </div>
                      </div>
                    </button>
                  );
                })
              )}
            </div>
          </aside>

          {/* RIGHT: SELECTED USER LIVE CHAT + MODE SWITCH + MEMORIES + REPLY */}
          <section
            className={`min-h-0 flex-col ${
              mobileView === 'chat' ? 'flex' : 'hidden md:flex'
            }`}
          >
            {!selectedRoom ? (
              <div className="flex flex-1 flex-col items-center justify-center gap-2 px-6 text-center text-[var(--ink-muted)]">
                <AdminCareIcon className="h-8 w-8 opacity-50" />
                <p className="text-[14px]">เลือกห้องแชททางซ้ายเพื่อดูข้อความและตอบกลับสด</p>
              </div>
            ) : (
              <>
                {/* Room Controls Bar: User Meta + AI/Admin Switch + Memories Toggle */}
                <div className="shrink-0 space-y-2.5 border-b border-[var(--border-hairline)] bg-[var(--surface-elevated)] px-4 py-3 md:px-5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex min-w-0 items-center gap-2">
                      <CharacterAvatarIcon
                        characterId={selectedRoom.companionId}
                        className="h-7 w-7 shrink-0"
                      />
                      <div className="min-w-0">
                        <p className="truncate text-[14px] font-semibold text-[var(--ink-primary)]">
                          {getRoomDisplayName(selectedRoom)}
                        </p>
                        <p className="truncate text-[11.5px] text-[var(--ink-secondary)]">
                          {formatGenderThai(selectedRoom.gender)} · คุยกับ{activeCompanionName}
                        </p>
                      </div>
                    </div>

                    {/* Memories Drawer Toggle */}
                    <button
                      type="button"
                      onClick={() => setShowMemories((prev) => !prev)}
                      aria-expanded={showMemories}
                      className="sanctuary-subtle inline-flex min-h-[36px] shrink-0 items-center gap-1.5 rounded-full px-3 py-1 text-[12px] font-medium whitespace-nowrap text-[var(--ink-primary)] hover:border-[var(--accent-border)]"
                    >
                      <MemoryBookIcon className="h-3.5 w-3.5 text-[var(--accent)]" />
                      <span>ความทรงจำ ({memories.length})</span>
                      {showMemories ? (
                        <ChevronUpIcon className="h-3.5 w-3.5" />
                      ) : (
                        <ChevronDownIcon className="h-3.5 w-3.5" />
                      )}
                    </button>
                  </div>

                  {/* Mode Switch: AI vs Admin Takeover */}
                  <div
                    role="group"
                    aria-label="สลับโหมดผู้ตอบแชท"
                    className="grid grid-cols-2 gap-1.5 rounded-full border border-[var(--border-hairline)] bg-[var(--surface-subtle)] p-1"
                  >
                    <button
                      type="button"
                      disabled={isTogglingMode}
                      onClick={() => void handleToggleChatMode('ai')}
                      aria-pressed={selectedRoom.chatMode === 'ai'}
                      className={`min-h-[38px] rounded-full px-2.5 py-1.5 text-[12px] font-medium whitespace-nowrap transition-all disabled:opacity-60 sm:text-[12.5px] ${
                        selectedRoom.chatMode === 'ai'
                          ? 'bg-[var(--accent)] text-[var(--accent-fg)] shadow-xs'
                          : 'text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
                      }`}
                    >
                      ให้ AI ตอบ
                    </button>
                    <button
                      type="button"
                      disabled={isTogglingMode}
                      onClick={() => void handleToggleChatMode('admin')}
                      aria-pressed={selectedRoom.chatMode === 'admin'}
                      className={`min-h-[38px] rounded-full px-2.5 py-1.5 text-[12px] font-medium whitespace-nowrap transition-all disabled:opacity-60 sm:text-[12.5px] ${
                        selectedRoom.chatMode === 'admin'
                          ? 'bg-[var(--accent)] text-[var(--accent-fg)] shadow-xs'
                          : 'text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
                      }`}
                    >
                      แอดมินตอบแทน AI
                    </button>
                  </div>

                  {/* Collapsible User Memories Context */}
                  {showMemories && (
                    <div className="sanctuary-subtle animate-fade-up max-h-40 overflow-y-auto rounded-[16px] p-3">
                      {selectedRoom.lastSummary && (
                        <p className="mb-2 border-b border-[var(--border-hairline)] pb-2 text-[12px] text-[var(--ink-secondary)]">
                          <span className="font-semibold text-[var(--ink-primary)]">
                            สรุปล่าสุด:{' '}
                          </span>
                          {selectedRoom.lastSummary}
                        </p>
                      )}
                      {memories.length === 0 ? (
                        <p className="text-[12px] text-[var(--ink-muted)]">
                          ยังไม่มีความทรงจำที่บันทึกไว้
                        </p>
                      ) : (
                        <ul className="space-y-1.5">
                          {memories.map((mem) => (
                            <li
                              key={mem.id}
                              className="flex items-start justify-between gap-2 text-[12px] text-[var(--ink-primary)]"
                            >
                              <span className="min-w-0 flex-1 leading-relaxed">{mem.fact}</span>
                              <span className="shrink-0 rounded-full border border-[var(--border-hairline)] px-2 py-0.5 text-[10.5px] text-[var(--ink-muted)]">
                                {MEMORY_CATEGORY_LABELS[mem.category]}
                              </span>
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>
                  )}

                  {errorNotice && (
                    <div
                      role="alert"
                      className="rounded-[12px] border border-[#D98B7C] bg-[#FDF1EE] px-3 py-2 text-[12px] text-[#7E2D22] dark:border-[#E28D7D]/40 dark:bg-[#3A2224] dark:text-[#FFD6CE]"
                    >
                      {errorNotice}
                    </div>
                  )}
                </div>

                {/* Live Messages Stream */}
                <div className="flex-1 space-y-4 overflow-y-auto overscroll-contain px-4 py-4 md:px-5">
                  {messages.length === 0 ? (
                    <p className="py-10 text-center text-[13px] text-[var(--ink-muted)]">
                      ยังไม่มีประวัติการสนทนาในห้องนี้
                    </p>
                  ) : (
                    messages.map((msg) => {
                      const isUser = msg.role === 'user';
                      const isAdminMsg = msg.senderType === 'admin';
                      const senderBadge = isUser
                        ? 'ผู้ใช้'
                        : isAdminMsg
                          ? msg.senderName && msg.senderName.trim().length > 0
                            ? `แอดมิน (${msg.senderName.trim()})`
                            : 'แอดมิน (ในนามน้อง)'
                          : 'AI';

                      return (
                        <div
                          key={msg.id}
                          className={`flex flex-col ${isUser ? 'items-start' : 'items-end'}`}
                        >
                          <div
                            className={`max-w-[90%] rounded-[18px] border px-4 py-2.5 sm:max-w-[80%] ${
                              isUser
                                ? 'rounded-tl-[6px] border-[var(--border-hairline)] bg-[var(--surface-elevated)]'
                                : isAdminMsg
                                  ? 'rounded-tr-[6px] border-[var(--accent-border)] bg-[var(--accent-soft)]'
                                  : 'rounded-tr-[6px] border-[var(--border-hairline)] bg-[var(--user-bubble-bg)]'
                            }`}
                          >
                            <div className="mb-1 flex items-center justify-between gap-3">
                              <span
                                className={`text-[11px] font-semibold ${
                                  isAdminMsg
                                    ? 'text-[var(--accent)]'
                                    : isUser
                                      ? 'text-[var(--ink-secondary)]'
                                      : 'text-[var(--ink-muted)]'
                                }`}
                              >
                                {senderBadge}
                              </span>
                              <span className="text-[10.5px] text-[var(--ink-muted)] tabular-nums">
                                {msg.timestamp}
                              </span>
                            </div>

                            <p className="prose-reading whitespace-pre-line text-[14.5px] text-[var(--ink-primary)]">
                              {msg.content}
                            </p>

                            {msg.gentleStep && (
                              <p className="mt-2 rounded-[10px] bg-[var(--step-tint-bg)] px-2.5 py-1.5 text-[12.5px] text-[var(--ink-secondary)]">
                                {msg.gentleStep}
                              </p>
                            )}
                          </div>
                        </div>
                      );
                    })
                  )}
                  <div ref={chatEndRef} />
                </div>

                {/* Admin Reply Composer + Persona Switch */}
                <div className="shrink-0 border-t border-[var(--border-hairline)] bg-[var(--surface-elevated)] px-4 pt-2.5 pb-[calc(0.85rem+env(safe-area-inset-bottom))] md:px-5">
                  {/* Persona Selector */}
                  <div className="mb-2 flex flex-wrap items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => setPersona('owner')}
                      aria-pressed={persona === 'owner'}
                      className={`min-h-[32px] rounded-full border px-3 py-1 text-[11.5px] font-medium transition-colors ${
                        persona === 'owner'
                          ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--ink-primary)]'
                          : 'sanctuary-subtle text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
                      }`}
                    >
                      ตอบในนามเจ้าของบ้านพักใจ
                    </button>
                    <button
                      type="button"
                      onClick={() => setPersona('companion')}
                      aria-pressed={persona === 'companion'}
                      className={`min-h-[32px] rounded-full border px-3 py-1 text-[11.5px] font-medium transition-colors ${
                        persona === 'companion'
                          ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--ink-primary)]'
                          : 'sanctuary-subtle text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
                      }`}
                    >
                      ตอบเนียนๆ ในนาม{activeCompanionName ?? 'น้องตัวละคร'}
                    </button>
                  </div>

                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      void handleSendAdminReply();
                    }}
                    className="flex items-end gap-2"
                  >
                    <label htmlFor="admin-reply-input" className="sr-only">
                      พิมพ์ข้อความตอบผู้ใช้
                    </label>
                    <textarea
                      id="admin-reply-input"
                      rows={1}
                      value={replyText}
                      onChange={(e) => handleReplyTextChange(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' && !e.shiftKey) {
                          e.preventDefault();
                          void handleSendAdminReply();
                        }
                      }}
                      placeholder={
                        persona === 'owner'
                          ? 'พิมพ์ตอบในนามเจ้าของบ้านพักใจ...'
                          : `พิมพ์ตอบในนาม${activeCompanionName ?? 'น้องตัวละคร'}...`
                      }
                      className="prose-reading sanctuary-subtle max-h-28 min-h-[44px] flex-1 resize-none rounded-[16px] px-3.5 py-2 text-[14.5px] text-[var(--ink-primary)] placeholder-[var(--ink-muted)] focus:border-[var(--accent)] focus:outline-none"
                    />
                    <button
                      type="submit"
                      disabled={isSending || !replyText.trim()}
                      aria-label="ส่งข้อความตอบ"
                      className="inline-flex h-[44px] w-[44px] shrink-0 items-center justify-center rounded-full bg-[var(--accent)] text-[var(--accent-fg)] shadow-sm transition-all hover:brightness-95 active:scale-[0.96] disabled:cursor-not-allowed disabled:opacity-45"
                    >
                      {isSending ? (
                        <SpinnerRingIcon className="h-4 w-4" />
                      ) : (
                        <SendPaperPlaneIcon className="h-4 w-4" />
                      )}
                    </button>
                  </form>
                </div>
              </>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}
