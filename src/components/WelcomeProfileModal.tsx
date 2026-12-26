import { useEffect, useState } from 'react';
import type { CharacterId, UserGender, UserProfile } from '../types';
import {
  CharacterAvatarIcon,
  CheckMarkIcon,
  FemaleStyleIcon,
  MaleStyleIcon,
  NeutralStyleIcon,
} from './CustomIcons';
import { ModalShell } from './ModalShell';

interface WelcomeProfileModalProps {
  isOpen: boolean;
  initialProfile: UserProfile;
  characterId: CharacterId;
  characterName: string;
  onSave: (profile: UserProfile) => void;
  onSkip: () => void;
}

interface GenderOption {
  id: UserGender;
  title: string;
  toneSummary: string;
  exampleLine: string;
}

const GENDER_OPTIONS: GenderOption[] = [
  {
    id: 'female',
    title: 'ผู้หญิง',
    toneSummary: 'คุยแบบเพื่อนสนิทที่อบอุ่น นุ่มนวล ใส่ใจ เรียก "เธอ" หรือชื่อเล่น',
    exampleLine: 'เช่น "วันนี้เหนื่อยไหมเธอ เล่าให้ฟังได้เลยนะ"',
  },
  {
    id: 'male',
    title: 'ผู้ชาย',
    toneSummary: 'คุยสบายๆ เป็นกันเองเหมือนเพื่อนซี้ เรียก "นาย" หรือชื่อเล่น ไม่งุ้งงิ้งเกินไป',
    exampleLine: 'เช่น "วันนี้เป็นไงบ้างนาย เบื่อๆ หรือมีเรื่องอะไรเล่ามาได้เลย"',
  },
  {
    id: 'neutral',
    title: 'ไม่ระบุ / คุยแบบกลางๆ',
    toneSummary: 'คุยเป็นกันเอง อบอุ่น สบายใจแบบเพื่อนที่รับฟังกันอย่างเป็นธรรมชาติ',
    exampleLine: 'เช่น "วันนี้เป็นยังไงบ้าง ชวนคุยเล่นหรือระบายเรื่องไหนก็ได้เลยนะ"',
  },
];

function GenderOptionIcon({ gender }: { gender: UserGender }) {
  if (gender === 'female') return <FemaleStyleIcon className="h-8 w-8" />;
  if (gender === 'male') return <MaleStyleIcon className="h-8 w-8" />;
  return <NeutralStyleIcon className="h-8 w-8" />;
}

