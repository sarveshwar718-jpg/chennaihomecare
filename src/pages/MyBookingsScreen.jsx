import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useApp } from '../context/AppContext';
import HeaderBar from '../components/HeaderBar';
import BottomNav from '../components/BottomNav';
import StatusTracker from '../components/StatusTracker';
import EmptyState from '../components/EmptyState';
import RibbonCorner from '../components/RibbonCorner';
import PullToRefresh from '../components/PullToRefresh';
import { Clock, MapPin, Phone, Star, Bell, CheckCircle2, X } from 'lucide-react';

export default function MyBookingsScreen() {
  const navigate = useNavigate();
  const { lang, t, bookings, notifications, markNotificationRead } = useApp();
  const [activeTab, setActiveTab] = useState('active'); // 'active' or 'history'

  const activeList = bookings.filter((b) => !['completed', 'paid'].includes(b.status));
  const historyList = bookings.filter((b) => ['completed', 'paid'].includes(b.status));
  const currentList = activeTab === 'active' ? activeList : historyList;

  const customerNotifications = (notifications || []).filter(
    (n) => n.targetRole === 'customer' && !n.read
  );

  const getPaymentStatusText = (item) => {
    if (item.paymentDisputed || item.paymentStatus === 'disputed') {
      return lang === 'ta' ? 'கட்டணம்: சர்ச்சைக்குரியது' : 'Payment: Disputed';
    }
    if (item.status === 'paid' || item.paymentStatus === 'paid') {
      return lang === 'ta'
        ? 'கட்டணம்: செலுத்தப்பட்டது (UPI அல்லது ரொக்கம்)'
        : 'Payment: Paid (UPI or Cash)';
    }
    return lang === 'ta' ? 'கட்டணம்: நிலுவையில் உள்ளது' : 'Payment: Pending';
  };

  return (
    <motion.div
      initial={{ scale: 1.03, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      transition={{ duration: 0.22, ease: 'easeOut' }}
      className="mobile-viewport pb-24 bg-[#F4F6F8]"
    >
      <HeaderBar title={t('myBookings')} />

      <PullToRefresh onRefresh={async () => {}}>
        <div className="p-4 space-y-4">
        {/* Customer Notifications */}
        {customerNotifications.map((notif) => (
          <div
            key={notif.id}
            className="agency-card bg-[#F0FDF4] border-2 border-green-400 p-3 flex items-start justify-between gap-2"
          >
            <div className="flex items-start gap-2.5">
              <Bell size={16} className="text-green-700 flex-shrink-0 mt-0.5" />
              <div>
                <p className="text-xs font-extrabold text-green-950 font-body">
                  {notif.title}
                </p>
                <p className="text-xs text-green-900 font-normal mt-0.5">
                  {notif.message}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => markNotificationRead(notif.id)}
              className="p-1 text-green-800 hover:text-green-950"
              aria-label="Dismiss notification"
            >
              <X size={14} />
            </button>
          </div>
        ))}

        {/* Tab Switcher */}
        <div className="grid grid-cols-2 p-1 bg-white rounded-xl border-2 border-[#D1D5DB] shadow-xs relative">
          <button
            type="button"
            onClick={() => setActiveTab('active')}
            className={`py-2 text-xs font-extrabold font-body rounded-lg transition-colors ${
              activeTab === 'active'
                ? 'bg-chc-teal text-white shadow-xs'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            <span>{t('activeBookings')} ({activeList.length})</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('history')}
            className={`py-2 text-xs font-extrabold font-body rounded-lg transition-colors ${
              activeTab === 'history'
                ? 'bg-chc-teal text-white shadow-xs'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            <span>{t('pastBookings')} ({historyList.length})</span>
          </button>
        </div>

        {/* Bookings List or Designed Empty State */}
        {currentList.length === 0 ? (
          <EmptyState
            title={activeTab === 'active' ? 'No Active Bookings' : 'No Booking History'}
            description={
              activeTab === 'active'
                ? 'You do not have any service requests in progress. Book professional verified home service in seconds.'
                : 'All your completed home repairs, painting, and cleaning services will show here.'
            }
            actionLabel="Browse Services"
            onAction={() => navigate('/home')}
          />
        ) : (
          <div className="space-y-4">
            {currentList.map((item) => {
              const isPaid = item.status === 'paid' || item.paymentStatus === 'paid';
              const isDisputed = item.paymentDisputed || item.paymentStatus === 'disputed';

              return (
                <div
                  key={item.id}
                  className="agency-card bg-white border-2 border-[#D1D5DB] p-4 relative overflow-hidden space-y-3"
                >
                  <RibbonCorner size={28} position="top-right" />

                  {/* Header line */}
                  <div className="flex items-start justify-between pb-3 border-b border-[#F1F3F5]">
                    <div>
                      <span className="text-xs text-gray-500 tabular-num font-semibold block ">
                        {item.id}
                      </span>
                      <h3 className="text-sm font-extrabold text-gray-900 font-body">
                        {item.serviceName}
                      </h3>
                    </div>
                    <span className="text-xs font-semibold px-2 py-0.5 rounded-md border-2 border-teal-200 bg-[#E8F5F5] text-chc-teal font-body mr-4">
                      {item.status.replace('_', ' ')}
                    </span>
                  </div>

                  {/* Booked Items List (multi-item or single-item) */}
                  {Array.isArray(item.items) && item.items.length > 0 ? (
                    <div className="space-y-1.5">
                      {item.items.map((it) => (
                        <div
                          key={it.id}
                          className="p-2 rounded-lg bg-[#F9FAFB] border border-[#E5E7EB] flex items-start justify-between gap-2 text-xs"
                        >
                          <div className="min-w-0">
                            <span className="font-semibold text-gray-900 font-body">
                              {it.serviceName}
                              {it.subService ? ` • ${it.subService}` : ''}
                            </span>
                            {it.note && (
                              <span className="text-xs text-gray-500 block truncate">
                                {it.note}
                              </span>
                            )}
                          </div>
                          <span className="text-xs tabular-num font-semibold text-[#0A5C64] bg-[#E8F5F5] px-1.5 py-0.5 rounded flex-shrink-0">
                            x{it.quantity || 1}
                          </span>
                        </div>
                      ))}
                    </div>
                  ) : (
                    item.subServices &&
                    item.subServices.length > 0 && (
                      <div className="flex flex-wrap gap-1.5">
                        {item.subServices.map((sub, i) => (
                          <span
                            key={i}
                            className="text-xs font-semibold bg-[#F4F6F8] text-gray-800 px-2 py-0.5 rounded border border-[#CBD5E1]"
                          >
                            {sub}
                          </span>
                        ))}
                      </div>
                    )
                  )}

                  {/* Schedule & Address */}
                  <div className="space-y-2 text-xs text-gray-700 bg-[#F9FAFB] p-3 rounded-xl border-2 border-[#E5E7EB]">
                    <div className="flex items-center gap-2">
                      <Clock size={14} className="text-chc-teal" strokeWidth={2.2} />
                      <span className="font-semibold text-gray-900 font-body">
                        {item.date} • {item.timeSlot}
                      </span>
                    </div>
                    <div className="flex items-start gap-2">
                      <MapPin size={14} className="text-chc-teal flex-shrink-0 mt-0.5" strokeWidth={2.2} />
                      <span className="line-clamp-2 font-normal">{item.address}</span>
                    </div>
                  </div>

                  {/* Read-only Payment Status */}
                  <div
                    className={`px-3 py-2 rounded-lg border text-xs font-semibold font-body flex items-center justify-between ${
                      isDisputed
                        ? 'bg-red-50 border-red-300 text-chc-red'
                        : isPaid
                        ? 'bg-[#F0FDF4] border-green-300 text-green-900'
                        : 'bg-[#FFFBEB] border-yellow-300 text-yellow-950'
                    }`}
                  >
                    <span>{getPaymentStatusText(item)}</span>
                    {isPaid && item.amount && item.amount !== 'Confirmed on Call' && (
                      <span className="tabular-num">{item.amount}</span>
                    )}
                  </div>

                  {/* 6 Status Steps Tracker */}
                  <div className="pt-1 pb-1">
                    <StatusTracker currentIndex={item.statusIndex} />
                  </div>

                  {/* Split Jobs Tracker (shown if Admin split this booking into separate trade jobs) */}
                  {item.isSplit && Array.isArray(item.splitJobs) && item.splitJobs.length > 0 ? (
                    <div className="space-y-2">
                      <span className="text-xs font-semibold text-gray-500  block font-body">
                        Separate Jobs ({item.splitJobs.length})
                      </span>
                      {item.splitJobs.map((sj) => (
                        <div
                          key={sj.jobId}
                          className="p-3 rounded-xl border-2 border-teal-200 bg-[#F0FDF4] space-y-2"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <div>
                              <span className="text-xs tabular-num font-semibold text-gray-500 block">
                                {sj.jobId}
                              </span>
                              <p className="text-xs font-extrabold text-gray-900 font-body">
                                {sj.serviceName}
                              </p>
                            </div>
                            <span className="text-xs font-semibold px-2 py-0.5 rounded bg-white border border-teal-300 text-[#0A5C64] font-body">
                              {(sj.status || 'assigned').replace('_', ' ')}
                            </span>
                          </div>

                          <div className="flex flex-wrap gap-1">
                            {(sj.items || []).map((subIt) => (
                              <span
                                key={subIt.id}
                                className="text-xs font-semibold bg-white border border-[#E5E7EB] px-2 py-0.5 rounded text-gray-700"
                              >
                                {subIt.subService || subIt.serviceName} x{subIt.quantity}
                              </span>
                            ))}
                          </div>

                          {sj.worker && (
                            <div className="flex items-center justify-between pt-1.5 border-t border-green-200">
                              <span className="text-xs font-semibold text-gray-800 font-body">
                                {sj.worker.name} • {sj.worker.trade}
                              </span>
                              {sj.worker.phone && (
                                <a
                                  href={`tel:${sj.worker.phone}`}
                                  className="btn-agency-call text-xs py-1 px-2.5 rounded-lg inline-flex items-center gap-1"
                                >
                                  <Phone size={11} />
                                  <span>Call Worker</span>
                                </a>
                              )}
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  ) : item.worker ? (
                    <div className="p-3 rounded-xl border-2 border-green-300 bg-[#F0FDF4] flex items-center justify-between">
                      <div className="flex items-center gap-2.5">
                        <div className="w-9 h-9 rounded-lg bg-green-700 text-white flex items-center justify-center font-semibold text-xs font-body shadow-xs">
                          {item.worker.name.charAt(0)}
                        </div>
                        <div>
                          <p className="text-xs font-extrabold text-gray-900 font-body">
                            {item.worker.name}
                          </p>
                          <p className="text-xs text-gray-600 font-normal">
                            {item.worker.trade || 'Field Technician'} • Verified
                          </p>
                        </div>
                      </div>
                      {item.worker.phone && (
                        <motion.a
                          whileTap={{ scale: 0.95 }}
                          href={`tel:${item.worker.phone}`}
                          className="btn-agency-call text-xs py-1.5 px-3 rounded-lg flex items-center gap-1 shadow-xs"
                        >
                          <Phone size={11} strokeWidth={2.2} />
                          <span>Call Worker</span>
                        </motion.a>
                      )}
                    </div>
                  ) : (
                    <div className="p-2.5 rounded-xl border-2 border-[#E5E7EB] bg-[#F9FAFB] text-xs text-gray-700 font-normal">
                      Technician will be assigned soon.
                    </div>
                  )}

                  {/* Completed / Paid: Rating & Review ONLY (no payment button) */}
                  {['completed', 'paid'].includes(item.status) && (
                    <div className="pt-2 border-t border-[#F1F3F5]">
                      {item.rating ? (
                        <div className="p-2.5 rounded-xl bg-[#FFFBEB] border border-yellow-300 flex items-center justify-between text-xs">
                          <span className="font-semibold text-yellow-950 font-body flex items-center gap-1.5">
                            <CheckCircle2 size={14} className="text-green-700" />
                            <span>Rated {item.rating}/5 Stars</span>
                          </span>
                          <button
                            type="button"
                            onClick={() => navigate('/completion', { state: { bookingId: item.id } })}
                            className="text-chc-teal font-semibold hover:underline font-body"
                          >
                            View Review
                          </button>
                        </div>
                      ) : (
                        <motion.button
                          whileTap={{ scale: 0.96 }}
                          onClick={() => navigate('/completion', { state: { bookingId: item.id } })}
                          className="w-full bg-[#F2B01E] hover:bg-[#D99B15] text-gray-950 font-body font-extrabold text-xs py-3 px-3 rounded-xl flex items-center justify-center gap-2 shadow-sm transition-colors"
                        >
                          <Star size={15} strokeWidth={2.5} />
                          <span>{t('submitReview')}</span>
                        </motion.button>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
        </div>
      </PullToRefresh>

      <BottomNav />
    </motion.div>
  );
}
