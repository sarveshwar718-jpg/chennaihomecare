import React from 'react';
import { NavLink } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useApp } from '../context/AppContext';
import { Calendar, Users, BarChart3, User, Layers } from 'lucide-react';

export default function AdminBottomNav() {
  const { t, adminRole } = useApp();

  const navItems = [
    { to: '/admin/bookings', icon: Calendar, label: t('adminBookings') },
    { to: '/admin/workers', icon: Users, label: t('adminWorkers') },
    ...(adminRole === 'super_admin'
      ? [{ to: '/admin/services', icon: Layers, label: 'Services' }]
      : []),
    { to: '/admin/dashboard', icon: BarChart3, label: t('adminDashboard') },
    { to: '/admin/profile', icon: User, label: t('adminProfile') },
  ];

  return (
    <nav className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-[430px] z-40 bg-white border-t border-[#E5E7EB] shadow-[0_-2px_10px_rgba(0,0,0,0.04)]">
      <div
        className={`grid py-1.5 px-1.5 ${
          navItems.length === 5 ? 'grid-cols-5' : 'grid-cols-4'
        }`}
      >
        {navItems.map(({ to, icon: Icon, label }) => (
          <NavLink
            key={to}
            to={to}
            className={({ isActive }) =>
              `relative flex flex-col items-center justify-center py-1.5 px-1 rounded-lg text-center transition-colors ${
                isActive
                  ? 'text-chc-teal font-semibold'
                  : 'text-gray-500 hover:text-gray-800'
              }`
            }
          >
            {({ isActive }) => (
              <>
                {isActive && (
                  <motion.div
                    layoutId="adminNavIndicator"
                    className="absolute inset-0 bg-[#E8F5F5] rounded-lg -z-0"
                    transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                  />
                )}
                <motion.div
                  className="z-10"
                  whileTap={{ scale: 0.88 }}
                  transition={{ duration: 0.15 }}
                >
                  <Icon
                    size={19}
                    strokeWidth={isActive ? 2.2 : 1.75}
                    className={isActive ? 'text-chc-teal' : 'text-gray-500'}
                  />
                </motion.div>
                <span
                  className={`z-10 text-xs mt-1 leading-none font-body truncate w-full px-0.5 ${
                    isActive ? 'font-semibold text-chc-teal' : 'font-normal text-gray-500'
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
