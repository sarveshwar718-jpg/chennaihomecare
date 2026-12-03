import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useApp } from '../../context/AppContext';
import HeaderBar from '../../components/HeaderBar';
import AdminBottomNav from '../../components/AdminBottomNav';
import RibbonCorner from '../../components/RibbonCorner';
import { formatPhoneDisplay } from '../../utils/constants';
import { LogOut, ShieldCheck, Building2, Home, ArrowRight, QrCode, Layers } from 'lucide-react';

export default function AdminProfileScreen() {
  const navigate = useNavigate();
  const { lang, t, logout, user, adminBranch, adminRole, switchViewMode } = useApp();
  const [confirmLogout, setConfirmLogout] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/login', { replace: true });
  };

  return (
    <div className="mobile-viewport pb-24 bg-[#F4F6F8]">
      <HeaderBar title={t('adminProfile')} />

      <div className="p-4 space-y-4">
        {/* Admin Card */}
        <div className="agency-card p-4 bg-chc-teal text-white relative overflow-hidden shadow-sm">
          <RibbonCorner size={32} position="top-right" />
          <div className="flex items-start gap-3">
            <div className="w-12 h-12 rounded-lg bg-white text-chc-teal flex items-center justify-center font-semibold text-lg flex-shrink-0 font-body shadow-sm">
              A
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-1.5">
                <h2 className="text-base font-semibold font-body truncate">{user?.name || 'Branch Admin'}</h2>
                <ShieldCheck size={16} className="text-yellow-300 flex-shrink-0" />
              </div>
              <p className="text-xs text-teal-100 mt-0.5 truncate font-normal">
                {adminRole === 'super_admin' ? 'Super Admin (Head Office)' : 'Branch Coordinator'}
              </p>
              <p className="text-xs tabular-num text-teal-100 mt-1 font-semibold">
                Direct line: +91 {formatPhoneDisplay(user?.phone || '9087007800')}
              </p>
            </div>
          </div>
        </div>

        {/* Scope info */}
        <div className="agency-card p-4 bg-white space-y-2">
          <span className="text-xs font-semibold text-gray-900  block font-body">
            Assigned Permission Scope
          </span>
          <div className="flex items-start gap-2.5 text-xs text-gray-700">
            <div className="w-7 h-7 rounded-md bg-[#E8F5F5] text-chc-teal flex items-center justify-center flex-shrink-0 mt-0.5">
              <Building2 size={14} strokeWidth={2} />
            </div>
            <div>
              <p className="font-semibold text-gray-900 font-body capitalize">
                {adminBranch === 'all' ? 'All Chennai Branches & Central Operations' : `${adminBranch} Branch`}
              </p>
              <p className="text-gray-500 text-xs mt-0.5 leading-relaxed font-normal">
                Authorized to dispatch certified field technicians, manage enquiries, and balance branch job loads.
              </p>
            </div>
          </div>
        </div>

        {/* Session Security Details */}
        <div className="border border-[#E5E7EB] rounded-xl p-3.5 bg-white text-xs text-gray-600 leading-relaxed font-normal">
          Authorized personnel only. All worker dispatches, customer calls, and job reassignments are logged with digital audit timestamps.
        </div>

        {/* Super Admin Only: Company Payment QR Settings */}
        {adminRole === 'super_admin' && (
          <div className="agency-card p-3.5 bg-white space-y-2 border-2 border-[#F2B01E]">
            <div className="flex items-center justify-between">
              <span className="text-xs text-yellow-900 font-semibold  font-body">
                Super Admin Settings
              </span>
              <span className="text-xs font-semibold text-yellow-950 bg-[#FFFBEB] border border-yellow-300 px-2 py-0.5 rounded font-body">
                Company QR
              </span>
            </div>
            <p className="text-xs text-gray-700 leading-relaxed">
              Upload or replace the single fixed UPI Payment QR image used by all branch technicians.
            </p>
            <motion.button
              whileTap={{ scale: 0.98 }}
              type="button"
              onClick={() => navigate('/admin/payment-qr')}
              className="w-full py-2.5 px-3 bg-[#FFFBEB] hover:bg-yellow-100 border border-yellow-300 rounded-lg text-xs font-semibold text-gray-900 flex items-center justify-center gap-2 transition-all font-body shadow-xs"
            >
              <QrCode size={15} className="text-[#0A5C64]" />
              <span>Manage Payment QR</span>
              <ArrowRight size={14} />
            </motion.button>
            <motion.button
              whileTap={{ scale: 0.98 }}
              type="button"
              onClick={() => navigate('/admin/services')}
              className="w-full py-2.5 px-3 bg-[#E8F5F5] hover:bg-teal-100 border border-teal-200 rounded-lg text-xs font-semibold text-chc-teal flex items-center justify-center gap-2 transition-all font-body shadow-xs"
            >
              <Layers size={15} className="text-[#0A5C64]" />
              <span>Manage Services & Sub-Services</span>
              <ArrowRight size={14} />
            </motion.button>
          </div>
        )}

        {/* View as Customer Box */}
        <div className="agency-card p-3.5 bg-white space-y-2 border-2 border-teal-100">
          <div className="flex items-center justify-between">
            <span className="text-xs text-gray-400 font-semibold  font-body">
              Service Booking Access
            </span>
            <span className="text-xs font-semibold text-gray-600 bg-gray-100 px-2 py-0.5 rounded font-body">
              Current: Admin
            </span>
          </div>
          <p className="text-xs text-gray-700 leading-relaxed">
            {lang === 'ta'
              ? 'நிர்வாகக் கருவிகள் இல்லாமல் ஒரு வாடிக்கையாளராக உங்கள் வீட்டிற்கு சேவை பதிவு செய்யவும்.'
              : 'Place a personal home service booking as a customer without administrative dispatch tools.'}
          </p>
          <motion.button
            whileTap={{ scale: 0.98 }}
            type="button"
            onClick={() => {
              switchViewMode('customer');
              navigate('/home');
            }}
            className="w-full py-2.5 px-3 bg-[#E8F5F5] hover:bg-teal-100 border border-teal-200 rounded-lg text-xs font-semibold text-chc-teal flex items-center justify-center gap-2 transition-all font-body shadow-xs"
          >
            <Home size={15} />
            <span>{lang === 'ta' ? 'வாடிக்கையாளராக பார்க்கவும்' : 'View as Customer'}</span>
            <ArrowRight size={14} />
          </motion.button>
        </div>

        {/* Logout Box */}
        <div className="agency-card p-3.5 bg-white space-y-3">
          <div className="flex items-center justify-between">
            <div>
              <span className="text-xs text-gray-400 font-semibold  block font-body">
                Session Control
              </span>
              <p className="text-xs font-semibold text-gray-900 font-body">
                Administrator Portal Session
              </p>
            </div>
            <span className="text-xs font-semibold text-chc-teal bg-[#E8F5F5] px-2 py-0.5 rounded-md border border-teal-200 font-body">
              Admin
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

      <AdminBottomNav />
    </div>
  );
}
