import React from 'react';
import { NavLink } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';
import { useApp } from '../context/AppContext';
import { Home, Calendar, ShoppingBag, PhoneCall } from 'lucide-react';

export default function BottomNav() {
  const { t, lang, cartTotalCount } = useApp();
  const shouldReduceMotion = useReducedMotion();

  const navItems = [
    { to: '/home', icon: Home, label: t('navHome') },
    { to: '/bookings', icon: Calendar, label: t('navBookings') },
    {
      to: '/cart',
      icon: ShoppingBag,
      label: lang === 'ta' ? 'கார்ட்' : 'Cart',
      badge: cartTotalCount,
    },
    { to: '/support', icon: PhoneCall, label: t('navSupport') },
  ];

  return (
    <nav className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-[430px] z-40 bg-white rounded-t-2xl border-t border-[#E5E7EB] shadow-[0_-2px_10px_rgba(0,0,0,0.04)]">
      <div className="grid grid-cols-4 py-2 px-2 gap-1">
        {navItems.map(({ to, icon: Icon, label, badge }) => (
          <NavLink
            key={to}
            to={to}
            className={({ isActive }) =>
              `relative flex flex-col items-center justify-center py-1.5 px-2 rounded-xl text-center transition-colors ${
                isActive ? 'text-[#0A5C64]' : 'text-gray-500 hover:text-gray-800'
              }`
            }
          >
            {({ isActive }) => (
              <>
                {isActive && (
                  <motion.div
                    layoutId={shouldReduceMotion ? undefined : 'customerNavIndicator'}
                    className="absolute inset-0 bg-[#E8F5F5] rounded-xl -z-0"
                    transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                  />
                )}
                <motion.div
                  className="z-10 relative"
                  whileTap={shouldReduceMotion ? undefined : { scale: 0.9 }}
                  transition={{ duration: 0.15 }}
                >
                  <Icon
                    size={20}
                    strokeWidth={isActive ? 2.3 : 1.75}
                    className={isActive ? 'text-[#0A5C64]' : 'text-gray-500'}
                  />
                  {badge > 0 && (
                    <span className="absolute -top-1.5 -right-2.5 min-w-[16px] h-[16px] px-1 rounded-full bg-[#0E7C86] text-white text-xs font-extrabold tabular-num flex items-center justify-center border border-white">
                      {badge}
                    </span>
                  )}
                </motion.div>
                <span
                  className={`z-10 text-xs mt-1 leading-none font-body ${
                    isActive ? 'font-semibold text-[#0A5C64]' : 'font-normal text-gray-500'
                  }`}
                >
                  {label}
                </span>
              </>
            )}
          </NavLink>
        ))}
      </div>
    </nav>
  );
}
