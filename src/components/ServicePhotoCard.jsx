import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Home } from 'lucide-react';

/**
 * Shared 3-column service card matching the clean agency grid layout:
 * - White rounded box (22px), 8px padding, thin border
 * - 4:5 rounded photo (16px) with lazy loading & light grey fallback placeholder
 * - Optional deep-teal NEW pill at top-right
 * - Centered bold deep-teal label below
 */
export default function ServicePhotoCard({
  item,
  index = 0,
  lang = 'en',
  onSelect,
  shouldReduceMotion = false,
}) {
  const [imgError, setImgError] = useState(false);
  const title = lang === 'ta' ? item.nameTamil : item.name;

  return (
    <motion.button
      type="button"
      onClick={onSelect}
      initial={shouldReduceMotion ? false : { opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{
        duration: shouldReduceMotion ? 0 : 0.25,
        delay: shouldReduceMotion ? 0 : index * 0.06,
        ease: 'easeOut',
      }}
      whileTap={shouldReduceMotion ? undefined : { scale: 0.97 }}
      className="group bg-white border border-[#E5E7EB] rounded-[22px] p-2 flex flex-col items-center text-center shadow-xs hover:border-[#0E7C86] transition-colors w-full"
    >
      {/* Top 4:5 photo or house icon tile for More */}
      <div className="relative w-full aspect-[4/5] rounded-[16px] overflow-hidden bg-[#F1F3F5] flex items-center justify-center">
        {item.isMore ? (
          <div className="w-full h-full bg-[#EEF3F5] flex items-center justify-center group-active:scale-105 transition-transform duration-200">
            <div className="w-14 h-14 rounded-2xl bg-[#0A5C64] text-white flex items-center justify-center shadow-sm">
              <Home size={28} strokeWidth={2.2} />
            </div>
          </div>
        ) : !imgError && item.image ? (
          <img
            src={item.image}
            alt={title}
            loading="lazy"
            onError={() => setImgError(true)}
            className="w-full h-full object-cover object-top group-active:scale-105 transition-transform duration-200"
          />
        ) : (
          <div className="w-full h-full bg-[#E5E7EB] flex items-center justify-center p-2">
            <span className="text-xs font-semibold text-gray-600 font-body leading-tight">
              {title}
            </span>
          </div>
        )}

        {/* Optional NEW tag at top-right */}
        {item.isNew && (
          <span className="absolute top-1.5 right-1.5 bg-[#0A5C64] text-white text-xs font-semibold px-2 py-0.5 rounded-full font-body">
            New
          </span>
        )}
      </div>

      {/* Centered deep-teal service label */}
      <span className="mt-2 mb-0.5 text-sm font-semibold text-[#0A5C64] font-body leading-tight truncate w-full px-1">
        {title}
      </span>
    </motion.button>
  );
}
