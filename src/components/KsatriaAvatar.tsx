import React, { useEffect, useState } from 'react';

interface KsatriaAvatarProps {
  src?: string;
  name: string;
  sizeClass?: string;
  textClass?: string;
  roundedClass?: string;
  borderClass?: string;
}

export function getKsatriaInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'KS';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[1][0]).toUpperCase();
}

export const KsatriaAvatar: React.FC<KsatriaAvatarProps> = ({
  src,
  name,
  sizeClass = 'w-10 h-10',
  textClass = 'text-sm',
  roundedClass = 'rounded-xl',
  borderClass = 'border border-amber-500',
}) => {
  const [imgFailed, setImgFailed] = useState(false);

  useEffect(() => {
    setImgFailed(false);
  }, [src]);

  if (src && !imgFailed) {
    return (
      <span
        className={`inline-block overflow-hidden shrink-0 bg-white ${sizeClass} ${roundedClass} ${borderClass}`}
      >
        <img
          src={src}
          alt={name}
          referrerPolicy="no-referrer"
          onError={() => setImgFailed(true)}
          className="w-full h-full object-cover"
        />
      </span>
    );
  }

  return (
    <span
      className={`inline-flex items-center justify-center shrink-0 bg-gradient-to-br from-[#FFD700] to-amber-400 font-display font-extrabold text-slate-950 ${sizeClass} ${roundedClass} ${borderClass} ${textClass}`}
    >
      {getKsatriaInitials(name)}
    </span>
  );
};
