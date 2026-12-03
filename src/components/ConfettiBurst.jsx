import React from 'react';

/**
 * Confetti burst made strictly from CHC logo colors (Teal #0E7C86, Yellow #F2B01E, Red #E03A5C)
 */
export default function ConfettiBurst() {
  const particles = [
    { x: -60, y: -70, color: '#0E7C86', shape: 'rect', delay: '0.05s', rot: 45 },
    { x: -30, y: -90, color: '#F2B01E', shape: 'circle', delay: '0.1s', rot: 12 },
    { x: 10, y: -95, color: '#E03A5C', shape: 'rect', delay: '0.02s', rot: 60 },
    { x: 45, y: -80, color: '#0E7C86', shape: 'circle', delay: '0.15s', rot: 30 },
    { x: 70, y: -60, color: '#F2B01E', shape: 'rect', delay: '0.08s', rot: 80 },
    { x: -75, y: -30, color: '#E03A5C', shape: 'rect', delay: '0.12s', rot: 15 },
    { x: 80, y: -25, color: '#0E7C86', shape: 'circle', delay: '0.2s', rot: 45 },
    { x: -45, y: -110, color: '#F2B01E', shape: 'rect', delay: '0.18s', rot: 90 },
    { x: 35, y: -115, color: '#E03A5C', shape: 'circle', delay: '0.06s', rot: 25 },
    { x: -10, y: -125, color: '#0E7C86', shape: 'rect', delay: '0.14s', rot: 75 },
    { x: 60, y: -100, color: '#F2B01E', shape: 'rect', delay: '0.22s', rot: 35 },
  ];

  return (
    <div className="absolute inset-0 pointer-events-none flex items-center justify-center overflow-hidden z-20">
      <div className="relative w-1 h-1">
        {particles.map((p, i) => (
          <div
            key={i}
            className="absolute rounded-sm animate-confetti"
            style={{
              width: p.shape === 'circle' ? 8 : 10,
              height: p.shape === 'circle' ? 8 : 5,
              borderRadius: p.shape === 'circle' ? '999px' : '2px',
              backgroundColor: p.color,
              transform: `translate(${p.x}px, ${p.y}px) rotate(${p.rot}deg)`,
              animationDelay: p.delay,
            }}
          />
        ))}
      </div>
    </div>
  );
}
