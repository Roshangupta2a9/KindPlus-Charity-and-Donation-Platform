import React, { useState, useEffect } from 'react';
import {
  MENTOR_AVATAR_ROSHAN,
  MENTOR_AVATAR_SAHIL,
  MENTOR_AVATAR_RAVI,
} from '../data/mentorImages';

export interface MentorAvatarProps {
  name?: string;
  mentorId?: string;
  src?: string;
  alt?: string;
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
  className?: string;
  showBadge?: boolean;
  borderClassName?: string;
}

export const getMentorDefaultAvatar = (nameOrId?: string): string => {
  if (!nameOrId) return MENTOR_AVATAR_ROSHAN;
  const lower = nameOrId.toLowerCase();
  if (lower.includes('roshan') || lower.includes('lead')) return MENTOR_AVATAR_ROSHAN;
  if (lower.includes('sahil') || lower.includes('project')) return MENTOR_AVATAR_SAHIL;
  if (lower.includes('ravi') || lower.includes('core') || lower.includes('egd')) return MENTOR_AVATAR_RAVI;
  return MENTOR_AVATAR_ROSHAN;
};

export const getMentorCustomStorageKey = (nameOrId?: string): string => {
  if (!nameOrId) return 'vgu_mentor_custom_roshan';
  const lower = nameOrId.toLowerCase();
  if (lower.includes('roshan')) return 'vgu_mentor_custom_roshan';
  if (lower.includes('sahil')) return 'vgu_mentor_custom_sahil';
  if (lower.includes('ravi')) return 'vgu_mentor_custom_ravi';
  return 'vgu_mentor_custom_roshan';
};

export const MentorAvatar: React.FC<MentorAvatarProps> = ({
  name = 'Mentor',
  mentorId,
  src,
  alt,
  size = 'md',
  className = '',
  showBadge = false,
  borderClassName = 'ring-2 ring-blue-500/40',
}) => {
  const defaultSvg = getMentorDefaultAvatar(mentorId || name);
  const storageKey = getMentorCustomStorageKey(mentorId || name);

  // Check if user uploaded a custom photo in localStorage
  const [activeSrc, setActiveSrc] = useState<string>(() => {
    try {
      const stored = localStorage.getItem(storageKey);
      if (stored) return stored;
    } catch {
      // ignore
    }
    // If src passed is valid non-empty, use it, else defaultSvg
    if (src && src.trim() !== '' && !src.includes('.jpeg')) {
      return src;
    }
    return defaultSvg;
  });

  const [hasError, setHasError] = useState<boolean>(false);

  useEffect(() => {
    try {
      const stored = localStorage.getItem(storageKey);
      if (stored) {
        setActiveSrc(stored);
        setHasError(false);
        return;
      }
    } catch {
      // ignore
    }

    if (src && src.trim() !== '' && !src.includes('.jpeg')) {
      setActiveSrc(src);
      setHasError(false);
    } else {
      setActiveSrc(defaultSvg);
      setHasError(false);
    }
  }, [src, mentorId, name, defaultSvg, storageKey]);

  // Size mapping
  const sizeClasses = {
    xs: 'w-8 h-8 rounded-lg',
    sm: 'w-10 h-10 rounded-xl',
    md: 'w-14 h-14 rounded-2xl',
    lg: 'w-20 h-20 rounded-2xl',
    xl: 'w-28 h-28 sm:w-32 sm:h-32 rounded-3xl',
  };

  const handleImgError = () => {
    if (!hasError) {
      setHasError(true);
      setActiveSrc(defaultSvg);
    }
  };

  return (
    <div className={`relative shrink-0 inline-block ${className}`}>
      <img
        src={activeSrc}
        alt={alt || name}
        onError={handleImgError}
        className={`${sizeClasses[size]} object-cover ${borderClassName} shadow-lg transition-transform duration-200`}
        loading="eager"
      />
      {showBadge && (
        <span
          className="absolute -bottom-1 -right-1 w-4 h-4 rounded-full bg-emerald-500 border-2 border-slate-900 flex items-center justify-center text-[9px] font-black text-white shadow"
          title="Verified VGU Peer Mentor"
        >
          ✓
        </span>
      )}
    </div>
  );
};