export function WelcomeProfileModal({
  isOpen,
  initialProfile,
  characterId,
  characterName,
  onSave,
  onSkip,
}: WelcomeProfileModalProps) {
  const [selectedGender, setSelectedGender] = useState<UserGender>(initialProfile.gender);
  const [nickname, setNickname] = useState<string>(initialProfile.nickname);

  useEffect(() => {
    if (isOpen) {
      setSelectedGender(initialProfile.gender);
      setNickname(initialProfile.nickname);
    }
  }, [isOpen, initialProfile.gender, initialProfile.nickname]);

  const handleConfirm = (e: React.FormEvent) => {
    e.preventDefault();
    onSave({
      gender: selectedGender,
      nickname: nickname.trim().slice(0, 24),
      completed: true,
    });
  };

  return (
    <ModalShell
      isOpen={isOpen}
      title="ยินดีต้อนรับสู่บ้านพักใจ"
      subtitle={`ตั้งค่าสไตล์การคุยกับ${characterName} เปลี่ยนใหม่ได้ทุกเมื่อ`}
      onClose={onSkip}
      maxWidthClass="max-w-xl"
    >
      <form onSubmit={handleConfirm} className="space-y-5">
        {/* Warm intro header with active companion */}
        <div className="sanctuary-subtle flex items-center gap-3.5 rounded-[20px] px-4 py-3.5">
          <div className="sanctuary-elevated flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl">
            <CharacterAvatarIcon characterId={characterId} className="h-9 w-9" />
          </div>
          <p className="font-display text-[16px] leading-snug font-semibold text-[var(--ink-primary)] sm:text-[17px]">
            ก่อนคุยกัน บอกหน่อยได้ไหมว่าเราควรคุยกับเธอแบบไหนดี?
          </p>
        </div>

        {/* 3 Gender / Conversation Style Options */}
        <div role="radiogroup" aria-label="เลือกสไตล์การคุย" className="grid grid-cols-1 gap-2.5">
          {GENDER_OPTIONS.map((option) => {
            const active = selectedGender === option.id;
            return (
              <button
                key={option.id}
                type="button"
                role="radio"
                aria-checked={active}
                onClick={() => setSelectedGender(option.id)}
                className={`glass-interactive flex min-h-[76px] w-full items-center gap-3.5 rounded-[20px] border px-4 py-3.5 text-left transition-all focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)] ${
                  active
                    ? 'border-2 border-[var(--accent)] bg-[var(--accent-soft)] shadow-xs'
                    : 'sanctuary-elevated hover:border-[var(--border-strong)]'
                }`}
              >
                <span
                  className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl ${
                    active
                      ? 'bg-[var(--accent)] text-[var(--accent-fg)]'
                      : 'sanctuary-subtle text-[var(--accent)]'
                  }`}
                >
                  <GenderOptionIcon gender={option.id} />
                </span>

                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-display text-[15.5px] font-semibold text-[var(--ink-primary)]">
                      {option.title}
                    </span>
                    {active && (
                      <span className="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[var(--accent)] text-[var(--accent-fg)]">
                        <CheckMarkIcon className="h-3.5 w-3.5" />
                      </span>
                    )}
                  </div>
                  <p className="mt-0.5 text-[13px] leading-relaxed text-[var(--ink-secondary)]">
                    {option.toneSummary}
                  </p>
                  <p className="mt-0.5 text-[12px] text-[var(--ink-muted)]">
                    {option.exampleLine}
                  </p>
                </div>
              </button>
            );
          })}
        </div>

        {/* Optional Nickname Field */}
        <div>
          <label
            htmlFor="welcome-nickname-input"
            className="block text-[13.5px] font-medium text-[var(--ink-primary)]"
          >
            อยากให้เรียกชื่อเล่นว่าอะไร? (ข้ามได้นะ)
          </label>
          <input
            id="welcome-nickname-input"
            type="text"
            maxLength={24}
            value={nickname}
            onChange={(e) => setNickname(e.target.value)}
            placeholder="เช่น มิ้นท์, บอส, เจ, พิม..."
            className="sanctuary-subtle mt-2 min-h-[46px] w-full rounded-[16px] px-4 py-2.5 text-[15px] text-[var(--ink-primary)] placeholder-[var(--ink-muted)] transition-colors focus:border-[var(--accent)] focus:outline-none"
          />
          <p className="mt-1.5 text-[12px] text-[var(--ink-muted)]">
            ข้อมูลนี้เก็บไว้เฉพาะในอุปกรณ์ของเธอเท่านั้น ไม่มีการส่งเผยแพร่ให้ใครเห็น
          </p>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-col-reverse gap-2.5 pt-1 sm:flex-row sm:items-center sm:justify-end">
          <button
            type="button"
            onClick={onSkip}
            className="sanctuary-subtle glass-interactive inline-flex min-h-[46px] w-full items-center justify-center rounded-full px-5 py-2.5 text-[14px] font-medium text-[var(--ink-secondary)] transition-colors hover:border-[var(--border-strong)] hover:text-[var(--ink-primary)] sm:w-auto"
          >
            ข้ามไปก่อน
          </button>

          <button
            type="submit"
            className="glass-interactive inline-flex min-h-[46px] w-full items-center justify-center rounded-full bg-[var(--accent)] px-6 py-2.5 text-[14.5px] font-semibold text-[var(--accent-fg)] shadow-sm transition-all hover:brightness-95 active:scale-[0.98] sm:w-auto"
          >
            เริ่มคุยกันเลย
          </button>
        </div>
      </form>
    </ModalShell>
  );
}
