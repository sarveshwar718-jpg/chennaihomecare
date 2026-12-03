import React, { useEffect, useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';
import { useApp } from '../context/AppContext';
import { checkRealStaffRole } from '../services/staffLookupService';
import LogoMark from '../components/LogoMark';

const SPLASH_SESSION_KEY = 'chc_splash_seen';

export default function SplashScreen() {
  const navigate = useNavigate();
  const shouldReduceMotion = useReducedMotion();
  const { isLoggedIn, user } = useApp();

  const [fontsReady, setFontsReady] = useState(false);
  const [exiting, setExiting] = useState(false);
  const navigatedRef = useRef(false);

  const getTargetRoute = () => {
    if (!isLoggedIn) return '/login';
    const realStaff = checkRealStaffRole(user?.phone);
    if (realStaff.isStaff && realStaff.role === 'admin') {
      return realStaff.adminRole === 'super_admin' ? '/admin/dashboard' : '/admin/bookings';
    }
    if (realStaff.isStaff && realStaff.role === 'worker') {
      return '/worker/jobs';
    }
    return '/home';
  };

  const finishSplash = (route = getTargetRoute()) => {
    if (navigatedRef.current) return;
    navigatedRef.current = true;
    try {
      sessionStorage.setItem(SPLASH_SESSION_KEY, '1');
    } catch {
      // ignore storage failure
    }
    setExiting(true);
    navigate(route, { replace: true });
  };

  // Show intro once per browser session
  useEffect(() => {
    try {
      if (sessionStorage.getItem(SPLASH_SESSION_KEY) === '1') {
        finishSplash(getTargetRoute());
      }
    } catch {
      // ignore
    }
  }, []);

  // Wait up to 800ms for fonts to load so labels never jump
  useEffect(() => {
    let active = true;
    const maxWait = setTimeout(() => {
      if (active) setFontsReady(true);
    }, 800);

    if (document?.fonts?.ready) {
      document.fonts.ready
        .then(() => {
          if (active) {
            clearTimeout(maxWait);
            setFontsReady(true);
          }
        })
        .catch(() => {
          if (active) setFontsReady(true);
        });
    } else {
      setFontsReady(true);
    }

    return () => {
      active = false;
      clearTimeout(maxWait);
    };
  }, []);

  // Choreography timing after fonts settle
  useEffect(() => {
    if (!fontsReady || navigatedRef.current) return;

    let durationMs = 2850;
    if (shouldReduceMotion) {
      durationMs = 450;
    } else if (isLoggedIn) {
      durationMs = 1000;
    }

    const timer = setTimeout(() => {
      finishSplash(getTargetRoute());
    }, durationMs);

    // Safety fallback so intro can never block the app
    const safety = setTimeout(() => {
      finishSplash(getTargetRoute());
    }, 3400);

    return () => {
      clearTimeout(timer);
      clearTimeout(safety);
    };
  }, [fontsReady, isLoggedIn, shouldReduceMotion]);

  // If reduced motion or already logged in -> simple finished logo fade
  const useFullIntro = fontsReady && !shouldReduceMotion && !isLoggedIn;

  return (
    <motion.div
      onClick={() => finishSplash(getTargetRoute())}
      initial={{ opacity: 1 }}
      animate={{ opacity: exiting ? 0 : 1 }}
      transition={{ duration: 0.3, ease: 'easeOut' }}
      className="mobile-viewport min-h-screen bg-white flex flex-col items-center justify-center p-6 cursor-pointer select-none"
      role="button"
      tabIndex={0}
      aria-label="Skip intro"
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') finishSplash(getTargetRoute());
      }}
    >
      {!fontsReady ? (
        <div className="w-40 h-40" />
      ) : (
        <motion.div
          initial={shouldReduceMotion || isLoggedIn ? { opacity: 0 } : false}
          animate={{ opacity: 1 }}
          transition={
            shouldReduceMotion
              ? { duration: 0.4, ease: 'easeOut' }
              : isLoggedIn
              ? { duration: 0.5, ease: 'easeOut' }
              : undefined
          }
          className="flex flex-col items-center text-center"
        >
          <LogoMark
            size={188}
            showLabels={true}
            animated={useFullIntro ? 'intro' : false}
            layoutId={!isLoggedIn && !shouldReduceMotion ? 'chc-logo-mark' : undefined}
          />

          {/* 2.2s to 2.8s: location line fades in under logo */}
          <motion.p
            initial={useFullIntro ? { opacity: 0, y: 6 } : { opacity: 1 }}
            animate={{ opacity: 1, y: 0 }}
            transition={
              useFullIntro
                ? { delay: 2.2, duration: 0.5, ease: 'easeOut' }
                : { duration: 0.25 }
            }
            className="mt-5 text-sm font-body font-semibold text-gray-500 tracking-wide"
          >
            Avadi | Poonamallee | Thiruvallur
          </motion.p>
        </motion.div>
      )}
    </motion.div>
  );
}
