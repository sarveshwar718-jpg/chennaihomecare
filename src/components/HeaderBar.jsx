import React from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';
import { useApp } from '../context/AppContext';
import Logo from './Logo';
import { Globe, ArrowLeft, ShoppingBag } from 'lucide-react';

export default function HeaderBar({ title, onBack, subtitle, showCart }) {
  const navigate = useNavigate();
  const location = useLocation();
  const shouldReduceMotion = useReducedMotion();
  const { lang, toggleLanguage, cartTotalCount, cartBumpTrigger, verifiedRole } = useApp();

  // Cart is strictly for customer screens only; workers & admin routes never show it
  const isStaffRoute =
    location.pathname.startsWith('/worker') || location.pathname.startsWith('/admin');
  const shouldShowCart =
    showCart !== undefined
      ? showCart && verifiedRole !== 'worker' && !isStaffRoute
      : verifiedRole !== 'worker' && !isStaffRoute;

  return (
    <header className="bg-white border-b border-[#E5E7EB] px-4 py-3 sticky top-0 z-30 shadow-[0_1px_3px_rgba(0,0,0,0.03)]">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2.5 min-w-0">
          {onBack ? (
            <button
              type="button"
              onClick={onBack}
              className="p-1.5 -ml-1 rounded border border-[#E5E7EB] bg-[#F4F6F8] hover:bg-[#EEF0F1] text-gray-700 active:scale-95 transition-transform"
              aria-label="Go back"
            >
              <ArrowLeft size={16} strokeWidth={2} />
            </button>
          ) : null}

          {title ? (
            <div className="min-w-0">
              <h1 className="text-base font-extrabold text-gray-900 truncate font-heading leading-tight">
                {title}
              </h1>
              {subtitle && (
                <p className="text-xs text-gray-500 truncate mt-0.5 font-normal">
                  {subtitle}
                </p>
              )}
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <Logo size={34} showText={true} showLabels={false} />
            </div>
          )}
        </div>

        <div className="flex items-center gap-2 flex-shrink-0">
          {shouldShowCart && (
            <button
              id="header-cart-icon"
              type="button"
              onClick={() => navigate('/cart')}
              aria-label="Open Cart"
              className="relative p-1.5 rounded-lg border border-[#E5E7EB] bg-[#F4F6F8] hover:bg-white text-[#0A5C64] active:scale-95 transition-all shadow-xs"
            >
              <ShoppingBag size={18} strokeWidth={2.1} />
              {cartTotalCount > 0 && (
                <motion.span
                  key={cartBumpTrigger}
                  initial={shouldReduceMotion ? false : { scale: 0.75 }}
                  animate={shouldReduceMotion ? { scale: 1 } : { scale: [1, 1.35, 1] }}
                  transition={{ duration: 0.25 }}
                  className="absolute -top-1.5 -right-1.5 min-w-[18px] h-[18px] px-1 rounded-full bg-[#0E7C86] text-white text-xs font-semibold tabular-num flex items-center justify-center border-2 border-white"
                >
                  {cartTotalCount}
                </motion.span>
              )}
            </button>
          )}

          {/* Language Switcher Badge Button */}
          <button
            type="button"
            onClick={toggleLanguage}
            className="inline-flex items-center gap-1.5 text-xs font-semibold px-2.5 py-1.5 rounded-md border border-[#E5E7EB] bg-[#F4F6F8] hover:bg-white text-gray-800 active:scale-95 transition-transform shadow-soft"
            title={lang === 'en' ? 'தமிழில் படிக்க' : 'Switch to English'}
          >
            <Globe size={13} className="text-chc-teal" strokeWidth={2} />
            <span className="font-body text-xs font-semibold">
              {lang === 'en' ? 'தமிழ்' : 'English'}
            </span>
          </button>
        </div>
      </div>
    </header>
  );
}
