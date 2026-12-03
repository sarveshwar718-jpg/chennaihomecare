import React from 'react';
import { motion, useReducedMotion } from 'framer-motion';

/**
 * Reusable Chennai Homes Care SVG LogoMark traced directly from public/logo.jpg.
 * Solid brand colors only, no gradients:
 * - Left ribbon: Yellow #F2B01E (overlap shade #C98E14)
 * - Right ribbon: Red #E03A5C (overlap shade #AA2440)
 * - Bottom ribbon: Teal #44AEAE (overlap shade #2D8484)
 * - Label boxes: CHENNAI (#E03A5C), HOMES (#0E7C86), CARE (#F2B01E)
 *
 * Props:
 * - size: width in px (aspect ratio auto-scales)
 * - showLabels: show CHENNAI | HOMES | CARE bar (default true)
 * - animated: false | 'intro' | 'spin'
 * - layoutId: optional Framer Motion layoutId for splash -> login shared handoff
 */
export default function LogoMark({
  size = 120,
  showLabels = true,
  animated = false,
  layoutId,
  className = '',
}) {
  const shouldReduceMotion = useReducedMotion();
  const viewBox = showLabels ? '0 0 240 256' : '0 0 240 212';
  const aspectHeight = showLabels ? Math.round((size * 256) / 240) : Math.round((size * 212) / 240);

  const isIntro = animated === 'intro' && !shouldReduceMotion;
  const isSpin = animated === 'spin';

  const labelBoxes = [
    {
      key: 'chennai',
      text: 'CHENNAI',
      x: 6,
      w: 94,
      textX: 53,
      fill: '#E03A5C',
      delay: 1.6,
    },
    {
      key: 'homes',
      text: 'HOMES',
      x: 104,
      w: 72,
      textX: 140,
      fill: '#0E7C86',
      delay: 1.7,
    },
    {
      key: 'care',
      text: 'CARE',
      x: 180,
      w: 54,
      textX: 207,
      fill: '#F2B01E',
      delay: 1.8,
    },
  ];

  return (
    <motion.div
      layoutId={layoutId}
      style={{ width: size, height: aspectHeight }}
      className={`inline-flex items-center justify-center flex-shrink-0 ${className}`}
    >
      <svg
        width={size}
        height={aspectHeight}
        viewBox={viewBox}
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        role="img"
        aria-label="Chennai Homes Care Logo"
        style={{ overflow: 'visible' }}
      >
        {/* Triangle Ribbon Group */}
        <motion.g
          style={{ transformOrigin: '120px 134px' }}
          animate={
            isSpin && !shouldReduceMotion
              ? { rotate: 360 }
              : isIntro
              ? { scale: [1, 1.04, 1] }
              : undefined
          }
          transition={
            isSpin && !shouldReduceMotion
              ? { repeat: Infinity, duration: 1.2, ease: 'linear' }
              : isIntro
              ? { delay: 1.4, duration: 0.3, ease: 'easeOut' }
              : undefined
          }
        >
          {/* 1. Teal bottom ribbon (#44AEAE): 0.2s to 0.8s slides in from left */}
          <motion.g
            initial={isIntro ? { x: -85, opacity: 0 } : false}
            animate={isIntro ? { x: 0, opacity: 1 } : undefined}
            transition={isIntro ? { delay: 0.2, duration: 0.6, ease: 'easeOut' } : undefined}
          >
            <polygon points="12,206 30.5,172 171.5,172 190,206" fill="#44AEAE" />
            {/* Solid darker overlap shade on right where red crosses over teal */}
            <polygon points="157,172 171.5,172 190,206 175.5,206" fill="#2D8484" />
          </motion.g>

          {/* 2. Yellow left ribbon (#F2B01E): 0.5s to 1.1s slides up along its angle */}
          <motion.g
            initial={isIntro ? { x: -55, y: 100, opacity: 0 } : false}
            animate={isIntro ? { x: 0, y: 0, opacity: 1 } : undefined}
            transition={isIntro ? { delay: 0.5, duration: 0.6, ease: 'easeOut' } : undefined}
          >
            <polygon points="30.5,172 120,8 139,42.8 68.5,172" fill="#F2B01E" />
            {/* Solid darker yellow shade just above bottom-left teal junction */}
            <polygon points="30.5,172 34.5,164.5 72.5,164.5 68.5,172" fill="#C98E14" />
          </motion.g>

          {/* 3. Red right ribbon (#E03A5C): 0.8s to 1.4s slides down along its angle */}
          <motion.g
            initial={isIntro ? { x: -55, y: -100, opacity: 0 } : false}
            animate={isIntro ? { x: 0, y: 0, opacity: 1 } : undefined}
            transition={isIntro ? { delay: 0.8, duration: 0.6, ease: 'easeOut' } : undefined}
          >
            <polygon points="120,77.7 139,42.8 228,206 190,206" fill="#E03A5C" />
            {/* Solid darker red overlap shade where yellow crosses red near apex */}
            <polygon points="120,77.7 139,42.8 145,53.8 126,88.7" fill="#AA2440" />
          </motion.g>
        </motion.g>

        {/* Three Label Boxes: CHENNAI (Red), HOMES (Teal), CARE (Yellow) */}
        {showLabels &&
          labelBoxes.map((box) => (
            <motion.g
              key={box.key}
              initial={isIntro ? { y: 12, opacity: 0 } : false}
              animate={isIntro ? { y: 0, opacity: 1 } : undefined}
              transition={
                isIntro
                  ? { delay: box.delay, duration: 0.35, ease: 'easeOut' }
                  : undefined
              }
            >
              <rect x={box.x} y={218} width={box.w} height={29} fill={box.fill} />
              <text
                x={box.textX}
                y={238}
                textAnchor="middle"
                fill="#FFFFFF"
                fontFamily="'Bricolage Grotesque', 'Catamaran', sans-serif"
                fontWeight="800"
                fontSize="16.5"
                letterSpacing="0.4"
              >
                {box.text}
              </text>
            </motion.g>
          ))}
      </svg>
    </motion.div>
  );
}
