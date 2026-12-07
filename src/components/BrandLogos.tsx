import React from 'react';
import { AI_USTOZ_LOGO_URL, NOVA_LOGO_URL } from '../data/seedContent';

interface LogoProps {
  className?: string;
}

export const NovaLogoMark: React.FC<LogoProps> = ({ className = 'h-10 w-24' }) => {
  return (
    <span
      className={`inline-flex items-center justify-center overflow-hidden rounded-xl bg-[#050B16] border border-sky-400/25 shadow-xs shrink-0 ${className}`}
    >
      <img
        src={NOVA_LOGO_URL}
        alt="NOVA logotipi"
        className="w-full h-full object-cover object-center scale-[1.24] select-none"
      />
    </span>
  );
};

export const AiUstozAvatar: React.FC<LogoProps> = ({ className = 'h-7 w-7' }) => {
  return (
    <span
      className={`inline-flex items-center justify-center overflow-hidden rounded-lg bg-white border border-sky-200/90 dark:border-slate-700 shadow-2xs shrink-0 ${className}`}
    >
      <img
        src={AI_USTOZ_LOGO_URL}
        alt="AI Ustoz logotipi"
        className="w-full h-full object-cover object-[22%_44%] scale-[1.52] select-none"
      />
    </span>
  );
};

export const AiUstozBanner: React.FC<LogoProps> = ({ className = 'w-full h-28' }) => {
  return (
    <div
      className={`overflow-hidden rounded-2xl bg-white border border-slate-200/90 dark:border-slate-700 shadow-xs flex items-center justify-center p-2 ${className}`}
    >
      <img
        src={AI_USTOZ_LOGO_URL}
        alt="AI Ustoz — Oʻrgan, Tayyorlan, Yutuq qoʻlga kirit"
        className="w-full h-full object-contain select-none"
      />
    </div>
  );
};
