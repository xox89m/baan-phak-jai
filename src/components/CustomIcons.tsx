import type { SVGProps } from 'react';
import type { CharacterId, TopicId } from '../types';

type IconProps = SVGProps<SVGSVGElement>;

const base = 'shrink-0';
const INK = 'var(--svg-ink)';

/* ============================================================================
   BRAND SEAL ICON (Top Stationery Bar Cloud Seal)
   ============================================================================ */
export function BrandCloudSealIcon({ className = 'h-6 w-6', ...props }: IconProps) {
  return (
    <svg viewBox="0 0 28 28" fill="none" className={`${base} ${className}`} aria-hidden="true" {...props}>
      <path
        d="M8.5 20.5H19.6C21.9 20.5 23.6 18.8 23.6 16.6C23.6 14.6 22.1 13 20.1 12.7C19.4 9.9 17 7.8 14 7.8C10.8 7.8 8.2 10.2 8 13.4C5.9 13.7 4.4 15.4 4.4 17.5C4.4 19.2 6.1 20.5 8.5 20.5Z"
        fill="#FFFDF7"
        stroke="#5A4A3E"
        strokeWidth="1.9"
        strokeLinejoin="round"
      />
      <circle cx="11.5" cy="15.6" r="1.15" fill="#5A4A3E" />
      <circle cx="16.5" cy="15.6" r="1.15" fill="#5A4A3E" />
      <path d="M12.6 17.6C13.4 18.3 14.6 18.3 15.4 17.6" stroke="#5A4A3E" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  );
}

/* ============================================================================
   TOPIC ICONS (Hand-drawn brown ink #5A4A3E / Twilight #F3EAD8 + pastel fills)
   ============================================================================ */

export function BatteryLowIcon({ className = 'h-6 w-6', ...props }: IconProps) {
  return (
    <svg viewBox="0 0 28 28" fill="none" className={`${base} ${className}`} aria-hidden="true" {...props}>
      <rect x="3.5" y="8" width="18.5" height="12" rx="3.5" fill="#F6DFD5" fillOpacity="0.88" stroke={INK} strokeWidth="1.85" />
      <path d="M23.5 11.8V16.2" stroke={INK} strokeWidth="2.1" strokeLinecap="round" />
      <rect x="6.5" y="11" width="4.5" height="6" rx="1.4" fill="#C67352" />
      <path d="M14.2 14H18.5" stroke={INK} strokeWidth="1.65" strokeLinecap="round" strokeDasharray="2 2" />
    </svg>
  );
}

