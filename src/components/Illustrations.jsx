import React from 'react';

/**
 * Custom flat brand illustrations in solid CHC logo colors
 * Teal #0E7C86, Deep Teal #0A5C64, Yellow #F2B01E, Red #E03A5C, White, Soft Greys
 */

// 1. Cleaning & Hygiene Bucket with Sponge and soft floating bubbles
export function IllustrationCleaningBucket({ size = 120 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 160 160" fill="none" xmlns="http://www.w3.org/2000/svg">
      {/* Background soft circle */}
      <circle cx="80" cy="80" r="68" fill="#EBF5F6" />
      
      {/* Floor reflection shadow */}
      <ellipse cx="80" cy="130" rx="46" ry="7" fill="#CBD5E1" opacity="0.6" />

      {/* Bucket body */}
      <path d="M48 64 L56 122 C56 125 58 127 61 127 L99 127 C102 127 104 125 104 122 L112 64 Z" fill="#0E7C86" />
      {/* Bucket rim */}
      <rect x="44" y="58" width="72" height="7" rx="3.5" fill="#0A5C64" />
      
      {/* Water line */}
      <path d="M52 82 Q80 87 108 82 L105 106 Q80 110 55 106 Z" fill="#44AEAE" opacity="0.4" />

      {/* Handle */}
      <path d="M46 62 C46 36 114 36 114 62" fill="none" stroke="#F2B01E" strokeWidth="4" strokeLinecap="round" />
      <rect x="74" y="38" width="12" height="6" rx="2" fill="#D9980B" />

      {/* Sponge sticking out */}
      <rect x="88" y="48" width="22" height="15" rx="3" fill="#F2B01E" transform="rotate(12 88 48)" />
      {/* Sponge pores */}
      <circle cx="94" cy="54" r="1.5" fill="#D9980B" />
      <circle cx="102" cy="56" r="1.5" fill="#D9980B" />

      {/* Soft floating bubbles (CSS animated) */}
      <circle cx="62" cy="42" r="5" fill="#0E7C86" opacity="0.4" className="animate-pulse-subtle" />
      <circle cx="70" cy="30" r="3" fill="#F2B01E" opacity="0.6" />
      <circle cx="116" cy="40" r="4" fill="#0E7C86" opacity="0.5" />
      <circle cx="122" cy="52" r="2.5" fill="#E03A5C" opacity="0.5" />

      {/* CHC triangle ribbon watermark on bucket */}
      <polygon points="80,92 88,108 72,108" fill="#F2B01E" opacity="0.9" />
      <polygon points="80,95 85,105 75,105" fill="#0E7C86" />
    </svg>
  );
}

// 2. Verified Technician with Cap & Toolkit
export function IllustrationTechnician({ size = 120 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 160 160" fill="none" xmlns="http://www.w3.org/2000/svg">
      <circle cx="80" cy="80" r="68" fill="#FEF7E6" />
      <ellipse cx="80" cy="136" rx="50" ry="7" fill="#CBD5E1" opacity="0.6" />

      {/* Worker body */}
      <path d="M48 136 L48 110 C48 98 62 94 80 94 C98 94 112 98 112 110 L112 136 Z" fill="#0E7C86" />
      {/* Uniform collar */}
      <polygon points="80,108 72,94 88,94" fill="#0A5C64" />
      <polygon points="80,118 76,108 84,108" fill="#F2B01E" />

      {/* Head */}
      <circle cx="80" cy="74" r="18" fill="#FDECEF" />
      {/* Cap */}
      <path d="M60 68 C60 54 100 54 100 68 Z" fill="#0E7C86" />
      <path d="M58 68 L104 68 C106 68 108 70 106 72 L96 74 L60 74 Z" fill="#0A5C64" />
      {/* Cap logo star */}
      <circle cx="80" cy="62" r="2.5" fill="#F2B01E" />

      {/* Verified Shield Badge */}
      <g transform="translate(100, 84)">
        <path d="M12 0 L24 4 L24 14 C24 22 12 28 12 28 C12 28 0 22 0 14 L0 4 Z" fill="#F2B01E" />
        <path d="M6 13 L10 17 L18 9" stroke="#1F2937" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
      </g>
    </svg>
  );
}

