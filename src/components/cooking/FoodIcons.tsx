import React, { useState } from 'react';
import { Utensils } from 'lucide-react';
import { CustomerPersona, IngredientId } from '../../types/cooking';

interface IngredientIconProps {
  id: IngredientId;
  className?: string;
}

export const IngredientIcon: React.FC<IngredientIconProps> = ({ id, className = 'w-9 h-9' }) => {
  switch (id) {
    case 'bun':
      return (
        <svg viewBox="0 0 48 48" className={className} aria-hidden="true">
          <path d="M8 26 C8 13 40 13 40 26 Z" fill="#F59E0B" stroke="#92400E" strokeWidth="2.2" />
          <rect x="6" y="26" width="36" height="8" rx="4" fill="#FBBF24" stroke="#92400E" strokeWidth="2.2" />
          <ellipse cx="18" cy="19" rx="1.6" ry="1" fill="#FEF3C7" />
          <ellipse cx="25" cy="16.5" rx="1.6" ry="1" fill="#FEF3C7" />
          <ellipse cx="32" cy="20" rx="1.6" ry="1" fill="#FEF3C7" />
        </svg>
      );
    case 'beef':
      return (
        <svg viewBox="0 0 48 48" className={className} aria-hidden="true">
          <rect x="7" y="16" width="34" height="18" rx="9" fill="#991B1B" stroke="#450A0A" strokeWidth="2.2" />
          <path d="M14 21 L22 29 M22 19 L30 29 M30 20 L36 26" stroke="#7F1D1D" strokeWidth="2.2" strokeLinecap="round" opacity="0.7" />
          <ellipse cx="20" cy="20" rx="6" ry="2.2" fill="#DC2626" opacity="0.45" />
        </svg>
      );
    case 'cheese':
      return (
        <svg viewBox="0 0 48 48" className={className} aria-hidden="true">
          <polygon points="8,32 14,14 40,22 38,34" fill="#FACC15" stroke="#A16207" strokeWidth="2.2" strokeLinejoin="round" />
          <circle cx="20" cy="27" r="3" fill="#EAB308" />
          <circle cx="30" cy="25" r="2.2" fill="#EAB308" />
          <circle cx="26" cy="30.5" r="1.8" fill="#EAB308" />
        </svg>
      );
    case 'tomato':
      return (
        <svg viewBox="0 0 48 48" className={className} aria-hidden="true">
          <circle cx="24" cy="26" r="14" fill="#EF4444" stroke="#991B1B" strokeWidth="2.2" />
          <ellipse cx="19" cy="21" rx="4" ry="2.2" fill="#FCA5A5" opacity="0.6" transform="rotate(-25 19 21)" />
          <path d="M24 12 C20 14 16 12 16 12 C19 16 21 15 24 15 C27 15 29 16 32 12 C32 12 28 14 24 12 Z" fill="#16A34A" stroke="#14532D" strokeWidth="1.5" />
        </svg>
      );
    case 'noodle':
      return (
        <svg viewBox="0 0 48 48" className={className} aria-hidden="true">
          <path d="M8 22 C13 13 21 13 24 22 C27 31 35 31 40 22" fill="none" stroke="#F59E0B" strokeWidth="4.2" strokeLinecap="round" />
          <path d="M9 28 C14 19 21 19 25 28 C29 36 35 36 39 28" fill="none" stroke="#D97706" strokeWidth="4" strokeLinecap="round" />
          <path d="M12 17 C16 11 22 11 26 17 C30 23 36 22 39 17" fill="none" stroke="#FBBF24" strokeWidth="3.5" strokeLinecap="round" />
        </svg>
      );
    case 'shrimp':
      return (
        <svg viewBox="0 0 48 48" className={className} aria-hidden="true">
          <path d="M35 28 C37 18 29 10 19 12 C12 14 10 22 14 29 C17 33 23 34 25 31 C22 29 20 26 22 23 C24 20 28 21 29 25" fill="#FB923C" stroke="#C2410C" strokeWidth="2.2" strokeLinejoin="round" />
          <path d="M33 28 L41 32 L38 37 L31 31 Z" fill="#F97316" stroke="#C2410C" strokeWidth="1.8" strokeLinejoin="round" />
          <circle cx="17" cy="18" r="1.5" fill="#2C1D14" />
        </svg>
      );
    case 'egg':
      return (
        <svg viewBox="0 0 48 48" className={className} aria-hidden="true">
          <path d="M11 28 C9 19 17 12 26 13 C34 14 40 21 38 29 C36 37 14 38 11 28 Z" fill="#FFFFFF" stroke="#D6D3D1" strokeWidth="2.2" />
          <circle cx="24" cy="25" r="7.5" fill="#F59E0B" stroke="#D97706" strokeWidth="1.6" />
          <circle cx="21.5" cy="22.5" r="2.2" fill="#FEF3C7" opacity="0.85" />
        </svg>
      );
    case 'lime':
      return (
        <svg viewBox="0 0 48 48" className={className} aria-hidden="true">
          <path d="M8 29 A16 16 0 0 1 40 29 Z" fill="#84CC16" stroke="#3F6212" strokeWidth="2.2" />
          <path d="M12 28 A12 12 0 0 1 36 28 Z" fill="#ECFCCB" />
          <line x1="24" y1="28" x2="24" y2="17" stroke="#84CC16" strokeWidth="2" />
          <line x1="24" y1="28" x2="16" y2="20" stroke="#84CC16" strokeWidth="2" />
          <line x1="24" y1="28" x2="32" y2="20" stroke="#84CC16" strokeWidth="2" />
        </svg>
      );
    case 'pork':
      return (
        <svg viewBox="0 0 48 48" className={className} aria-hidden="true">
          <circle cx="24" cy="24" r="14" fill="#FBCFE8" stroke="#9D174D" strokeWidth="2.2" />
          <circle cx="24" cy="24" r="9" fill="#F9A8D4" stroke="#BE185D" strokeWidth="1.8" strokeDasharray="4 2" />
          <circle cx="24" cy="24" r="4" fill="#FDF2F8" />
        </svg>
      );
    case 'scallion':
      return (
        <svg viewBox="0 0 48 48" className={className} aria-hidden="true">
          <line x1="12" y1="36" x2="30" y2="14" stroke="#16A34A" strokeWidth="4.5" strokeLinecap="round" />
          <line x1="20" y1="37" x2="36" y2="16" stroke="#22C55E" strokeWidth="4.5" strokeLinecap="round" />
          <line x1="28" y1="37" x2="38" y2="24" stroke="#15803D" strokeWidth="4" strokeLinecap="round" />
          <circle cx="13" cy="35" r="2.6" fill="#F8FAFC" stroke="#166534" strokeWidth="1.2" />
        </svg>
      );
    case 'flour':
      return (
        <svg viewBox="0 0 48 48" className={className} aria-hidden="true">
          <path d="M13 18 L35 18 L37 36 C37 38 35 39 33 39 L15 39 C13 39 11 38 11 36 Z" fill="#F5F5F4" stroke="#78716C" strokeWidth="2.2" />
          <path d="M15 18 L18 11 L30 11 L33 18" fill="#E7E5E4" stroke="#78716C" strokeWidth="2.2" strokeLinejoin="round" />
          <circle cx="24" cy="28" r="4" fill="#FDE68A" stroke="#B45309" strokeWidth="1.4" />
        </svg>
      );
    case 'matcha':
      return (
        <svg viewBox="0 0 48 48" className={className} aria-hidden="true">
          <path d="M9 32 L18 18 C21 13 27 13 30 18 L39 32 Z" fill="#10B981" stroke="#065F46" strokeWidth="2.2" strokeLinejoin="round" />
          <ellipse cx="24" cy="32" rx="15" ry="4" fill="#059669" />
          <circle cx="21" cy="22" r="1.5" fill="#A7F3D0" />
          <circle cx="27" cy="26" r="1.8" fill="#A7F3D0" />
        </svg>
      );
    case 'cream':
      return (
        <svg viewBox="0 0 48 48" className={className} aria-hidden="true">
          <path d="M10 33 C10 26 16 24 18 24 C17 18 23 14 25 11 C27 16 32 18 31 24 C34 24 38 27 38 33 Z" fill="#FFFFFF" stroke="#94A3B8" strokeWidth="2.2" strokeLinejoin="round" />
          <path d="M16 29 C20 27 28 27 32 29" stroke="#E2E8F0" strokeWidth="2" strokeLinecap="round" fill="none" />
        </svg>
      );
    case 'strawberry':
      return (
        <svg viewBox="0 0 48 48" className={className} aria-hidden="true">
          <path d="M14 19 C14 13 34 13 34 19 C34 29 27 37 24 39 C21 37 14 29 14 19 Z" fill="#F43F5E" stroke="#9F1239" strokeWidth="2.2" />
          <path d="M17 15 L24 11 L31 15 L24 17 Z" fill="#22C55E" stroke="#15803D" strokeWidth="1.4" strokeLinejoin="round" />
          <circle cx="20" cy="23" r="1.2" fill="#FFE4E6" />
          <circle cx="28" cy="23" r="1.2" fill="#FFE4E6" />
          <circle cx="24" cy="29" r="1.2" fill="#FFE4E6" />
        </svg>
      );
    case 'butter':
      return (
        <svg viewBox="0 0 48 48" className={className} aria-hidden="true">
          <rect x="10" y="19" width="28" height="16" rx="4" fill="#FDE047" stroke="#A16207" strokeWidth="2.2" />
          <path d="M10 24 L38 24" stroke="#EAB308" strokeWidth="1.6" />
          <path d="M22 14 C25 13 28 15 28 18 C25 19 22 17 22 14 Z" fill="#16A34A" />
        </svg>
      );
    case 'potato':
      return (
        <svg viewBox="0 0 48 48" className={className} aria-hidden="true">
          <ellipse cx="24" cy="25" rx="15" ry="11" fill="#D97706" stroke="#78350F" strokeWidth="2.2" transform="rotate(-14 24 25)" />
          <circle cx="18" cy="22" r="1.5" fill="#78350F" opacity="0.65" />
          <circle cx="29" cy="27" r="1.6" fill="#78350F" opacity="0.65" />
          <circle cx="24" cy="20" r="1.2" fill="#FEF3C7" opacity="0.5" />
        </svg>
      );
    default:
      return null;
  }
};

