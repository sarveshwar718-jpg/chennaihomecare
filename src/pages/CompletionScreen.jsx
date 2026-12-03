import React, { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useApp } from '../context/AppContext';
import HeaderBar from '../components/HeaderBar';
import StarRating from '../components/StarRating';
import RibbonCorner from '../components/RibbonCorner';
import { Check, ArrowRight, Loader2, Camera } from 'lucide-react';

export default function CompletionScreen() {
  const navigate = useNavigate();
  const location = useLocation();
  const { lang, t, bookings, submitCustomerReview } = useApp();

  const requestedBookingId = location.state?.bookingId;
  const booking =
    bookings.find((b) => b.id === requestedBookingId) ||
    bookings.find((b) => ['completed', 'paid'].includes(b.status)) ||
    bookings[0];

  const [rating, setRating] = useState(booking?.rating || 5);
  const [review, setReview] = useState(booking?.review || '');
  const [submitted, setSubmitted] = useState(!!booking?.rating);
  const [processing, setProcessing] = useState(false);

  const isPaid = booking?.status === 'paid' || booking?.paymentStatus === 'paid';
  const paymentStatusLabel =
    booking?.paymentDisputed || booking?.paymentStatus === 'disputed'
      ? 'Payment: Disputed'
      : isPaid
      ? 'Payment: Paid (UPI or Cash)'
      : 'Payment: Pending';

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    setProcessing(true);
    try {
      if (booking?.id) {
        await submitCustomerReview(booking.id, rating, review.trim());
      }
      setSubmitted(true);
    } finally {
      setProcessing(false);
    }
  };

  return (
    <motion.div
      initial={{ scale: 1.04, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      transition={{ duration: 0.22, ease: 'easeOut' }}
      className="mobile-viewport pb-16 bg-[#F4F6F8]"
    >
      <HeaderBar title={t('completionTitle')} onBack={() => navigate('/bookings')} />

      <div className="p-4 space-y-4">
        {/* Service summary header box */}
        <div className="agency-card p-4 bg-white border-2 border-[#D1D5DB] flex items-center justify-between relative overflow-hidden">
          <RibbonCorner size={28} position="top-right" />
          <div>
            <span className="text-xs text-gray-500 tabular-num font-semibold block ">
              BOOKING: {booking?.id || 'CHC-78890'}
            </span>
            <p className="text-xs font-extrabold text-gray-900 font-body">
              {booking?.serviceName || 'Home Service'} • Work Completed
            </p>
          </div>
          <span className="text-xs font-semibold px-2.5 py-0.5 rounded-md border-2 border-green-300 bg-[#F0FDF4] text-green-900 font-body mr-4">
            Verified
          </span>
        </div>

        {/* Read-only Payment Status Box */}
        <div
          className={`agency-card p-3.5 border-2 flex items-center justify-between text-xs font-semibold font-body ${
            isPaid
              ? 'bg-[#F0FDF4] border-green-300 text-green-900'
              : 'bg-[#FFFBEB] border-yellow-300 text-yellow-950'
          }`}
        >
          <span>{paymentStatusLabel}</span>
          {isPaid && booking?.amount && booking.amount !== 'Confirmed on Call' && (
            <span className="tabular-num text-sm">{booking.amount}</span>
          )}
        </div>

        {/* Before and After Verification Box */}
        <div className="agency-card p-4 bg-white border-2 border-[#D1D5DB] space-y-3">
          <label className="block text-xs font-extrabold text-gray-900  font-body flex items-center gap-1.5 pb-1 border-b border-[#F1F3F5]">
            <Camera size={14} className="text-chc-teal" strokeWidth={2.2} />
            <span>{t('beforeAfterTitle')}</span>
          </label>

          <div className="grid grid-cols-2 gap-2.5">
            {/* Before Box */}
            <div className="border-2 border-[#D1D5DB] rounded-xl overflow-hidden bg-[#F9FAFB]">
              <div className="h-28 bg-[#EEF0F1] flex flex-col items-center justify-center p-2 text-center border-b-2 border-[#D1D5DB]">
                <span className="text-xs font-semibold text-gray-700 font-body">
                  {t('beforeLabel')}
                </span>
                <span className="text-xs text-chc-red font-semibold mt-1 font-body px-1 line-clamp-2">
                  {booking?.beforePhoto || 'Pre-work photo'}
                </span>
              </div>
              <div className="p-2 text-center bg-white">
                <span className="text-xs font-semibold text-gray-700 font-body">
                  {t('beforeLabel')}
                </span>
              </div>
            </div>

            {/* After Box */}
            <div className="border-2 border-green-400 rounded-xl overflow-hidden bg-[#F0FDF4]">
              <div className="h-28 bg-[#E6F8EB] flex flex-col items-center justify-center p-2 text-center border-b-2 border-green-300">
                <span className="text-xs font-semibold text-green-900 font-body">
                  {t('afterLabel')}
                </span>
                <span className="text-xs text-green-700 font-semibold mt-1 font-body px-1 line-clamp-2">
                  {booking?.afterPhoto || 'Finished work photo'}
                </span>
              </div>
              <div className="p-2 text-center bg-white">
                <span className="text-xs font-semibold text-green-900 font-body">
                  {t('afterLabel')}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Rating Box */}
        <div className="agency-card p-4 bg-white border-2 border-[#D1D5DB] text-center space-y-2">
          <label className="block text-xs font-extrabold text-gray-900  font-body">
            {t('rateService')}
          </label>
          <div className="flex justify-center my-1">
            <StarRating rating={rating} onChange={setRating} size={32} readOnly={submitted} />
          </div>
          <span className="text-xs font-semibold text-gray-900 font-body block">
            {rating === 5 ? 'Excellent 5-Star Service' : `${rating} out of 5 stars`}
          </span>
        </div>

        {/* Review Box */}
        <div className="agency-card p-4 bg-white border-2 border-[#D1D5DB] space-y-2">
          <label className="block text-xs font-extrabold text-gray-900  font-body">
            {t('writeReview')}
          </label>
          <textarea
            rows={3}
            value={review}
            disabled={submitted}
            onChange={(e) => setReview(e.target.value)}
            placeholder="Feedback on technician punctuality, work quality, and cleanliness..."
            className="w-full bg-[#F9FAFB] border-2 border-[#CBD5E1] rounded-xl p-2.5 text-xs font-normal text-gray-900 placeholder:text-gray-400 focus:outline-none focus:border-chc-teal focus:bg-white resize-none transition-all font-body disabled:opacity-80"
          />
        </div>

        {/* Submission State (Rating & Review ONLY - no payment options) */}
        {submitted ? (
          <div className="agency-card p-5 bg-[#F0FDF4] border-2 border-green-400 text-center space-y-3">
            <div className="w-12 h-12 bg-green-700 text-white rounded-full flex items-center justify-center mx-auto shadow-sm">
              <Check size={24} strokeWidth={3} />
            </div>
            <div>
              <h2 className="text-base font-extrabold text-green-950 font-body">
                {t('reviewSubmitted')}
              </h2>
              <p className="text-xs text-green-900 mt-1 font-semibold font-body">
                {t('thankYou')}
              </p>
            </div>

            <motion.button
              whileTap={{ scale: 0.96 }}
              onClick={() => navigate('/bookings')}
              className="w-full bg-chc-teal text-white font-body font-semibold text-xs py-3 rounded-xl transition-colors shadow-sm"
            >
              Back to My Bookings
            </motion.button>
          </div>
        ) : (
          <motion.button
            whileTap={{ scale: 0.96 }}
            disabled={processing}
            onClick={handleReviewSubmit}
            className="w-full bg-chc-teal hover:bg-[#0A5C64] text-white py-3.5 px-4 rounded-xl font-body font-extrabold text-xs  transition-colors shadow-sm flex items-center justify-center gap-2"
          >
            {processing ? (
              <>
                <Loader2 size={16} className="animate-spin" />
                <span>Saving Feedback...</span>
              </>
            ) : (
              <>
                <span>{t('submitReview')}</span>
                <ArrowRight size={16} />
              </>
            )}
          </motion.button>
        )}
      </div>
    </motion.div>
  );
}