export function BrokenHeartIcon({ className = 'h-6 w-6', ...props }: IconProps) {
  return (
    <svg viewBox="0 0 28 28" fill="none" className={`${base} ${className}`} aria-hidden="true" {...props}>
      <path
        d="M14 23.2C14 23.2 5 17.6 5 11.2C5 8.1 7.4 5.8 10.3 5.8C12 5.8 13.4 6.6 14 7.9C14.6 6.6 16 5.8 17.7 5.8C20.6 5.8 23 8.1 23 11.2C23 17.6 14 23.2 14 23.2Z"
        fill="#F6DFD5"
        fillOpacity="0.92"
        stroke={INK}
        strokeWidth="1.85"
        strokeLinejoin="round"
      />
      <path
        d="M14 8.2L12.4 12.2L15.4 14.4L13.5 18.8"
        stroke={INK}
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function RainCloudIcon({ className = 'h-6 w-6', ...props }: IconProps) {
  return (
    <svg viewBox="0 0 28 28" fill="none" className={`${base} ${className}`} aria-hidden="true" {...props}>
      <path
        d="M8.5 17.5H19.5C21.7 17.5 23.5 15.8 23.5 13.7C23.5 11.7 21.9 10.1 19.9 10C19.2 7.4 16.9 5.5 14.1 5.5C10.9 5.5 8.3 8 8.2 11.2C6.1 11.5 4.5 13.2 4.5 15.2C4.5 16.5 6.2 17.5 8.5 17.5Z"
        fill="#DDE9F0"
        fillOpacity="0.92"
        stroke={INK}
        strokeWidth="1.85"
        strokeLinejoin="round"
      />
      <path d="M10 20.5L9.2 22.8" stroke={INK} strokeWidth="1.8" strokeLinecap="round" />
      <path d="M14.5 20.5L13.7 23.2" stroke={INK} strokeWidth="1.8" strokeLinecap="round" />
      <path d="M19 20.5L18.2 22.8" stroke={INK} strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  );
}

export function SwirlMindIcon({ className = 'h-6 w-6', ...props }: IconProps) {
  return (
    <svg viewBox="0 0 28 28" fill="none" className={`${base} ${className}`} aria-hidden="true" {...props}>
      <circle cx="14" cy="14" r="9.5" fill="#DFE9DA" fillOpacity="0.88" stroke={INK} strokeWidth="1.4" strokeOpacity="0.35" />
      <path
        d="M14.2 14.2C14.2 13.1 15.1 12.2 16.2 12.2C17.8 12.2 18.8 13.6 18.8 15.2C18.8 17.6 16.8 19.4 14.2 19.4C11 19.4 8.6 16.9 8.6 13.7C8.6 9.8 11.7 7 15.6 7C19.5 7 22 9.8 22 13.4"
        stroke={INK}
        strokeWidth="1.9"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function SoftCloudIcon({ className = 'h-6 w-6', ...props }: IconProps) {
  return (
    <svg viewBox="0 0 28 28" fill="none" className={`${base} ${className}`} aria-hidden="true" {...props}>
      <path
        d="M8.5 20H19.8C22 20 23.8 18.3 23.8 16.1C23.8 14.1 22.2 12.4 20.1 12.2C19.4 9.5 17 7.5 14 7.5C10.8 7.5 8.1 10 8 13.2C5.9 13.5 4.2 15.2 4.2 17.3C4.2 18.9 6.1 20 8.5 20Z"
        fill="#F7E9C4"
        fillOpacity="0.9"
        stroke={INK}
        strokeWidth="1.85"
        strokeLinejoin="round"
      />
      <circle cx="11.5" cy="15.2" r="1.1" fill={INK} />
      <circle cx="16.5" cy="15.2" r="1.1" fill={INK} />
      <path d="M12.8 17.2C13.5 17.8 14.5 17.8 15.2 17.2" stroke={INK} strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  );
}

export function QuillPenIcon({ className = 'h-6 w-6', ...props }: IconProps) {
  return (
    <svg viewBox="0 0 28 28" fill="none" className={`${base} ${className}`} aria-hidden="true" {...props}>
      <path
        d="M21.5 6.5C16.2 6.8 11.4 10.6 9.3 15.8L7.5 20.5L12.2 18.7C17.4 16.6 21.2 11.8 21.5 6.5Z"
        fill="#F7E9C4"
        fillOpacity="0.92"
        stroke={INK}
        strokeWidth="1.85"
        strokeLinejoin="round"
      />
      <path d="M7.5 20.5L15.2 12.8" stroke={INK} strokeWidth="1.65" strokeLinecap="round" />
      <path d="M6.5 22.5H20.5" stroke={INK} strokeWidth="1.6" strokeLinecap="round" opacity="0.6" />
    </svg>
  );
}

export function CasualChatIcon({ className = 'h-6 w-6', ...props }: IconProps) {
  return (
    <svg viewBox="0 0 28 28" fill="none" className={`${base} ${className}`} aria-hidden="true" {...props}>
      <path
        d="M5 10.5C5 7.7 7.4 5.5 10.4 5.5H16.6C19.6 5.5 22 7.7 22 10.5C22 13.3 19.6 15.5 16.6 15.5H11.5L7.6 18.4V15.1C6 14.2 5 12.5 5 10.5Z"
        fill="#DFE9DA"
        fillOpacity="0.92"
        stroke={INK}
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
      <path
        d="M15.8 15.5H19.4C21.6 15.5 23.4 17 23.4 19C23.4 20.5 22.4 21.7 21 22.2V24.2L18.2 22.3H15.2C13.2 22.3 11.6 21 11.4 19.2"
        fill="#F7E9C4"
        fillOpacity="0.88"
        stroke={INK}
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="10.8" cy="10.5" r="1.1" fill={INK} />
      <circle cx="13.8" cy="10.5" r="1.1" fill={INK} />
      <circle cx="16.8" cy="10.5" r="1.1" fill={INK} />
    </svg>
  );
}

export function TopicIcon({ topicId, className = 'h-6 w-6' }: { topicId: TopicId; className?: string }) {
  switch (topicId) {
    case 'burnout':
      return <BatteryLowIcon className={className} />;
    case 'heartbreak':
      return <BrokenHeartIcon className={className} />;
    case 'lonely':
      return <RainCloudIcon className={className} />;
    case 'anxious':
      return <SwirlMindIcon className={className} />;
    case 'unexplained':
      return <SoftCloudIcon className={className} />;
    case 'casual':
      return <CasualChatIcon className={className} />;
    case 'custom':
      return <QuillPenIcon className={className} />;
  }
}

/* ============================================================================
   CARE ACTION & UI ICONS (currentColor so Twilight mode uses crisp #F3EAD8)
   ============================================================================ */

export function HugArmsIcon({ className = 'h-5 w-5', ...props }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={`${base} ${className}`} aria-hidden="true" {...props}>
      <path
        d="M12 19.5C12 19.5 5 15.1 5 9.8C5 7.4 6.9 5.5 9.2 5.5C10.5 5.5 11.5 6.1 12 7.1C12.5 6.1 13.5 5.5 14.8 5.5C17.1 5.5 19 7.4 19 9.8C19 15.1 12 19.5 12 19.5Z"
        fill="currentColor"
        fillOpacity="0.16"
        stroke="currentColor"
        strokeWidth="1.85"
        strokeLinejoin="round"
      />
      <path d="M3.5 12.5C4.8 14.2 6.8 15 8.5 15" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" />
      <path d="M20.5 12.5C19.2 14.2 17.2 15 15.5 15" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" />
    </svg>
  );
}

export function BreatheWaveIcon({ className = 'h-5 w-5', ...props }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={`${base} ${className}`} aria-hidden="true" {...props}>
      <path
        d="M4 9.5H15.2C16.9 9.5 18.2 8.2 18.2 6.7C18.2 5.2 16.9 4 15.4 4C14.1 4 13.1 4.8 12.8 5.8"
        stroke="currentColor"
        strokeWidth="1.85"
        strokeLinecap="round"
      />
      <path
        d="M3.5 13.5H18.5C20 13.5 21 14.6 21 16C21 17.4 19.8 18.5 18.4 18.5C17.2 18.5 16.3 17.8 16 16.8"
        stroke="currentColor"
        strokeWidth="1.85"
        strokeLinecap="round"
      />
      <path d="M5 17.5H11.5" stroke="currentColor" strokeWidth="1.85" strokeLinecap="round" />
    </svg>
  );
}

export function LoveLetterIcon({ className = 'h-5 w-5', ...props }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={`${base} ${className}`} aria-hidden="true" {...props}>
      <rect
        x="3.5"
        y="5.5"
        width="17"
        height="13"
        rx="3"
        fill="currentColor"
        fillOpacity="0.14"
        stroke="currentColor"
        strokeWidth="1.85"
      />
      <path
        d="M4.5 7.5L12 13L19.5 7.5"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M12 15.3C12 15.3 9.7 13.9 9.7 12.4C9.7 11.7 10.2 11.2 10.9 11.2C11.4 11.2 11.8 11.5 12 11.9C12.2 11.5 12.6 11.2 13.1 11.2C13.8 11.2 14.3 11.7 14.3 12.4C14.3 13.9 12 15.3 12 15.3Z"
        fill="currentColor"
      />
    </svg>
  );
}

export function CompanionSwitchIcon({ className = 'h-5 w-5', ...props }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={`${base} ${className}`} aria-hidden="true" {...props}>
      <circle cx="9" cy="10" r="3.5" fill="currentColor" fillOpacity="0.16" stroke="currentColor" strokeWidth="1.8" />
      <circle cx="15.5" cy="14" r="3.5" fill="currentColor" fillOpacity="0.16" stroke="currentColor" strokeWidth="1.8" />
      <path d="M14.5 6.5H18.5M18.5 6.5L16.8 4.8M18.5 6.5L16.8 8.2" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M9.5 17.5H5.5M5.5 17.5L7.2 15.8M5.5 17.5L7.2 19.2" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function DaySunIcon({ className = 'h-4 w-4', ...props }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={`${base} ${className}`} aria-hidden="true" {...props}>
      <circle cx="12" cy="12" r="4.2" fill="currentColor" fillOpacity="0.22" stroke="currentColor" strokeWidth="1.85" />
      <path
        d="M12 3.2V5.2M12 18.8V20.8M3.2 12H5.2M18.8 12H20.8M5.8 5.8L7.2 7.2M16.8 16.8L18.2 18.2M18.2 5.8L16.8 7.2M7.2 16.8L5.8 18.2"
        stroke="currentColor"
        strokeWidth="1.85"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function NightMoonIcon({ className = 'h-4 w-4', ...props }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={`${base} ${className}`} aria-hidden="true" {...props}>
      <path
        d="M19.2 14.6A7.5 7.5 0 0 1 9.4 4.8a7.6 7.6 0 1 0 9.8 9.8Z"
        fill="currentColor"
        fillOpacity="0.22"
        stroke="currentColor"
        strokeWidth="1.85"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path d="M17.5 5.5V7.5M16.5 6.5H18.5" stroke="currentColor" strokeWidth="1.55" strokeLinecap="round" />
    </svg>
  );
}

export function MusicNoteIcon({ className = 'h-4 w-4', ...props }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={`${base} ${className}`} aria-hidden="true" {...props}>
      <path
        d="M9.5 17.5V7.2L19 5.2V15.5"
        stroke="currentColor"
        strokeWidth="1.85"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="7.2" cy="17.5" r="2.3" fill="currentColor" fillOpacity="0.2" stroke="currentColor" strokeWidth="1.85" />
      <circle cx="16.7" cy="15.5" r="2.3" fill="currentColor" fillOpacity="0.2" stroke="currentColor" strokeWidth="1.85" />
    </svg>
  );
}

