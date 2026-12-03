import React from 'react';
import LogoMark from './LogoMark';

export default function Logo({ size = 48, className = '', showText = true, showLabels = true }) {
  return (
    <div className={`flex items-center gap-2.5 ${className}`}>
      <div
        style={{ width: size, height: size }}
        className="flex-shrink-0 bg-white border border-gray-200 rounded-lg p-1 flex items-center justify-center overflow-hidden"
      >
        <LogoMark size={Math.max(20, size - 8)} showLabels={showLabels} />
      </div>
      {showText && (
        <div className="flex flex-col">
          <span className="font-heading font-extrabold text-gray-900 tracking-tight leading-none text-base">
            Chennai Homes Care
          </span>
          <span className="font-body text-xs text-chc-teal font-semibold mt-0.5">
            Home maintenance services
          </span>
        </div>
      )}
    </div>
  );
}
