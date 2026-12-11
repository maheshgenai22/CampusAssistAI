import React, { useState } from 'react';
import { GraduationCap } from 'lucide-react';

interface SafeImageProps {
  src?: string | null;
  alt: string;
  className?: string;
  fallbackLabel?: string;
}

export function SafeImage({ src, alt, className = '', fallbackLabel }: SafeImageProps) {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-slate-900 via-slate-800 to-blue-950 text-sky-200 ${className}`}
        role="img"
        aria-label={alt}
      >
        <GraduationCap className="w-8 h-8 mb-2 opacity-80" />
        {fallbackLabel && <span className="text-xs font-medium text-slate-300 px-3 text-center">{fallbackLabel}</span>}
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
}
