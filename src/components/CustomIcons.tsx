import type { SVGProps } from 'react';
import type { CharacterId, TopicId } from '../types';

type IconProps = SVGProps<SVGSVGElement>;

const base = 'shrink-0';

/* ============================================================================
   TOPIC ICONS (Warm pastel hand-crafted rounded SVG icons — zero emoji)
   ============================================================================ */

export function BatteryLowIcon({ className = 'h-6 w-6', ...props }: IconProps) {
  return (
    <svg viewBox="0 0 28 28" fill="none" className={`${base} ${className}`} aria-hidden="true" {...props}>
      <rect x="3.5" y="8" width="18.5" height="12" rx="3.5" fill="#FBE5D8" stroke="#C97A5D" strokeWidth="1.8" />
      <path d="M23.5 11.8V16.2" stroke="#C97A5D" strokeWidth="2.2" strokeLinecap="round" />
      <rect x="6.5" y="11" width="4.5" height="6" rx="1.5" fill="#D98A6C" />
      <path d="M14.5 14H18.5" stroke="#C97A5D" strokeWidth="1.6" strokeLinecap="round" strokeDasharray="2 2" />
    </svg>
  );
}

export function BrokenHeartIcon({ className = 'h-6 w-6', ...props }: IconProps) {
  return (
    <svg viewBox="0 0 28 28" fill="none" className={`${base} ${className}`} aria-hidden="true" {...props}>
      <path
        d="M14 23.2C14 23.2 5 17.6 5 11.2C5 8.1 7.4 5.8 10.3 5.8C12 5.8 13.4 6.6 14 7.9C14.6 6.6 16 5.8 17.7 5.8C20.6 5.8 23 8.1 23 11.2C23 17.6 14 23.2 14 23.2Z"
        fill="#FADCD9"
        stroke="#C97270"
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
      <path
        d="M14 8.2L12.4 12.2L15.4 14.4L13.5 18.8"
        stroke="#C97270"
        strokeWidth="1.7"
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
        fill="#E8E1FA"
        stroke="#7F6DB3"
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
      <path d="M10 20.5L9.2 22.8" stroke="#7F6DB3" strokeWidth="1.8" strokeLinecap="round" />
      <path d="M14.5 20.5L13.7 23.2" stroke="#7F6DB3" strokeWidth="1.8" strokeLinecap="round" />
      <path d="M19 20.5L18.2 22.8" stroke="#7F6DB3" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  );
}

export function SwirlMindIcon({ className = 'h-6 w-6', ...props }: IconProps) {
  return (
    <svg viewBox="0 0 28 28" fill="none" className={`${base} ${className}`} aria-hidden="true" {...props}>
      <circle cx="14" cy="14" r="9.5" fill="#EFE9FA" stroke="#8C77C2" strokeWidth="1.6" strokeOpacity="0.45" />
      <path
        d="M14.2 14.2C14.2 13.1 15.1 12.2 16.2 12.2C17.8 12.2 18.8 13.6 18.8 15.2C18.8 17.6 16.8 19.4 14.2 19.4C11 19.4 8.6 16.9 8.6 13.7C8.6 9.8 11.7 7 15.6 7C19.5 7 22 9.8 22 13.4"
        stroke="#7E69B5"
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
        fill="#FDF0E6"
        stroke="#B57B66"
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
      <circle cx="11.5" cy="15.2" r="1" fill="#B57B66" />
      <circle cx="16.5" cy="15.2" r="1" fill="#B57B66" />
      <path d="M12.8 17.2C13.5 17.8 14.5 17.8 15.2 17.2" stroke="#B57B66" strokeWidth="1.4" strokeLinecap="round" />
    </svg>
  );
}

export function QuillPenIcon({ className = 'h-6 w-6', ...props }: IconProps) {
  return (
    <svg viewBox="0 0 28 28" fill="none" className={`${base} ${className}`} aria-hidden="true" {...props}>
      <path
        d="M21.5 6.5C16.2 6.8 11.4 10.6 9.3 15.8L7.5 20.5L12.2 18.7C17.4 16.6 21.2 11.8 21.5 6.5Z"
        fill="#FCE9DA"
        stroke="#BC7356"
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
      <path d="M7.5 20.5L15.2 12.8" stroke="#BC7356" strokeWidth="1.6" strokeLinecap="round" />
      <path d="M6.5 22.5H20.5" stroke="#D5A68E" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  );
}

export function TopicIcon({ topicId, className = 'h-7 w-7' }: { topicId: TopicId; className?: string }) {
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
    case 'custom':
      return <QuillPenIcon className={className} />;
  }
}

