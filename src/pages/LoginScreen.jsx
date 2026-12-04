import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import { useApp } from '../context/AppContext';
import LogoMark from '../components/LogoMark';
import { ChevronLeft, ChevronRight, Globe, ArrowRight, ShieldCheck, RotateCcw } from 'lucide-react';
import { initRecaptchaVerifier, sendFirebaseOtp, isFirebaseConfigured } from '../lib/firebase';

const CAROUSEL_SLIDES = [
  {
    id: 'cleaning',
    image: '/images/cleaning.jpg',
    alt: 'House cleaning technician polishing living room surfaces in Chennai',
    nameEn: 'Cleaning',
    nameTa: 'சுத்தம்',
    subtitleEn: 'Home and shop cleaning',
    subtitleTa: 'வீடு மற்றும் கடை சுத்தம்',
    iconColor: '#0E7C86',
    bgColor: '#EBF5F6',
    dominantColor: '#D6E8EA',
    badge: 'Popular',
  },
  {
    id: 'painting',
    image: '/images/painting.jpg',
    alt: 'Wall painter applying smooth interior finish with roller',
    nameEn: 'Painting',
    nameTa: 'பெயிண்டிங்',
    subtitleEn: 'Inside and outside walls',
    subtitleTa: 'உள்ளே மற்றும் வெளியே சுவர் வண்ணம்',
    iconColor: '#F2B01E',
    bgColor: '#FEF9EC',
    dominantColor: '#F3ECD8',
    badge: 'Trained team',
  },
  {
    id: 'plumber',
    image: '/images/plumber.jpg',
    alt: 'Plumber inspecting and fixing kitchen sink pipe fittings',
    nameEn: 'Plumber',
    nameTa: 'பிளம்பர்',
    subtitleEn: 'Leak fixes and pipe fitting',
    subtitleTa: 'குழாய் கசிவு மற்றும் பொருத்துதல்',
    iconColor: '#0E7C86',
    bgColor: '#EBF5F6',
    dominantColor: '#D6E8EA',
    badge: 'Quick visit',
  },
  {
    id: 'electrician',
    image: '/images/electrician.jpg',
    alt: 'Electrician checking residential switchboard wiring safely',
    nameEn: 'Electrician',
    nameTa: 'எலக்ட்ரீஷியன்',
    subtitleEn: 'Wiring, MCB and fan repair',
    subtitleTa: 'வயரிங் மற்றும் மின்விசிறி பழுது',
    iconColor: '#F2B01E',
    bgColor: '#FEF9EC',
    dominantColor: '#F3ECD8',
    badge: 'Trained team',
  },
  {
    id: 'carpenter',
    image: '/images/carpenter.jpg',
    alt: 'Carpenter repairing wooden cupboard hinge and door lock',
    nameEn: 'Carpenter',
    nameTa: 'தச்சர்',
    subtitleEn: 'Doors, locks and cupboards',
    subtitleTa: 'கதவு, பூட்டு மற்றும் மர வேலை',
    iconColor: '#0A5C64',
    bgColor: '#EBF5F6',
    dominantColor: '#D6E8EA',
    badge: 'Skilled work',
  },
  {
    id: 'renovation',
    image: '/images/renovation.jpg',
    alt: 'Renovation crew fitting home floor tiles and waterproofing',
    nameEn: 'Renovation',
    nameTa: 'புதுப்பித்தல்',
    subtitleEn: 'Tiles, waterproofing and patch work',
    subtitleTa: 'டைல்ஸ் மற்றும் நீர் கசிவு தடுப்பு',
    iconColor: '#0E7C86',
    bgColor: '#EBF5F6',
    dominantColor: '#D6E8EA',
    badge: 'Guaranteed',
  },
  {
    id: 'pest_control',
    image: '/images/pest-control.jpg',
    alt: 'Pest control specialist applying safe home treatment spray',
    nameEn: 'Pest control',
    nameTa: 'பூச்சி கட்டுப்பாடு',
    subtitleEn: 'Termite and cockroach treatment',
    subtitleTa: 'கரப்பான் மற்றும் கரையான் தடுப்பு',
    iconColor: '#F2B01E',
    bgColor: '#FEF9EC',
    dominantColor: '#F3ECD8',
    badge: 'Safe spray',
  },
  {
    id: 'fan_cleaning',
    image: '/assets/fan-cleaning.jpg',
    alt: 'Technician cleaning ceiling and exhaust fan blades dust-free',
    nameEn: 'Fan cleaning',
    nameTa: 'மின்விசிறி சுத்தம்',
    subtitleEn: 'Ceiling and exhaust fan dust removal',
    subtitleTa: 'சீலிங் மற்றும் எக்ஸாஸ்ட் மின்விசிறி சுத்தம்',
    iconColor: '#0E7C86',
    bgColor: '#EBF5F6',
    dominantColor: '#D6E8EA',
    imagePosition: 'object-[50%_12%]',
    badge: 'Deep clean',
  },
];