export function RainDropIcon({ className = 'h-4 w-4', ...props }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={`${base} ${className}`} aria-hidden="true" {...props}>
      <path
        d="M12 4.2C12 4.2 6.5 10.6 6.5 14.3C6.5 17.3 9 19.8 12 19.8C15 19.8 17.5 17.3 17.5 14.3C17.5 10.6 12 4.2 12 4.2Z"
        fill="currentColor"
        fillOpacity="0.2"
        stroke="currentColor"
        strokeWidth="1.85"
        strokeLinejoin="round"
      />
      <path d="M9.8 14.8C9.9 16 10.8 16.9 12 17" stroke="currentColor" strokeWidth="1.55" strokeLinecap="round" />
    </svg>
  );
}

export function WindNightIcon({ className = 'h-4 w-4', ...props }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={`${base} ${className}`} aria-hidden="true" {...props}>
      <path d="M4 10H14.5C16.2 10 17.5 8.8 17.5 7.3C17.5 5.8 16.2 4.8 14.8 4.8" stroke="currentColor" strokeWidth="1.85" strokeLinecap="round" />
      <path d="M4 14.2H18C19.6 14.2 20.5 15.2 20.5 16.5C20.5 17.8 19.5 18.8 18.2 18.8" stroke="currentColor" strokeWidth="1.85" strokeLinecap="round" />
      <circle cx="8" cy="18" r="1.1" fill="currentColor" />
    </svg>
  );
}

export function VolumeOnIcon({ className = 'h-4 w-4', ...props }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={`${base} ${className}`} aria-hidden="true" {...props}>
      <path
        d="M5 9.5H8.5L13.2 5.8V18.2L8.5 14.5H5C4.4 14.5 4 14.1 4 13.5V10.5C4 9.9 4.4 9.5 5 9.5Z"
        fill="currentColor"
        fillOpacity="0.2"
        stroke="currentColor"
        strokeWidth="1.85"
        strokeLinejoin="round"
      />
      <path d="M16.2 9.2C17.2 10.2 17.2 13.8 16.2 14.8" stroke="currentColor" strokeWidth="1.85" strokeLinecap="round" />
      <path d="M18.8 7C20.6 9 20.6 15 18.8 17" stroke="currentColor" strokeWidth="1.85" strokeLinecap="round" />
    </svg>
  );
}

export function VolumeOffIcon({ className = 'h-4 w-4', ...props }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={`${base} ${className}`} aria-hidden="true" {...props}>
      <path
        d="M5 9.5H8.5L13.2 5.8V18.2L8.5 14.5H5C4.4 14.5 4 14.1 4 13.5V10.5C4 9.9 4.4 9.5 5 9.5Z"
        fill="currentColor"
        fillOpacity="0.14"
        stroke="currentColor"
        strokeWidth="1.85"
        strokeLinejoin="round"
      />
      <path d="M16.5 9.5L20.5 14.5M20.5 9.5L16.5 14.5" stroke="currentColor" strokeWidth="1.85" strokeLinecap="round" />
    </svg>
  );
}

export function YoutubePlayIcon({ className = 'h-4 w-4', ...props }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={`${base} ${className}`} aria-hidden="true" {...props}>
      <rect x="3" y="5.5" width="18" height="13" rx="4" fill="currentColor" fillOpacity="0.16" stroke="currentColor" strokeWidth="1.85" />
      <path d="M10.2 9.3L15.4 12L10.2 14.7V9.3Z" fill="currentColor" stroke="currentColor" strokeWidth="1.2" strokeLinejoin="round" />
    </svg>
  );
}

export function CloseXIcon({ className = 'h-4 w-4', ...props }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={`${base} ${className}`} aria-hidden="true" {...props}>
      <path d="M6.5 6.5L17.5 17.5M17.5 6.5L6.5 17.5" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" />
    </svg>
  );
}

export function ArrowBackIcon({ className = 'h-4 w-4', ...props }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={`${base} ${className}`} aria-hidden="true" {...props}>
      <path d="M19 12H6M6 12L11.5 6.5M6 12L11.5 17.5" stroke="currentColor" strokeWidth="1.95" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function HomeCozyIcon({ className = 'h-4 w-4', ...props }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={`${base} ${className}`} aria-hidden="true" {...props}>
      <path
        d="M4.5 11.2L12 5L19.5 11.2V18.5C19.5 19.3 18.8 20 18 20H6C5.2 20 4.5 19.3 4.5 18.5V11.2Z"
        fill="currentColor"
        fillOpacity="0.14"
        stroke="currentColor"
        strokeWidth="1.85"
        strokeLinejoin="round"
      />
      <path d="M9.8 20V14.8C9.8 14.1 10.3 13.6 11 13.6H13C13.7 13.6 14.2 14.1 14.2 14.8V20" stroke="currentColor" strokeWidth="1.75" />
    </svg>
  );
}

export function SendPaperPlaneIcon({ className = 'h-4 w-4', ...props }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={`${base} ${className}`} aria-hidden="true" {...props}>
      <path
        d="M20.2 4.6L10.6 14.2M20.2 4.6L14.2 20.2L10.6 14.2L4.2 10.6L20.2 4.6Z"
        stroke="currentColor"
        strokeWidth="1.95"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function ResetLoopIcon({ className = 'h-4 w-4', ...props }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={`${base} ${className}`} aria-hidden="true" {...props}>
      <path d="M5.5 11.5A6.8 6.8 0 1 1 7.6 16.5" stroke="currentColor" strokeWidth="1.95" strokeLinecap="round" />
      <path d="M5.2 6.8V11.6H10" stroke="currentColor" strokeWidth="1.95" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function CopyDocIcon({ className = 'h-4 w-4', ...props }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={`${base} ${className}`} aria-hidden="true" {...props}>
      <rect x="8.5" y="8.5" width="11" height="11" rx="2.5" fill="currentColor" fillOpacity="0.14" stroke="currentColor" strokeWidth="1.85" />
      <path d="M15.5 8.5V6.5C15.5 5.4 14.6 4.5 13.5 4.5H6.5C5.4 4.5 4.5 5.4 4.5 6.5V13.5C4.5 14.6 5.4 15.5 6.5 15.5H8.5" stroke="currentColor" strokeWidth="1.85" strokeLinecap="round" />
    </svg>
  );
}

export function DownloadCardIcon({ className = 'h-4 w-4', ...props }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={`${base} ${className}`} aria-hidden="true" {...props}>
      <path d="M12 4.5V14.8M12 14.8L8.2 11M12 14.8L15.8 11" stroke="currentColor" strokeWidth="1.95" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M5 17.5V18.5C5 19.3 5.7 20 6.5 20H17.5C18.3 20 19 19.3 19 18.5V17.5" stroke="currentColor" strokeWidth="1.95" strokeLinecap="round" />
    </svg>
  );
}

