import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useApp } from '../../context/AppContext';
import HeaderBar from '../../components/HeaderBar';
import WorkerBottomNav from '../../components/WorkerBottomNav';
import CountUpNumber from '../../components/CountUpNumber';
import RibbonCorner from '../../components/RibbonCorner';
import { formatPhoneDisplay } from '../../utils/constants';
import { User, Phone, MapPin, Award, LogOut, CheckCircle2, ShieldCheck } from 'lucide-react';

export default function WorkerProfileScreen() {
  const navigate = useNavigate();
  const { lang, t, logout, user, workerMyWork, workerJobs } = useApp();
  const [confirmLogout, setConfirmLogout] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/login', { replace: true });
  };

  return (
    <div className="mobile-viewport pb-24 bg-[#F4F6F8]">
      <HeaderBar title={t('workerProfile')} />

      <div className="p-4 space-y-4">
        {/* Worker Info Card */}
        <div className="agency-card p-4 bg-chc-teal text-white relative overflow-hidden shadow-sm">
          <RibbonCorner size={32} position="top-right" />
          <div className="flex items-start gap-3">
            <div className="w-12 h-12 rounded-lg bg-white text-chc-teal flex items-center justify-center font-semibold text-lg flex-shrink-0 font-body shadow-sm">
              S
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-1.5">
                <h2 className="text-base font-semibold font-body truncate">Suresh R.</h2>
                <ShieldCheck size={16} className="text-yellow-300 flex-shrink-0" />
              </div>
              <p className="text-xs text-teal-100 mt-0.5 truncate font-normal">
                Senior Cleaner & All-Round Field Technician
              </p>
              <div className="flex items-center gap-2 text-xs tabular-num text-teal-100 mt-2 font-semibold">
                <span>CHC-TECH-102</span>
                <span>•</span>
                <span>+91 {formatPhoneDisplay(user?.phone || '9876540102')}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Animated CountUp Stats Grid */}
        <div className="grid grid-cols-3 gap-2">
          <div className="agency-card p-3 bg-white text-center">
            <span className="text-base font-extrabold text-gray-900 block tabular-num">
              <CountUpNumber value={workerJobs.length} />
            </span>
            <span className="text-xs font-semibold text-gray-400 mt-0.5 block font-body">
              Active Jobs
            </span>
          </div>

          <div className="agency-card p-3 bg-white text-center">
            <span className="text-base font-extrabold text-gray-900 block tabular-num">
              <CountUpNumber value={workerMyWork.length} />
            </span>
            <span className="text-xs font-semibold text-gray-400 mt-0.5 block font-body">
              Completed
            </span>
          </div>

          <div className="agency-card p-3 bg-white text-center">
            <span className="text-base font-extrabold text-yellow-700 block tabular-num">
              4.9 ★
            </span>
            <span className="text-xs font-semibold text-gray-400 mt-0.5 block font-body">
              Avg Rating
            </span>
          </div>
        </div>

        {/* Assigned Branch Details */}
        <div className="agency-card p-4 bg-white space-y-2">
          <span className="text-xs font-semibold text-gray-900  block font-body">
            Base Branch Allocation
          </span>
          <div className="flex items-start gap-2.5 text-xs text-gray-700">
            <div className="w-7 h-7 rounded-md bg-[#E8F5F5] text-chc-teal flex items-center justify-center flex-shrink-0 mt-0.5">
              <MapPin size={14} strokeWidth={2} />
            </div>
            <div>
              <p className="font-semibold text-gray-900 font-body">Poonamallee Main Branch</p>
              <p className="text-gray-500 text-xs mt-0.5 leading-relaxed">
                Service Zone: Poonamallee, Porur, Kumananchavadi, Mangadu, Iyyappanthangal
              </p>
            </div>
          </div>
        </div>

        {/* Verification Note */}
        <div className="border border-[#E5E7EB] rounded-xl p-3.5 bg-white text-xs text-gray-600 leading-relaxed font-normal">
          Always wear company uniform and safety badge. Complete digital before & after photo uploads on all jobs to ensure instant settlement.
        </div>

        {/* Logout Box */}
        <div className="agency-card p-3.5 bg-white space-y-3">
          <div className="flex items-center justify-between">
            <div>
              <span className="text-xs text-gray-400 font-semibold  block font-body">
                Session Control
              </span>
              <p className="text-xs font-semibold text-gray-900 font-body">
                Worker Portal Session
              </p>
            </div>
            <span className="text-xs font-semibold text-chc-teal bg-[#E8F5F5] px-2 py-0.5 rounded-md border border-teal-200 font-body">
              Worker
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
                  {lang === 'ta' ? 'வெளியேற விரும்புகிறீர்களா?' : 'Are you sure you want to log out?'}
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

      <WorkerBottomNav />
    </div>
  );
}