export default function LoginScreen() {
  const navigate = useNavigate();
  const {
    lang,
    toggleLanguage,
    t,
    processVerifiedLogin,
    setOtpConfirmation,
    otpConfirmation,
  } = useApp();

  const shouldReduceMotion = useReducedMotion();

  const [currentSlide, setCurrentSlide] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [loadedSlides, setLoadedSlides] = useState({});
  const [failedSlides, setFailedSlides] = useState({});
  const touchStartXRef = useRef(null);

  const [phone, setPhone] = useState('');
  const [step, setStep] = useState('phone'); // 'phone' | 'otp'
  const [otpDigits, setOtpDigits] = useState(['', '', '', '', '', '']);
  const [resendTimer, setResendTimer] = useState(30);
  const [loading, setLoading] = useState(false);
  const [verifying, setVerifying] = useState(false);
  const [error, setError] = useState('');

  const otpInputRefs = [
    useRef(null),
    useRef(null),
    useRef(null),
    useRef(null),
    useRef(null),
    useRef(null),
  ];

  // Preload first slide photo on mount so initial render stays crisp
  useEffect(() => {
    const img = new window.Image();
    img.src = CAROUSEL_SLIDES[0].image;
  }, []);

  useEffect(() => {
    if (isPaused) return;
    const interval = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % CAROUSEL_SLIDES.length);
    }, 3000);
    return () => clearInterval(interval);
  }, [isPaused]);

  useEffect(() => {
    let timerId;
    if (step === 'otp' && resendTimer > 0) {
      timerId = setInterval(() => {
        setResendTimer((prev) => (prev > 0 ? prev - 1 : 0));
      }, 1000);
    }
    return () => clearInterval(timerId);
  }, [step, resendTimer]);

  const nextSlide = () => {
    setCurrentSlide((prev) => (prev + 1) % CAROUSEL_SLIDES.length);
  };

  const prevSlide = () => {
    setCurrentSlide((prev) => (prev - 1 + CAROUSEL_SLIDES.length) % CAROUSEL_SLIDES.length);
  };

  const handleSendOtp = async (e) => {
    e?.preventDefault();
    if (phone.length !== 10) {
      setError(t('otpErrorInvalidPhone'));
      return;
    }

    setError('');
    setLoading(true);

    try {
      let appVerifier = null;
      if (isFirebaseConfigured()) {
        appVerifier = initRecaptchaVerifier('recaptcha-container');
      }

      const confirmation = await sendFirebaseOtp(phone, appVerifier);
      setOtpConfirmation(confirmation);

      setLoading(false);
      setStep('otp');
      setResendTimer(30);
      setOtpDigits(['', '', '', '', '', '']);
      setTimeout(() => {
        otpInputRefs[0].current?.focus();
      }, 150);
    } catch (err) {
      console.error('Send OTP error:', err);
      setLoading(false);
      const code = err?.code || '';
      if (code === 'auth/too-many-requests') {
        setError(t('otpErrorTooManyAttempts'));
      } else if (code === 'auth/invalid-phone-number') {
        setError(t('otpErrorInvalidPhone'));
      } else {
        setError(t('otpErrorSendFailed'));
      }
    }
  };

  const handleOtpChange = (index, value) => {
    const clean = value.replace(/\D/g, '').slice(-1);
    const newDigits = [...otpDigits];
    newDigits[index] = clean;
    setOtpDigits(newDigits);
    setError('');

    if (clean && index < 5) {
      otpInputRefs[index + 1].current?.focus();
    }

    if (newDigits.every((d) => d !== '') && index === 5) {
      handleVerifyOtp(newDigits.join(''));
    }
  };

  const handleOtpKeyDown = (index, e) => {
    if (e.key === 'Backspace' && !otpDigits[index] && index > 0) {
      otpInputRefs[index - 1].current?.focus();
    }
  };

  const handleVerifyOtp = async (otpCode) => {
    setVerifying(true);
    setError('');

    try {
      if (otpConfirmation && typeof otpConfirmation.confirm === 'function') {
        await otpConfirmation.confirm(otpCode);
      } else {
        if (otpCode === '000000') throw new Error('Invalid OTP');
        await new Promise((r) => setTimeout(r, 450));
      }

      const { destination } = await processVerifiedLogin(phone);
      setVerifying(false);
      navigate(destination, { replace: true });
    } catch (err) {
      console.error('OTP confirmation error:', err);
      setVerifying(false);
      const code = err?.code || '';
      if (code === 'auth/too-many-requests') {
        setError(t('otpErrorTooManyAttempts'));
      } else {
        setError(t('otpErrorVerifyFailed'));
      }
    }
  };

  const handleTouchStartCarousel = (e) => {
    setIsPaused(true);
    if (e.touches && e.touches.length === 1) {
      touchStartXRef.current = e.touches[0].clientX;
    }
  };

  const handleTouchEndCarousel = (e) => {
    if (touchStartXRef.current !== null && e.changedTouches && e.changedTouches.length > 0) {
      const deltaX = e.changedTouches[0].clientX - touchStartXRef.current;
      if (Math.abs(deltaX) > 40) {
        if (deltaX < 0) nextSlide();
        else prevSlide();
      }
    }
    touchStartXRef.current = null;
    setIsPaused(false);
  };

  const handleResendOtp = async () => {
    if (resendTimer > 0) return;
    await handleSendOtp();
  };

  const activeSlideData = CAROUSEL_SLIDES[currentSlide];

  return (
    <div className="mobile-viewport min-h-screen bg-[#F4F6F8] flex flex-col justify-between">
      <div id="recaptcha-container"></div>

      {/* 1. HERO SECTION: Full width, solid deep teal #0A5C64, no gradient */}
      <motion.div
        initial={{ opacity: 0, y: shouldReduceMotion ? 0 : 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35, ease: 'easeOut' }}
        className="w-full bg-[#0A5C64] text-white p-4 pb-6 flex flex-col"
        onMouseEnter={() => setIsPaused(true)}
        onMouseLeave={() => setIsPaused(false)}
      >
        {/* Top bar: White CHC logo tile (receives shared layoutId from Splash) + Tamil/English switch */}
        <div className="flex items-center justify-between mb-4">
          <div className="w-14 h-14 bg-white rounded-xl p-1.5 flex items-center justify-center shadow-soft border border-teal-800 flex-shrink-0">
            <LogoMark
              size={42}
              showLabels={true}
              layoutId={!shouldReduceMotion ? 'chc-logo-mark' : undefined}
            />
          </div>

          <button
            type="button"
            onClick={toggleLanguage}
            className="text-xs font-semibold px-3 py-1.5 rounded-lg border border-teal-600 bg-[#084D54] text-white hover:bg-[#074248] active:scale-95 transition-transform inline-flex items-center gap-1.5 font-body"
          >
            <Globe size={13} className="text-[#F2B01E]" strokeWidth={2.2} />
            <span>{t('langToggle')}</span>
          </button>
        </div>

        {/* Two-color headline */}
        <motion.div
          initial={{ opacity: 0, y: shouldReduceMotion ? 0 : 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: 0.06, ease: 'easeOut' }}
          className="space-y-1"
        >
          <h1 className="text-2xl font-extrabold font-heading tracking-tight">
            <span className="text-white">{t('loginHeroWhite')}</span>
            <br />
            <span className="text-[#F2B01E]">{t('loginHeroYellow')}</span>
          </h1>

          <p className="text-sm text-teal-100 font-normal pt-0.5">
            {t('loginHeroSubtitle')}
          </p>

          <p className="text-xs font-semibold text-[#F2B01E] pt-0.5 font-body">
            {t('loginHeroServices')}
          </p>
        </motion.div>

        {/* Photo carousel card */}
        <motion.div
          initial={{ opacity: 0, y: shouldReduceMotion ? 0 : 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, delay: 0.12, ease: 'easeOut' }}
          className="mt-4 relative"
        >
          <div
            className="relative rounded-2xl overflow-hidden border-2 border-[#F2B01E] bg-[#063F45] shadow-medium h-48 flex flex-col justify-between select-none"
            onTouchStart={handleTouchStartCarousel}
            onTouchEnd={handleTouchEndCarousel}
          >
            <AnimatePresence mode="wait">
              <motion.div
                key={activeSlideData.id}
                initial={{ opacity: 0, x: shouldReduceMotion ? 0 : 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: shouldReduceMotion ? 0 : -20 }}
                transition={{ duration: 0.28, ease: 'easeOut' }}
                className="absolute inset-0 flex flex-col justify-between p-3 overflow-hidden"
                style={{ backgroundColor: activeSlideData.dominantColor || '#E5E7EB' }}
              >
                {!failedSlides[activeSlideData.id] ? (
                  <img
                    src={activeSlideData.image}
                    alt={activeSlideData.alt}
                    loading={currentSlide === 0 ? 'eager' : 'lazy'}
                    onLoad={() =>
                      setLoadedSlides((prev) => ({ ...prev, [activeSlideData.id]: true }))
                    }
                    onError={() =>
                      setFailedSlides((prev) => ({ ...prev, [activeSlideData.id]: true }))
                    }
                    className={`absolute inset-0 w-full h-full object-cover ${
                      activeSlideData.imagePosition || 'object-top'
                    } block transition-opacity duration-300 ${
                      loadedSlides[activeSlideData.id] ? 'opacity-100' : 'opacity-0'
                    }`}
                  />
                ) : (
                  <div className="absolute inset-0 bg-[#E5E7EB] flex flex-col items-center justify-center px-6 text-center">
                    <div
                      className="w-11 h-11 rounded-xl flex items-center justify-center font-extrabold text-lg text-white font-heading"
                      style={{ backgroundColor: activeSlideData.iconColor }}
                    >
                      {activeSlideData.nameEn.charAt(0)}
                    </div>
                    <p className="text-sm font-semibold text-gray-800 mt-2 font-body">
                      {lang === 'ta' ? activeSlideData.nameTa : activeSlideData.nameEn}
                    </p>
                    <p className="text-xs text-gray-600 mt-0.5 font-body">
                      {lang === 'ta' ? activeSlideData.subtitleTa : activeSlideData.subtitleEn}
                    </p>
                  </div>
                )}

                <div className="relative z-10 flex justify-end">
                  <span className="text-xs font-semibold px-2.5 py-0.5 rounded bg-white text-gray-900 border border-gray-300 font-body">
                    {activeSlideData.badge}
                  </span>
                </div>

                {/* Solid dark teal strip at bottom-left */}
                <div className="relative z-10 bg-[#063F45] text-white py-1.5 px-3 rounded-lg self-start flex items-center gap-2 border border-teal-900">
                  <span className="w-2 h-2 rounded-full bg-[#F2B01E]"></span>
                  <span className="text-xs font-semibold font-body">
                    {lang === 'ta' ? activeSlideData.nameTa : activeSlideData.nameEn}
                  </span>
                </div>
              </motion.div>
            </AnimatePresence>

            <button
              type="button"
              onClick={prevSlide}
              aria-label="Previous service"
              className="absolute left-2 top-1/2 -translate-y-1/2 z-10 w-7 h-7 rounded-full bg-[#063F45] text-white flex items-center justify-center border border-teal-700 active:scale-95 transition-transform"
            >
              <ChevronLeft size={16} strokeWidth={2.5} />
            </button>
            <button
              type="button"
              onClick={nextSlide}
              aria-label="Next service"
              className="absolute right-2 top-1/2 -translate-y-1/2 z-10 w-7 h-7 rounded-full bg-[#063F45] text-white flex items-center justify-center border border-teal-700 active:scale-95 transition-transform"
            >
              <ChevronRight size={16} strokeWidth={2.5} />
            </button>
          </div>

          <div className="flex items-center justify-center gap-1.5 mt-2.5">
            {CAROUSEL_SLIDES.map((slide, idx) => {
              const isActive = idx === currentSlide;
              return (
                <button
                  key={slide.id}
                  type="button"
                  onClick={() => setCurrentSlide(idx)}
                  aria-label={`Slide ${idx + 1}`}
                  className={`h-2 transition-all rounded-full ${
                    isActive ? 'w-6 bg-[#F2B01E]' : 'w-2 bg-teal-700 hover:bg-teal-600'
                  }`}
                />
              );
            })}
          </div>
        </motion.div>
      </motion.div>

      {/* 2. WHITE SECTION BELOW WITH ROUNDED TOP EDGE */}
      <motion.div
        initial={{ opacity: 0, y: shouldReduceMotion ? 0 : 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35, delay: 0.15, ease: 'easeOut' }}
        className="flex-1 bg-white rounded-t-2xl -mt-3 p-5 flex flex-col justify-between border-t border-[#E5E7EB]"
      >
        <div className="space-y-4">
          <div>
            <h2 className="text-xl font-extrabold text-[#0A5C64] font-heading">
              {t('loginWelcome')}
            </h2>
            <p className="text-sm text-gray-600 font-normal mt-1">
              {step === 'phone' ? t('loginEnterMobile') : t('loginEnterOtp')}
            </p>
          </div>

          <div className="agency-card bg-[#F9FAFB] border-2 border-[#CBD5E1] p-4 relative overflow-hidden">
            <AnimatePresence mode="wait">
              {step === 'phone' ? (
                <motion.form
                  key="phone-step"
                  initial={{ opacity: 0, x: shouldReduceMotion ? 0 : -16 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: shouldReduceMotion ? 0 : -16 }}
                  transition={{ duration: 0.22, ease: 'easeOut' }}
                  onSubmit={handleSendOtp}
                  className="space-y-3.5"
                >
                  <div>
                    <label className="block text-sm font-semibold text-gray-800 mb-1.5 font-body">
                      {t('mobileNumber')}
                    </label>

                    <div className="flex rounded-xl border-2 border-[#CBD5E1] bg-white focus-within:border-chc-teal overflow-hidden transition-colors">
                      <span className="inline-flex items-center px-3.5 text-sm font-semibold text-[#0A5C64] bg-[#E8F5F5] border-r-2 border-[#CBD5E1] tabular-num font-heading">
                        +91
                      </span>
                      <input
                        type="tel"
                        maxLength={10}
                        value={phone}
                        onChange={(e) => {
                          const cleaned = e.target.value.replace(/\D/g, '');
                          setPhone(cleaned);
                          if (error) setError('');
                        }}
                        placeholder="90870 07800"
                        className="w-full px-3.5 py-3 text-base text-gray-900 placeholder-gray-400 outline-none tabular-num font-semibold font-body"
                        autoFocus
                      />
                    </div>

                    {error && (
                      <p className="text-xs text-chc-red mt-1.5 font-semibold font-body">
                        {error}
                      </p>
                    )}
                  </div>

                  <motion.button
                    whileTap={shouldReduceMotion ? undefined : { scale: 0.97 }}
                    type="submit"
                    disabled={loading || phone.length < 10}
                    className="w-full bg-chc-teal hover:bg-[#0A5C64] text-white font-body font-semibold py-3.5 px-4 rounded-xl text-sm transition-colors shadow-soft flex items-center justify-center gap-2 disabled:opacity-50"
                  >
                    {loading ? (
                      <span>{t('sendingOtp')}</span>
                    ) : (
                      <>
                        <span>{t('sendOtp')}</span>
                        <ArrowRight size={16} />
                      </>
                    )}
                  </motion.button>
                </motion.form>
              ) : (
                <motion.div
                  key="otp-step"
                  initial={{ opacity: 0, x: shouldReduceMotion ? 0 : 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: shouldReduceMotion ? 0 : 20 }}
                  transition={{ duration: 0.25, ease: 'easeOut' }}
                  className="space-y-3.5"
                >
                  <div className="flex items-center justify-between pb-1 border-b border-gray-200">
                    <div>
                      <span className="text-xs font-semibold text-gray-500 block font-body">
                        {t('verificationCode')}
                      </span>
                      <p className="text-sm tabular-num font-semibold text-gray-900">
                        +91 {phone.slice(0, 5)} {phone.slice(5)}
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() => {
                        setStep('phone');
                        setError('');
                      }}
                      className="text-xs font-semibold text-chc-teal hover:underline font-body"
                    >
                      {t('changeNumber')}
                    </button>
                  </div>

                  <div className="flex justify-center gap-1.5 sm:gap-2 pt-1">
                    {otpDigits.map((digit, idx) => (
                      <input
                        key={idx}
                        ref={otpInputRefs[idx]}
                        type="text"
                        inputMode="numeric"
                        maxLength={1}
                        value={digit}
                        onChange={(e) => handleOtpChange(idx, e.target.value)}
                        onKeyDown={(e) => handleOtpKeyDown(idx, e)}
                        className={`w-10 h-12 text-center text-lg font-extrabold tabular-num font-heading rounded-lg border-2 transition-colors outline-none ${
                          digit
                            ? 'border-chc-teal bg-white text-gray-900'
                            : 'border-[#CBD5E1] bg-white text-gray-800 focus:border-chc-teal'
                        }`}
                      />
                    ))}
                  </div>

                  {error && (
                    <p className="text-xs text-center text-chc-red font-semibold font-body">
                      {error}
                    </p>
                  )}

                  <div className="flex items-center justify-between text-xs pt-1">
                    {resendTimer > 0 ? (
                      <span className="text-gray-600 font-normal">
                        {t('resendIn')}{' '}
                        <strong className="text-chc-teal tabular-num font-semibold">{resendTimer}s</strong>
                      </span>
                    ) : (
                      <button
                        type="button"
                        onClick={handleResendOtp}
                        className="font-semibold text-chc-teal hover:underline inline-flex items-center gap-1 font-body"
                      >
                        <RotateCcw size={12} />
                        <span>{t('resendOtp')}</span>
                      </button>
                    )}

                    <span className="text-xs text-gray-500">SMS OTP</span>
                  </div>

                  <motion.button
                    whileTap={shouldReduceMotion ? undefined : { scale: 0.97 }}
                    type="button"
                    onClick={() => handleVerifyOtp(otpDigits.join(''))}
                    disabled={verifying || otpDigits.some((d) => d === '')}
                    className="w-full bg-chc-teal hover:bg-[#0A5C64] text-white font-body font-semibold py-3.5 px-4 rounded-xl text-sm transition-colors shadow-soft flex items-center justify-center gap-2 disabled:opacity-50 mt-2"
                  >
                    {verifying ? (
                      <span>{t('verifyingOtp')}</span>
                    ) : (
                      <>
                        <ShieldCheck size={16} />
                        <span>{t('verifyOtp')}</span>
                      </>
                    )}
                  </motion.button>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>

        <div className="pt-4 text-center">
          <p className="text-xs text-gray-500 font-normal">
            {t('termsPrefix')}{' '}
            <a
              href="#terms"
              onClick={(e) => e.preventDefault()}
              className="text-[#D9980B] hover:text-[#B47B05] underline font-semibold"
            >
              {t('termsLink')}
            </a>{' '}
            {t('termsAnd')}{' '}
            <a
              href="#privacy"
              onClick={(e) => e.preventDefault()}
              className="text-[#D9980B] hover:text-[#B47B05] underline font-semibold"
            >
              {t('privacyLink')}
            </a>
            .
          </p>
        </div>
      </motion.div>
    </div>
  );
}