export function CheckMarkIcon({ className = 'h-4 w-4', ...props }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={`${base} ${className}`} aria-hidden="true" {...props}>
      <path d="M5.5 12.5L10 17L18.5 7.5" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function PhoneCareIcon({ className = 'h-4 w-4', ...props }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={`${base} ${className}`} aria-hidden="true" {...props}>
      <path
        d="M6.8 4.8L9.6 4.5C10.2 4.4 10.8 4.8 11 5.4L11.8 8.2C11.9 8.7 11.7 9.3 11.3 9.6L9.7 10.8C10.5 12.4 11.7 13.6 13.3 14.4L14.5 12.8C14.8 12.4 15.4 12.2 15.9 12.3L18.7 13.1C19.3 13.3 19.7 13.9 19.6 14.5L19.3 17.3C19.2 18.5 18.1 19.4 16.9 19.3C10.1 18.7 5.3 13.9 4.7 7.1C4.6 5.9 5.6 4.9 6.8 4.8Z"
        fill="currentColor"
        fillOpacity="0.16"
        stroke="currentColor"
        strokeWidth="1.85"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function PlayTriangleIcon({ className = 'h-4 w-4', ...props }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={`${base} ${className}`} aria-hidden="true" {...props}>
      <path d="M7.5 5.8L18.2 12L7.5 18.2V5.8Z" fill="currentColor" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
    </svg>
  );
}

export function PauseBarsIcon({ className = 'h-4 w-4', ...props }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={`${base} ${className}`} aria-hidden="true" {...props}>
      <rect x="6.5" y="5.5" width="4" height="13" rx="1.5" fill="currentColor" />
      <rect x="13.5" y="5.5" width="4" height="13" rx="1.5" fill="currentColor" />
    </svg>
  );
}

export function ChevronDownIcon({ className = 'h-4 w-4', ...props }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={`${base} ${className}`} aria-hidden="true" {...props}>
      <path d="M6.5 9.5L12 15L17.5 9.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function ChevronUpIcon({ className = 'h-4 w-4', ...props }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={`${base} ${className}`} aria-hidden="true" {...props}>
      <path d="M6.5 14.5L12 9L17.5 14.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function SparkleHeartIcon({ className = 'h-4 w-4', ...props }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={`${base} ${className}`} aria-hidden="true" {...props}>
      <path
        d="M12 19.2C12 19.2 5.5 15 5.5 10.2C5.5 8 7.2 6.3 9.3 6.3C10.5 6.3 11.5 6.9 12 7.8C12.5 6.9 13.5 6.3 14.7 6.3C16.8 6.3 18.5 8 18.5 10.2C18.5 15 12 19.2 12 19.2Z"
        fill="currentColor"
        fillOpacity="0.22"
        stroke="currentColor"
        strokeWidth="1.85"
        strokeLinejoin="round"
      />
      <path d="M18.8 4.2V6.6M17.6 5.4H20" stroke="currentColor" strokeWidth="1.55" strokeLinecap="round" />
    </svg>
  );
}

export function PaletteLightIcon({ className = 'h-4 w-4', ...props }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={`${base} ${className}`} aria-hidden="true" {...props}>
      <path
        d="M12 3.8C7.5 3.8 3.8 7.4 3.8 11.9C3.8 16.4 7.5 20.1 12 20.1C13.3 20.1 14.2 19.2 14.2 18.1C14.2 17.5 14 17 13.7 16.6C13.4 16.2 13.3 15.8 13.3 15.4C13.3 14.5 14 13.8 14.9 13.8H16.6C18.6 13.8 20.2 12.2 20.2 10.2C20.2 6.6 16.5 3.8 12 3.8Z"
        fill="currentColor"
        fillOpacity="0.16"
        stroke="currentColor"
        strokeWidth="1.85"
        strokeLinejoin="round"
      />
      <circle cx="8.2" cy="11.2" r="1.2" fill="currentColor" />
      <circle cx="10.8" cy="7.8" r="1.2" fill="currentColor" />
      <circle cx="14.8" cy="8.2" r="1.2" fill="currentColor" />
    </svg>
  );
}

export function GlassSurfaceIcon({ className = 'h-4 w-4', ...props }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={`${base} ${className}`} aria-hidden="true" {...props}>
      <rect x="4" y="4.5" width="16" height="15" rx="4" fill="currentColor" fillOpacity="0.16" stroke="currentColor" strokeWidth="1.8" />
      <path d="M8 8.5L11.5 12M11 7.5L15.5 12" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" opacity="0.8" />
    </svg>
  );
}

export function PaperSheetIcon({ className = 'h-4 w-4', ...props }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={`${base} ${className}`} aria-hidden="true" {...props}>
      <rect x="5" y="3.8" width="14" height="16.4" rx="2.8" fill="currentColor" fillOpacity="0.14" stroke="currentColor" strokeWidth="1.8" />
      <path d="M8.5 9H15.5M8.5 12.5H15.5M8.5 16H12.5" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" />
    </svg>
  );
}

export function MinimalGridIcon({ className = 'h-4 w-4', ...props }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={`${base} ${className}`} aria-hidden="true" {...props}>
      <rect x="4.5" y="4.5" width="15" height="15" rx="2.5" stroke="currentColor" strokeWidth="1.8" />
      <path d="M12 4.5V19.5M4.5 12H19.5" stroke="currentColor" strokeWidth="1.5" opacity="0.7" />
    </svg>
  );
}

export function SparkleActionIcon({ className = 'h-4 w-4', ...props }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={`${base} ${className}`} aria-hidden="true" {...props}>
      <path
        d="M12 4C12.8 8.2 14.8 10.2 19 11C14.8 11.8 12.8 13.8 12 18C11.2 13.8 9.2 11.8 5 11C9.2 10.2 11.2 8.2 12 4Z"
        fill="currentColor"
        fillOpacity="0.2"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
      <path d="M18.2 15.8V19M16.6 17.4H19.8" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  );
}

export function PawWalkIcon({ className = 'h-4 w-4', ...props }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={`${base} ${className}`} aria-hidden="true" {...props}>
      <ellipse cx="12" cy="15.2" rx="4.2" ry="3.2" fill="currentColor" fillOpacity="0.2" stroke="currentColor" strokeWidth="1.8" />
      <circle cx="7.4" cy="10.8" r="1.45" fill="currentColor" />
      <circle cx="10.5" cy="8.2" r="1.45" fill="currentColor" />
      <circle cx="13.9" cy="8.2" r="1.45" fill="currentColor" />
      <circle cx="16.8" cy="10.8" r="1.45" fill="currentColor" />
    </svg>
  );
}