/* ============================================================================
   CARE ACTION ICONS
   ============================================================================ */

export function HugArmsIcon({ className = 'h-5 w-5', ...props }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={`${base} ${className}`} aria-hidden="true" {...props}>
      <path
        d="M12 19.5C12 19.5 5 15.1 5 9.8C5 7.4 6.9 5.5 9.2 5.5C10.5 5.5 11.5 6.1 12 7.1C12.5 6.1 13.5 5.5 14.8 5.5C17.1 5.5 19 7.4 19 9.8C19 15.1 12 19.5 12 19.5Z"
        fill="currentColor"
        fillOpacity="0.18"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
      <path d="M3.5 12.5C4.8 14.2 6.8 15 8.5 15" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
      <path d="M20.5 12.5C19.2 14.2 17.2 15 15.5 15" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
    </svg>
  );
}

export function BreatheWaveIcon({ className = 'h-5 w-5', ...props }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={`${base} ${className}`} aria-hidden="true" {...props}>
      <path
        d="M4 9.5H15.2C16.9 9.5 18.2 8.2 18.2 6.7C18.2 5.2 16.9 4 15.4 4C14.1 4 13.1 4.8 12.8 5.8"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
      <path
        d="M3.5 13.5H18.5C20 13.5 21 14.6 21 16C21 17.4 19.8 18.5 18.4 18.5C17.2 18.5 16.3 17.8 16 16.8"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
      <path d="M5 17.5H11.5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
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
        strokeWidth="1.8"
      />
      <path
        d="M4.5 7.5L12 13L19.5 7.5"
        stroke="currentColor"
        strokeWidth="1.7"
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
      <circle cx="9" cy="10" r="3.5" fill="currentColor" fillOpacity="0.16" stroke="currentColor" strokeWidth="1.7" />
      <circle cx="15.5" cy="14" r="3.5" fill="currentColor" fillOpacity="0.16" stroke="currentColor" strokeWidth="1.7" />
      <path d="M14.5 6.5H18.5M18.5 6.5L16.8 4.8M18.5 6.5L16.8 8.2" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M9.5 17.5H5.5M5.5 17.5L7.2 15.8M5.5 17.5L7.2 19.2" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

/* ============================================================================
   UI & CONTROL ICONS (All custom SVG, cohesive rounded line style)
   ============================================================================ */

export function DaySunIcon({ className = 'h-4 w-4', ...props }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={`${base} ${className}`} aria-hidden="true" {...props}>
      <circle cx="12" cy="12" r="4.2" fill="currentColor" fillOpacity="0.22" stroke="currentColor" strokeWidth="1.8" />
      <path
        d="M12 3.2V5.2M12 18.8V20.8M3.2 12H5.2M18.8 12H20.8M5.8 5.8L7.2 7.2M16.8 16.8L18.2 18.2M18.2 5.8L16.8 7.2M7.2 16.8L5.8 18.2"
        stroke="currentColor"
        strokeWidth="1.8"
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
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path d="M17.5 5.5V7.5M16.5 6.5H18.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  );
}

export function MusicNoteIcon({ className = 'h-4 w-4', ...props }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={`${base} ${className}`} aria-hidden="true" {...props}>
      <path
        d="M9.5 17.5V7.2L19 5.2V15.5"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="7.2" cy="17.5" r="2.3" fill="currentColor" fillOpacity="0.22" stroke="currentColor" strokeWidth="1.8" />
      <circle cx="16.7" cy="15.5" r="2.3" fill="currentColor" fillOpacity="0.22" stroke="currentColor" strokeWidth="1.8" />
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
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
      <path d="M9.8 14.8C9.9 16 10.8 16.9 12 17" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  );
}

export function WindNightIcon({ className = 'h-4 w-4', ...props }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={`${base} ${className}`} aria-hidden="true" {...props}>
      <path d="M4 10H14.5C16.2 10 17.5 8.8 17.5 7.3C17.5 5.8 16.2 4.8 14.8 4.8" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
      <path d="M4 14.2H18C19.6 14.2 20.5 15.2 20.5 16.5C20.5 17.8 19.5 18.8 18.2 18.8" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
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
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
      <path d="M16.2 9.2C17.2 10.2 17.2 13.8 16.2 14.8" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
      <path d="M18.8 7C20.6 9 20.6 15 18.8 17" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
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
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
      <path d="M16.5 9.5L20.5 14.5M20.5 9.5L16.5 14.5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  );
}