// 3. Photo Inspection & Quality Check
export function IllustrationPhotoProof({ size = 120 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 160 160" fill="none" xmlns="http://www.w3.org/2000/svg">
      <circle cx="80" cy="80" r="68" fill="#EBF5F6" />
      <ellipse cx="80" cy="134" rx="46" ry="6" fill="#CBD5E1" opacity="0.6" />

      {/* Camera / Tablet frame */}
      <rect x="42" y="50" width="76" height="58" rx="6" fill="#0A5C64" />
      <rect x="47" y="55" width="66" height="48" rx="3" fill="#FFFFFF" />

      {/* Screen content split (Before & After) */}
      <rect x="49" y="57" width="30" height="44" fill="#F4F6F8" />
      <rect x="81" y="57" width="30" height="44" fill="#EBF5F6" />

      {/* Split divider line */}
      <line x1="80" y1="55" x2="80" y2="103" stroke="#CBD5E1" strokeWidth="1.5" strokeDasharray="3 2" />

      {/* Lens top bump */}
      <rect x="68" y="44" width="24" height="6" rx="2" fill="#0E7C86" />

      {/* Big verification checkmark circle */}
      <circle cx="108" cy="100" r="16" fill="#0E7C86" />
      <circle cx="108" cy="100" r="13" fill="#0E7C86" stroke="#FFFFFF" strokeWidth="2" />
      <path d="M102 100 L106 104 L114 96" stroke="#FFFFFF" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

// 4. Quick 30-Second Booking
export function IllustrationFastBooking({ size = 120 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 160 160" fill="none" xmlns="http://www.w3.org/2000/svg">
      <circle cx="80" cy="80" r="68" fill="#FEF7E6" />
      <ellipse cx="80" cy="134" rx="44" ry="6" fill="#CBD5E1" opacity="0.6" />

      {/* Mobile phone */}
      <rect x="54" y="38" width="52" height="92" rx="8" fill="#1F2937" />
      <rect x="58" y="46" width="44" height="76" rx="3" fill="#FFFFFF" />

      {/* Speaker bar */}
      <rect x="72" y="41" width="16" height="3" rx="1.5" fill="#4B5563" />

      {/* Screen UI bars */}
      <rect x="62" y="52" width="22" height="5" rx="1.5" fill="#0E7C86" />
      <rect x="62" y="61" width="36" height="12" rx="2" fill="#EBF5F6" />
      <rect x="62" y="77" width="36" height="12" rx="2" fill="#EBF5F6" />
      <rect x="62" y="93" width="36" height="12" rx="2" fill="#EBF5F6" />
      <rect x="62" y="110" width="36" height="8" rx="2" fill="#F2B01E" />

      {/* Lightning bolt badge */}
      <circle cx="108" cy="54" r="15" fill="#F2B01E" />
      <path d="M109 46 L103 54 L108 54 L107 62 L113 54 L108 54 Z" fill="#1F2937" />
    </svg>
  );
}

// 5. Empty State / No Results Clipboard
export function IllustrationEmptyState({ size = 100 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 140 140" fill="none" xmlns="http://www.w3.org/2000/svg">
      <circle cx="70" cy="70" r="58" fill="#F4F6F8" />
      
      {/* Clipboard board */}
      <rect x="42" y="36" width="56" height="74" rx="5" fill="#CBD5E1" />
      <rect x="46" y="42" width="48" height="64" rx="3" fill="#FFFFFF" />

      {/* Clip top */}
      <rect x="56" y="30" width="28" height="10" rx="3" fill="#0E7C86" />
      <circle cx="70" cy="35" r="2.5" fill="#FFFFFF" />

      {/* Lines on paper */}
      <rect x="52" y="54" width="36" height="4" rx="2" fill="#E2E8F0" />
      <rect x="52" y="64" width="28" height="4" rx="2" fill="#E2E8F0" />
      <rect x="52" y="74" width="32" height="4" rx="2" fill="#E2E8F0" />

      {/* Magnifier */}
      <circle cx="86" cy="86" r="14" fill="#FFFFFF" stroke="#0E7C86" strokeWidth="4" />
      <line x1="97" y1="97" x2="112" y2="112" stroke="#0E7C86" strokeWidth="5" strokeLinecap="round" />
      <circle cx="86" cy="86" r="8" fill="#EBF5F6" />
    </svg>
  );
}

// 6. Confetti & Shield Success Badge
export function IllustrationSuccessBadge({ size = 100 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 140 140" fill="none" xmlns="http://www.w3.org/2000/svg">
      <circle cx="70" cy="70" r="56" fill="#EBF5F6" />
      <circle cx="70" cy="70" r="44" fill="#0E7C86" />
      
      {/* Animated Check */}
      <path
        d="M54 70 L65 81 L86 60"
        fill="none"
        stroke="#FFFFFF"
        strokeWidth="6"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="animate-draw-check"
      />

      {/* Decorative stars / shapes */}
      <polygon points="32,38 35,44 42,45 37,50 38,57 32,53 26,57 27,50 22,45 29,44" fill="#F2B01E" />
      <polygon points="108,34 110,38 115,39 111,43 112,48 108,45 104,48 105,43 101,39 106,38" fill="#E03A5C" />
      <polygon points="106,98 108,102 113,103 109,107 110,112 106,109 102,112 103,107 99,103 104,102" fill="#F2B01E" />
    </svg>
  );
}
