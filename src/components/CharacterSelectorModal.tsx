import { CHARACTER_PROFILES } from '../data/comfortContent';
import type { CharacterId } from '../types';
import { CharacterAvatarIcon, CheckMarkIcon } from './CustomIcons';
import { ModalShell } from './ModalShell';

interface CharacterSelectorModalProps {
  isOpen: boolean;
  selectedCharacterId: CharacterId;
  onSelect: (id: CharacterId) => void;
  onClose: () => void;
}

export function CharacterSelectorModal({
  isOpen,
  selectedCharacterId,
  onSelect,
  onClose,
}: CharacterSelectorModalProps) {
  return (
    <ModalShell
      isOpen={isOpen}
      title="เลือกเพื่อนรับฟังประจำวันนี้"
      subtitle="เปลี่ยนตัวละครได้ทุกเมื่อที่อยากเปลี่ยนบรรยากาศ"
      onClose={onClose}
      maxWidthClass="max-w-lg"
    >
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        {CHARACTER_PROFILES.map((profile) => {
          const active = profile.id === selectedCharacterId;
          return (
            <button
              key={profile.id}
              type="button"
              onClick={() => {
                onSelect(profile.id);
                onClose();
              }}
              aria-pressed={active}
              className={`relative flex flex-col items-start rounded-2xl border p-4 text-left transition-all focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#b56549] ${
                active
                  ? 'border-[#d38d6f] bg-[#f8e7da] shadow-xs dark:border-[#e4a27e] dark:bg-[#3a2d26]'
                  : 'border-[#e6dac8] bg-[#f9f3e8] hover:border-[#d3bca3] hover:bg-[#f4ebdc] dark:border-[#3e362f] dark:bg-[#2f2923] dark:hover:border-[#55493f] dark:hover:bg-[#373029]'
              }`}
            >
              <div className="flex w-full items-center justify-between gap-2">
                <div className="flex items-center gap-3">
                  <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-[#e9decb] bg-[#fffdf8] shadow-xs dark:border-[#443b33] dark:bg-[#221e1a]">
                    <CharacterAvatarIcon characterId={profile.id} className="h-10 w-10" />
                  </span>
                  <div>
                    <p className="font-display text-base font-semibold text-[#352c26] dark:text-[#f2e8d8]">
                      {profile.name}
                    </p>
                    <p className="text-xs text-[#6b5d52] dark:text-[#beb1a0]">
                      {profile.speciesLabel}
                    </p>
                  </div>
                </div>

                {active && (
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#b56549] text-white dark:bg-[#e4a27e] dark:text-[#1e1a17]">
                    <CheckMarkIcon className="h-4 w-4" />
                  </span>
                )}
              </div>

              <p className="mt-3 text-xs leading-[1.75] text-[#5c4f45] dark:text-[#cfc2b1]">
                {profile.description}
              </p>
            </button>
          );
        })}
      </div>
    </ModalShell>
  );
}
