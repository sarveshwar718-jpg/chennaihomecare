import React from 'react';
import { NavLink } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useApp } from '../context/AppContext';
import { Briefcase, CheckSquare, User } from 'lucide-react';

export default function WorkerBottomNav() {
  const { t } = useApp();

  const navItems = [
    { to: '/worker/jobs', icon: Briefcase, label: t('workerJobs') },
    { to: '/worker/my-work', icon: CheckSquare, label: t('workerMyWork') },
    { to: '/worker/profile', icon: User, label: t('workerProfile') },
  ];

  return (
    <nav className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-[430px] z-40 bg-white border-t border-[#E5E7EB] shadow-[0_-2px_10px_rgba(0,0,0,0.04)]">
      <div className="grid grid-cols-3 py-1.5 px-2">
        {navItems.map(({ to, icon: Icon, label }) => (
          <NavLink
            key={to}
            to={to}
            className={({ isActive }) =>
              `relative flex flex-col items-center justify-center py-1.5 px-2 rounded-lg text-center transition-colors ${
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
                    layoutId="workerNavIndicator"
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
                    size={20}
                    strokeWidth={isActive ? 2.2 : 1.75}
                    className={isActive ? 'text-chc-teal' : 'text-gray-500'}
                  />
                </motion.div>
                <span
                  className={`z-10 text-xs mt-1 leading-none font-body ${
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
