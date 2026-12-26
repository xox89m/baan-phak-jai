import { CHARACTER_PROFILES, getCompanionDisplayName } from '../data/comfortContent';
import type { CharacterId, CompanionNames } from '../types';
import { CharacterAvatarIcon, CheckMarkIcon } from './CustomIcons';
import { ModalShell } from './ModalShell';

interface CharacterSelectorModalProps {
  isOpen: boolean;
  selectedCharacterId: CharacterId;
  companionNames?: Partial<CompanionNames>;
  onSelect: (id: CharacterId) => void;
  onClose: () => void;
}

export function CharacterSelectorModal({
  isOpen,
  selectedCharacterId,
  companionNames,
  onSelect,
  onClose,
}: CharacterSelectorModalProps) {
  return (
    <ModalShell
      isOpen={isOpen}
      title="เลือกเพื่อนรับฟังประจำวันนี้"
      subtitle="แต่ละตัวมีนิสัยและท่าทางเดินเล่นเฉพาะตัว เปลี่ยนได้ทุกเมื่อ"
      onClose={onClose}
      maxWidthClass="max-w-lg"
    >
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        {CHARACTER_PROFILES.map((profile) => {
          const active = profile.id === selectedCharacterId;
          const displayName = getCompanionDisplayName(profile.id, companionNames);
          return (
            <button
              key={profile.id}
              type="button"
              onClick={() => {
                onSelect(profile.id);
                onClose();
              }}
              aria-pressed={active}
              className={`relative flex flex-col items-start rounded-[20px] p-4 text-left transition-all focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)] ${
                active
                  ? 'border-2 border-[var(--accent)] bg-[var(--accent-soft)] shadow-xs'
                  : 'sanctuary-subtle hover:border-[var(--border-strong)]'
              }`}
            >
              <div className="flex w-full items-center justify-between gap-2">
                <div className="flex items-center gap-3">
                  <span className="sanctuary-elevated flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl shadow-xs">
                    <CharacterAvatarIcon characterId={profile.id} className="h-10 w-10" />
                  </span>
                  <div>
                    <p className="font-display text-base font-semibold text-[var(--ink-primary)]">
                      {displayName}
                    </p>
                    <p className="text-[12.5px] text-[var(--ink-secondary)]">
                      {profile.speciesLabel}
                    </p>
                  </div>
                </div>

                {active && (
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[var(--accent)] text-[var(--accent-fg)]">
                    <CheckMarkIcon className="h-4 w-4" />
                  </span>
                )}
              </div>

              <p className="font-prose mt-3 text-[13.5px] leading-[1.75] text-[var(--ink-secondary)]">
                {profile.description}
              </p>
            </button>
          );
        })}
      </div>
    </ModalShell>
  );
}
