import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useApp } from '../context/AppContext';
import HeaderBar from '../components/HeaderBar';
import BottomNav from '../components/BottomNav';
import RibbonCorner from '../components/RibbonCorner';
import { BRAND, formatPhoneDisplay } from '../utils/constants';
import { Phone, Globe, ExternalLink, LogOut, User, Shield, ArrowRight } from 'lucide-react';

export default function ProfileScreen() {
  const navigate = useNavigate();
  const { lang, t, logout, user, verifiedRole, switchViewMode } = useApp();
  const [confirmLogout, setConfirmLogout] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/login', { replace: true });
  };

  return (
    <div className="mobile-viewport pb-24 bg-[#F4F6F8]">
      <HeaderBar title={t('contactSupport')} />

      <div className="p-4 space-y-4">
        {/* Return to Admin Portal Banner (Admins viewing as Customer only) */}
        {verifiedRole === 'admin' && (
          <div className="agency-card p-3 bg-white border-2 border-chc-teal flex items-center justify-between shadow-xs">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-[#E8F5F5] text-chc-teal flex items-center justify-center flex-shrink-0">
                <Shield size={16} />
              </div>
              <div>
                <span className="text-xs font-semibold text-gray-500 font-body">
                  Administrator Active
                </span>
                <p className="text-xs font-semibold text-gray-900 font-body">
                  Viewing in Customer Mode
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => {
                switchViewMode('admin');
                navigate('/admin/bookings');
              }}
              className="py-1.5 px-3 bg-chc-teal hover:bg-[#0A5C64] text-white rounded-md text-xs font-semibold font-body flex items-center gap-1 active:scale-95 transition-all shadow-xs"
            >
              <span>Admin Panel</span>
              <ArrowRight size={13} />
            </button>
          </div>
        )}

        {/* Single Customer Care Number Box */}
        <div className="agency-card p-4 bg-chc-teal text-white relative overflow-hidden shadow-sm">
          <RibbonCorner size={32} position="top-right" />
          <div className="flex items-start justify-between">
            <div>
              <span className="text-xs font-semibold text-teal-200  font-body">
                {t('headOffice')}
              </span>
              <h2 className="text-base font-semibold mt-0.5 font-body">
                Chennai Homes Care
              </h2>
              <p className="text-sm text-white mt-1 tabular-num font-semibold">
                {BRAND.customerCare}
              </p>
              <p className="text-xs text-teal-100 mt-0.5 opacity-90">
                Mon - Sun: 7:00 AM - 10:00 PM
              </p>
            </div>
            <a
              href={`tel:${BRAND.customerCare}`}
              className="bg-white text-chc-teal text-xs font-semibold font-body py-2 px-3.5 rounded-lg active:scale-95 transition-all inline-flex items-center gap-1.5 shadow-sm"
            >
              <Phone size={13} strokeWidth={2.2} />
              <span>{t('callNow')}</span>
            </a>
          </div>
        </div>

        {/* Website & Official Info Box */}
        <div className="agency-card p-4 bg-white space-y-3">
          <div className="flex items-center justify-between pb-3 border-b border-[#F1F3F5]">
            <div className="flex items-center gap-2">
              <Globe size={16} className="text-chc-teal" strokeWidth={2} />
              <span className="text-xs font-semibold text-gray-800 font-body">Official Website</span>
            </div>
            <a
              href={`https://${BRAND.website}`}
              target="_blank"
              rel="noreferrer"
              className="text-xs tabular-num font-semibold text-chc-teal hover:underline flex items-center gap-1 font-body"
            >
              <span>{BRAND.website}</span>
              <ExternalLink size={12} />
            </a>
          </div>

          <div className="text-xs text-gray-500 leading-relaxed font-normal">
            Chennai Homes Care provides certified residential and commercial cleaning, painting, plumbing, electrical, carpentry, renovation, and pest control services throughout Chennai district.
          </div>
        </div>

        {/* Account Details & Logout Box */}
        <div className="agency-card p-3.5 bg-white space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-[#E8F5F5] border border-teal-200 text-chc-teal flex items-center justify-center font-semibold text-xs">
                <User size={16} strokeWidth={2} />
              </div>
              <div>
                <span className="text-xs text-gray-400 font-semibold  block font-body">
                  Logged in Account
                </span>
                <p className="text-sm font-semibold text-gray-900 tabular-num">
                  {formatPhoneDisplay(user?.phone || '9840123456')}
                </p>
              </div>
            </div>
            <span className="text-xs font-semibold text-chc-teal bg-[#E8F5F5] px-2 py-0.5 rounded-md border border-teal-200 font-body">
              Customer
            </span>
          </div>

          <AnimatePresence>
            {confirmLogout ? (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="border border-[#E5E7EB] rounded-lg p-3 bg-[#F9FAFB] text-center space-y-2.5"
              >
                <p className="text-xs text-gray-800 font-semibold font-body">
                  {lang === 'ta' ? 'நிச்சயமாக வெளியேற விரும்புகிறீர்களா?' : 'Are you sure you want to log out?'}
                </p>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setConfirmLogout(false)}
                    className="flex-1 border border-[#E5E7EB] bg-white text-gray-700 text-xs font-semibold py-2 rounded-md active:scale-95 transition-all"
                  >
                    {t('cancel')}
                  </button>
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="flex-1 bg-chc-red text-white text-xs font-semibold py-2 rounded-md active:scale-95 transition-all shadow-xs"
                  >
                    {t('logout')}
                  </button>
                </div>
              </motion.div>
            ) : (
              <motion.button
                type="button"
                whileTap={{ scale: 0.98 }}
                onClick={() => setConfirmLogout(true)}
                className="w-full border border-[#E5E7EB] rounded-lg p-2.5 bg-[#F9FAFB] hover:bg-[#F4F6F8] text-xs font-semibold text-gray-700 flex items-center justify-center gap-1.5 transition-colors font-body"
              >
                <LogOut size={14} className="text-chc-red" strokeWidth={2} />
                <span>{t('logout')}</span>
              </motion.button>
            )}
          </AnimatePresence>
        </div>
      </div>

      <BottomNav />
    </div>
  );
}
