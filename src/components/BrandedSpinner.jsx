import React from 'react';
import LogoMark from './LogoMark';

export default function BrandedSpinner({ size = 40, text = '' }) {
  return (
    <div className="flex flex-col items-center justify-center gap-2.5 py-4">
      <LogoMark size={size} showLabels={false} animated="spin" />
      {text && (
        <span className="text-xs font-body font-semibold text-gray-600">
          {text}
        </span>
      )}
    </div>
  );
}
