import { getAvatarOption, type ExplorerAvatarId } from '../utils/explorerProfiles';

interface ExplorerAvatarBadgeProps {
  avatarId: ExplorerAvatarId;
  size?: 'xs' | 'sm' | 'md' | 'lg';
  className?: string;
}

const SIZE_CLASSES: Record<NonNullable<ExplorerAvatarBadgeProps['size']>, string> = {
  xs: 'w-6 h-6 rounded-lg',
  sm: 'w-8 h-8 rounded-xl',
  md: 'w-10 h-10 rounded-2xl',
  lg: 'w-12 h-12 rounded-2xl',
};

const ICON_SIZES: Record<NonNullable<ExplorerAvatarBadgeProps['size']>, string> = {
  xs: 'w-4 h-4',
  sm: 'w-5 h-5',
  md: 'w-6 h-6',
  lg: 'w-7 h-7',
};

function AnimalGlyph({ avatarId, className }: { avatarId: ExplorerAvatarId; className: string }) {
  switch (avatarId) {
    case 'otter':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <circle cx="7" cy="8.5" r="2.2" fill="currentColor" opacity="0.22" stroke="currentColor" strokeWidth="1.6" />
          <circle cx="17" cy="8.5" r="2.2" fill="currentColor" opacity="0.22" stroke="currentColor" strokeWidth="1.6" />
          <ellipse cx="12" cy="13" rx="6.5" ry="5.5" fill="currentColor" opacity="0.14" stroke="currentColor" strokeWidth="1.7" />
          <circle cx="9.8" cy="12" r="1" fill="currentColor" />
          <circle cx="14.2" cy="12" r="1" fill="currentColor" />
          <ellipse cx="12" cy="14.2" rx="1.5" ry="1" fill="currentColor" />
          <path d="M7.5 14.5h-2M18.5 14.5h-2" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
        </svg>
      );
    case 'owl':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <path d="M6.5 7L9 9h6l2.5-2 1 5.5A6.5 6.5 0 0 1 12 19a6.5 6.5 0 0 1-6.5-6.5L6.5 7Z" fill="currentColor" opacity="0.14" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" />
          <circle cx="9.5" cy="12.2" r="2" fill="#FFFFFF" stroke="currentColor" strokeWidth="1.5" />
          <circle cx="14.5" cy="12.2" r="2" fill="#FFFFFF" stroke="currentColor" strokeWidth="1.5" />
          <circle cx="9.5" cy="12.2" r="0.8" fill="currentColor" />
          <circle cx="14.5" cy="12.2" r="0.8" fill="currentColor" />
          <path d="M12 14l-1.1 1.6h2.2L12 14Z" fill="currentColor" />
        </svg>
      );
    case 'fox':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <path d="M5.5 6.5L9.5 9.5h5l4-3L17.8 14 12 18.8 6.2 14 5.5 6.5Z" fill="currentColor" opacity="0.15" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" />
          <circle cx="9.6" cy="12.6" r="1" fill="currentColor" />
          <circle cx="14.4" cy="12.6" r="1" fill="currentColor" />
          <circle cx="12" cy="15.8" r="1.1" fill="currentColor" />
        </svg>
      );
    case 'turtle':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <ellipse cx="12" cy="12.8" rx="6" ry="5" fill="currentColor" opacity="0.16" stroke="currentColor" strokeWidth="1.7" />
          <circle cx="12" cy="6.2" r="2" fill="currentColor" opacity="0.22" stroke="currentColor" strokeWidth="1.5" />
          <path d="M6.5 10.2L4.2 9M17.5 10.2L19.8 9M7 15.8L5 17.5M17 15.8L19 17.5" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
          <path d="M9.5 12.8h5M12 10.3v5" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" opacity="0.65" />
        </svg>
      );
    case 'whale':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <path d="M4.5 14.5c0-4 3.2-6.5 7.5-6.5 3.6 0 6.3 1.7 7.3 4.4.3.8.2 2.1.2 2.1H17c-1 1.6-2.8 2.5-5.2 2.5-4.3 0-7.3-1-7.3-2.5Z" fill="currentColor" opacity="0.16" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" />
          <circle cx="9.2" cy="12.8" r="1" fill="currentColor" />
          <path d="M12 8V5.5M12 5.5c-.8-.9-2-.9-2.5-.3M12 5.5c.8-.9 2-.9 2.5-.3" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
        </svg>
      );
    case 'butterfly':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <path d="M12 12C9.5 7 5 6.8 5 10.5c0 2.1 2 3.2 4 3.2-1.8.8-2.8 2.1-2 3.6.9 1.6 3.5 1 5-2.3" fill="currentColor" opacity="0.16" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
          <path d="M12 12c2.5-5 7-5.2 7-1.5 0 2.1-2 3.2-4 3.2 1.8.8 2.8 2.1 2 3.6-.9 1.6-3.5 1-5-2.3" fill="currentColor" opacity="0.16" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
          <path d="M12 8.5v9.5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
        </svg>
      );
    case 'penguin':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <path d="M12 5.5c3.2 0 5.5 2.7 5.5 6.8 0 3.7-2 6.2-5.5 6.2s-5.5-2.5-5.5-6.2c0-4.1 2.3-6.8 5.5-6.8Z" fill="currentColor" opacity="0.16" stroke="currentColor" strokeWidth="1.7" />
          <ellipse cx="12" cy="14" rx="3.2" ry="3.6" fill="#FFFFFF" opacity="0.85" />
          <circle cx="10.2" cy="10.2" r="0.9" fill="currentColor" />
          <circle cx="13.8" cy="10.2" r="0.9" fill="currentColor" />
          <path d="M11 11.7h2l-1 1.4-1-1.4Z" fill="currentColor" />
        </svg>
      );
    case 'panda':
    default:
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <circle cx="7.2" cy="8.2" r="2.1" fill="currentColor" />
          <circle cx="16.8" cy="8.2" r="2.1" fill="currentColor" />
          <circle cx="12" cy="13" r="6" fill="#FFFFFF" stroke="currentColor" strokeWidth="1.7" />
          <ellipse cx="9.6" cy="12.6" rx="1.6" ry="1.9" fill="currentColor" />
          <ellipse cx="14.4" cy="12.6" rx="1.6" ry="1.9" fill="currentColor" />
          <circle cx="9.6" cy="12.3" r="0.55" fill="#FFFFFF" />
          <circle cx="14.4" cy="12.3" r="0.55" fill="#FFFFFF" />
          <ellipse cx="12" cy="15.1" rx="1.2" ry="0.8" fill="currentColor" />
        </svg>
      );
  }
}

export function ExplorerAvatarBadge({
  avatarId,
  size = 'md',
  className = '',
}: ExplorerAvatarBadgeProps) {
  const option = getAvatarOption(avatarId);
  return (
    <span
      className={`inline-flex items-center justify-center border shrink-0 ${SIZE_CLASSES[size]} ${className}`}
      style={{
        backgroundColor: option.bg,
        borderColor: option.border,
        color: option.ink,
      }}
      aria-hidden="true"
    >
      <AnimalGlyph avatarId={avatarId} className={ICON_SIZES[size]} />
    </span>
  );
}
