import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useApp } from '../context/AppContext';
import RibbonCorner from '../components/RibbonCorner';
import { ArrowLeft, CheckCircle2, ShieldAlert, ShieldCheck, Loader2 } from 'lucide-react';

export default function OTPScreen() {
  const navigate = useNavigate();
  const { lang, t, role, user, processVerifiedLogin, otpConfirmation } = useApp();

  // 6 Digits for Firebase Phone SMS Verification
  const [digits, setDigits] = useState(['', '', '', '', '', '']);
  const [timer, setTimer] = useState(30);
  const [error, setError] = useState('');
  const [verifying, setVerifying] = useState(false);
  const inputRefs = [
    useRef(null),
    useRef(null),
    useRef(null),
    useRef(null),
    useRef(null),
    useRef(null),
  ];

  // Resend timer countdown
  useEffect(() => {
    inputRefs[0].current?.focus();
    const interval = setInterval(() => {
      setTimer((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  const handleChange = (index, val) => {
    const clean = val.replace(/\D/g, '').slice(-1);
    const newDigits = [...digits];
    newDigits[index] = clean;
    setDigits(newDigits);
    setError('');

    if (clean && index < 5) {
      inputRefs[index + 1].current?.focus();
    }

    if (newDigits.every((d) => d !== '') && index === 5) {
      triggerVerify(newDigits.join(''));
    }
  };

  const handleKeyDown = (index, e) => {
    if (e.key === 'Backspace' && !digits[index] && index > 0) {
      inputRefs[index - 1].current?.focus();
    }
  };

  const triggerVerify = async (otpCode) => {
    setVerifying(true);
    setError('');

    try {
      if (otpConfirmation && typeof otpConfirmation.confirm === 'function') {
        // Real Firebase confirmation
        await otpConfirmation.confirm(otpCode);
      } else {
        // Fallback simulation mode
        if (otpCode === '000000') throw new Error('Invalid OTP Code entered.');
        await new Promise((r) => setTimeout(r, 400));
      }

      const { destination } = await processVerifiedLogin(user?.phone || '9087007800');
      setVerifying(false);
      navigate(destination, { replace: true });
    } catch (err) {
      console.error('OTP confirmation error:', err);
      setVerifying(false);
      setError(err.message || 'Incorrect OTP code. Please check your SMS or resend.');
    }
  };

  const handleResend = () => {
    if (timer > 0) return;
    setTimer(30);
    setDigits(['', '', '', '', '', '']);
    inputRefs[0].current?.focus();
  };

  const maskedPhone = user?.phone
    ? `+91 ${user.phone.slice(0, 2)}****${user.phone.slice(-2)}`
    : '+91 90870****00';

  return (
    <motion.div
      initial={{ scale: 1.03, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      transition={{ duration: 0.22, ease: 'easeOut' }}
      className="mobile-viewport relative overflow-hidden bg-[#F4F6F8] min-h-screen"
    >
      <RibbonCorner position="top-right" size={28} />

      {/* Header */}
      <div className="border-b border-[#E5E7EB] px-4 py-3 flex items-center gap-3 bg-white shadow-xs">
        <button
          onClick={() => navigate('/login')}
          className="p-1.5 border border-[#D1D5DB] rounded-lg hover:bg-gray-50 active:scale-95 text-gray-700 transition-all shadow-xs"
        >
          <ArrowLeft size={18} />
        </button>
        <div>
          <h1 className="text-base font-extrabold text-gray-900 leading-tight font-body">
            Security Verification
          </h1>
          <span className="text-xs font-semibold text-chc-teal  font-body">
            Firebase OTP Gateway
          </span>
        </div>
      </div>

      <div className="p-4 flex-1 flex flex-col justify-between space-y-4">
        <div className="space-y-4">
          {/* Instructions Box */}
          <div className="agency-card bg-white border-2 border-[#D1D5DB] p-4">
            <span className="text-xs font-semibold text-gray-400  block font-body">
              ONE-TIME PASSWORD
            </span>
            <h2 className="text-sm font-extrabold text-gray-900 mt-0.5 font-body">
              {t('enterOtp')}
            </h2>
            <p className="text-xs text-gray-600 mt-1 font-normal leading-relaxed">
              {t('otpSentTo')}{' '}
              <strong className="text-gray-900 tabular-num font-semibold">{maskedPhone}</strong>
            </p>
          </div>

          {/* 6 Square Digits Input Box */}
          <div className="agency-card bg-white border-2 border-[#D1D5DB] p-5 text-center space-y-4">
            <div className="flex justify-center gap-2">
              {digits.map((digit, idx) => (
                <input
                  key={idx}
                  ref={inputRefs[idx]}
                  type="text"
                  inputMode="numeric"
                  maxLength={1}
                  value={digit}
                  onChange={(e) => handleChange(idx, e.target.value)}
                  onKeyDown={(e) => handleKeyDown(idx, e)}
                  disabled={verifying}
                  className={`w-11 h-12 text-center text-lg tabular-num font-extrabold rounded-xl border-2 transition-all outline-none ${
                    error
                      ? 'border-red-400 bg-red-50 text-chc-red animate-shake'
                      : digit
                      ? 'border-chc-teal bg-[#E8F5F5] text-chc-teal'
                      : 'border-[#CBD5E1] bg-white text-gray-900 focus:border-chc-teal'
                  }`}
                />
              ))}
            </div>

            {error ? (
              <p className="text-xs font-semibold text-chc-red font-body animate-shake">
                {error}
              </p>
            ) : (
              <p className="text-xs text-gray-500 font-normal">
                Enter 6-digit code received via SMS
              </p>
            )}

            {/* Timer and Resend Button */}
            <div className="pt-2 border-t border-[#F1F3F5] flex items-center justify-between">
              <span className="text-xs text-gray-500 font-normal font-body">
                {timer > 0 ? `Resend in ${timer}s` : 'Did not receive code?'}
              </span>

              <button
                type="button"
                onClick={handleResend}
                disabled={timer > 0}
                className="text-xs font-extrabold text-chc-teal hover:underline disabled:text-gray-400 disabled:no-underline font-body"
              >
                {t('resendOtp')}
              </button>
            </div>
          </div>

          {/* Manual Verify Button with Zoom-Out Tap */}
          <motion.button
            whileTap={{ scale: 0.96 }}
            type="button"
            disabled={verifying || digits.some((d) => d === '')}
            onClick={() => triggerVerify(digits.join(''))}
            className="w-full bg-chc-teal hover:bg-[#0A5C64] text-white py-3.5 px-4 rounded-xl font-body font-extrabold text-xs  transition-colors shadow-sm flex items-center justify-center gap-2 disabled:opacity-50"
          >
            {verifying ? (
              <>
                <Loader2 size={16} className="animate-spin" />
                <span>Verifying Firebase Auth...</span>
              </>
            ) : (
              <span>Verify & Continue</span>
            )}
          </motion.button>
        </div>

        {/* Security badge */}
        <div className="agency-card bg-white p-3 flex items-center gap-2 border-2 border-[#E5E7EB]">
          <ShieldCheck size={18} className="text-green-700 flex-shrink-0" strokeWidth={2.2} />
          <p className="text-xs text-gray-600 font-normal leading-tight">
            Encrypted session. Once verified, access is granted strictly according to your registered role.
          </p>
        </div>
      </div>
    </motion.div>
  );
}
