import React from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';
import { useApp } from '../context/AppContext';
import RibbonCorner from '../components/RibbonCorner';
import ConfettiBurst from '../components/ConfettiBurst';
import { ArrowRight, Calendar, MapPin, Wrench } from 'lucide-react';

export default function BookingConfirmedScreen() {
  const navigate = useNavigate();
  const shouldReduceMotion = useReducedMotion();
  const { t, currentBooking } = useApp();

  const itemsList =
    Array.isArray(currentBooking?.items) && currentBooking.items.length > 0
      ? currentBooking.items
      : null;

  return (
    <motion.div
      initial={{ scale: shouldReduceMotion ? 1 : 1.03, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      transition={{ duration: 0.25, ease: 'easeOut' }}
      className="mobile-viewport p-4 justify-between bg-[#F4F6F8] min-h-screen"
    >
      <div className="space-y-4 pt-2">
        {/* Success Header Box with Animated Tick & Confetti */}
        <div className="agency-card p-6 bg-white border-2 border-green-300 text-center relative overflow-hidden">
          <RibbonCorner size={32} position="top-right" />
          {!shouldReduceMotion && <ConfettiBurst trigger={true} />}

          {/* Animated Check Circle */}
          <motion.div
            initial={{ scale: shouldReduceMotion ? 1 : 0 }}
            animate={{ scale: 1 }}
            transition={{ type: 'spring', stiffness: 320, damping: 20 }}
            className="w-16 h-16 rounded-full bg-chc-teal flex items-center justify-center text-white mx-auto mb-3 shadow-sm"
          >
            <svg width="30" height="30" viewBox="0 0 24 24" fill="none">
              <motion.path
                d="M5 13l4 4L19 7"
                stroke="#FFFFFF"
                strokeWidth="3"
                strokeLinecap="round"
                strokeLinejoin="round"
                initial={{ pathLength: shouldReduceMotion ? 1 : 0 }}
                animate={{ pathLength: 1 }}
                transition={{ duration: 0.35, delay: 0.15, ease: 'easeOut' }}
              />
            </svg>
          </motion.div>

          <h1 className="text-lg font-extrabold text-gray-900 font-body">
            {t('bookingConfirmed')}
          </h1>
          <p className="text-xs font-semibold text-chc-teal mt-1 font-body">
            {t('teamWillCall')}
          </p>
          <p className="text-xs text-gray-600 mt-2 leading-relaxed max-w-xs mx-auto font-normal">
            {t('teamCallNotice')}
          </p>
        </div>

        {/* Booking Details Box */}
        {currentBooking && (
          <div className="agency-card p-4 bg-white border-2 border-[#D1D5DB] space-y-3">
            <div className="flex items-center justify-between pb-3 border-b border-[#F1F3F5]">
              <div>
                <span className="text-xs text-gray-500 font-body font-semibold block">
                  {t('bookingRef')}
                </span>
                <span className="text-sm font-extrabold text-gray-900 tabular-num font-heading">
                  {currentBooking.id}
                </span>
              </div>
              <span className="text-xs font-semibold px-2.5 py-1 rounded-md border border-yellow-300 bg-[#FFFBEB] text-yellow-900 font-body">
                {t('verificationPending')}
              </span>
            </div>

            <div className="space-y-3 text-xs">
              <div className="flex items-start gap-3">
                <div className="w-9 h-9 rounded-lg bg-[#E8F5F5] border border-teal-200 text-chc-teal flex items-center justify-center flex-shrink-0">
                  <Wrench size={18} strokeWidth={2.2} />
                </div>
                <div className="min-w-0 flex-1">
                  <span className="text-xs font-semibold text-gray-400  block font-body">
                    Booked Services
                  </span>
                  <span className="font-extrabold text-gray-900 font-body text-sm">
                    {currentBooking.serviceName}
                  </span>

                  {itemsList ? (
                    <div className="space-y-1.5 mt-2">
                      {itemsList.map((it) => (
                        <div
                          key={it.id}
                          className="p-2 rounded-lg bg-[#F9FAFB] border border-[#E5E7EB] flex items-center justify-between gap-2"
                        >
                          <div className="min-w-0">
                            <span className="font-semibold text-gray-800 block">
                              {it.serviceName}
                              {it.subService ? ` • ${it.subService}` : ''}
                            </span>
                            {it.note && (
                              <span className="text-xs text-gray-500 block truncate">
                                {it.note}
                              </span>
                            )}
                          </div>
                          <span className="tabular-num font-semibold text-[#0A5C64] text-xs flex-shrink-0">
                            x{it.quantity}
                          </span>
                        </div>
                      ))}
                    </div>
                  ) : (
                    currentBooking.subServices && (
                      <div className="flex flex-wrap gap-1 mt-1">
                        {currentBooking.subServices.map((sub, i) => (
                          <span
                            key={i}
                            className="text-xs font-semibold bg-[#F4F6F8] text-gray-800 px-2 py-0.5 rounded border border-[#E5E7EB]"
                          >
                            {sub}
                          </span>
                        ))}
                      </div>
                    )
                  )}
                </div>
              </div>

              <div className="flex items-start gap-3">
                <div className="w-9 h-9 rounded-lg bg-[#F4F6F8] border border-[#CBD5E1] text-gray-700 flex items-center justify-center flex-shrink-0">
                  <Calendar size={18} strokeWidth={2.2} />
                </div>
                <div>
                  <span className="text-xs font-semibold text-gray-400  block font-body">
                    Scheduled Slot
                  </span>
                  <span className="font-semibold text-gray-900 font-body">
                    {currentBooking.date} • {currentBooking.timeSlot}
                  </span>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <div className="w-9 h-9 rounded-lg bg-[#F4F6F8] border border-[#CBD5E1] text-gray-700 flex items-center justify-center flex-shrink-0">
                  <MapPin size={18} strokeWidth={2.2} />
                </div>
                <div className="min-w-0">
                  <span className="text-xs font-semibold text-gray-400  block font-body">
                    Service Address
                  </span>
                  <span className="font-normal text-gray-800 leading-snug block">
                    {currentBooking.address}
                  </span>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Action Buttons */}
      <div className="space-y-2.5 pt-4 pb-2">
        <motion.button
          whileTap={shouldReduceMotion ? undefined : { scale: 0.96 }}
          onClick={() => navigate('/bookings')}
          className="w-full bg-chc-teal hover:bg-[#0A5C64] text-white py-3.5 px-4 rounded-xl font-body font-extrabold text-xs  transition-colors shadow-sm flex items-center justify-center gap-2"
        >
          <span>{t('viewBookings')}</span>
          <ArrowRight size={16} />
        </motion.button>

        <motion.button
          whileTap={shouldReduceMotion ? undefined : { scale: 0.96 }}
          onClick={() => navigate('/home')}
          className="w-full bg-white border-2 border-[#CBD5E1] text-gray-800 py-3.5 px-4 rounded-xl font-body font-extrabold text-xs  transition-colors shadow-xs"
        >
          <span>{t('backToHome')}</span>
        </motion.button>
      </div>
    </motion.div>
  );
}
