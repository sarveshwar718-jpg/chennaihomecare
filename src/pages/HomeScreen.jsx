import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import { useApp } from '../context/AppContext';
import HeaderBar from '../components/HeaderBar';
import BottomNav from '../components/BottomNav';
import ServicePhotoCard from '../components/ServicePhotoCard';
import PullToRefresh from '../components/PullToRefresh';
import { Search, ChevronRight, ShoppingBag, ArrowRight, PhoneCall } from 'lucide-react';

export default function HomeScreen() {
  const navigate = useNavigate();
  const shouldReduceMotion = useReducedMotion();
  const {
    lang,
    t,
    bookings,
    cartTotalCount,
    categoriesCatalog,
    subServicesCatalog,
  } = useApp();
  const [searchQuery, setSearchQuery] = useState('');

  const activeBooking = bookings.find((b) => !['completed', 'paid'].includes(b.status));

  const sortedActiveCategories = [...(categoriesCatalog || [])]
    .filter((c) => c.active !== false)
    .sort((a, b) => (a.sortOrder ?? 99) - (b.sortOrder ?? 99));

  const baseCards = [
    ...sortedActiveCategories,
    {
      id: 'more',
      name: 'More',
      nameTamil: 'மேலும்',
      isMore: true,
      isNew: false,
      subServices: [],
    },
  ];

  const filteredCards = baseCards.filter((cat) => {
    const q = searchQuery.toLowerCase().trim();
    if (!q) return true;
    const matchName =
      cat.name.toLowerCase().includes(q) || (cat.nameTamil || '').toLowerCase().includes(q);
    const dynamicSubs = (subServicesCatalog || []).filter(
      (s) => s.categoryId === cat.id && s.active !== false
    );
    const matchSub =
      dynamicSubs.some(
        (sub) =>
          sub.name.toLowerCase().includes(q) || (sub.nameTa || '').toLowerCase().includes(q)
      ) ||
      (cat.subServices || []).some(
        (sub) => sub.name.toLowerCase().includes(q) || sub.nameTamil.toLowerCase().includes(q)
      );
    return matchName || matchSub;
  });

  const handleCardSelect = (item) => {
    if (item.isMore) {
      navigate('/support');
      return;
    }
    navigate(`/service/${item.id}`);
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: shouldReduceMotion ? 0 : 0.2 }}
      className={`mobile-viewport bg-[#F4F6F8] min-h-screen ${
        cartTotalCount > 0 ? 'pb-40' : 'pb-24'
      }`}
    >
      <HeaderBar showCart={true} />

      <PullToRefresh onRefresh={async () => {}}>
        <div className="px-4 pt-4 pb-4 space-y-4">
          {/* Clean Heading & Subtitle */}
          <div className="flex items-end justify-between gap-2">
            <div>
              <h1 className="text-2xl font-extrabold text-[#0A5C64] font-heading">
                {t('homeHeading')}
              </h1>
              <p className="text-sm text-gray-500 mt-1 font-normal">
                {t('homeSubtitle')}
              </p>
            </div>
            <button
              type="button"
              onClick={() => navigate('/services')}
              className="text-sm font-semibold text-[#0E7C86] hover:text-[#0A5C64] inline-flex items-center gap-0.5 font-body flex-shrink-0 pb-0.5"
            >
              <span>{t('seeAll')}</span>
              <ChevronRight size={14} />
            </button>
          </div>

          {/* Search Input */}
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-gray-400">
              <Search size={16} strokeWidth={2.2} />
            </div>
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={t('searchPlaceholder')}
              className="w-full bg-white border border-[#E5E7EB] rounded-2xl pl-10 pr-4 py-2.5 text-sm font-normal text-gray-900 placeholder:text-gray-400 focus:outline-none focus:border-[#0E7C86] shadow-soft font-body"
            />
          </div>

          {/* Active Booking Strip (when present) */}
          {activeBooking && (
            <motion.div
              whileTap={shouldReduceMotion ? undefined : { scale: 0.98 }}
              onClick={() => navigate('/bookings')}
              className="bg-white border border-[#0E7C86] rounded-2xl p-3 cursor-pointer flex items-center justify-between shadow-soft"
            >
              <div className="min-w-0">
                <span className="text-xs font-semibold text-[#0E7C86] font-body tabular-num block">
                  {t('activeBooking')} · {activeBooking.id}
                </span>
                <p className="text-sm font-semibold text-gray-900 font-body truncate">
                  {activeBooking.serviceName} ({activeBooking.date})
                </p>
              </div>
              <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#0A5C64] bg-[#E8F5F5] px-2.5 py-1 rounded-lg flex-shrink-0 font-body">
                <span>{t('track')}</span>
                <ChevronRight size={13} />
              </span>
            </motion.div>
          )}

          {/* 3-Column Service Photo Cards Grid */}
          <div className="grid grid-cols-3 gap-3">
            {filteredCards.map((item, index) => (
              <ServicePhotoCard
                key={item.id}
                item={item}
                index={index}
                lang={lang}
                onSelect={() => handleCardSelect(item)}
                shouldReduceMotion={shouldReduceMotion}
              />
            ))}
          </div>

          {/* Plain Transparent Pricing Line */}
          <div className="bg-white border border-[#E5E7EB] rounded-2xl p-3 flex items-center gap-2.5 text-sm text-gray-600 font-normal">
            <PhoneCall size={15} className="text-[#0E7C86] flex-shrink-0" />
            <span>{t('priceConfirmedCall')}</span>
          </div>
        </div>
      </PullToRefresh>

      {/* Fixed Bottom Cart Bar when cart has items */}
      <AnimatePresence>
        {cartTotalCount > 0 && (
          <motion.div
            initial={shouldReduceMotion ? { opacity: 0 } : { y: 40, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={shouldReduceMotion ? { opacity: 0 } : { y: 40, opacity: 0 }}
            transition={{ duration: 0.22, ease: 'easeOut' }}
            className="fixed bottom-[72px] left-1/2 -translate-x-1/2 w-full max-w-[430px] px-4 z-30"
          >
            <button
              type="button"
              onClick={() => navigate('/cart')}
              className="w-full bg-[#0E7C86] hover:bg-[#0A5C64] text-white rounded-xl py-3 px-4 flex items-center justify-between shadow-md border border-teal-700 font-body"
            >
              <span className="inline-flex items-center gap-2 text-xs font-extrabold">
                <ShoppingBag size={16} />
                <span>
                  {lang === 'ta'
                    ? `கார்ட்டைப் பார்க்கவும் (${cartTotalCount})`
                    : `View cart (${cartTotalCount} ${cartTotalCount === 1 ? 'item' : 'items'})`}
                </span>
              </span>
              <span className="inline-flex items-center gap-1 text-xs font-semibold">
                <span>{lang === 'ta' ? 'தொடரவும்' : 'Open'}</span>
                <ArrowRight size={14} />
              </span>
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      <BottomNav />
    </motion.div>
  );
}
