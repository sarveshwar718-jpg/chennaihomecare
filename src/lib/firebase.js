import { initializeApp, getApps } from 'firebase/app';
import {
  getAuth,
  RecaptchaVerifier,
  signInWithPhoneNumber,
} from 'firebase/auth';

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY || '',
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || '',
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID || '',
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET || '',
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || '',
  appId: import.meta.env.VITE_FIREBASE_APP_ID || '',
  databaseURL: import.meta.env.VITE_FIREBASE_DATABASE_URL || '',
};

export const isFirebaseConfigured = () => {
  return (
    Boolean(firebaseConfig.apiKey) &&
    !firebaseConfig.apiKey.includes('your-firebase') &&
    Boolean(firebaseConfig.projectId) &&
    !firebaseConfig.projectId.includes('your-project')
  );
};

// Initialize Firebase App
export const firebaseApp =
  getApps().length === 0 && isFirebaseConfigured()
    ? initializeApp(firebaseConfig)
    : getApps().length > 0
    ? getApps()[0]
    : null;

// Initialize Firebase Auth
export const auth = firebaseApp ? getAuth(firebaseApp) : null;

/**
 * Configure invisible reCAPTCHA on the given HTML element container ID.
 */
export const initRecaptchaVerifier = (containerId = 'recaptcha-container') => {
  if (!auth) return null;
  try {
    if (window.recaptchaVerifier) {
      window.recaptchaVerifier.clear();
      window.recaptchaVerifier = null;
    }
    const verifier = new RecaptchaVerifier(auth, containerId, {
      size: 'invisible',
      callback: () => {
        // reCAPTCHA solved
      },
      'expired-callback': () => {
        console.warn('reCAPTCHA expired, please try again.');
      },
    });
    window.recaptchaVerifier = verifier;
    return verifier;
  } catch (err) {
    console.error('Failed to init RecaptchaVerifier:', err);
    return null;
  }
};

/**
 * Send real Firebase OTP SMS via Phone Auth.
 * Formats the 10-digit number to E.164 (+91XXXXXXXXXX).
 */
export const sendFirebaseOtp = async (tenDigitPhone, appVerifier) => {
  if (!isFirebaseConfigured() || !auth) {
    console.log('[Firebase Mode: Simulation] Phone auth fallback for:', tenDigitPhone);
    return {
      success: true,
      mode: 'simulation',
      verificationId: 'simulated-verifier-id',
      confirm: async (code) => {
        if (code === '000000' || code === '0000') {
          const err = new Error('Invalid code');
          err.code = 'auth/invalid-verification-code';
          throw err;
        }
        return { user: { phoneNumber: '+91' + tenDigitPhone, uid: 'sim-' + Date.now() } };
      },
    };
  }

  const formattedPhone = tenDigitPhone.startsWith('+91')
    ? tenDigitPhone
    : `+91${tenDigitPhone.trim()}`;

  try {
    const confirmationResult = await signInWithPhoneNumber(auth, formattedPhone, appVerifier);
    return {
      success: true,
      mode: 'firebase',
      confirmationResult,
      confirm: async (code) => {
        return await confirmationResult.confirm(code);
      },
    };
  } catch (error) {
    console.error('Firebase sendOtp error:', error);
    throw error;
  }
};

/**
 * Sync GPS location coordinate ping to Firebase Realtime Database / endpoint.
 */
export const syncGpsToFirebase = async (bookingId, gpsData) => {
  if (!isFirebaseConfigured() || !firebaseConfig.databaseURL) {
    // Store in local storage for fallback inspection
    const key = `chc_gps_${bookingId}`;
    localStorage.setItem(key, JSON.stringify({ ...gpsData, syncedAt: new Date().toISOString() }));
    return { success: true, mode: 'local' };
  }

  try {
    const endpoint = `${firebaseConfig.databaseURL.replace(/\/$/, '')}/gps_locations/${bookingId}.json`;
    const res = await fetch(endpoint, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        ...gpsData,
        timestamp: Date.now(),
        isoTime: new Date().toISOString(),
      }),
    });
    return { success: res.ok, mode: 'firebase' };
  } catch (err) {
    console.warn('Firebase GPS sync warning:', err);
    return { success: false, error: err.message };
  }
};
