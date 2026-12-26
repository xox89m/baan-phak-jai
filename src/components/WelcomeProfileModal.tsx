import { useEffect, useState } from 'react';
import { CHARACTER_PROFILES } from '../data/comfortContent';
import type { CharacterId, CompanionNames, UserGender, UserProfile } from '../types';
import {
  CharacterAvatarIcon,
  CheckMarkIcon,
  CloudSyncIcon,
  FemaleStyleIcon,
  GoogleGIcon,
  MaleStyleIcon,
  NeutralStyleIcon,
  SpinnerRingIcon,
} from './CustomIcons';
import { ModalShell } from './ModalShell';

interface WelcomeProfileModalProps {
  isOpen: boolean;
  initialProfile: UserProfile;
  initialCompanionNames: CompanionNames;
  characterId: CharacterId;
  characterName: string;
  isSignedIn: boolean;
  authUserLabel?: string | null;
  isAuthLoading?: boolean;
  authError?: string | null;
  onGoogleSignIn: () => void;
  onSave: (profile: UserProfile, companionNames: CompanionNames) => void;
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
  initialCompanionNames,
  characterId,
  characterName,
  isSignedIn,
  authUserLabel,
  isAuthLoading = false,
  authError,
  onGoogleSignIn,
  onSave,
  onSkip,
}: WelcomeProfileModalProps) {
  const [selectedGender, setSelectedGender] = useState<UserGender>(initialProfile.gender);
  const [nickname, setNickname] = useState<string>(initialProfile.nickname);
  const [companionNames, setCompanionNames] = useState<CompanionNames>(initialCompanionNames);

  useEffect(() => {
    if (isOpen) {
      setSelectedGender(initialProfile.gender);
      setNickname(initialProfile.nickname);
      setCompanionNames(initialCompanionNames);
    }
  }, [isOpen, initialProfile.gender, initialProfile.nickname, initialCompanionNames]);

  const handleConfirm = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanedNames: CompanionNames = {
      cloud: companionNames.cloud.trim().slice(0, 30),
      bird: companionNames.bird.trim().slice(0, 30),
      hamster: companionNames.hamster.trim().slice(0, 30),
      dog: companionNames.dog.trim().slice(0, 30),
    };
    onSave(
      {
        gender: selectedGender,
        nickname: nickname.trim().slice(0, 24),
        completed: true,
      },
      cleanedNames
    );
  };

  return (
    <ModalShell
      isOpen={isOpen}
      title="ยินดีต้อนรับสู่บ้านพักใจ"
      subtitle={`ตั้งค่าสไตล์การคุยกับ${characterName} เปลี่ยนใหม่ได้ทุกเมื่อ`}
      onClose={onSkip}
      maxWidthClass="max-w-xl"
      contrastSurface
    >
      <form onSubmit={handleConfirm} className="space-y-5">
        {/* Google Sign-In / Cloud Sync Section */}
        {isSignedIn ? (
          <div className="flex items-center gap-3 rounded-[18px] border border-[#DECDB8] bg-[#F3EADB] px-4 py-3 dark:border-white/15 dark:bg-[#242B3D]/90">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[#DFCEBA] bg-[#FFFDF8] text-[var(--accent)] dark:border-white/15 dark:bg-[#1B2234]">
              <CloudSyncIcon className="h-4.5 w-4.5" />
            </span>
            <div className="min-w-0">
              <p className="text-[13.5px] font-semibold text-[#2C241E] dark:text-[#F5EFE6]">
                เชื่อมต่อบัญชี Google แล้ว — จำเธอได้ข้ามเครื่อง
              </p>
              {authUserLabel && (
                <p className="truncate text-[12px] text-[#5B4C41] dark:text-[#C8D4E6]">
                  {authUserLabel}
                </p>
              )}
            </div>
          </div>
        ) : (
          <div className="rounded-[20px] border border-[#DECDB8] bg-[#F3EADB] p-4 dark:border-white/15 dark:bg-[#242B3D]/90">
            <button
              type="button"
              disabled={isAuthLoading}
              onClick={onGoogleSignIn}
              className="flex min-h-[48px] w-full items-center justify-center gap-2.5 rounded-full border border-[#D4C2AD] bg-[#FFFDF8] px-4 py-2.5 text-[14px] font-semibold text-[#2C241E] shadow-xs transition-all hover:border-[var(--accent)] hover:bg-[#FAF2E6] active:scale-[0.99] disabled:opacity-60 dark:border-white/20 dark:bg-[#1B2234] dark:text-[#F5EFE6] dark:hover:border-[var(--accent)] dark:hover:bg-[#2B354D]"
            >
              {isAuthLoading ? (
                <SpinnerRingIcon className="h-4.5 w-4.5 text-[var(--accent)]" />
              ) : (
                <GoogleGIcon className="h-4.5 w-4.5 shrink-0" />
              )}
              <span>เข้าสู่ระบบด้วย Google (ให้น้องจำเธอได้ทุกเครื่อง)</span>
            </button>
            <p className="mt-2 text-center text-[12px] text-[#5E4F44] dark:text-[#C4D0E2]">
              ซิงค์ประวัติแชทและสมุดความทรงจำข้ามวันข้ามเครื่องอย่างเป็นส่วนตัว หรือคุยแบบ Guest ก่อนก็ได้
            </p>
          </div>
        )}

        {authError && (
          <div
            role="alert"
            className="rounded-[16px] border border-[#D98B7C] bg-[#FDF1EE] px-4 py-3 text-[13px] leading-relaxed text-[#7E2D22] dark:border-[#E28D7D]/40 dark:bg-[#3A2224] dark:text-[#FFD6CE]"
          >
            {authError}
          </div>
        )}

        {/* Warm intro header with active companion */}
        <div className="flex items-center gap-3.5 rounded-[20px] border border-[#DECDB8] bg-[#F3EADB] px-4 py-3.5 dark:border-white/15 dark:bg-[#242B3D]/90">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-[#DFCEBA] bg-[#FFFDF8] dark:border-white/15 dark:bg-[#1B2234]">
            <CharacterAvatarIcon characterId={characterId} className="h-9 w-9" />
          </div>
          <p className="font-display text-[16px] leading-snug font-semibold text-[#2C241E] sm:text-[17px] dark:text-[#F5EFE6]">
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
                className={`flex min-h-[76px] w-full items-center gap-3.5 rounded-[20px] px-4 py-3.5 text-left transition-all focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)] ${
                  active
                    ? 'border-2 border-[var(--accent)] bg-[#F5E6DA] shadow-xs dark:border-[var(--accent)] dark:bg-[#2D3852]'
                    : 'border border-[#DFCEBA] bg-[#FFFDF8] hover:border-[#C9B39A] hover:bg-[#FBF4E9] dark:border-white/15 dark:bg-[#242B3D]/90 dark:hover:border-white/30 dark:hover:bg-[#2B344A]'
                }`}
              >
                <span
                  className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl ${
                    active
                      ? 'bg-[var(--accent)] text-[var(--accent-fg)]'
                      : 'border border-[#E4D5C3] bg-[#F4ECDE] text-[var(--accent)] dark:border-white/12 dark:bg-[#1B2234] dark:text-[var(--accent)]'
                  }`}
                >
                  <GenderOptionIcon gender={option.id} />
                </span>

                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-display text-[15.5px] font-semibold text-[#2C241E] dark:text-[#F5EFE6]">
                      {option.title}
                    </span>
                    {active && (
                      <span className="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[var(--accent)] text-[var(--accent-fg)]">
                        <CheckMarkIcon className="h-3.5 w-3.5" />
                      </span>
                    )}
                  </div>
                  <p className="mt-0.5 text-[13px] leading-relaxed text-[#52443A] dark:text-[#D3DCEB]">
                    {option.toneSummary}
                  </p>
                  <p className="mt-0.5 text-[12px] text-[#6E5E52] dark:text-[#A9B7CE]">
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
            className="block text-[13.5px] font-semibold text-[#2C241E] dark:text-[#F5EFE6]"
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
            className="mt-2 min-h-[46px] w-full rounded-[16px] border border-[#D8C6B2] bg-[#FFFDF8] px-4 py-2.5 text-[15px] text-[#2C241E] placeholder:text-[#7D6E61] transition-colors focus:border-[var(--accent)] focus:outline-none dark:border-white/15 dark:bg-[#242B3D]/90 dark:text-[#F5EFE6] dark:placeholder:text-[#9AA8C2] dark:focus:border-[var(--accent)]"
          />
          <p className="mt-1.5 text-[12px] text-[#6C5D51] dark:text-[#A9B7CE]">
            {isSignedIn
              ? 'โปรไฟล์และความทรงจำของคุณถูกเก็บอย่างเป็นส่วนตัวในบัญชีของคุณเท่านั้น'
              : 'ในโหมด Guest ข้อมูลเก็บไว้เฉพาะในอุปกรณ์นี้เท่านั้น และล็อกอินซิงค์ข้ามเครื่องได้ทุกเมื่อ'}
          </p>
        </div>

        {/* Custom Companion Naming (Optional, tucked cleanly in Profile) */}
        <div className="rounded-[20px] border border-[#DECDB8] bg-[#F3EADB] p-4 dark:border-white/15 dark:bg-[#242B3D]/90">
          <p className="text-[13.5px] font-semibold text-[#2C241E] dark:text-[#F5EFE6]">
            ตั้งชื่อให้น้องๆ เองได้ (ข้ามได้นะ)
          </p>
          <p className="mt-0.5 text-[12px] text-[#5E4F44] dark:text-[#C4D0E2]">
            เว้นว่างไว้เพื่อใช้ชื่อเดิม น้องจะเรียกแทนตัวเองด้วยชื่อที่เธอตั้งให้
          </p>
          <div className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            {CHARACTER_PROFILES.map((item) => (
              <label
                key={item.id}
                htmlFor={`companion-name-${item.id}`}
                className="flex items-center gap-2.5 rounded-[14px] border border-[#DFCEBA] bg-[#FFFDF8] px-2.5 py-2 transition-colors focus-within:border-[var(--accent)] dark:border-white/15 dark:bg-[#1B2234] dark:focus-within:border-[var(--accent)]"
              >
                <CharacterAvatarIcon characterId={item.id} className="h-8 w-8 shrink-0" />
                <div className="min-w-0 flex-1">
                  <span className="block text-[11px] font-medium text-[#6C5D51] dark:text-[#A9B7CE]">
                    {item.speciesLabel}
                  </span>
                  <input
                    id={`companion-name-${item.id}`}
                    type="text"
                    maxLength={30}
                    value={companionNames[item.id]}
                    onChange={(e) =>
                      setCompanionNames((prev) => ({
                        ...prev,
                        [item.id]: e.target.value,
                      }))
                    }
                    placeholder={item.name}
                    className="w-full bg-transparent text-[14px] font-medium text-[#2C241E] placeholder:text-[#8E7D6F] focus:outline-none dark:text-[#F5EFE6] dark:placeholder:text-[#8A98B3]"
                  />
                </div>
              </label>
            ))}
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-col-reverse gap-2.5 pt-1 sm:flex-row sm:items-center sm:justify-end">
          <button
            type="button"
            onClick={onSkip}
            className="inline-flex min-h-[46px] w-full items-center justify-center rounded-full border border-[#D4C2AD] bg-[#F2E9DA] px-5 py-2.5 text-[14px] font-medium text-[#3A2F27] transition-colors hover:border-[#BFA992] hover:bg-[#EAE0CE] hover:text-[#2C241E] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)] sm:w-auto dark:border-white/15 dark:bg-[#242B3D]/90 dark:text-[#F0EBE1] dark:hover:border-white/30 dark:hover:bg-[#2E3850] dark:hover:text-white"
          >
            {isSignedIn ? 'ปิดหน้าต่าง' : 'คุยแบบ Guest ไปก่อน'}
          </button>

          <button
            type="submit"
            className="inline-flex min-h-[46px] w-full items-center justify-center rounded-full bg-[var(--accent)] px-6 py-2.5 text-[14.5px] font-semibold text-[var(--accent-fg)] shadow-sm transition-all hover:brightness-95 active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)] sm:w-auto"
          >
            {initialProfile.completed ? 'บันทึกการตั้งค่า' : 'เริ่มคุยกันเลย'}
          </button>
        </div>
      </form>
    </ModalShell>
  );
}
