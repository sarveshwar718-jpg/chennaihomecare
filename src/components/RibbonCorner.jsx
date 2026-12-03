import React from 'react';

/**
 * Subtle geometric triangle ribbon corner accent derived from CHC logo ribbons
 * (Yellow #F2B01E, Teal #0E7C86, Red #E03A5C)
 */
export default function RibbonCorner({ position = 'top-right', size = 28 }) {
  const isRight = position.includes('right');
  const isTop = position.includes('top');

  return (
    <div
      className={`absolute ${isTop ? 'top-0' : 'bottom-0'} ${isRight ? 'right-0' : 'left-0'} pointer-events-none z-10`}
      style={{ width: size, height: size }}
      aria-hidden="true"
    >
      <svg
        viewBox="0 0 40 40"
        className="w-full h-full"
        style={{
          transform: `${!isRight ? 'scaleX(-1)' : ''} ${!isTop ? 'scaleY(-1)' : ''}`,
        }}
      >
        {/* Yellow ribbon triangle */}
        <polygon points="40,0 40,24 16,0" fill="#F2B01E" />
        {/* Teal ribbon triangle */}
        <polygon points="40,0 40,16 24,0" fill="#0E7C86" />
        {/* Red accent strip */}
        <polygon points="40,0 40,8 32,0" fill="#E03A5C" />
      </svg>
    </div>
  );
}