interface CustomerAvatarProps {
  persona: CustomerPersona;
  mood: 'happy' | 'neutral' | 'hurry';
  className?: string;
}

export const CustomerAvatar: React.FC<CustomerAvatarProps> = ({
  persona,
  mood,
  className = 'w-12 h-12',
}) => {
  return (
    <svg viewBox="0 0 56 56" className={className} aria-hidden="true">
      <circle cx="28" cy="28" r="26" fill={persona.accentColor} />
      {/* Shoulders */}
      <path
        d="M11 50 C13 38 43 38 45 50 Z"
        fill={persona.shirtColor}
      />
      {/* Head */}
      <circle cx="28" cy="25" r="12.5" fill={persona.skinColor} />
      {/* Hair cap */}
      <path
        d="M15.5 23 C15.5 13 40.5 13 40.5 23 C36 18.5 20 18.5 15.5 23 Z"
        fill={persona.hairColor}
      />
      {/* Eyes */}
      <circle cx="23.5" cy="25" r="1.7" fill="#2C1D14" />
      <circle cx="32.5" cy="25" r="1.7" fill="#2C1D14" />
      {/* Rosy cheeks */}
      <circle cx="20" cy="28" r="2" fill="#F87171" opacity={mood === 'happy' ? 0.45 : 0.2} />
      <circle cx="36" cy="28" r="2" fill="#F87171" opacity={mood === 'happy' ? 0.45 : 0.2} />
      {/* Mouth by mood */}
      {mood === 'happy' && (
        <path d="M23.5 29.5 Q28 34 32.5 29.5" fill="none" stroke="#2C1D14" strokeWidth="2" strokeLinecap="round" />
      )}
      {mood === 'neutral' && (
        <line x1="24" y1="30.5" x2="32" y2="30.5" stroke="#2C1D14" strokeWidth="2" strokeLinecap="round" />
      )}
      {mood === 'hurry' && (
        <path d="M24 32 Q28 28.5 32 32" fill="none" stroke="#991B1B" strokeWidth="2" strokeLinecap="round" />
      )}
    </svg>
  );
};

interface DishPhotoProps {
  src: string;
  alt: string;
  className?: string;
}

export const DishPhoto: React.FC<DishPhotoProps> = ({ src, alt, className = 'w-full h-full object-cover' }) => {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <div className="flex h-full w-full flex-col items-center justify-center bg-[#FEF3C7] text-[#92400E] p-2 text-center">
        <Utensils className="h-6 w-6 opacity-70" />
        <span className="mt-1 text-xs font-medium">{alt}</span>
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
};
