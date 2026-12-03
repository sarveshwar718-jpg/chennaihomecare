import React from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import { useApp } from '../context/AppContext';
import HeaderBar from '../components/HeaderBar';
import BottomNav from '../components/BottomNav';
import ServicePhotoCard from '../components/ServicePhotoCard';
import { ShoppingBag, ArrowRight } from 'lucide-react';

export default function AllServicesScreen() {
  const navigate = useNavigate();
  const { lang, t, cartTotalCount, categoriesCatalog } = useApp();
  const shouldReduceMotion = useReducedMotion();

  const sortedActiveCategories = [...(categoriesCatalog || [])]
    .filter((c) => c.active !== false)
    .sort((a, b) => (a.sortOrder ?? 99) - (b.sortOrder ?? 99));

  const cards = [
    ...sortedActiveCategories,
    {
      id: 'more',
      name: 'More',
      nameTamil: 'மேலும்',
      isMore: true,
      isNew: false,
    },
  ];

  const handleCardClick = (item) => {
    if (item.isMore) {
      navigate('/support');
      return;
    }
    navigate(`/service/${item.id}`);
  };

  return (
    <div
      className={`mobile-viewport min-h-screen bg-[#F4F6F8] ${
        cartTotalCount > 0 ? 'pb-40' : 'pb-24'
      }`}
    >
      <HeaderBar showCart={true} onBack={() => navigate('/home')} />

      <div className="px-4 pt-5 pb-4">
        {/* Heading & plain subtitle */}
        <h1 className="text-2xl font-extrabold text-[#0A5C64] font-heading">
          {t('allServicesHeading')}
        </h1>
        <p className="text-sm text-gray-500 mt-1 font-normal">
          {t('allServicesSubtitle')}
        </p>

        {/* 3-Column Grid with 12px gap */}
        <div className="grid grid-cols-3 gap-3 mt-5">
          {cards.map((item, index) => (
            <ServicePhotoCard
              key={item.id}
              item={item}
              index={index}
              lang={lang}
              onSelect={() => handleCardClick(item)}
              shouldReduceMotion={shouldReduceMotion}
            />
          ))}
        </div>
      </div>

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
    </div>
  );
}
