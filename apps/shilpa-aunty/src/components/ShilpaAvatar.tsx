'use client';

import { useState } from 'react';
import { BRAND } from '@/lib/constants';

interface ShilpaAvatarProps {
  size?: 'sm' | 'md' | 'lg' | 'xl';
  showOnlineDot?: boolean;
  className?: string;
}

const SIZE_CLASSES: Record<NonNullable<ShilpaAvatarProps['size']>, string> = {
  sm: 'w-8 h-8 text-xs',
  md: 'w-11 h-11 text-sm',
  lg: 'w-16 h-16 text-lg',
  xl: 'w-24 h-24 text-2xl',
};

const DOT_CLASSES: Record<NonNullable<ShilpaAvatarProps['size']>, string> = {
  sm: 'w-2.5 h-2.5 border',
  md: 'w-3 h-3 border-2',
  lg: 'w-3.5 h-3.5 border-2',
  xl: 'w-4 h-4 border-2',
};

export default function ShilpaAvatar({
  size = 'md',
  showOnlineDot = false,
  className = '',
}: ShilpaAvatarProps) {
  const [imgFailed, setImgFailed] = useState(false);

  return (
    <div className={`relative inline-flex shrink-0 ${className}`}>
      <div
        className={`${SIZE_CLASSES[size]} rounded-full p-[2px] bg-gradient-to-tr from-burgundy-600 via-gold-400 to-gold-200 shadow-sm`}
      >
        <div className="w-full h-full rounded-full overflow-hidden bg-gradient-to-br from-burgundy-700 to-burgundy-900 flex items-center justify-center">
          {!imgFailed ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={BRAND.avatarPath}
              alt={`${BRAND.name} avatar`}
              onError={() => setImgFailed(true)}
              className="w-full h-full object-cover object-top block"
            />
          ) : (
            <span
              className="font-serif font-bold text-gold-200 tracking-wide select-none"
              aria-hidden="true"
            >
              SA
            </span>
          )}
        </div>
      </div>

      {showOnlineDot && (
        <span
          aria-label="Online"
          title="Online"
          className={`absolute bottom-0 right-0 ${DOT_CLASSES[size]} rounded-full bg-emerald-400 border-burgundy-800 dark:border-burgundy-950 shadow-sm`}
        />
      )}
    </div>
  );
}
