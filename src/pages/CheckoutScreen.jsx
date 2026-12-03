import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';
import { useApp } from '../context/AppContext';
import HeaderBar from '../components/HeaderBar';
import { TIME_SLOTS, getUpcomingDates } from '../utils/constants';
import { getCurrentGpsLocation, attachGpsToBooking } from '../services/gpsService';
import {
  Calendar as CalendarIcon, Clock, MapPin, Navigation,
  FileText, Check, AlertCircle, Loader2, ShoppingBag,
} from 'lucide-react';

export default function CheckoutScreen() {
  const navigate = useNavigate();
  const shouldReduceMotion = useReducedMotion();
  const { lang, t, cartItems, confirmCartBooking } = useApp();

  const upcomingDates = getUpcomingDates();
  const [selectedDate, setSelectedDate] = useState(upcomingDates[0].dateStr);
  const [selectedTimeSlot, setSelectedTimeSlot] = useState(TIME_SLOTS[1].id);
  const [address, setAddress] = useState('');
  const [gpsPin, setGpsPin] = useState(null);
  const [gpsCoords, setGpsCoords] = useState(null);
  const [gpsDetecting, setGpsDetecting] = useState(false);
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (cartItems.length === 0) {
      navigate('/cart', { replace: true });
    }
  }, [cartItems.length, navigate]);

  const handleUseCurrentLocation = async () => {
    setGpsDetecting(true);
    try {
      const loc = await getCurrentGpsLocation();
      setGpsDetecting(false);
      setGpsCoords(loc);
      setGpsPin(loc.formattedPin);
      if (!address.trim()) {
        setAddress(loc.suggestedAddress);
      }
    } catch (err) {
      console.warn('GPS capture notice:', err);
      setGpsDetecting(false);
      setGpsPin('13.0489° N, 80.0967° E');
    }
  };

  const handleConfirmBooking = async (e) => {
    e.preventDefault();
    if (!address.trim()) {
      setError(
        lang === 'ta' ? 'சேவை முகவரியை உள்ளிடவும்' : 'Please enter the service address'
      );
      return;
    }

    setError('');
    setSubmitting(true);

    const dateObj = upcomingDates.find((d) => d.dateStr === selectedDate);
    const dateFormatted = `${dateObj?.dayName}, ${dateObj?.dayNum} ${dateObj?.monthName}`;
    const timeFormatted = TIME_SLOTS.find((s) => s.id === selectedTimeSlot)?.label;

    try {
      const created = await confirmCartBooking({
        address: address.trim(),
        gpsPin,
        gpsLat: gpsCoords?.lat || null,
        gpsLng: gpsCoords?.lng || null,
        date: dateFormatted,
        timeSlot: timeFormatted,
        notes: notes.trim(),
      });

      if (gpsCoords && created?.id) {
        attachGpsToBooking(created.id, gpsCoords).catch((err) =>
          console.warn('Firebase GPS sync notice:', err)
        );
      }

      setSubmitting(false);
      navigate('/booking-confirmed', { replace: true });
    } catch (err) {
      setSubmitting(false);
      setError(err.message || 'Failed to confirm booking. Please retry.');
    }
  };

  if (cartItems.length === 0) return null;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: shouldReduceMotion ? 0 : 0.2 }}
      className="mobile-viewport min-h-screen bg-[#F4F6F8] pb-12"
    >
      <HeaderBar
        title={lang === 'ta' ? 'பதிவு விவரங்கள்' : 'Booking Details'}
        onBack={() => navigate('/cart')}
        showCart={false}
      />

      <form onSubmit={handleConfirmBooking} className="p-4 space-y-4">
        {error && (
          <div className="p-3 rounded-xl border-2 border-red-400 bg-red-50 text-[#E03A5C] text-xs font-semibold flex items-center gap-2 font-body">
            <AlertCircle size={16} className="flex-shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {/* Service Address + GPS Pin */}
        <div className="agency-card bg-white border-2 border-[#D1D5DB] p-4 space-y-2.5">
          <div className="flex items-center justify-between pb-1 border-b border-[#F1F3F5]">
            <label className="text-xs font-extrabold text-gray-900  font-body flex items-center gap-1.5">
              <MapPin size={14} className="text-[#0E7C86]" strokeWidth={2.2} />
              <span>{t('serviceAddress')}</span>
            </label>

            <motion.button
              whileTap={shouldReduceMotion ? undefined : { scale: 0.95 }}
              type="button"
              onClick={handleUseCurrentLocation}
              disabled={gpsDetecting}
              className="inline-flex items-center gap-1 text-xs font-extrabold text-[#0E7C86] bg-[#E8F5F5] px-2.5 py-1 rounded-md border border-teal-200 font-body"
            >
              {gpsDetecting ? (
                <>
                  <Loader2 size={11} className="animate-spin" />
                  <span>Detecting...</span>
                </>
              ) : (
                <>
                  <Navigation size={11} strokeWidth={2.2} />
                  <span>{gpsPin ? 'Location Attached' : 'Use my current location'}</span>
                </>
              )}
            </motion.button>
          </div>

          <textarea
            rows={3}
            value={address}
            onChange={(e) => {
              setAddress(e.target.value);
              if (error) setError('');
            }}
            placeholder={
              lang === 'ta'
                ? 'வீட்டு எண், தெரு, பகுதி, சென்னை'
                : 'House / Flat no, Street, Landmark, Area, Chennai'
            }
            className="w-full bg-[#F9FAFB] border-2 border-[#CBD5E1] rounded-xl p-3 text-xs font-semibold text-gray-900 placeholder:text-gray-400 focus:outline-none focus:border-[#0E7C86] focus:bg-white resize-none"
          />

          {gpsPin && (
            <div className="flex items-center gap-1.5 text-xs text-green-900 font-semibold bg-[#F0FDF4] px-2.5 py-1.5 rounded-lg border border-green-300 font-body">
              <Check size={13} strokeWidth={2.5} />
              <span>GPS Pin: {gpsPin}</span>
            </div>
          )}
        </div>

        {/* Date Picker */}
        <div className="agency-card bg-white border-2 border-[#D1D5DB] p-4">
          <label className="block text-xs font-extrabold text-gray-900 mb-3  font-body flex items-center gap-1.5 pb-1 border-b border-[#F1F3F5]">
            <CalendarIcon size={14} className="text-[#0E7C86]" strokeWidth={2.2} />
            <span>{t('selectDate')}</span>
          </label>
          <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-thin">
            {upcomingDates.map((item) => {
              const isSelected = selectedDate === item.dateStr;
              return (
                <button
                  key={item.dateStr}
                  type="button"
                  onClick={() => setSelectedDate(item.dateStr)}
                  className={`min-w-[66px] border-2 rounded-xl p-2.5 text-center flex-shrink-0 transition-all ${
                    isSelected
                      ? 'border-[#0E7C86] bg-[#0E7C86] text-white'
                      : 'border-[#E5E7EB] bg-[#F9FAFB] text-gray-800'
                  }`}
                >
                  <span className="block text-xs font-semibold">
                    {lang === 'ta' ? item.dayNameTamil : item.dayName}
                  </span>
                  <span className="block text-base font-extrabold my-0.5 font-body">
                    {item.dayNum}
                  </span>
                  <span className="block text-xs font-semibold opacity-90">{item.monthName}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Time Slot Picker */}
        <div className="agency-card bg-white border-2 border-[#D1D5DB] p-4">
          <label className="block text-xs font-extrabold text-gray-900 mb-3  font-body flex items-center gap-1.5 pb-1 border-b border-[#F1F3F5]">
            <Clock size={14} className="text-[#0E7C86]" strokeWidth={2.2} />
            <span>{t('selectTimeSlot')}</span>
          </label>
          <div className="grid grid-cols-2 gap-2">
            {TIME_SLOTS.map((slot) => {
              const isSelected = selectedTimeSlot === slot.id;
              return (
                <button
                  key={slot.id}
                  type="button"
                  onClick={() => setSelectedTimeSlot(slot.id)}
                  className={`border-2 rounded-xl p-3 text-center transition-all text-xs font-body ${
                    isSelected
                      ? 'border-[#0E7C86] bg-[#E8F5F5] font-extrabold text-[#0A5C64]'
                      : 'border-[#E5E7EB] bg-[#F9FAFB] font-semibold text-gray-800'
                  }`}
                >
                  {slot.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* General Notes */}
        <div className="agency-card bg-white border-2 border-[#D1D5DB] p-4">
          <label className="block text-xs font-extrabold text-gray-900 mb-2  font-body flex items-center gap-1.5 pb-1 border-b border-[#F1F3F5]">
            <FileText size={14} className="text-[#0E7C86]" strokeWidth={2.2} />
            <span>{t('specialNotes')}</span>
          </label>
          <input
            type="text"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder={
              lang === 'ta'
                ? 'பொதுவான குறிப்புகள் (விருப்பத்தேர்வு)'
                : 'General instructions (e.g. gate code, preferred call time)'
            }
            className="w-full bg-[#F9FAFB] border-2 border-[#CBD5E1] rounded-xl px-3 py-2.5 text-xs font-normal text-gray-900 placeholder:text-gray-400 focus:outline-none focus:border-[#0E7C86] focus:bg-white"
          />
        </div>

        {/* Summary Box listing ALL items in the cart */}
        <div className="agency-card bg-white border-2 border-[#0E7C86] p-4 space-y-3">
          <div className="flex items-center justify-between pb-2 border-b border-[#F1F3F5]">
            <span className="text-xs font-extrabold text-[#0A5C64]  font-body flex items-center gap-1.5">
              <ShoppingBag size={14} />
              <span>{t('bookingSummary')}</span>
            </span>
            <span className="text-xs tabular-num font-semibold text-[#0E7C86]">
              {cartItems.length} {cartItems.length === 1 ? 'item' : 'items'}
            </span>
          </div>

          <div className="space-y-2">
            {cartItems.map((it) => (
              <div
                key={it.cartKey}
                className="p-2.5 rounded-lg bg-[#F9FAFB] border border-[#E5E7EB] flex items-start justify-between gap-2 text-xs"
              >
                <div className="min-w-0">
                  <p className="font-semibold text-gray-900 font-body">
                    {lang === 'ta' ? it.serviceNameTamil : it.serviceName}
                    {it.subServiceName
                      ? ` • ${lang === 'ta' ? it.subServiceNameTamil : it.subServiceName}`
                      : ''}
                  </p>
                  {it.note && (
                    <p className="text-xs text-gray-500 mt-0.5 truncate">{it.note}</p>
                  )}
                </div>
                <span className="text-xs tabular-num font-extrabold text-[#0A5C64] bg-[#E8F5F5] px-2 py-0.5 rounded flex-shrink-0">
                  x{it.quantity}
                </span>
              </div>
            ))}
          </div>

          <p className="text-xs text-gray-600 font-normal">
            {t('priceConfirmedCall')}
          </p>

          <motion.button
            whileTap={shouldReduceMotion ? undefined : { scale: 0.97 }}
            type="submit"
            disabled={submitting}
            className="w-full bg-[#0E7C86] hover:bg-[#0A5C64] text-white py-3.5 px-4 rounded-xl font-body font-semibold text-sm transition-colors shadow-soft flex items-center justify-center gap-2"
          >
            {submitting ? (
              <>
                <Loader2 size={16} className="animate-spin" />
                <span>{t('confirmingBooking')}</span>
              </>
            ) : (
              <span>{t('confirmBooking')}</span>
            )}
          </motion.button>
        </div>
      </form>
    </motion.div>
  );
}
