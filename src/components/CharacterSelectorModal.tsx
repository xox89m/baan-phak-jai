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
              className={`relative flex flex-col items-start rounded-2xl border p-4 text-left transition-all focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#c97a5d] ${
                active
                  ? 'border-[#d68c70] bg-[#fbe8dc] shadow-xs dark:border-[#e5a284] dark:bg-[#3e2e3d]'
                  : 'border-[#efe0d6] bg-[#fffaf5] hover:border-[#dfb8a4] hover:bg-[#fdf2e9] dark:border-[#38314f] dark:bg-[#272238] dark:hover:bg-[#302944]'
              }`}
            >
              <div className="flex w-full items-center justify-between gap-2">
                <div className="flex items-center gap-3">
                  <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-white/85 shadow-xs dark:bg-[#1d182b]">
                    <CharacterAvatarIcon characterId={profile.id} className="h-10 w-10" />
                  </span>
                  <div>
                    <p className="font-display text-base font-semibold text-[#3b2f2f] dark:text-[#f6efe9]">
                      {profile.name}
                    </p>
                    <p className="text-xs text-[#8a7676] dark:text-[#b4a7c6]">
                      {profile.speciesLabel}
                    </p>
                  </div>
                </div>

                {active && (
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#c97a5d] text-white dark:bg-[#e5a284] dark:text-[#1f1829]">
                    <CheckMarkIcon className="h-4 w-4" />
                  </span>
                )}
              </div>

              <p className="mt-3 text-xs leading-relaxed text-[#6b5858] dark:text-[#c7bad6]">
                {profile.description}
              </p>
            </button>
          );
        })}
      </div>
    </ModalShell>
  );
}
