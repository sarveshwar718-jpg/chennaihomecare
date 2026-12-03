import React from 'react';

export function SkeletonLine({ width = 'w-full', height = 'h-3', className = '' }) {
  return (
    <div
      className={`${width} ${height} bg-gray-200 rounded animate-pulse ${className}`}
    />
  );
}

export function SkeletonCard() {
  return (
    <div className="bg-white border border-[#E5E7EB] rounded-xl p-4 space-y-3 shadow-soft">
      <div className="flex items-center justify-between">
        <SkeletonLine width="w-24" height="h-3.5" />
        <SkeletonLine width="w-16" height="h-4" className="rounded-md" />
      </div>
      <SkeletonLine width="w-3/4" height="h-4" />
      <div className="space-y-1.5 pt-1">
        <SkeletonLine width="w-full" height="h-2.5" />
        <SkeletonLine width="w-2/3" height="h-2.5" />
      </div>
      <div className="flex items-center justify-between pt-2 border-t border-gray-100">
        <SkeletonLine width="w-20" height="h-3" />
        <SkeletonLine width="w-14" height="h-6" className="rounded-lg" />
      </div>
    </div>
  );
}

export function SkeletonGrid({ count = 4 }) {
  return (
    <div className="space-y-3">
      {Array.from({ length: count }).map((_, i) => (
        <SkeletonCard key={i} />
      ))}
    </div>
  );
}
