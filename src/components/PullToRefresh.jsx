import React, { useState, useRef } from 'react';
import LogoMark from './LogoMark';

/**
 * Lightweight pull-to-refresh wrapper displaying the spinning CHC triangle ribbons.
 */
export default function PullToRefresh({ onRefresh, children }) {
  const [pullY, setPullY] = useState(0);
  const [refreshing, setRefreshing] = useState(false);
  const startYRef = useRef(0);
  const pullingRef = useRef(false);

  const handleTouchStart = (e) => {
    if (window.scrollY === 0 && !refreshing) {
      startYRef.current = e.touches[0].clientY;
      pullingRef.current = true;
    }
  };

  const handleTouchMove = (e) => {
    if (!pullingRef.current || refreshing) return;
    const delta = e.touches[0].clientY - startYRef.current;
    if (delta > 0 && window.scrollY === 0) {
      setPullY(Math.min(72, delta * 0.45));
    } else {
      setPullY(0);
    }
  };

  const handleTouchEnd = async () => {
    pullingRef.current = false;
    if (pullY >= 52 && !refreshing) {
      setRefreshing(true);
      setPullY(52);
      try {
        if (onRefresh) await onRefresh();
        await new Promise((r) => setTimeout(r, 700));
      } finally {
        setRefreshing(false);
        setPullY(0);
      }
    } else {
      setPullY(0);
    }
  };

  return (
    <div
      onTouchStart={handleTouchStart}
      onTouchMove={handleTouchMove}
      onTouchEnd={handleTouchEnd}
      className="relative"
    >
      {(pullY > 10 || refreshing) && (
        <div
          style={{ height: refreshing ? 52 : pullY }}
          className="flex items-center justify-center overflow-hidden bg-[#F4F6F8] transition-all"
        >
          <LogoMark size={28} showLabels={false} animated={refreshing ? 'spin' : false} />
        </div>
      )}
      {children}
    </div>
  );
}