export function SearchLensIcon({ className = 'h-4 w-4', ...props }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={`${base} ${className}`} aria-hidden="true" {...props}>
      <circle cx="10.8" cy="10.8" r="6.2" fill="currentColor" fillOpacity="0.12" stroke="currentColor" strokeWidth="1.9" />
      <path d="M15.6 15.6L20 20" stroke="currentColor" strokeWidth="2.05" strokeLinecap="round" />
    </svg>
  );
}

export function SkipNextIcon({ className = 'h-4 w-4', ...props }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={`${base} ${className}`} aria-hidden="true" {...props}>
      <path d="M6 6.2L14.8 12L6 17.8V6.2Z" fill="currentColor" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
      <path d="M17.8 6.5V17.5" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" />
    </svg>
  );
}

export function VideoFrameIcon({ className = 'h-4 w-4', ...props }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={`${base} ${className}`} aria-hidden="true" {...props}>
      <rect x="3.5" y="5.5" width="17" height="13" rx="3" fill="currentColor" fillOpacity="0.14" stroke="currentColor" strokeWidth="1.85" />
      <rect x="11.5" y="11" width="6.2" height="4.5" rx="1.2" fill="currentColor" />
    </svg>
  );
}

export function VideoHideIcon({ className = 'h-4 w-4', ...props }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={`${base} ${className}`} aria-hidden="true" {...props}>
      <rect x="3.5" y="5.5" width="17" height="13" rx="3" stroke="currentColor" strokeWidth="1.8" strokeOpacity="0.65" />
      <path d="M4.5 19.5L19.5 4.5" stroke="currentColor" strokeWidth="1.95" strokeLinecap="round" />
    </svg>
  );
}

export function ExternalLinkIcon({ className = 'h-4 w-4', ...props }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={`${base} ${className}`} aria-hidden="true" {...props}>
      <path d="M14 5H19V10" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M10.5 13.5L19 5" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" />
      <path d="M18 13.5V17.5C18 18.6 17.1 19.5 16 19.5H6.5C5.4 19.5 4.5 18.6 4.5 17.5V8C4.5 6.9 5.4 6 6.5 6H10.5" stroke="currentColor" strokeWidth="1.85" strokeLinecap="round" />
    </svg>
  );
}

export function SpinnerRingIcon({ className = 'h-4 w-4', ...props }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={`${base} animate-spin ${className}`} aria-hidden="true" {...props}>
      <circle cx="12" cy="12" r="8.5" stroke="currentColor" strokeOpacity="0.22" strokeWidth="2.4" />
      <path d="M20.5 12A8.5 8.5 0 0 0 12 3.5" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" />
    </svg>
  );
}

export function UserProfileIcon({ className = 'h-4 w-4', ...props }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={`${base} ${className}`} aria-hidden="true" {...props}>
      <circle cx="12" cy="8.5" r="3.7" fill="currentColor" fillOpacity="0.16" stroke="currentColor" strokeWidth="1.85" />
      <path
        d="M5.2 19.2C6.4 16 9 14.5 12 14.5C15 14.5 17.6 16 18.8 19.2"
        stroke="currentColor"
        strokeWidth="1.85"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function FemaleStyleIcon({ className = 'h-7 w-7', ...props }: IconProps) {
  return (
    <svg viewBox="0 0 32 32" fill="none" className={`${base} ${className}`} aria-hidden="true" {...props}>
      <circle cx="16" cy="16" r="13.5" fill="currentColor" fillOpacity="0.1" stroke="currentColor" strokeWidth="1.6" />
      <path
        d="M10.2 17.2C10.2 11.8 12.6 8.8 16 8.8C19.4 8.8 21.8 11.8 21.8 17.2C21.8 19.2 21.2 21 20.4 22.2"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
      />
      <path
        d="M11.6 22.2C10.8 21 10.2 19.2 10.2 17.2"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
      />
      <circle cx="16" cy="15.2" r="4.2" fill="currentColor" fillOpacity="0.14" stroke="currentColor" strokeWidth="1.7" />
      <path d="M10.8 24.4C12 22.1 13.8 21 16 21C18.2 21 20 22.1 21.2 24.4" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" />
    </svg>
  );
}

export function MaleStyleIcon({ className = 'h-7 w-7', ...props }: IconProps) {
  return (
    <svg viewBox="0 0 32 32" fill="none" className={`${base} ${className}`} aria-hidden="true" {...props}>
      <circle cx="16" cy="16" r="13.5" fill="currentColor" fillOpacity="0.1" stroke="currentColor" strokeWidth="1.6" />
      <path
        d="M11.6 13.5C12.1 10.6 13.9 9.2 16.4 9.2C18.8 9.2 20.3 10.6 20.6 13.2"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
      <circle cx="16" cy="14.8" r="4.2" fill="currentColor" fillOpacity="0.14" stroke="currentColor" strokeWidth="1.7" />
      <path d="M10.2 24.4C11.5 21.8 13.6 20.6 16 20.6C18.4 20.6 20.5 21.8 21.8 24.4" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  );
}

export function NeutralStyleIcon({ className = 'h-7 w-7', ...props }: IconProps) {
  return (
    <svg viewBox="0 0 32 32" fill="none" className={`${base} ${className}`} aria-hidden="true" {...props}>
      <circle cx="16" cy="16" r="13.5" fill="currentColor" fillOpacity="0.1" stroke="currentColor" strokeWidth="1.6" />
      <path
        d="M16 8.5L17.9 13.1L22.8 13.6L19.1 16.8L20.2 21.6L16 19.1L11.8 21.6L12.9 16.8L9.2 13.6L14.1 13.1L16 8.5Z"
        fill="currentColor"
        fillOpacity="0.18"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function GoogleGIcon({ className = 'h-4 w-4', ...props }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={`${base} ${className}`} aria-hidden="true" {...props}>
      <path
        d="M21.8 12.23c0-.72-.06-1.41-.19-2.08H12v3.94h5.5a4.7 4.7 0 0 1-2.04 3.09v2.57h3.3c1.93-1.78 3.04-4.4 3.04-7.52Z"
        fill="#4285F4"
      />
      <path
        d="M12 22c2.75 0 5.06-.91 6.75-2.47l-3.3-2.57c-.91.61-2.08.97-3.45.97-2.66 0-4.91-1.79-5.72-4.2H2.87v2.65A10.19 10.19 0 0 0 12 22Z"
        fill="#34A853"
      />
      <path
        d="M6.28 13.73a6.12 6.12 0 0 1 0-3.46V7.62H2.87a10.2 10.2 0 0 0 0 8.76l3.41-2.65Z"
        fill="#FBBC05"
      />
      <path
        d="M12 6.07c1.5 0 2.84.51 3.9 1.53l2.92-2.92C17.05 3.03 14.74 2 12 2A10.19 10.19 0 0 0 2.87 7.62l3.41 2.65C7.09 7.86 9.34 6.07 12 6.07Z"
        fill="#EA4335"
      />
    </svg>
  );
}

export function MemoryBookIcon({ className = 'h-4 w-4', ...props }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={`${base} ${className}`} aria-hidden="true" {...props}>
      <path
        d="M5.5 4.8H16.8C18 4.8 19 5.8 19 7V18.6C19 19.3 18.4 19.8 17.7 19.8H7.2C5.9 19.8 5 18.8 5 17.6V5.3C5 5 5.2 4.8 5.5 4.8Z"
        fill="currentColor"
        fillOpacity="0.14"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
      <path d="M8.5 4.8V19.6" stroke="currentColor" strokeWidth="1.65" />
      <path
        d="M13.8 13.6C13.8 13.6 11.4 12.1 11.4 10.4C11.4 9.6 12 9 12.7 9C13.2 9 13.6 9.3 13.8 9.8C14 9.3 14.4 9 14.9 9C15.6 9 16.2 9.6 16.2 10.4C16.2 12.1 13.8 13.6 13.8 13.6Z"
        fill="currentColor"
      />
    </svg>
  );
}

export function CloudSyncIcon({ className = 'h-4 w-4', ...props }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={`${base} ${className}`} aria-hidden="true" {...props}>
      <path
        d="M7.6 18.2H17.2C19.3 18.2 21 16.6 21 14.5C21 12.6 19.6 11.1 17.7 10.9C17.1 8.1 14.7 6 11.8 6C8.6 6 6 8.5 5.9 11.7C4.2 12 3 13.4 3 15.1C3 16.8 4.5 18.2 7.6 18.2Z"
        fill="currentColor"
        fillOpacity="0.14"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinejoin="round"
      />
      <path d="M9.6 13.4L11.4 15.2L15 11.5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function LogOutIcon({ className = 'h-4 w-4', ...props }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={`${base} ${className}`} aria-hidden="true" {...props}>
      <path
        d="M14.5 7V5.8C14.5 4.8 13.7 4 12.7 4H6.8C5.8 4 5 4.8 5 5.8V18.2C5 19.2 5.8 20 6.8 20H12.7C13.7 20 14.5 19.2 14.5 18.2V17"
        stroke="currentColor"
        strokeWidth="1.85"
        strokeLinecap="round"
      />
      <path d="M10.5 12H19.5M19.5 12L16.5 9M19.5 12L16.5 15" stroke="currentColor" strokeWidth="1.85" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function TrashBinIcon({ className = 'h-4 w-4', ...props }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={`${base} ${className}`} aria-hidden="true" {...props}>
      <path d="M4.8 7H19.2" stroke="currentColor" strokeWidth="1.85" strokeLinecap="round" />
      <path d="M9.5 4.5H14.5" stroke="currentColor" strokeWidth="1.85" strokeLinecap="round" />
      <path
        d="M7 7L7.9 18.3C8 19.3 8.8 20 9.8 20H14.2C15.2 20 16 19.3 16.1 18.3L17 7"
        fill="currentColor"
        fillOpacity="0.1"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
      <path d="M10.2 10.8V16.2M13.8 10.8V16.2" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" />
    </svg>
  );
}

export function PlusAddIcon({ className = 'h-4 w-4', ...props }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={`${base} ${className}`} aria-hidden="true" {...props}>
      <path d="M12 5.5V18.5M5.5 12H18.5" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" />
    </svg>
  );
}

