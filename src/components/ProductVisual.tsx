import React, { useState } from 'react';
import { BookOpen, Cpu, Home, Package } from 'lucide-react';

interface ProductVisualProps {
  title: string;
  category: string;
  imageUrl?: string | null;
  className?: string;
  variant?: 'thumb' | 'hero' | 'mini';
}

function getCategoryPalette(category: string, title: string) {
  const lower = title.toLowerCase();
  if (category === '전공서적' || lower.includes('책') || lower.includes('c언어') || lower.includes('파이썬')) {
    return {
      bg: 'from-[#EEF0FF] via-[#F5F6FF] to-[#E3E7FF]',
      accent: '#4B44F5',
      secondary: '#7C76FA',
      label: '전공서적 · 필기구',
      kind: 'book' as const,
    };
  }
  if (
    category === '전자기기' ||
    lower.includes('노트북') ||
    lower.includes('맥북') ||
    lower.includes('아두이노') ||
    lower.includes('계산기') ||
    lower.includes('키트')
  ) {
    return {
      bg: 'from-[#E9F5FF] via-[#F2F9FF] to-[#DCEEFF]',
      accent: '#2563EB',
      secondary: '#60A5FA',
      label: '실습 기자재 · IT',
      kind: 'tech' as const,
    };
  }
  if (
    category === '생활·자취' ||
    lower.includes('전자레인지') ||
    lower.includes('자취') ||
    lower.includes('잠바') ||
    lower.includes('과잠')
  ) {
    return {
      bg: 'from-[#FFF1EC] via-[#FFF7F4] to-[#FFE4DA]',
      accent: '#FF5A36',
      secondary: '#FB923C',
      label: '생활 · 자취용품',
      kind: 'living' as const,
    };
  }
  return {
    bg: 'from-[#ECFDF5] via-[#F4FEF9] to-[#D1FAE5]',
    accent: '#059669',
    secondary: '#34D399',
    label: '캠퍼스 물품',
    kind: 'other' as const,
  };
}

export const ProductVisual: React.FC<ProductVisualProps> = ({
  title,
  category,
  imageUrl,
  className = '',
  variant = 'thumb',
}) => {
  const [imgError, setImgError] = useState(false);
  const palette = getCategoryPalette(category, title);

  if (imageUrl && !imgError) {
    return (
      <img
        src={imageUrl}
        alt={title}
        referrerPolicy="no-referrer"
        onError={() => setImgError(true)}
        className={`object-cover w-full h-full ${className}`}
      />
    );
  }

  const isMini = variant === 'mini';
  const isHero = variant === 'hero';

  return (
    <div
      className={`relative w-full h-full bg-gradient-to-br ${palette.bg} flex flex-col items-center justify-center overflow-hidden select-none ${className}`}
    >
      {/* Subtle architectural grid lines */}
      <svg
        className="absolute inset-0 w-full h-full opacity-25 pointer-events-none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <pattern
            id={`grid-${palette.kind}-${variant}`}
            width="24"
            height="24"
            patternUnits="userSpaceOnUse"
          >
            <path
              d="M 24 0 L 0 0 0 24"
              fill="none"
              stroke={palette.accent}
              strokeWidth="0.5"
              strokeOpacity="0.22"
            />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill={`url(#grid-${palette.kind}-${variant})`} />
      </svg>

      {/* Bespoke Domain SVG Subject */}
      <div className="relative z-10 flex flex-col items-center justify-center p-2 text-center">
        <div
          className={`flex items-center justify-center rounded-2xl bg-white/85 shadow-sm border border-white/80 ${
            isHero ? 'w-20 h-20 mb-3' : isMini ? 'w-9 h-9' : 'w-12 h-12 mb-1.5'
          }`}
        >
          {palette.kind === 'book' && (
            <BookOpen
              style={{ color: palette.accent }}
              className={isHero ? 'w-10 h-10' : isMini ? 'w-5 h-5' : 'w-6 h-6'}
            />
          )}
          {palette.kind === 'tech' && (
            <Cpu
              style={{ color: palette.accent }}
              className={isHero ? 'w-10 h-10' : isMini ? 'w-5 h-5' : 'w-6 h-6'}
            />
          )}
          {palette.kind === 'living' && (
            <Home
              style={{ color: palette.accent }}
              className={isHero ? 'w-10 h-10' : isMini ? 'w-5 h-5' : 'w-6 h-6'}
            />
          )}
          {palette.kind === 'other' && (
            <Package
              style={{ color: palette.accent }}
              className={isHero ? 'w-10 h-10' : isMini ? 'w-5 h-5' : 'w-6 h-6'}
            />
          )}
        </div>

        {!isMini && (
          <span
            style={{ color: palette.accent }}
            className={`font-semibold tracking-tight ${
              isHero ? 'text-sm px-3 py-1 bg-white/80 rounded-full' : 'text-[10px]'
            }`}
          >
            {palette.label}
          </span>
        )}
      </div>
    </div>
  );
};