export function YoutubePlayIcon({ className = 'h-4 w-4', ...props }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={`${base} ${className}`} aria-hidden="true" {...props}>
      <rect x="3" y="5.5" width="18" height="13" rx="4" fill="currentColor" fillOpacity="0.16" stroke="currentColor" strokeWidth="1.8" />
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
      <path d="M19 12H6M6 12L11.5 6.5M6 12L11.5 17.5" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" />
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
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
      <path d="M9.8 20V14.8C9.8 14.1 10.3 13.6 11 13.6H13C13.7 13.6 14.2 14.1 14.2 14.8V20" stroke="currentColor" strokeWidth="1.7" />
    </svg>
  );
}

export function SendPaperPlaneIcon({ className = 'h-4 w-4', ...props }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={`${base} ${className}`} aria-hidden="true" {...props}>
      <path
        d="M20.2 4.6L10.6 14.2M20.2 4.6L14.2 20.2L10.6 14.2L4.2 10.6L20.2 4.6Z"
        stroke="currentColor"
        strokeWidth="1.9"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function ResetLoopIcon({ className = 'h-4 w-4', ...props }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={`${base} ${className}`} aria-hidden="true" {...props}>
      <path d="M5.5 11.5A6.8 6.8 0 1 1 7.6 16.5" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" />
      <path d="M5.2 6.8V11.6H10" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function CopyDocIcon({ className = 'h-4 w-4', ...props }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={`${base} ${className}`} aria-hidden="true" {...props}>
      <rect x="8.5" y="8.5" width="11" height="11" rx="2.5" fill="currentColor" fillOpacity="0.14" stroke="currentColor" strokeWidth="1.8" />
      <path d="M15.5 8.5V6.5C15.5 5.4 14.6 4.5 13.5 4.5H6.5C5.4 4.5 4.5 5.4 4.5 6.5V13.5C4.5 14.6 5.4 15.5 6.5 15.5H8.5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  );
}

export function DownloadCardIcon({ className = 'h-4 w-4', ...props }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={`${base} ${className}`} aria-hidden="true" {...props}>
      <path d="M12 4.5V14.8M12 14.8L8.2 11M12 14.8L15.8 11" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M5 17.5V18.5C5 19.3 5.7 20 6.5 20H17.5C18.3 20 19 19.3 19 18.5V17.5" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" />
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
        strokeWidth="1.8"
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
        fillOpacity="0.24"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
      <path d="M18.8 4.2V6.6M17.6 5.4H20" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  );
}

/* ============================================================================
   MINI CHARACTER PORTRAIT SVG ICONS (For Character Selector & Chat Badge)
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
        <circle cx="20" cy="22" r="12.5" fill="#FFF4E6" stroke="#E5B999" strokeWidth="1.5" />
        <path d="M18 10C18.2 7.2 21.4 7 21.2 10" stroke="#E89D81" strokeWidth="2" strokeLinecap="round" />
        <ellipse cx="9.5" cy="23.5" rx="3.2" ry="5" transform="rotate(18 9.5 23.5)" fill="#F9DAC6" />
        <ellipse cx="30.5" cy="23.5" rx="3.2" ry="5" transform="rotate(-18 30.5 23.5)" fill="#F9DAC6" />
        <circle cx="15.5" cy="20.5" r="1.6" fill="#4A393A" />
        <circle cx="24.5" cy="20.5" r="1.6" fill="#4A393A" />
        <ellipse cx="12.5" cy="23.5" rx="2.4" ry="1.4" fill="#F29E97" opacity="0.6" />
        <ellipse cx="27.5" cy="23.5" rx="2.4" ry="1.4" fill="#F29E97" opacity="0.6" />
        <path d="M18 22.5L20 25L22 22.5Z" fill="#E89A5C" />
      </svg>
    );
  }

  if (characterId === 'hamster') {
    return (
      <svg viewBox="0 0 40 40" fill="none" className={`${base} ${className}`} aria-hidden="true">
        <circle cx="12" cy="12" r="4.2" fill="#F3CFA9" stroke="#D9A87E" strokeWidth="1.4" />
        <circle cx="12" cy="12" r="2.1" fill="#FADCD4" />
        <circle cx="28" cy="12" r="4.2" fill="#F3CFA9" stroke="#D9A87E" strokeWidth="1.4" />
        <circle cx="28" cy="12" r="2.1" fill="#FADCD4" />
        <ellipse cx="20" cy="22.5" rx="13.5" ry="11.5" fill="#F9E3C6" stroke="#DDB188" strokeWidth="1.5" />
        <ellipse cx="20" cy="25.5" rx="9" ry="7.2" fill="#FFF9F0" />
        <circle cx="15" cy="20.5" r="1.6" fill="#4A393A" />
        <circle cx="25" cy="20.5" r="1.6" fill="#4A393A" />
        <ellipse cx="11.5" cy="23.8" rx="3" ry="2" fill="#F3A29B" opacity="0.6" />
        <ellipse cx="28.5" cy="23.8" rx="3" ry="2" fill="#F3A29B" opacity="0.6" />
        <path d="M18.6 23.2C19.4 24.2 20.6 24.2 21.4 23.2" stroke="#5A4444" strokeWidth="1.4" strokeLinecap="round" />
      </svg>
    );
  }

  if (characterId === 'dog') {
    return (
      <svg viewBox="0 0 40 40" fill="none" className={`${base} ${className}`} aria-hidden="true">
        <ellipse cx="9.5" cy="20" rx="4.2" ry="8" transform="rotate(14 9.5 20)" fill="#D8AC86" />
        <ellipse cx="30.5" cy="20" rx="4.2" ry="8" transform="rotate(-14 30.5 20)" fill="#D8AC86" />
        <ellipse cx="20" cy="21" rx="12" ry="11" fill="#F7E4CE" stroke="#D6AF8C" strokeWidth="1.5" />
        <circle cx="15.5" cy="19.5" r="1.6" fill="#4A393A" />
        <circle cx="24.5" cy="19.5" r="1.6" fill="#4A393A" />
        <ellipse cx="20" cy="22.2" rx="2.1" ry="1.5" fill="#5D4640" />
        <path d="M18 24.6C19.2 25.8 20.8 25.8 22 24.6" stroke="#5D4640" strokeWidth="1.4" strokeLinecap="round" />
        <path d="M12 29.8C16 32 24 32 28 29.8" stroke="#DE8A6E" strokeWidth="3.2" strokeLinecap="round" />
      </svg>
    );
  }

  // Default: cloud (น้องเมฆ)
  return (
    <svg viewBox="0 0 40 40" fill="none" className={`${base} ${className}`} aria-hidden="true">
      <circle cx="14" cy="19" r="7" fill="#FFFFFF" stroke="#E8D8E6" strokeWidth="1.2" />
      <circle cx="26" cy="19" r="7" fill="#FFFFFF" stroke="#E8D8E6" strokeWidth="1.2" />
      <circle cx="20" cy="15" r="8.2" fill="#FFFFFF" />
      <ellipse cx="20" cy="23.5" rx="11.5" ry="7.8" fill="#FFFFFF" />
      <path d="M11.5 27.5C16 29.8 24 29.8 28.5 27.5" stroke="#E28F74" strokeWidth="3.2" strokeLinecap="round" />
      <circle cx="15.5" cy="21" r="1.5" fill="#4A393A" />
      <circle cx="24.5" cy="21" r="1.5" fill="#4A393A" />
      <ellipse cx="12.5" cy="23.5" rx="2.2" ry="1.3" fill="#F29E97" opacity="0.55" />
      <ellipse cx="27.5" cy="23.5" rx="2.2" ry="1.3" fill="#F29E97" opacity="0.55" />
    </svg>
  );
}

/* Subtle handmade Washi Tape SVG strip for storybook journal sheets */
export function WashiTapeStrip({
  tone = 'peach',
  className = 'h-5 w-24',
}: {
  tone?: 'peach' | 'sage' | 'lavender';
  className?: string;
}) {
  const palette =
    tone === 'sage'
      ? { fill: '#DCE4D4', stripe: '#C1CEB5', stroke: '#B6C5A9' }
      : tone === 'lavender'
        ? { fill: '#E6DEF0', stripe: '#D1C4E2', stroke: '#C3B4D6' }
        : { fill: '#F1D9C5', stripe: '#E3BE9F', stroke: '#D7AE8D' };

  return (
    <svg
      viewBox="0 0 112 22"
      fill="none"
      className={`pointer-events-none shrink-0 opacity-85 dark:opacity-55 ${className}`}
      aria-hidden="true"
    >
      <path
        d="M3 2L108 1.5L110 6L107.5 11L110.5 16L108 20.5L3 20L1.5 15.5L4 11L1.5 6.5L3 2Z"
        fill={palette.fill}
        stroke={palette.stroke}
        strokeWidth="0.9"
      />
      <path
        d="M16 2L10 20M32 2L26 20M48 2L42 20M64 2L58 20M80 2L74 20M96 2L90 20"
        stroke={palette.stripe}
        strokeWidth="2.2"
        opacity="0.55"
      />
    </svg>
  );
}