export function AdminCareIcon({ className = 'h-4 w-4', ...props }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={`${base} ${className}`} aria-hidden="true" {...props}>
      <path
        d="M12 3.2L19 6.2V11.8C19 16.3 15.9 19.6 12 20.9C8.1 19.6 5 16.3 5 11.8V6.2L12 3.2Z"
        fill="currentColor"
        fillOpacity="0.12"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
      <path
        d="M12 15.2C12 15.2 8.7 13.1 8.7 10.7C8.7 9.5 9.6 8.7 10.6 8.7C11.3 8.7 11.8 9.1 12 9.6C12.2 9.1 12.7 8.7 13.4 8.7C14.4 8.7 15.3 9.5 15.3 10.7C15.3 13.1 12 15.2 12 15.2Z"
        fill="currentColor"
      />
    </svg>
  );
}

export function MicVoiceIcon({ className = 'h-4 w-4', ...props }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={`${base} ${className}`} aria-hidden="true" {...props}>
      <rect
        x="8.6"
        y="3.5"
        width="6.8"
        height="11.2"
        rx="3.4"
        fill="currentColor"
        fillOpacity="0.14"
        stroke="currentColor"
        strokeWidth="1.85"
      />
      <path
        d="M5.6 11.5C5.6 15.1 8.5 17.8 12 17.8C15.5 17.8 18.4 15.1 18.4 11.5"
        stroke="currentColor"
        strokeWidth="1.85"
        strokeLinecap="round"
      />
      <path d="M12 17.8V20.8M9.2 20.8H14.8" stroke="currentColor" strokeWidth="1.85" strokeLinecap="round" />
    </svg>
  );
}

export function SleepTimerIcon({ className = 'h-4 w-4', ...props }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={`${base} ${className}`} aria-hidden="true" {...props}>
      <path
        d="M18.6 14.3A7.5 7.5 0 0 1 9.7 5.4A7.6 7.6 0 1 0 18.6 14.3Z"
        fill="currentColor"
        fillOpacity="0.14"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
      <path d="M15.2 5.4H18.4L15.4 8.6H18.6" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function CalendarMoodIcon({ className = 'h-4 w-4', ...props }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={`${base} ${className}`} aria-hidden="true" {...props}>
      <rect
        x="3.8"
        y="5.5"
        width="16.4"
        height="14.7"
        rx="3.2"
        fill="currentColor"
        fillOpacity="0.12"
        stroke="currentColor"
        strokeWidth="1.8"
      />
      <path d="M8 3.6V6.8M16 3.6V6.8M4 10H20" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" />
      <circle cx="9.2" cy="14.2" r="1.4" fill="currentColor" />
      <circle cx="14.8" cy="14.2" r="1.4" fill="currentColor" fillOpacity="0.65" />
    </svg>
  );
}

