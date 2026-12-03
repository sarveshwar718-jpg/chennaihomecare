import React from 'react';
import { motion } from 'framer-motion';
import { useApp } from '../context/AppContext';
import { Check } from 'lucide-react';
import { BOOKING_STATUS_STEPS } from '../utils/constants';

export default function StatusTracker({ currentIndex = 0 }) {
  const { lang } = useApp();

  const progressPercent = Math.min(
    100,
    Math.max(0, (currentIndex / (BOOKING_STATUS_STEPS.length - 1)) * 100)
  );

  return (
    <div className="w-full py-3">
      <div className="relative flex items-center justify-between">
        {/* Background track line */}
        <div className="absolute left-3 right-3 top-3.5 h-[2px] bg-[#E5E7EB] -z-0" />
        
        {/* Animated Progress connector line */}
        <motion.div
          className="absolute left-3 top-3.5 h-[2px] bg-chc-teal -z-0 origin-left"
          initial={{ width: 0 }}
          animate={{
            width: `calc(${progressPercent}% - 24px)`,
          }}
          transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
        />

        {BOOKING_STATUS_STEPS.map((step, idx) => {
          const isDone = idx < currentIndex;
          const isCurrent = idx === currentIndex;
          const label = lang === 'ta' ? step.labelTamil : step.label;

          return (
            <div key={step.key} className="flex flex-col items-center flex-1 z-10">
              <motion.div
                initial={false}
                animate={{
                  scale: isCurrent ? [1, 1.08, 1] : 1,
                }}
                transition={{
                  repeat: isCurrent ? Infinity : 0,
                  repeatDelay: 2,
                  duration: 0.6,
                }}
                className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-semibold border transition-colors ${
                  isDone
                    ? 'bg-chc-teal text-white border-chc-teal shadow-sm'
                    : isCurrent
                    ? 'bg-white text-chc-teal border-2 border-chc-teal font-semibold ring-2 ring-teal-100 shadow-sm'
                    : 'bg-white text-gray-400 border-[#E5E7EB]'
                }`}
              >
                {isDone ? (
                  <motion.div
                    initial={{ scale: 0, rotate: -30 }}
                    animate={{ scale: 1, rotate: 0 }}
                    transition={{ type: 'spring', stiffness: 400, damping: 25 }}
                  >
                    <Check size={14} strokeWidth={3} />
                  </motion.div>
                ) : (
                  <span className="font-body text-xs">{idx + 1}</span>
                )}
              </motion.div>

              <span
                className={`text-xs text-center mt-1.5 leading-tight px-0.5 font-body ${
                  isCurrent
                    ? 'font-semibold text-chc-teal'
                    : isDone
                    ? 'font-normal text-gray-800'
                    : 'text-gray-400'
                }`}
              >
                {label}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
