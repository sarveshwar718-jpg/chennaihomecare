import React from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useApp } from '../../context/AppContext';
import HeaderBar from '../../components/HeaderBar';
import AdminBottomNav from '../../components/AdminBottomNav';
import CountUpNumber from '../../components/CountUpNumber';
import RibbonCorner from '../../components/RibbonCorner';
import { BRANCHES, ADMIN_ACCOUNTS, formatPhoneDisplay } from '../../utils/constants';
import { Building2, Shield, QrCode, ArrowRight } from 'lucide-react';

export default function AdminDashboardScreen() {
  const navigate = useNavigate();
  const { lang, t, adminBookings, branchWorkers, adminRole, companyPaymentQr } = useApp();

  const totalBookings = adminBookings.length;
  const activeJobs = adminBookings.filter((b) =>
    ['assigned', 'in_progress'].includes(b.status)
  ).length;
  const enquiries = adminBookings.filter((b) => b.status === 'enquiry').length;
  const completed = adminBookings.filter((b) =>
    ['completed', 'paid'].includes(b.status)
  ).length;

  return (
    <div className="mobile-viewport pb-24 bg-[#F4F6F8]">
      <HeaderBar title={t('adminDashboard')} />

      <div className="p-4 space-y-4">
        {/* Operations Overview with Animated CountUp Metrics */}
        <div>
          <div className="flex items-center justify-between mb-2.5 px-0.5">
            <span className="text-xs font-semibold text-gray-900  font-body">
              Chennai Operations Pulse
            </span>
            <span className="text-xs tabular-num font-semibold text-chc-teal bg-[#E8F5F5] px-2 py-0.5 rounded-md border border-teal-200">
              Live Sync
            </span>
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            {/* Total Bookings Card */}
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.05 }}
              className="agency-card p-3.5 bg-white relative overflow-hidden"
            >
              <RibbonCorner size={24} position="top-right" />
              <span className="text-xs font-semibold text-gray-400  block font-body">
                Total Requests
              </span>
              <p className="text-2xl font-extrabold text-gray-900 font-heading tabular-num mt-0.5">
                <CountUpNumber value={totalBookings} />
              </p>
              <span className="text-xs font-semibold text-chc-teal mt-1 block font-body">
                Across 4 branches
              </span>
            </motion.div>

            {/* Active Jobs Card */}
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="agency-card p-3.5 bg-[#F0FDF4] border border-green-200"
            >
              <span className="text-xs font-semibold text-green-700  block font-body">
                Active Field Jobs
              </span>
              <p className="text-2xl font-extrabold text-green-950 tabular-num mt-0.5">
                <CountUpNumber value={activeJobs} />
              </p>
              <span className="text-xs font-semibold text-green-700 mt-1 block">
                Dispatched on site
              </span>
            </motion.div>

            {/* Completed Work Card */}
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.15 }}
              className="agency-card p-3.5 bg-[#E8F5F5] border border-teal-200"
            >
              <span className="text-xs font-semibold text-teal-800  block font-body">
                Completed & Paid
              </span>
              <p className="text-2xl font-extrabold text-[#0A5C64] tabular-num mt-0.5">
                <CountUpNumber value={completed} />
              </p>
              <span className="text-xs font-semibold text-teal-700 mt-1 block">
                Photo verified
              </span>
            </motion.div>

            {/* Open Enquiries Card */}
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="agency-card p-3.5 bg-[#FFFBEB] border border-yellow-300"
            >
              <span className="text-xs font-semibold text-yellow-900  block font-body">
                Pending Enquiries
              </span>
              <p className="text-2xl font-extrabold text-yellow-950 tabular-num mt-0.5">
                <CountUpNumber value={enquiries} />
              </p>
              <span className="text-xs font-semibold text-yellow-800 mt-1 block">
                Awaiting follow-up
              </span>
            </motion.div>
          </div>
        </div>

        {/* Branch Workload Distribution Bars */}
        <div className="agency-card p-4 bg-white space-y-3">
          <div className="flex items-center justify-between pb-2.5 border-b border-[#F1F3F5]">
            <div className="flex items-center gap-2">
              <Building2 size={16} className="text-chc-teal" strokeWidth={2} />
              <h3 className="text-xs font-semibold text-gray-900  font-body">
                Branch Volume Breakdown
              </h3>
            </div>
            <span className="text-xs text-gray-500 font-semibold font-body">4 branch hubs</span>
          </div>

          <div className="space-y-3">
            {BRANCHES.map((b) => {
              const bBookings = adminBookings.filter((item) => item.branchId === b.id);
              const bWorkers = branchWorkers.filter((w) => w.branchId === b.id);
              const percentage = totalBookings > 0 ? Math.round((bBookings.length / totalBookings) * 100) : 0;

              return (
                <div key={b.id} className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <div>
                      <span className="font-semibold text-gray-900 font-body">{b.name}</span>
                      <span className="text-xs text-gray-400 tabular-num ml-2">{b.phoneDisplay}</span>
                    </div>
                    <div className="text-right">
                      <span className="font-semibold text-gray-900 tabular-num">{bBookings.length} jobs</span>
                      <span className="text-xs text-gray-400 ml-1.5 font-semibold">({percentage}%)</span>
                    </div>
                  </div>

                  {/* Clean progress bar */}
                  <div className="w-full h-2 rounded-full bg-[#EEF0F1] overflow-hidden">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${percentage}%` }}
                      transition={{ duration: 0.6, ease: 'easeOut' }}
                      className="h-full bg-chc-teal rounded-full"
                    />
                  </div>

                  <div className="flex items-center justify-between text-xs text-gray-500 tabular-num">
                    <span>{bWorkers.length} assigned field technicians</span>
                    <span>Active branch</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Super Admin Only: Fixed Company Payment QR Quick Access */}
        {adminRole === 'super_admin' && (
          <div className="agency-card p-4 bg-white border-2 border-[#F2B01E] flex items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-10 h-10 rounded-xl bg-[#FFFBEB] border border-yellow-300 text-[#0A5C64] flex items-center justify-center flex-shrink-0">
                <QrCode size={20} />
              </div>
              <div className="min-w-0">
                <p className="text-xs font-extrabold text-gray-900 font-body">
                  Company Payment QR
                </p>
                <p className="text-xs text-gray-600 truncate">
                  {companyPaymentQr ? 'Active fixed QR uploaded' : 'Not set yet, Upload company UPI QR'}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => navigate('/admin/payment-qr')}
              className="bg-chc-teal hover:bg-[#0A5C64] text-white text-xs font-semibold font-body py-2 px-3 rounded-lg inline-flex items-center gap-1 flex-shrink-0 active:scale-95 transition-all"
            >
              <span>Payment QR</span>
              <ArrowRight size={13} />
            </button>
          </div>
        )}

        {/* Authorized Branch Admins Directory */}
        <div className="agency-card p-4 bg-white space-y-3">
          <div className="flex items-center justify-between pb-2.5 border-b border-[#F1F3F5]">
            <div className="flex items-center gap-2">
              <Shield size={16} className="text-chc-teal" strokeWidth={2} />
              <h3 className="text-xs font-semibold text-gray-900  font-body">
                Branch Administrator Network
              </h3>
            </div>
            <span className="text-xs font-semibold text-green-700 bg-green-50 px-2 py-0.5 rounded border border-green-200">
              Active
            </span>
          </div>

          <div className="space-y-2 text-xs">
            {ADMIN_ACCOUNTS.map((adm) => (
              <div
                key={adm.phone}
                className="p-2.5 rounded-lg border border-[#E5E7EB] bg-[#F9FAFB] flex items-center justify-between"
              >
                <div>
                  <p className="font-semibold text-gray-900 font-body">{adm.name}</p>
                  <p className="text-xs tabular-num text-gray-500 mt-0.5">{formatPhoneDisplay(adm.phone)}</p>
                </div>
                <span className="text-xs font-semibold px-2 py-0.5 rounded-md border border-teal-200 bg-[#E8F5F5] text-chc-teal font-body">
                  {adm.role.replace('_', ' ')}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <AdminBottomNav />
    </div>
  );
}
