import React from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import { useApp } from '../context/AppContext';
import HeaderBar from '../components/HeaderBar';
import BottomNav from '../components/BottomNav';
import { IllustrationCleaningBucket } from '../components/Illustrations';
import { Plus, Minus, Trash2, ArrowRight, PhoneCall } from 'lucide-react';

export default function CartScreen() {
  const navigate = useNavigate();
  const shouldReduceMotion = useReducedMotion();
  const {
    lang,
    t,
    cartItems,
    updateCartQuantity,
    updateCartNote,
    removeFromCart,
  } = useApp();

  return (
    <div className="mobile-viewport min-h-screen bg-[#F4F6F8] pb-28">
      <HeaderBar
        title={lang === 'ta' ? 'சேவை கார்ட்' : 'Your Cart'}
        onBack={() => navigate(-1)}
        showCart={false}
      />

      <div className="p-4 space-y-4">
        {cartItems.length === 0 ? (
          <motion.div
            initial={shouldReduceMotion ? false : { opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.25 }}
            className="agency-card bg-white border border-[#E5E7EB] p-6 text-center space-y-3"
          >
            <div className="flex justify-center">
              <IllustrationCleaningBucket size={108} />
            </div>
            <div>
              <h2 className="text-base font-extrabold text-[#0A5C64] font-body">
                {lang === 'ta' ? 'உங்கள் கார்ட் காலியாக உள்ளது' : 'Your cart is empty'}
              </h2>
              <p className="text-xs text-gray-500 mt-1">
                {lang === 'ta'
                  ? 'ஒரே பதிவில் பல சேவைகளைச் சேர்க்கவும்.'
                  : 'Add one or more home services to book them together.'}
              </p>
            </div>
            <button
              type="button"
              onClick={() => navigate('/home')}
              className="w-full bg-[#0E7C86] hover:bg-[#0A5C64] text-white font-body font-extrabold text-xs py-3 rounded-xl shadow-xs transition-colors"
            >
              {lang === 'ta' ? 'சேவைகளைப் பார்க்கவும்' : 'Browse services'}
            </button>
          </motion.div>
        ) : (
          <>
            {/* Cart Items List with slide-out exit & layout close */}
            <div className="space-y-3">
              <AnimatePresence initial={true}>
                {cartItems.map((item, idx) => {
                  const serviceLabel =
                    lang === 'ta' ? item.serviceNameTamil || item.serviceName : item.serviceName;
                  const subLabel =
                    lang === 'ta'
                      ? item.subServiceNameTamil || item.subServiceName
                      : item.subServiceName;

                  return (
                    <motion.div
                      key={item.cartKey}
                      layout={!shouldReduceMotion}
                      initial={shouldReduceMotion ? false : { opacity: 0, y: 14 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={
                        shouldReduceMotion
                          ? { opacity: 0 }
                          : { opacity: 0, x: -45, height: 0, marginBottom: 0 }
                      }
                      transition={{
                        duration: 0.22,
                        delay: shouldReduceMotion ? 0 : Math.min(idx * 0.05, 0.25),
                      }}
                      className="agency-card bg-white border-2 border-[#D1D5DB] p-3.5 space-y-2.5 overflow-hidden"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <span className="text-xs font-semibold text-[#0E7C86]  font-body block">
                            {serviceLabel}
                          </span>
                          <h3 className="text-sm font-extrabold text-gray-900 font-body">
                            {subLabel || serviceLabel}
                          </h3>
                        </div>

                        <button
                          type="button"
                          onClick={() => removeFromCart(item.cartKey)}
                          aria-label="Remove item"
                          className="p-1.5 rounded-lg border border-red-200 bg-red-50 text-[#E03A5C] hover:bg-red-100 transition-colors flex-shrink-0"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>

                      {/* Quantity Stepper + Unit Label */}
                      <div className="flex items-center justify-between pt-1">
                        <span className="text-xs font-semibold text-gray-600">
                          {lang === 'ta' ? 'அளவு (அலகுகள்)' : 'Units / Rooms'}
                        </span>

                        <div className="inline-flex items-center rounded-xl border-2 border-[#0E7C86] bg-[#E8F5F5] overflow-hidden">
                          <motion.button
                            whileTap={shouldReduceMotion ? undefined : { scale: 0.9 }}
                            type="button"
                            onClick={() => updateCartQuantity(item.cartKey, item.quantity - 1)}
                            className="p-1.5 text-[#0A5C64] hover:bg-teal-100"
                          >
                            <Minus size={14} strokeWidth={2.5} />
                          </motion.button>
                          <motion.span
                            key={item.quantity}
                            initial={shouldReduceMotion ? false : { scale: 0.8 }}
                            animate={{ scale: 1 }}
                            transition={{ duration: 0.15 }}
                            className="w-8 text-center text-xs font-extrabold tabular-num text-[#0A5C64]"
                          >
                            {item.quantity}
                          </motion.span>
                          <motion.button
                            whileTap={shouldReduceMotion ? undefined : { scale: 0.9 }}
                            type="button"
                            disabled={item.quantity >= 10}
                            onClick={() => updateCartQuantity(item.cartKey, item.quantity + 1)}
                            className="p-1.5 text-[#0A5C64] hover:bg-teal-100 disabled:opacity-40"
                          >
                            <Plus size={14} strokeWidth={2.5} />
                          </motion.button>
                        </div>
                      </div>

                      {/* Item Note */}
                      <input
                        type="text"
                        value={item.note || ''}
                        onChange={(e) => updateCartNote(item.cartKey, e.target.value)}
                        placeholder={
                          lang === 'ta' ? 'குறிப்பு சேர்க்கவும்...' : 'Optional note for this item...'
                        }
                        className="w-full bg-[#F9FAFB] border border-[#CBD5E1] rounded-lg px-2.5 py-2 text-xs text-gray-800 placeholder:text-gray-400 focus:outline-none focus:border-[#0E7C86] focus:bg-white"
                      />
                    </motion.div>
                  );
                })}
              </AnimatePresence>
            </div>

            {/* Add More Services Button */}
            <button
              type="button"
              onClick={() => navigate('/home')}
              className="w-full bg-white border-2 border-[#CBD5E1] hover:border-[#0E7C86] text-[#0A5C64] font-body font-semibold text-xs py-3 rounded-xl transition-colors"
            >
              + {lang === 'ta' ? 'மேலும் சேவைகளைச் சேர்க்கவும்' : 'Add more services'}
            </button>

            {/* Pricing Notice (No prices shown) */}
            <div className="agency-card bg-[#FFFBEB] border border-yellow-300 p-3 flex items-center gap-2.5 text-sm text-yellow-950 font-semibold">
              <PhoneCall size={15} className="text-yellow-800 flex-shrink-0" />
              <span>{t('priceConfirmedCall')}</span>
            </div>

            {/* Continue to Booking Button */}
            <motion.button
              whileTap={shouldReduceMotion ? undefined : { scale: 0.97 }}
              type="button"
              onClick={() => navigate('/checkout')}
              className="w-full bg-[#0E7C86] hover:bg-[#0A5C64] text-white font-body font-semibold text-sm py-3.5 px-4 rounded-xl shadow-soft flex items-center justify-center gap-2 transition-colors"
            >
              <span>{t('continueToBooking')}</span>
              <ArrowRight size={16} />
            </motion.button>
          </>
        )}
      </div>

      <BottomNav />
    </div>
  );
}