export function ChevronLeftIcon({ className = 'h-4 w-4', ...props }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={`${base} ${className}`} aria-hidden="true" {...props}>
      <path d="M14.8 6.5L9.2 12L14.8 17.5" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function ChevronRightIcon({ className = 'h-4 w-4', ...props }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={`${base} ${className}`} aria-hidden="true" {...props}>
      <path d="M9.2 6.5L14.8 12L9.2 17.5" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function ChatBubbleDockIcon({ className = 'h-5 w-5', ...props }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={`${base} ${className}`} aria-hidden="true" {...props}>
      <path
        d="M5.2 6.8C5.2 5.25 6.45 4 8 4H16C17.55 4 18.8 5.25 18.8 6.8V13.4C18.8 14.95 17.55 16.2 16 16.2H11.1L7.3 19.3C6.85 19.65 6.2 19.33 6.2 18.76V16.05C5.58 15.55 5.2 14.78 5.2 13.9V6.8Z"
        stroke="currentColor"
        strokeWidth="1.85"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M9 9.5H15M9 12.6H12.8"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function MoodDotIcon({
  mood,
  className = 'h-6 w-6',
}: {
  mood: 'calm' | 'happy' | 'tired' | 'sad' | 'anxious';
  className?: string;
}) {
  if (mood === 'calm') {
    return (
      <svg viewBox="0 0 28 28" fill="none" className={`${base} ${className}`} aria-hidden="true">
        <circle cx="14" cy="14" r="11.5" fill="#9BC9B3" fillOpacity="0.28" stroke="#5E9E82" strokeWidth="1.7" />
        <path d="M9.2 12.6C10.1 11.7 11.4 11.7 12.3 12.6" stroke="#3D7059" strokeWidth="1.65" strokeLinecap="round" />
        <path d="M15.7 12.6C16.6 11.7 17.9 11.7 18.8 12.6" stroke="#3D7059" strokeWidth="1.65" strokeLinecap="round" />
        <path d="M10.8 17.2C12.2 18.3 15.8 18.3 17.2 17.2" stroke="#3D7059" strokeWidth="1.65" strokeLinecap="round" />
      </svg>
    );
  }
  if (mood === 'happy') {
    return (
      <svg viewBox="0 0 28 28" fill="none" className={`${base} ${className}`} aria-hidden="true">
        <circle cx="14" cy="14" r="11.5" fill="#F2C679" fillOpacity="0.34" stroke="#D1953B" strokeWidth="1.7" />
        <circle cx="10.4" cy="12" r="1.35" fill="#8C5B16" />
        <circle cx="17.6" cy="12" r="1.35" fill="#8C5B16" />
        <path d="M9.8 16C11.2 18.4 16.8 18.4 18.2 16" stroke="#8C5B16" strokeWidth="1.75" strokeLinecap="round" />
      </svg>
    );
  }
  if (mood === 'tired') {
    return (
      <svg viewBox="0 0 28 28" fill="none" className={`${base} ${className}`} aria-hidden="true">
        <circle cx="14" cy="14" r="11.5" fill="#C7B6D9" fillOpacity="0.34" stroke="#8A72A6" strokeWidth="1.7" />
        <path d="M8.8 12.8H12.2M15.8 12.8H19.2" stroke="#5E4878" strokeWidth="1.7" strokeLinecap="round" />
        <path d="M11.2 17.4H16.8" stroke="#5E4878" strokeWidth="1.65" strokeLinecap="round" />
      </svg>
    );
  }
  if (mood === 'sad') {
    return (
      <svg viewBox="0 0 28 28" fill="none" className={`${base} ${className}`} aria-hidden="true">
        <circle cx="14" cy="14" r="11.5" fill="#9BBCE0" fillOpacity="0.32" stroke="#5D87B8" strokeWidth="1.7" />
        <circle cx="10.4" cy="12.2" r="1.3" fill="#3B5D85" />
        <circle cx="17.6" cy="12.2" r="1.3" fill="#3B5D85" />
        <path d="M10.4 18.2C11.8 16.5 16.2 16.5 17.6 18.2" stroke="#3B5D85" strokeWidth="1.65" strokeLinecap="round" />
        <path d="M18.6 14.4C18.6 14.4 19.8 15.8 19.8 16.5C19.8 17.1 19.3 17.6 18.6 17.6C18 17.6 17.5 17.1 17.5 16.5C17.5 15.8 18.6 14.4 18.6 14.4Z" fill="#5D87B8" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 28 28" fill="none" className={`${base} ${className}`} aria-hidden="true">
      <circle cx="14" cy="14" r="11.5" fill="#E8A99D" fillOpacity="0.34" stroke="#C46B5C" strokeWidth="1.7" />
      <circle cx="10.4" cy="12.2" r="1.3" fill="#8A3E32" />
      <circle cx="17.6" cy="12.2" r="1.3" fill="#8A3E32" />
      <path d="M9.6 17.4C10.8 16.3 12 18.1 13.2 17C14.4 15.9 15.6 17.7 16.8 16.6C17.4 16.1 18 16.3 18.5 16.8" stroke="#8A3E32" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  );
}


/* ============================================================================
   MINI CHARACTER STAMP PORTRAITS (Matching Figma Storybook Characters 100%)
   ============================================================================ */

export function CharacterAvatarIcon({
  characterId,
  className = 'h-9 w-9',
}: {
  characterId: CharacterId;
  className?: string;
}) {
  if (characterId === 'bird') {
    return (
      <svg viewBox="0 0 40 40" fill="none" className={`${base} ${className}`} aria-hidden="true">
        {/* Sage tuft */}
        <path d="M18.5 10.5C17.2 6.8 20.5 5.8 21.2 9.4C22.4 7.2 24.5 8.5 22.5 11Z" fill="#B7CCB2" stroke="#5A4A3E" strokeWidth="1.4" strokeLinejoin="round" />
        {/* Wings */}
        <ellipse cx="9.2" cy="24" rx="3.4" ry="5.2" transform="rotate(16 9.2 24)" fill="#CAD9C5" stroke="#5A4A3E" strokeWidth="1.4" />
        <ellipse cx="30.8" cy="24" rx="3.4" ry="5.2" transform="rotate(-16 30.8 24)" fill="#CAD9C5" stroke="#5A4A3E" strokeWidth="1.4" />
        {/* Round cream body */}
        <circle cx="20" cy="22.5" r="11.5" fill="#FBF4E4" stroke="#5A4A3E" strokeWidth="1.6" />
        {/* Sage cap */}
        <path d="M10.5 17.5C12.2 12.6 16 11 20 11C24 11 27.8 12.6 29.5 17.5C27 16 24.5 15.8 20 16.5C15.5 15.8 13 16 10.5 17.5Z" fill="#B7CCB2" stroke="#5A4A3E" strokeWidth="1.4" strokeLinejoin="round" />
        {/* Glossy eyes */}
        <circle cx="15.5" cy="21" r="1.7" fill="#3E3128" />
        <circle cx="15" cy="20.4" r="0.6" fill="#FFFFFF" />
        <circle cx="24.5" cy="21" r="1.7" fill="#3E3128" />
        <circle cx="24" cy="20.4" r="0.6" fill="#FFFFFF" />
        <ellipse cx="12.6" cy="23.8" rx="2.2" ry="1.3" fill="#F29E91" opacity="0.62" />
        <ellipse cx="27.4" cy="23.8" rx="2.2" ry="1.3" fill="#F29E91" opacity="0.62" />
        {/* Warm yellow beak */}
        <path d="M18 23L20 26L22 23Z" fill="#E9A85B" stroke="#5A4A3E" strokeWidth="1.2" strokeLinejoin="round" />
      </svg>
    );
  }

  if (characterId === 'hamster') {
    return (
      <svg viewBox="0 0 40 40" fill="none" className={`${base} ${className}`} aria-hidden="true">
        <circle cx="11.5" cy="12" r="4.2" fill="#EBC9A2" stroke="#5A4A3E" strokeWidth="1.5" />
        <circle cx="11.5" cy="12.2" r="2.1" fill="#F1C1B3" />
        <circle cx="28.5" cy="12" r="4.2" fill="#EBC9A2" stroke="#5A4A3E" strokeWidth="1.5" />
        <circle cx="28.5" cy="12.2" r="2.1" fill="#F1C1B3" />
        <ellipse cx="20" cy="22.5" rx="13" ry="11.5" fill="#EBC9A2" stroke="#5A4A3E" strokeWidth="1.6" />
        <ellipse cx="20" cy="25.5" rx="9" ry="7.4" fill="#FFF9EE" />
        <circle cx="15" cy="20" r="1.7" fill="#3E3128" />
        <circle cx="14.5" cy="19.4" r="0.6" fill="#FFFFFF" />
        <circle cx="25" cy="20" r="1.7" fill="#3E3128" />
        <circle cx="24.5" cy="19.4" r="0.6" fill="#FFFFFF" />
        <ellipse cx="11.6" cy="23.5" rx="2.6" ry="1.6" fill="#F2A499" opacity="0.62" />
        <ellipse cx="28.4" cy="23.5" rx="2.6" ry="1.6" fill="#F2A499" opacity="0.62" />
        {/* Tiny sunflower seed */}
        <ellipse cx="20" cy="29.8" rx="2.4" ry="3.4" fill="#66574C" stroke="#5A4A3E" strokeWidth="1.1" />
        <path d="M20 27V32.5" stroke="#FAF5EA" strokeWidth="1" />
      </svg>
    );
  }

  if (characterId === 'dog') {
    return (
      <svg viewBox="0 0 40 40" fill="none" className={`${base} ${className}`} aria-hidden="true">
        <ellipse cx="9.2" cy="20.5" rx="4" ry="7.6" transform="rotate(14 9.2 20.5)" fill="#C99B72" stroke="#5A4A3E" strokeWidth="1.5" />
        <ellipse cx="30.8" cy="20.5" rx="4" ry="7.6" transform="rotate(-14 30.8 20.5)" fill="#C99B72" stroke="#5A4A3E" strokeWidth="1.5" />
        <ellipse cx="20" cy="20.5" rx="11.5" ry="10.5" fill="#F9ECDA" stroke="#5A4A3E" strokeWidth="1.6" />
        {/* Light-brown eye patch */}
        <ellipse cx="15.2" cy="19.2" rx="4.2" ry="3.8" fill="#E6C5A1" />
        <circle cx="15.5" cy="19.2" r="1.65" fill="#3E3128" />
        <circle cx="15" cy="18.6" r="0.55" fill="#FFFFFF" />
        <circle cx="24.5" cy="19.2" r="1.65" fill="#3E3128" />
        <circle cx="24" cy="18.6" r="0.55" fill="#FFFFFF" />
        <ellipse cx="20" cy="22" rx="2" ry="1.4" fill="#4E3B31" />
        <path d="M18.6 24.4C18.6 26.6 21.4 26.6 21.4 24.4Z" fill="#F19B97" />
        {/* Sage scarf */}
        <path d="M12.5 29.5C16.2 31.8 23.8 31.8 27.5 29.5" stroke="#7E9C82" strokeWidth="3.6" strokeLinecap="round" />
      </svg>
    );
  }

  // Default: cloud (น้องเมฆ)
  return (
    <svg viewBox="0 0 40 40" fill="none" className={`${base} ${className}`} aria-hidden="true">
      <path
        d="M11 27C7.6 26.6 5.8 23.8 6.2 20.6C6.6 17.8 8.8 15.8 11.4 15.4C12.2 11 15.8 8.2 20 8.2C24.2 8.2 27.8 11 28.6 15.4C31.2 15.8 33.4 17.8 33.8 20.6C34.2 23.8 32.4 26.6 29 27C26.8 28.6 23.6 29.4 20 29.4C16.4 29.4 13.2 28.6 11 27Z"
        fill="#FFFDF8"
        stroke="#5A4A3E"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
      <path d="M11.5 28.4C15.8 30.8 24.2 30.8 28.5 28.4" stroke="#D88A6B" strokeWidth="3.6" strokeLinecap="round" />
      <circle cx="15.5" cy="20.4" r="1.65" fill="#3E3128" />
      <circle cx="15" cy="19.8" r="0.55" fill="#FFFFFF" />
      <circle cx="24.5" cy="20.4" r="1.65" fill="#3E3128" />
      <circle cx="24" cy="19.8" r="0.55" fill="#FFFFFF" />
      <ellipse cx="12.5" cy="23.2" rx="2.2" ry="1.3" fill="#F2A396" opacity="0.62" />
      <ellipse cx="27.5" cy="23.2" rx="2.2" ry="1.3" fill="#F2A396" opacity="0.62" />
    </svg>
  );
}

/* ============================================================================
   HANDMADE WASHI TAPE STRIP (4 Figma Pastel Tones: sky, sage, butter, blush)
   ============================================================================ */
export type WashiTone = 'sky' | 'sage' | 'butter' | 'blush';

export function WashiTapeStrip({
  tone = 'sky',
  className = 'h-6 w-28',
}: {
  tone?: WashiTone;
  className?: string;
}) {
  const palette =
    tone === 'sage'
      ? { fill: '#DFE9DA', stripe: '#BDD0B4', stroke: '#B3C6AA' }
      : tone === 'butter'
        ? { fill: '#F7E9C4', stripe: '#E4CF99', stroke: '#D9C28A' }
        : tone === 'blush'
          ? { fill: '#F6DFD5', stripe: '#E3BCAE', stroke: '#D7AFA0' }
          : { fill: '#DDE9F0', stripe: '#BCCFD9', stroke: '#AEC3CF' };

  return (
    <svg
      viewBox="0 0 112 22"
      fill="none"
      className={`pointer-events-none shrink-0 opacity-92 dark:opacity-65 ${className}`}
      aria-hidden="true"
    >
      <path
        d="M3 2L108 1.5L110 6L107.5 11L110.5 16L108 20.5L3 20L1.5 15.5L4 11L1.5 6.5L3 2Z"
        fill={palette.fill}
        stroke={palette.stroke}
        strokeWidth="0.95"
      />
      <path
        d="M16 2L10 20M32 2L26 20M48 2L42 20M64 2L58 20M80 2L74 20M96 2L90 20"
        stroke={palette.stripe}
        strokeWidth="2.2"
        opacity="0.58"
      />
    </svg>
  );
}
