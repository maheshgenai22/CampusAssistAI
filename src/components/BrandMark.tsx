import React from 'react';

interface BrandMarkProps {
  light?: boolean;
  className?: string;
}

export function BrandMark({ light = false, className = '' }: BrandMarkProps) {
  return (
    <span className={`inline-flex items-center gap-2.5 whitespace-nowrap shrink-0 ${className}`}>
      <svg
        width="28"
        height="28"
        viewBox="0 0 28 28"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="shrink-0"
      >
        <rect width="28" height="28" rx="7" fill={light ? '#1E3A8A' : '#0B1221'} />
        <path
          d="M14 5.5L22 9.5L14 13.5L6 9.5L14 5.5Z"
          stroke="#38BDF8"
          strokeWidth="1.75"
          strokeLinejoin="round"
        />
        <path
          d="M8.5 12V17.5C8.5 19.2 11 21 14 21C17 21 19.5 19.2 19.5 17.5V12"
          stroke="#FFFFFF"
          strokeWidth="1.75"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M21.5 11V17.5"
          stroke="#38BDF8"
          strokeWidth="1.75"
          strokeLinecap="round"
        />
      </svg>
      <span
        className={`font-display text-lg font-bold tracking-tight ${
          light ? 'text-white' : 'text-slate-900'
        }`}
      >
        Campus<span className="text-sky-500">AI</span>
      </span>
    </span>
  );
}
