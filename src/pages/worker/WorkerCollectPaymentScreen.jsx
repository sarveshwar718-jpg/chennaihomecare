import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';
import { useApp } from '../../context/AppContext';
import HeaderBar from '../../components/HeaderBar';
import WorkerBottomNav from '../../components/WorkerBottomNav';
import RibbonCorner from '../../components/RibbonCorner';
import { normalizePhone } from '../../services/staffLookupService';
import {
  MapPin, User, IndianRupee, QrCode, Banknote, Smartphone,
  AlertTriangle, CheckCircle2, ShieldCheck, ArrowLeft, Lock, Loader2,
} from 'lucide-react';

export default function WorkerCollectPaymentScreen() {
  const { bookingId } = useParams();
  const navigate = useNavigate();
  const shouldReduceMotion = useReducedMotion();

  const {
    lang,
    user,
    workerJobs,
    workerMyWork,
    bookings,
    companyPaymentQr,
    collectJobPayment,
  } = useApp();

  // Find matching job/booking (prefer exact job.id first so split jobs get their own Collect Payment)
  const matchedJob =
    workerJobs.find((j) => j.id === bookingId) ||
    workerJobs.find((j) => j.bookingId === bookingId) ||
    workerMyWork.find((j) => j.id === bookingId) ||
    workerMyWork.find((j) => j.bookingId === bookingId);

  const matchedBooking = bookings.find((b) => b.id === bookingId);
  const record = matchedJob || matchedBooking;

  const [amount, setAmount] = useState(
    record?.paidAmount ? String(record.paidAmount) : ''
  );
  const [confirmMethod, setConfirmMethod] = useState(null); // 'upi' | 'cash' | null
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [paidResult, setPaidResult] = useState(null);

  useEffect(() => {
    if (record?.paidAmount && !amount) {
      setAmount(String(record.paidAmount));
    }
  }, [record?.paidAmount]);

  // Verify assignment and completion with photos
  const currentWorkerPhone = normalizePhone(user?.phone || '');
  const assignedPhone = normalizePhone(record?.worker?.phone || record?.workerPhone || '');
  const isOwnedByWorker =
    !!matchedJob || (!assignedPhone || assignedPhone === currentWorkerPhone);

  const hasPhotos = !!(record?.beforePhoto && record?.afterPhoto);
  const isCompletedReady = record?.status === 'completed' && hasPhotos;
  const isAlreadyPaid = record?.status === 'paid' || record?.paymentStatus === 'paid' || !!paidResult;

  const numericAmount = Number(amount);
  const isAmountValid = Number.isFinite(numericAmount) && numericAmount > 0;

  const handleConfirmPayment = async () => {
    if (!confirmMethod || !isAmountValid || submitting) return;
    setError('');
    setSubmitting(true);

    try {
      const payment = await collectJobPayment(
        record.id || record.bookingId,
        numericAmount,
        confirmMethod
      );
      setPaidResult(payment);
      setConfirmMethod(null);
    } catch (err) {
      setError(err.message || 'Failed to record payment. Please retry.');
    } finally {
      setSubmitting(false);
    }
  };

  // Blocked if booking not found, not assigned to this worker, or not completed with photos
  if (!record || !isOwnedByWorker || (!isCompletedReady && !isAlreadyPaid)) {
    return (
      <div className="mobile-viewport pb-24 bg-[#F4F6F8] min-h-screen">
        <HeaderBar title="Collect Payment" onBack={() => navigate('/worker/jobs')} />
        <div className="p-4">
          <div className="agency-card bg-white border-2 border-yellow-400 p-5 text-center space-y-3">
            <div className="w-12 h-12 rounded-full bg-[#FFFBEB] border-2 border-yellow-400 text-yellow-800 flex items-center justify-center mx-auto">
              <AlertTriangle size={24} />
            </div>
            <h2 className="text-sm font-extrabold text-gray-900 font-body">
              Cannot Open Collect Payment
            </h2>
            <p className="text-xs text-gray-600 leading-relaxed">
              {!record || !isOwnedByWorker
                ? 'You can only collect payment for bookings assigned to your account.'
                : 'Complete the work with both before and after photos before collecting payment.'}
            </p>
            <button
              type="button"
              onClick={() => navigate('/worker/jobs', { replace: true })}
              className="w-full bg-chc-teal text-white font-body font-semibold text-xs py-3 rounded-xl inline-flex items-center justify-center gap-1.5"
            >
              <ArrowLeft size={14} />
              <span>Back to Assigned Jobs</span>
            </button>
          </div>
        </div>
        <WorkerBottomNav />
      </div>
    );
  }

  // Paid / Success View with Animated Tick (Amount locked, cannot be edited)
  if (isAlreadyPaid) {
    const finalAmount =
      paidResult?.amount ||
      record?.paidAmount ||
      record?.amount ||
      `₹${numericAmount.toLocaleString('en-IN')}`;
    const displayAmount =
      typeof finalAmount === 'number'
        ? `₹${finalAmount.toLocaleString('en-IN')}`
        : finalAmount;
    const finalMethod = (paidResult?.method || record?.paymentMethod || 'upi').toUpperCase();

    return (
      <div className="mobile-viewport pb-24 bg-[#F4F6F8] min-h-screen">
        <HeaderBar title="Payment Confirmed" onBack={() => navigate('/worker/jobs')} />

        <div className="p-4 space-y-4">
          <motion.div
            initial={{ opacity: 0, scale: shouldReduceMotion ? 1 : 0.94, y: shouldReduceMotion ? 0 : 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ duration: 0.3, ease: 'easeOut' }}
            className="agency-card bg-[#F0FDF4] border-2 border-green-400 p-6 text-center space-y-3 relative overflow-hidden"
          >
            <RibbonCorner size={28} position="top-right" />

            {/* Animated Tick Circle on Paid */}
            <motion.div
              initial={{ scale: shouldReduceMotion ? 1 : 0 }}
              animate={{ scale: 1 }}
              transition={{ type: 'spring', stiffness: 320, damping: 20, delay: 0.08 }}
              className="w-16 h-16 rounded-full bg-green-700 text-white flex items-center justify-center mx-auto shadow-sm"
            >
              <svg width="32" height="32" viewBox="0 0 24 24" fill="none">
                <motion.path
                  d="M5 13l4 4L19 7"
                  stroke="#FFFFFF"
                  strokeWidth="3"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  initial={{ pathLength: shouldReduceMotion ? 1 : 0 }}
                  animate={{ pathLength: 1 }}
                  transition={{ duration: 0.38, delay: 0.18, ease: 'easeOut' }}
                />
              </svg>
            </motion.div>

            <div>
              <span className="text-xs tabular-num font-semibold text-green-800  block">
                {record.bookingId || record.id}
              </span>
              <h2 className="text-lg font-extrabold text-green-950 font-body mt-0.5">
                {lang === 'ta' ? 'கட்டணம் பெறப்பட்டது' : 'Payment Recorded as Paid'}
              </h2>
              <p className="text-2xl font-extrabold text-gray-900 tabular-num mt-1">
                {displayAmount}
              </p>
              <span className="inline-flex items-center gap-1 mt-1.5 text-xs font-semibold bg-white border border-green-300 text-green-900 px-2.5 py-0.5 rounded-md font-body">
                <Lock size={11} />
                <span>Method: {finalMethod} • Locked</span>
              </span>
            </div>

            <p className="text-xs text-green-900 font-normal leading-relaxed">
              Customer and Branch Admin have been notified. This booking amount cannot be modified.
            </p>

            <motion.button
              whileTap={{ scale: 0.97 }}
              type="button"
              onClick={() => navigate('/worker/jobs', { replace: true })}
              className="w-full bg-chc-teal hover:bg-[#0A5C64] text-white font-body font-extrabold text-xs py-3.5 rounded-xl shadow-sm "
            >
              Back to Assigned Jobs
            </motion.button>
          </motion.div>
        </div>

        <WorkerBottomNav />
      </div>
    );
  }

  return (
    <div className="mobile-viewport pb-24 bg-[#F4F6F8] min-h-screen">
      <HeaderBar
        title={lang === 'ta' ? 'கட்டணம் வசூலிக்கவும்' : 'Collect Payment'}
        onBack={() => navigate('/worker/jobs')}
      />

      <div className="p-4 space-y-4">
        {/* Booking Summary Box */}
        <div className="agency-card bg-white border-2 border-[#D1D5DB] p-4 relative overflow-hidden space-y-2.5">
          <RibbonCorner size={26} position="top-right" />
          <div className="flex items-start justify-between pb-2 border-b border-[#F1F3F5]">
            <div>
              <span className="text-xs text-gray-500 tabular-num font-semibold  block">
                {record.bookingId || record.id}
              </span>
              <h2 className="text-sm font-extrabold text-gray-900 font-body">
                {record.serviceName}
              </h2>
            </div>
            <span className="text-xs font-semibold px-2 py-0.5 rounded bg-[#F0FDF4] border border-green-300 text-green-900 mr-4 font-body">
              Photos Verified
            </span>
          </div>

          <div className="space-y-1.5 text-xs text-gray-700">
            <div className="flex items-center gap-2">
              <User size={14} className="text-chc-teal flex-shrink-0" />
              <span className="font-semibold text-gray-900 font-body">
                {record.customerName || 'Customer'}
              </span>
            </div>
            <div className="flex items-start gap-2">
              <MapPin size={14} className="text-chc-teal flex-shrink-0 mt-0.5" />
              <span className="font-normal leading-snug">{record.address}</span>
            </div>
          </div>
        </div>

        {/* Amount Box (Required, for records only, not inside QR) */}
        <div className="agency-card bg-white border-2 border-[#D1D5DB] p-4 space-y-2">
          <label className="block text-xs font-extrabold text-gray-900  font-body">
            Final Agreed Amount (INR) *
          </label>
          <div className="flex rounded-xl border-2 border-[#CBD5E1] bg-white focus-within:border-chc-teal overflow-hidden">
            <span className="inline-flex items-center px-3.5 text-base font-extrabold text-[#0A5C64] bg-[#E8F5F5] border-r-2 border-[#CBD5E1] tabular-num">
              <IndianRupee size={16} strokeWidth={2.5} />
            </span>
            <input
              type="number"
              min="1"
              step="1"
              inputMode="numeric"
              value={amount}
              onChange={(e) => {
                setAmount(e.target.value);
                if (error) setError('');
              }}
              placeholder="Enter final amount (e.g. 1500)"
              className="w-full px-3.5 py-3 text-base text-gray-900 placeholder-gray-400 outline-none tabular-num font-extrabold"
            />
          </div>
          <p className="text-xs text-gray-500 font-normal">
            Required for company records. The customer will enter this amount after scanning the company QR.
          </p>
        </div>

        {/* Fixed Company QR Card (Slides up with soft scale-in) */}
        <motion.div
          initial={{ opacity: 0, y: shouldReduceMotion ? 0 : 18, scale: shouldReduceMotion ? 1 : 0.96 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.32, ease: 'easeOut' }}
          className="agency-card bg-white border-2 border-chc-teal p-5 text-center space-y-3 shadow-sm"
        >
          {/* Big Amount Display Above QR */}
          <div className="pb-2 border-b border-gray-100">
            <span className="text-xs font-semibold text-gray-500  block font-body">
              Amount to Pay
            </span>
            <p className="text-3xl font-extrabold text-[#0A5C64] tabular-num mt-0.5">
              {isAmountValid ? `₹${numericAmount.toLocaleString('en-IN')}` : '₹ —'}
            </p>
          </div>

          {companyPaymentQr ? (
            <>
              {/* Sharp Fixed QR Image with White Margin */}
              <div className="bg-white p-4 rounded-2xl border-2 border-[#D1D5DB] inline-block mx-auto shadow-xs">
                <img
                  src={companyPaymentQr}
                  alt="Chennai Homes Care Official Payment QR"
                  className="w-56 h-56 object-contain mx-auto"
                />
              </div>

              <div className="bg-[#E8F5F5] border border-teal-200 rounded-xl p-3">
                <p className="text-xs font-semibold text-[#0A5C64] font-body leading-relaxed">
                  Customer scans, enters the amount, and pays with any UPI app (GPay, PhonePe, Paytm)
                </p>
              </div>
            </>
          ) : (
            <div className="p-5 rounded-xl border-2 border-yellow-400 bg-[#FFFBEB] space-y-2">
              <QrCode size={32} className="text-yellow-800 mx-auto" />
              <p className="text-xs font-extrabold text-yellow-950 font-body">
                Payment QR not set. Contact your admin.
              </p>
              <p className="text-xs text-yellow-900 font-normal">
                Only Cash payment collection is available until Super Admin uploads the company QR.
              </p>
            </div>
          )}
        </motion.div>

        {error && (
          <div className="p-3 rounded-xl border-2 border-red-400 bg-red-50 text-chc-red text-xs font-semibold font-body">
            {error}
          </div>
        )}

        {/* Confirmation Box or Two Payment Buttons */}
        {confirmMethod ? (
          <div className="agency-card bg-[#FFFBEB] border-2 border-[#F2B01E] p-4 space-y-3">
            <div className="flex items-start gap-2.5">
              <ShieldCheck size={20} className="text-yellow-900 flex-shrink-0 mt-0.5" />
              <div>
                <h3 className="text-xs font-extrabold text-gray-900 font-body">
                  Confirm Final Payment
                </h3>
                <p className="text-xs text-gray-800 mt-1 font-normal leading-relaxed">
                  Confirm <strong className="tabular-num">₹{numericAmount.toLocaleString('en-IN')}</strong> received via{' '}
                  <strong>{confirmMethod === 'upi' ? 'UPI QR' : 'Cash'}</strong>? You cannot edit the amount after confirming.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                disabled={submitting}
                onClick={() => setConfirmMethod(null)}
                className="w-full bg-white border-2 border-[#CBD5E1] text-gray-800 text-xs font-semibold font-body py-2.5 rounded-xl"
              >
                Cancel
              </button>
              <motion.button
                whileTap={{ scale: 0.96 }}
                type="button"
                disabled={submitting}
                onClick={handleConfirmPayment}
                className="w-full bg-green-700 hover:bg-green-800 text-white text-xs font-extrabold font-body py-2.5 rounded-xl shadow-xs flex items-center justify-center gap-1.5"
              >
                {submitting ? (
                  <>
                    <Loader2 size={14} className="animate-spin" />
                    <span>Saving...</span>
                  </>
                ) : (
                  <>
                    <CheckCircle2 size={14} />
                    <span>Confirm Paid</span>
                  </>
                )}
              </motion.button>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-2.5">
            <motion.button
              whileTap={{ scale: 0.97 }}
              type="button"
              disabled={!companyPaymentQr || !isAmountValid}
              onClick={() => {
                setError('');
                setConfirmMethod('upi');
              }}
              className="bg-chc-teal hover:bg-[#0A5C64] text-white py-3.5 px-3 rounded-xl font-body font-extrabold text-xs tracking-wide shadow-sm flex items-center justify-center gap-1.5 disabled:opacity-45 disabled:cursor-not-allowed transition-colors"
            >
              <Smartphone size={15} />
              <span>Payment Received</span>
            </motion.button>

            <motion.button
              whileTap={{ scale: 0.97 }}
              type="button"
              disabled={!isAmountValid}
              onClick={() => {
                setError('');
                setConfirmMethod('cash');
              }}
              className="bg-[#F2B01E] hover:bg-[#D99B15] text-gray-950 py-3.5 px-3 rounded-xl font-body font-extrabold text-xs tracking-wide shadow-sm flex items-center justify-center gap-1.5 disabled:opacity-45 disabled:cursor-not-allowed transition-colors"
            >
              <Banknote size={15} />
              <span>Paid in Cash</span>
            </motion.button>
          </div>
        )}
      </div>

      <WorkerBottomNav />
    </div>
  );
}
