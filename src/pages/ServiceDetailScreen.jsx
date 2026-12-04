import React, { useState, useMemo } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import { useApp } from '../context/AppContext';
import { resolveSubServiceImageUrl } from '../services/catalogService';
import {
  ArrowLeft,
  Plus,
  Minus,
  ShoppingBag,
  Wrench,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';

function ServiceCardPhoto({ src, alt, className = 'w-[120px] h-[120px] rounded-2xl' }) {
  const [loaded, setLoaded] = useState(false);
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <div
        className={`${className} bg-[#F4F6F8] border border-gray-200 flex items-center justify-center text-gray-400 flex-shrink-0`}
        aria-label={alt}
      >
        <Wrench size={24} strokeWidth={1.75} />
      </div>
    );
  }

  return (
    <div
      className={`${className} bg-[#E5E7EB] border border-gray-200 overflow-hidden relative flex-shrink-0`}
    >
      <img
        src={src}
        alt={alt}
        loading="lazy"
        onLoad={() => setLoaded(true)}
        onError={() => setFailed(true)}
        className={`w-full h-full object-cover object-top transition-opacity duration-300 ${
          loaded ? 'opacity-100' : 'opacity-0'
        }`}
      />
    </div>
  );
}

export default function ServiceDetailScreen() {
  const { id } = useParams();
  const navigate = useNavigate();
  const shouldReduceMotion = useReducedMotion();
  const {
    lang,
    t,
    categoriesCatalog,
    subServicesCatalog,
    cartItems,
    cartTotalCount,
    addToCart,
    updateCartQuantity,
    updateCartNote,
  } = useApp();

  const category =
    categoriesCatalog.find((c) => c.id === id) || categoriesCatalog[0];

  const activeSubServices = useMemo(() => {
    if (!category) return [];
    return (subServicesCatalog || [])
      .filter((s) => s.categoryId === category.id && s.active !== false)
      .sort((a, b) => (a.sortOrder ?? 99) - (b.sortOrder ?? 99));
  }, [subServicesCatalog, category]);

  const isSingleCategoryMode = activeSubServices.length === 0;

  // Build normalized card items (either sub-services or single category card)
  const cardItems = useMemo(() => {
    if (!category) return [];
    if (!isSingleCategoryMode) {
      return activeSubServices.map((sub) => ({
        cartKey: `${category.id}__${sub.id}`,
        subServiceId: sub.id,
        name: lang === 'ta' && sub.nameTa ? sub.nameTa : sub.name,
        rawName: sub.name,
        rawNameTa: sub.nameTa || sub.name,
        description:
          lang === 'ta' && sub.descriptionTa
            ? sub.descriptionTa
            : sub.description || (lang === 'ta' ? category.descTamil : category.desc),
        durationMin: sub.durationMin ? Number(sub.durationMin) : null,
        priceFrom: sub.priceFrom ? Number(sub.priceFrom) : null,
        imageUrl: resolveSubServiceImageUrl(sub.id, sub.imageUrl),
        options: Array.isArray(sub.options) ? sub.options : [],
      }));
    }

    return [
      {
        cartKey: `${category.id}__main`,
        subServiceId: null,
        name: lang === 'ta' ? category.nameTamil : category.name,
        rawName: '',
        rawNameTa: '',
        description: lang === 'ta' ? category.descTamil : category.desc,
        durationMin: category.durationMin ? Number(category.durationMin) : null,
        priceFrom: category.priceFrom ? Number(category.priceFrom) : null,
        imageUrl:
          category.image ||
          category.imageUrl ||
          `/images/${category.id.replace(/_/g, '-')}.jpg`,
        options: [],
      },
    ];
  }, [category, isSingleCategoryMode, activeSubServices, lang]);

  const [expandedKeys, setExpandedKeys] = useState({});
  const [draftNotes, setDraftNotes] = useState({});

  const catTitle = category
    ? lang === 'ta'
      ? category.nameTamil
      : category.name
    : '';

  const serviceCountText =
    cardItems.length === 1
      ? `1 ${t('serviceWord')}`
      : `${cardItems.length} ${t('servicesWord')}`;

  const toggleExpand = (cartKey) => {
    setExpandedKeys((prev) => ({ ...prev, [cartKey]: !prev[cartKey] }));
  };

  const handleAddItem = (item) => {
    if (!category) return;
    addToCart({
      cartKey: item.cartKey,
      serviceId: category.id,
      serviceName: category.name,
      serviceNameTamil: category.nameTamil,
      subServiceId: item.subServiceId,
      subServiceName: item.rawName,
      subServiceNameTamil: item.rawNameTa,
      priceFrom: item.priceFrom,
      durationMin: item.durationMin,
      quantity: 1,
      note: draftNotes[item.cartKey] || '',
    });
  };

  const allSelectedHavePrices =
    cartItems.length > 0 &&
    cartItems.every((item) => item.priceFrom !== null && Number(item.priceFrom) > 0);

  const selectedTotalFrom = allSelectedHavePrices
    ? cartItems.reduce(
        (sum, item) => sum + Number(item.priceFrom) * (item.quantity || 1),
        0
      )
    : 0;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: shouldReduceMotion ? 0 : 0.2 }}
      className="mobile-viewport bg-[#F4F6F8] min-h-screen pb-36"
    >
      {/* Clean Top Bar: Back arrow, category name, small grey count below, and top-right cart icon */}
      <header className="sticky top-0 z-30 bg-white border-b border-[#E5E7EB] px-4 py-3 flex items-center justify-between gap-3">
        <div className="flex items-start gap-3 min-w-0">
          <button
            type="button"
            onClick={() => navigate(-1)}
            aria-label="Back"
            className="w-9 h-9 -ml-1 rounded-xl flex items-center justify-center text-[#0A5C64] hover:bg-[#F4F6F8] active:scale-95 transition-transform flex-shrink-0"
          >
            <ArrowLeft size={20} strokeWidth={2.25} />
          </button>
          <div className="min-w-0">
            <h1 className="text-[18px] font-extrabold text-[#0A5C64] font-heading leading-tight truncate">
              {catTitle}
            </h1>
            <p className="text-[12px] text-gray-500 font-normal tabular-nums mt-0.5 font-body">
              {serviceCountText}
            </p>
          </div>
        </div>

        <button
          id="header-cart-icon"
          type="button"
          onClick={() => navigate('/cart')}
          aria-label="Open cart"
          className="relative w-10 h-10 rounded-xl bg-[#F4F6F8] border border-gray-200 flex items-center justify-center text-[#0A5C64] active:scale-95 transition-transform flex-shrink-0"
        >
          <ShoppingBag size={18} strokeWidth={2} />
          {cartTotalCount > 0 && (
            <motion.span
              key={cartTotalCount}
              initial={shouldReduceMotion ? false : { scale: 1.25 }}
              animate={{ scale: 1 }}
              transition={{ duration: 0.2, ease: 'easeOut' }}
              className="absolute -top-1.5 -right-1.5 min-w-[20px] h-[20px] px-1 rounded-full bg-[#E03A5C] text-white text-[11px] font-extrabold flex items-center justify-center tabular-nums border-2 border-white"
            >
              {cartTotalCount}
            </motion.span>
          )}
        </button>
      </header>

      {/* Service Cards List */}
      <div className="p-4 space-y-3.5">
        {cardItems.map((item, idx) => {
          const existing = cartItems.find((c) => c.cartKey === item.cartKey);
          const qty = existing?.quantity || 0;
          const isExpanded = !!expandedKeys[item.cartKey];
          const noteVal = existing ? existing.note : draftNotes[item.cartKey] || '';

          return (
            <motion.div
              key={item.cartKey}
              initial={shouldReduceMotion ? false : { opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                duration: shouldReduceMotion ? 0 : 0.24,
                delay: shouldReduceMotion ? 0 : Math.min(idx * 0.04, 0.28),
                ease: 'easeOut',
              }}
              className={`bg-white rounded-[22px] p-4 transition-colors ${
                qty > 0
                  ? 'border border-[#0E7C86] shadow-soft'
                  : 'border border-[#E5E7EB]'
              }`}
            >
              {/* Top Row: Left Info + Right 120px Photo */}
              <div className="flex items-start justify-between gap-3.5">
                <div className="min-w-0 flex-1 space-y-1">
                  <h2 className="text-[16px] font-extrabold text-[#0A5C64] font-heading leading-snug line-clamp-2">
                    {item.name}
                  </h2>

                  {item.durationMin ? (
                    <p className="text-[12px] text-gray-500 font-normal tabular-nums font-body">
                      {item.durationMin} {lang === 'ta' ? 'நிமிடம்' : 'min'}
                    </p>
                  ) : null}

                  <p className="text-[15px] font-extrabold text-[#0A5C64] font-heading tabular-nums pt-0.5">
                    {item.priceFrom
                      ? `${t('fromPrice')} ₹${item.priceFrom}`
                      : t('priceOnCall')}
                  </p>

                  {item.options && item.options.length > 0 ? (
                    <p className="text-[12px] text-gray-500 font-normal font-body tabular-nums">
                      {item.options.length} {t('optionsWord')}
                    </p>
                  ) : null}
                </div>

                <ServiceCardPhoto
                  src={item.imageUrl}
                  alt={item.name}
                  className="w-[120px] h-[120px] rounded-2xl"
                />
              </div>

              {/* 2-line Grey Description */}
              {item.description && (
                <p className="text-[13px] text-gray-500 font-normal leading-relaxed line-clamp-2 mt-3 font-body">
                  {item.description}
                </p>
              )}

              {/* Single-service Categories: Always show optional Describe the work box */}
              {isSingleCategoryMode && (
                <div className="mt-3">
                  <input
                    type="text"
                    value={noteVal}
                    onChange={(e) => {
                      const val = e.target.value;
                      setDraftNotes((prev) => ({ ...prev, [item.cartKey]: val }));
                      if (existing) updateCartNote(item.cartKey, val);
                    }}
                    placeholder={t('describeWorkPlaceholder')}
                    className="w-full px-3 py-2.5 bg-[#F4F6F8] border border-gray-200 rounded-xl text-[13px] text-gray-900 placeholder-gray-400 focus:outline-none focus:border-[#0E7C86] font-body"
                  />
                </div>
              )}

              {/* Inline Expanded Details (No Modal / No Dark Overlay) */}
              <AnimatePresence initial={false}>
                {isExpanded && (
                  <motion.div
                    initial={shouldReduceMotion ? false : { opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={shouldReduceMotion ? undefined : { opacity: 0, height: 0 }}
                    transition={{ duration: 0.22, ease: 'easeOut' }}
                    className="overflow-hidden"
                  >
                    <div className="pt-3 mt-3 border-t border-gray-100 space-y-3">
                      <ServiceCardPhoto
                        src={item.imageUrl}
                        alt={item.name}
                        className="w-full h-44 rounded-2xl"
                      />

                      <div>
                        <p className="text-[12px] font-semibold text-[#0A5C64] font-body">
                          {t('includedInService')}
                        </p>
                        <p className="text-[14px] text-gray-700 font-normal leading-relaxed mt-1 font-body">
                          {item.description}
                        </p>
                      </div>

                      {item.options && item.options.length > 0 && (
                        <div>
                          <p className="text-[12px] font-semibold text-[#0A5C64] font-body mb-1.5">
                            {t('optionsWord')}
                          </p>
                          <div className="flex flex-wrap gap-1.5">
                            {item.options.map((opt, oIdx) => (
                              <span
                                key={oIdx}
                                className="text-[12px] bg-[#F4F6F8] text-gray-800 border border-gray-200 px-2.5 py-1 rounded-lg font-body"
                              >
                                {typeof opt === 'string'
                                  ? opt
                                  : lang === 'ta' && opt.nameTa
                                  ? opt.nameTa
                                  : opt.name}
                              </span>
                            ))}
                          </div>
                        </div>
                      )}

                      {!isSingleCategoryMode && (
                        <input
                          type="text"
                          value={noteVal}
                          onChange={(e) => {
                            const val = e.target.value;
                            setDraftNotes((prev) => ({
                              ...prev,
                              [item.cartKey]: val,
                            }));
                            if (existing) updateCartNote(item.cartKey, val);
                          }}
                          placeholder={t('describeWorkPlaceholder')}
                          className="w-full px-3 py-2 bg-[#F4F6F8] border border-gray-200 rounded-xl text-[13px] text-gray-900 placeholder-gray-400 focus:outline-none focus:border-[#0E7C86] font-body"
                        />
                      )}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Thin Divider & View Details + Outlined Pill Add/Stepper */}
              <div className="border-t border-gray-100 mt-3 pt-3 flex items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={() => toggleExpand(item.cartKey)}
                  className="text-[13px] font-semibold text-[#0A5C64] hover:text-[#0E7C86] inline-flex items-center gap-1 font-body"
                >
                  <span>{isExpanded ? t('hideDetails') : t('viewDetails')}</span>
                  {isExpanded ? <ChevronUp size={15} /> : <ChevronDown size={15} />}
                </button>

                {qty === 0 ? (
                  <motion.button
                    whileTap={shouldReduceMotion ? undefined : { scale: 0.94 }}
                    type="button"
                    onClick={() => handleAddItem(item)}
                    className="rounded-full border border-[#0E7C86] bg-white hover:bg-[#EBF5F6] text-[#0A5C64] text-[13px] font-extrabold font-body px-5 py-2 inline-flex items-center gap-1.5 transition-colors"
                  >
                    <Plus size={15} strokeWidth={2.5} />
                    <span>{lang === 'ta' ? 'சேர்' : 'Add'}</span>
                  </motion.button>
                ) : (
                  <motion.div
                    initial={shouldReduceMotion ? false : { scale: 0.9 }}
                    animate={{ scale: 1 }}
                    transition={{ duration: 0.16, ease: 'easeOut' }}
                    className="inline-flex items-center rounded-full border border-[#0E7C86] bg-[#EBF5F6] overflow-hidden"
                  >
                    <button
                      type="button"
                      onClick={() => updateCartQuantity(item.cartKey, qty - 1)}
                      aria-label="Decrease quantity"
                      className="w-9 h-9 flex items-center justify-center text-[#0A5C64] hover:bg-teal-100 active:scale-95 transition-transform"
                    >
                      <Minus size={14} strokeWidth={2.5} />
                    </button>
                    <motion.span
                      key={qty}
                      initial={shouldReduceMotion ? false : { scale: 1.15 }}
                      animate={{ scale: 1 }}
                      transition={{ duration: 0.14 }}
                      className="min-w-[26px] text-center text-[14px] font-extrabold text-[#0A5C64] tabular-nums font-body"
                    >
                      {qty}
                    </motion.span>
                    <button
                      type="button"
                      disabled={qty >= 10}
                      onClick={() => updateCartQuantity(item.cartKey, qty + 1)}
                      aria-label="Increase quantity"
                      className="w-9 h-9 flex items-center justify-center text-[#0A5C64] hover:bg-teal-100 disabled:opacity-40 active:scale-95 transition-transform"
                    >
                      <Plus size={14} strokeWidth={2.5} />
                    </button>
                  </motion.div>
                )}
              </div>
            </motion.div>
          );
        })}
      </div>

      {/* Fixed White Bottom Bar (replaces View Cart bar on sub-service page) */}
      <div className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-[480px] z-30 bg-white border-t border-[#E5E7EB] px-4 pt-3 pb-4 shadow-top">
        <p className="text-[12px] text-gray-500 font-normal font-body">
          {t('chooseServicesLabel')}
        </p>

        <motion.p
          key={allSelectedHavePrices ? `p-${selectedTotalFrom}` : `c-${cartTotalCount}`}
          initial={shouldReduceMotion ? false : { opacity: 0.7, y: 2 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.15 }}
          className="text-[16px] font-extrabold text-[#0A5C64] font-heading tabular-nums mt-0.5 mb-2.5"
        >
          {allSelectedHavePrices
            ? `${t('fromPrice')} ₹${selectedTotalFrom}`
            : `${cartTotalCount} ${
                cartTotalCount === 1
                  ? t('servicesSelectedSingle')
                  : t('servicesSelectedPlural')
              }`}
        </motion.p>

        <button
          type="button"
          disabled={cartTotalCount === 0}
          onClick={() => navigate('/cart')}
          className={`w-full py-3.5 rounded-xl text-[15px] font-extrabold font-body transition-colors ${
            cartTotalCount > 0
              ? 'bg-[#0E7C86] hover:bg-[#0A5C64] text-white active:scale-[0.99]'
              : 'bg-[#B2D8DC] text-white cursor-not-allowed'
          }`}
        >
          {t('continueBtn')}
        </button>
      </div>
    </motion.div>
  );
}
