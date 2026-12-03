import React, { createContext, useContext, useState, useEffect } from 'react';
import {
  INITIAL_BOOKINGS,
  INITIAL_WORKER_JOBS,
  INITIAL_WORKER_MY_WORK,
  INITIAL_ADMIN_BOOKINGS,
  INITIAL_BRANCH_WORKERS,
  ADMIN_ACCOUNTS,
} from '../utils/constants';
import { LOCALES } from '../locales';
import {
  fetchAllBookings,
  saveNewBookingToDb,
  updateBookingInDb,
  fetchRegisteredWorkers,
  normalizeBookingItems,
} from '../services/bookingService';
import { lookupStaffByPhone, checkRealStaffRole, normalizePhone } from '../services/staffLookupService';
import {
  fetchCompanyPaymentQr,
  saveCompanyPaymentQr,
  recordBookingPayment,
  markBookingPaymentDisputed,
} from '../services/paymentService';
import {
  fetchCategoriesCatalog,
  saveCategoriesCatalog,
  fetchSubServicesCatalog,
  saveSubServiceRecord,
  persistSubServicesCache,
} from '../services/catalogService';
import { isSupabaseConfigured } from '../lib/supabase';
import { isFirebaseConfigured } from '../lib/firebase';

const AppContext = createContext();

export function AppProvider({ children }) {
  const [lang, setLang] = useState('en'); // 'en' or 'ta'

  // Backend connection status flags
  const [isSupabaseActive, setIsSupabaseActive] = useState(isSupabaseConfigured());
  const [isFirebaseActive, setIsFirebaseActive] = useState(isFirebaseConfigured());

  // Role and Auth persistence ('customer' | 'worker' | 'admin')
  const [role, setRoleState] = useState(() => {
    return localStorage.getItem('chc_role') || 'customer';
  });

  // Real verified role determined strictly by server lookup of phone number
  const [verifiedRole, setVerifiedRole] = useState(() => {
    return localStorage.getItem('chc_verified_role') || 'customer';
  });

  // View mode allows active workers & admins to preview or book in customer mode
  const [viewMode, setViewMode] = useState(() => {
    return localStorage.getItem('chc_view_mode') || 'customer';
  });

  const [verifiedStaff, setVerifiedStaff] = useState(() => {
    try {
      const saved = localStorage.getItem('chc_staff_info');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  const [isLoggedIn, setIsLoggedIn] = useState(() => {
    return localStorage.getItem('chc_logged_in') === 'true';
  });

  // Firebase OTP Confirmation Result instance
  const [otpConfirmation, setOtpConfirmation] = useState(null);

  // Admin branch state ('poonamallee' | 'avadi' | 'thiruvallur' | 'chennai' | 'all')
  const [adminBranch, setAdminBranch] = useState(() => {
    return localStorage.getItem('chc_admin_branch') || 'poonamallee';
  });

  const [adminRole, setAdminRole] = useState(() => {
    return localStorage.getItem('chc_admin_role') || 'branch_admin';
  });

  const [user, setUser] = useState(() => {
    const savedPhone = localStorage.getItem('chc_phone') || '';
    const savedRole = localStorage.getItem('chc_role') || 'customer';
    return {
      phone: savedPhone,
      name:
        savedRole === 'worker'
          ? 'Suresh R.'
          : savedRole === 'admin'
          ? 'Branch Admin'
          : 'Customer',
      role: savedRole,
      verified: localStorage.getItem('chc_logged_in') === 'true',
    };
  });

  const setRole = (newRole) => {
    setRoleState(newRole);
    localStorage.setItem('chc_role', newRole);
  };

  /**
   * Process Verified Login:
   * Called strictly after OTP verification. The destination and access level
   * are decided SOLELY by server lookup of the phone number in staff tables.
   */
  const processVerifiedLogin = async (phone) => {
    const staffInfo = await lookupStaffByPhone(phone);

    let assignedRole = 'customer';
    let assignedViewMode = 'customer';
    let assignedAdminRole = 'branch_admin';
    let assignedBranch = 'poonamallee';
    let destination = '/home';
    let userName = staffInfo.name || 'Customer';

    if (staffInfo.isStaff && staffInfo.type === 'admin') {
      assignedRole = 'admin';
      assignedViewMode = 'admin';
      assignedAdminRole = staffInfo.adminRole;
      assignedBranch = staffInfo.branchId;

      if (staffInfo.adminRole === 'super_admin') {
        destination = '/admin/dashboard';
      } else {
        destination = '/admin/bookings';
      }
    } else if (staffInfo.isStaff && staffInfo.type === 'worker') {
      assignedRole = 'worker';
      // Worker number logs in strictly as Worker ONLY (never opens customer screens)
      destination = '/worker/jobs';
      assignedViewMode = 'worker';
    } else {
      // Customer or deactivated worker -> customer profile
      assignedRole = 'customer';
      assignedViewMode = 'customer';
      destination = '/home';
    }

    // Persist verified session
    setIsLoggedIn(true);
    setRoleState(assignedRole);
    setVerifiedRole(assignedRole);
    setViewMode(assignedViewMode);
    setAdminBranch(assignedBranch);
    setAdminRole(assignedAdminRole);
    setVerifiedStaff(staffInfo);

    localStorage.setItem('chc_logged_in', 'true');
    localStorage.setItem('chc_phone', phone);
    localStorage.setItem('chc_role', assignedRole);
    localStorage.setItem('chc_verified_role', assignedRole);
    localStorage.setItem('chc_view_mode', assignedViewMode);
    localStorage.setItem('chc_admin_branch', assignedBranch);
    localStorage.setItem('chc_admin_role', assignedAdminRole);
    localStorage.setItem('chc_staff_info', JSON.stringify(staffInfo));

    setUser({
      phone,
      name: userName,
      role: assignedRole,
      verified: true,
    });

    // Load cart scoped strictly to this customer phone; workers/admins never keep customer cart
    const normPhone = normalizePhone(phone);
    if (assignedRole === 'worker') {
      setCartItems([]);
      localStorage.removeItem('chc_pending_cart');
    } else if (normPhone) {
      let existingCart = [];
      try {
        const saved = localStorage.getItem(`chc_cart_${normPhone}`);
        if (saved) existingCart = JSON.parse(saved);
      } catch {
        existingCart = [];
      }
      // If user added items while logged out, merge them after OTP login
      try {
        const pending = localStorage.getItem('chc_pending_cart');
        if (pending) {
          const parsedPending = JSON.parse(pending);
          if (Array.isArray(parsedPending) && parsedPending.length > 0) {
            parsedPending.forEach((pItem) => {
              const found = existingCart.find((c) => c.cartKey === pItem.cartKey);
              if (found) {
                found.quantity = Math.min(10, (found.quantity || 1) + (pItem.quantity || 1));
              } else {
                existingCart.push(pItem);
              }
            });
          }
          localStorage.removeItem('chc_pending_cart');
        }
      } catch {
        localStorage.removeItem('chc_pending_cart');
      }
      setCartItems(existingCart);
      localStorage.setItem(`chc_cart_${normPhone}`, JSON.stringify(existingCart));
    }

    return { destination, staffInfo, role: assignedRole };
  };

  /**
   * Switch between Admin and Customer view modes.
   * Workers are strictly locked to Worker mode and cannot access Customer screens.
   */
  const switchViewMode = (newMode) => {
    const phone = user?.phone || localStorage.getItem('chc_phone');
    const realCheck = checkRealStaffRole(phone);

    if (realCheck.isStaff && realCheck.role === 'worker') {
      console.warn('Workers cannot switch to customer mode.');
      return false;
    }
    if (newMode === 'admin' && (!realCheck.isStaff || realCheck.role !== 'admin')) {
      console.warn('Unauthorized switch to admin mode prevented.');
      return false;
    }

    setViewMode(newMode);
    localStorage.setItem('chc_view_mode', newMode);
    return true;
  };

  const loginSuccess = (phone) => {
    // Kept for backward compatibility if called directly
    processVerifiedLogin(phone);
  };

  const logout = () => {
    const prevPhone = normalizePhone(user?.phone || localStorage.getItem('chc_phone') || '');
    if (prevPhone) {
      localStorage.removeItem(`chc_cart_${prevPhone}`);
    }
    localStorage.removeItem('chc_pending_cart');
    setCartItems([]);

    setIsLoggedIn(false);
    localStorage.removeItem('chc_logged_in');
    localStorage.removeItem('chc_phone');
    localStorage.removeItem('chc_role');
    localStorage.removeItem('chc_verified_role');
    localStorage.removeItem('chc_view_mode');
    localStorage.removeItem('chc_staff_info');
    setRoleState('customer');
    setVerifiedRole('customer');
    setViewMode('customer');
    setVerifiedStaff(null);
    setUser({ phone: '', name: '', role: 'customer', verified: false });
    setOtpConfirmation(null);
  };

  // Re-verify staff status continuously: if deactivated while logged in, demote immediately
  useEffect(() => {
    if (isLoggedIn && user?.phone) {
      const realStatus = checkRealStaffRole(user.phone);
      if (verifiedRole !== 'customer' && !realStatus.isStaff) {
        // Staff account deactivated while logged in!
        setRoleState('customer');
        setVerifiedRole('customer');
        setViewMode('customer');
        setVerifiedStaff(null);
        localStorage.setItem('chc_role', 'customer');
        localStorage.setItem('chc_verified_role', 'customer');
        localStorage.setItem('chc_view_mode', 'customer');
        localStorage.removeItem('chc_staff_info');
      }
    }
  }, [isLoggedIn, user?.phone, verifiedRole]);

  // Customer bookings (normalized with .items)
  const [bookings, setBookings] = useState(() =>
    INITIAL_BOOKINGS.map((b) => ({ ...b, items: normalizeBookingItems(b) }))
  );
  const [currentBooking, setCurrentBooking] = useState(null);

  // Customer Cart state (scoped per logged-in phone, cleared on logout/user switch)
  const [cartItems, setCartItems] = useState(() => {
    const logged = localStorage.getItem('chc_logged_in') === 'true';
    const savedRole = localStorage.getItem('chc_verified_role') || 'customer';
    if (savedRole === 'worker') return [];
    const normPhone = normalizePhone(localStorage.getItem('chc_phone') || '');
    const key = logged && normPhone ? `chc_cart_${normPhone}` : 'chc_pending_cart';
    try {
      const saved = localStorage.getItem(key);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });
  const [cartBumpTrigger, setCartBumpTrigger] = useState(0);

  // Persist cart whenever it changes (for active customer or pending guest before login)
  useEffect(() => {
    if (verifiedRole === 'worker') return;
    const normPhone = normalizePhone(user?.phone || '');
    const key = isLoggedIn && normPhone ? `chc_cart_${normPhone}` : 'chc_pending_cart';
    localStorage.setItem(key, JSON.stringify(cartItems));
  }, [cartItems, isLoggedIn, user?.phone, verifiedRole]);

  const cartTotalCount = cartItems.reduce((sum, item) => sum + (item.quantity || 1), 0);

  const addToCart = (item) => {
    if (verifiedRole === 'worker') return;
    const cartKey = item.cartKey || `${item.serviceId}__${item.subServiceId || 'main'}`;
    setCartItems((prev) => {
      const existing = prev.find((c) => c.cartKey === cartKey);
      if (existing) {
        return prev.map((c) =>
          c.cartKey === cartKey
            ? {
                ...c,
                quantity: Math.min(10, (c.quantity || 1) + (item.quantity || 1)),
                note: item.note !== undefined ? item.note : c.note,
              }
            : c
        );
      }
      return [
        ...prev,
        {
          cartKey,
          serviceId: item.serviceId,
          serviceName: item.serviceName,
          serviceNameTamil: item.serviceNameTamil || item.serviceName,
          subServiceId: item.subServiceId || null,
          subServiceName: item.subServiceName || '',
          subServiceNameTamil: item.subServiceNameTamil || item.subServiceName || '',
          priceFrom:
            item.priceFrom !== null && item.priceFrom !== undefined ? Number(item.priceFrom) : null,
          durationMin:
            item.durationMin !== null && item.durationMin !== undefined ? Number(item.durationMin) : null,
          quantity: Math.min(10, Math.max(1, item.quantity || 1)),
          note: item.note || '',
        },
      ];
    });
    setCartBumpTrigger((n) => n + 1);
  };

  const updateCartQuantity = (cartKey, newQty) => {
    if (newQty <= 0) {
      setCartItems((prev) => prev.filter((c) => c.cartKey !== cartKey));
      return;
    }
    const clamped = Math.min(10, Math.max(1, newQty));
    setCartItems((prev) =>
      prev.map((c) => (c.cartKey === cartKey ? { ...c, quantity: clamped } : c))
    );
  };

  const updateCartNote = (cartKey, note) => {
    setCartItems((prev) =>
      prev.map((c) => (c.cartKey === cartKey ? { ...c, note } : c))
    );
  };

  const removeFromCart = (cartKey) => {
    setCartItems((prev) => prev.filter((c) => c.cartKey !== cartKey));
  };

  const clearCart = () => {
    setCartItems([]);
    const normPhone = normalizePhone(user?.phone || '');
    if (normPhone) localStorage.removeItem(`chc_cart_${normPhone}`);
    localStorage.removeItem('chc_pending_cart');
  };

  // Worker active jobs and completed work
  const [workerJobs, setWorkerJobs] = useState(() =>
    INITIAL_WORKER_JOBS.map((j) => ({ ...j, items: normalizeBookingItems(j) }))
  );
  const [workerMyWork, setWorkerMyWork] = useState(() =>
    INITIAL_WORKER_MY_WORK.map((w) => ({ ...w, items: normalizeBookingItems(w) }))
  );

  // Admin Bookings & Workers
  const [adminBookings, setAdminBookings] = useState(() =>
    INITIAL_ADMIN_BOOKINGS.map((b) => ({ ...b, items: normalizeBookingItems(b) }))
  );
  const [branchWorkers, setBranchWorkers] = useState(INITIAL_BRANCH_WORKERS);

  // Fixed Company Payment QR (loaded from settings/DB, never hardcoded)
  const [companyPaymentQr, setCompanyPaymentQr] = useState(null);

  // Dynamic Categories & Sub-Services Catalog (Super Admin editable)
  const [categoriesCatalog, setCategoriesCatalog] = useState(() => fetchCategoriesCatalog());
  const [subServicesCatalog, setSubServicesCatalog] = useState([]);

  const saveCategoryItem = (updatedCategory) => {
    setCategoriesCatalog((prev) => {
      const exists = prev.some((c) => c.id === updatedCategory.id);
      const next = exists
        ? prev.map((c) => (c.id === updatedCategory.id ? { ...c, ...updatedCategory } : c))
        : [...prev, { ...updatedCategory, sortOrder: prev.length + 1, active: true }];
      saveCategoriesCatalog(next, user?.phone);
      return next;
    });
  };

  const reorderCategoryItem = (catId, direction) => {
    setCategoriesCatalog((prev) => {
      const idx = prev.findIndex((c) => c.id === catId);
      if (idx === -1) return prev;
      const targetIdx = direction === 'up' ? idx - 1 : idx + 1;
      if (targetIdx < 0 || targetIdx >= prev.length) return prev;
      const copy = [...prev];
      const [moved] = copy.splice(idx, 1);
      copy.splice(targetIdx, 0, moved);
      const renumbered = copy.map((c, i) => ({ ...c, sortOrder: i + 1 }));
      saveCategoriesCatalog(renumbered, user?.phone);
      return renumbered;
    });
  };

  const saveSubServiceItem = async (subData) => {
    const saved = await saveSubServiceRecord(subData, user?.phone);
    setSubServicesCatalog((prev) => {
      const exists = prev.some((s) => s.id === saved.id);
      const next = exists
        ? prev.map((s) => (s.id === saved.id ? saved : s))
        : [...prev, { ...saved, sortOrder: prev.filter((s) => s.categoryId === saved.categoryId).length + 1 }];
      persistSubServicesCache(next);
      return next;
    });
    return saved;
  };

  const toggleSubServiceActive = async (subId) => {
    const found = subServicesCatalog.find((s) => s.id === subId);
    if (!found) return;
    await saveSubServiceItem({ ...found, active: !found.active });
  };

  const reorderSubServiceItem = (categoryId, subId, direction) => {
    setSubServicesCatalog((prev) => {
      const catList = prev
        .filter((s) => s.categoryId === categoryId)
        .sort((a, b) => a.sortOrder - b.sortOrder);
      const idx = catList.findIndex((s) => s.id === subId);
      const targetIdx = direction === 'up' ? idx - 1 : idx + 1;
      if (idx === -1 || targetIdx < 0 || targetIdx >= catList.length) return prev;
      const reorderedCat = [...catList];
      const [moved] = reorderedCat.splice(idx, 1);
      reorderedCat.splice(targetIdx, 0, moved);
      const mappedOrder = {};
      reorderedCat.forEach((s, i) => {
        mappedOrder[s.id] = i + 1;
      });
      const next = prev.map((s) =>
        s.categoryId === categoryId ? { ...s, sortOrder: mappedOrder[s.id] ?? s.sortOrder } : s
      );
      persistSubServicesCache(next);
      return next;
    });
  };

  // In-app Notifications (for Customer and Branch Admin)
  const [notifications, setNotifications] = useState(() => {
    try {
      const saved = localStorage.getItem('chc_notifications');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const pushNotification = (notif) => {
    const entry = {
      id: `NTF-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      timestamp: new Date().toISOString(),
      read: false,
      ...notif,
    };
    setNotifications((prev) => {
      const next = [entry, ...prev].slice(0, 30);
      localStorage.setItem('chc_notifications', JSON.stringify(next));
      return next;
    });
  };

  const markNotificationRead = (id) => {
    setNotifications((prev) => {
      const next = prev.map((n) => (n.id === id ? { ...n, read: true } : n));
      localStorage.setItem('chc_notifications', JSON.stringify(next));
      return next;
    });
  };

  // Load live data from Supabase backend on mount
  useEffect(() => {
    async function loadBackendData() {
      try {
        const liveBookings = await fetchAllBookings();
        if (liveBookings && liveBookings.length > 0) {
          setBookings(liveBookings);
          setAdminBookings(liveBookings);
        }

        const liveWorkers = await fetchRegisteredWorkers();
        if (liveWorkers && liveWorkers.length > 0) {
          setBranchWorkers(liveWorkers);
        }

        const qr = await fetchCompanyPaymentQr();
        setCompanyPaymentQr(qr);

        const loadedSubs = await fetchSubServicesCatalog();
        setSubServicesCatalog(loadedSubs);
      } catch (err) {
        console.warn('Initial backend load notice:', err.message);
      }
    }
    loadBackendData();
  }, []);

  // Keep html[lang] synced so Tamil +1px font-size and 1.65 line-height apply everywhere
  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  // Translation helper reading from centralized en.json / ta.json
  const t = (key) => {
    return LOCALES[lang]?.[key] || LOCALES['en']?.[key] || key;
  };

  const toggleLanguage = () => {
    setLang((prev) => (prev === 'en' ? 'ta' : 'en'));
  };

  // Customer: Add new booking (Syncs to Supabase & Firebase)
  const addBooking = async (newBookingData) => {
    const bookingId = `CHC-${Math.floor(10000 + Math.random() * 90000)}`;
    const fullBooking = {
      id: bookingId,
      ...newBookingData,
      status: 'pending',
      statusIndex: 0,
      worker: null,
      handledBy: null,
    };

    setBookings((prev) => [fullBooking, ...prev]);
    setCurrentBooking(fullBooking);

    // Also inject into Admin bookings
    const adminEntry = {
      id: bookingId,
      branchId: newBookingData.branch?.id || 'poonamallee',
      branchName: newBookingData.branch?.name || 'Poonamallee',
      serviceName: newBookingData.serviceName,
      subServices: newBookingData.subServices,
      customerName: user.name || 'Customer',
      customerPhone: user.phone || '9840123456',
      address: newBookingData.address,
      gpsPin: newBookingData.gpsPin || null,
      date: newBookingData.date + ' • ' + newBookingData.timeSlot,
      status: 'new',
      worker: null,
      handledBy: null,
      notes: newBookingData.notes || '',
    };
    setAdminBookings((prev) => [adminEntry, ...prev]);

    // Save asynchronously to Supabase
    await saveNewBookingToDb(fullBooking);

    return fullBooking;
  };

  // Customer: Book entire cart as ONE booking with multiple booking_items
  const confirmCartBooking = async ({
    address,
    gpsPin,
    gpsLat,
    gpsLng,
    date,
    timeSlot,
    notes,
  }) => {
    if (!cartItems || cartItems.length === 0) {
      throw new Error('Your cart is empty.');
    }

    const bookingId = `CHC-${Math.floor(10000 + Math.random() * 90000)}`;
    const bookingItems = cartItems.map((c, idx) => ({
      id: `ITEM-${bookingId}-${idx + 1}`,
      bookingId,
      serviceId: c.serviceId,
      subServiceId: c.subServiceId || null,
      serviceName: c.serviceName,
      subService: c.subServiceName || '',
      quantity: c.quantity || 1,
      note: c.note || '',
      splitJobId: null,
      workerId: null,
      workerPhone: null,
      jobStatus: 'new',
    }));

    const first = bookingItems[0];
    const firstLabel = first.subService
      ? `${first.serviceName} (${first.subService})`
      : first.serviceName;

    const fullBooking = {
      id: bookingId,
      category: first.serviceId,
      serviceName:
        bookingItems.length > 1 ? `${bookingItems.length} services` : firstLabel,
      subServices: bookingItems.map((it) =>
        it.subService ? `${it.subService} x${it.quantity}` : `${it.serviceName} x${it.quantity}`
      ),
      items: bookingItems,
      customerName: user?.name || 'Customer',
      customerPhone: user?.phone || '9840123456',
      address,
      gpsPin: gpsPin || null,
      gpsLat: gpsLat || null,
      gpsLng: gpsLng || null,
      date,
      timeSlot,
      notes: notes || '',
      status: 'pending',
      statusIndex: 0,
      branch: 'Poonamallee',
      branchId: 'poonamallee',
      branchName: 'Poonamallee',
      worker: null,
      handledBy: null,
      paymentStatus: 'pending',
      isSplit: false,
      splitJobs: [],
    };

    const adminEntry = {
      ...fullBooking,
      date: `${date} • ${timeSlot}`,
      status: 'new',
    };

    setBookings((prev) => [fullBooking, ...prev]);
    setAdminBookings((prev) => [adminEntry, ...prev]);
    setCurrentBooking(fullBooking);

    clearCart();
    await saveNewBookingToDb(fullBooking);
    return fullBooking;
  };

  // Customer: Update booking status (Syncs to Supabase)
  const updateBookingStatus = async (bookingId, newStatus, newIndex) => {
    setBookings((prev) =>
      prev.map((b) => (b.id === bookingId ? { ...b, status: newStatus, statusIndex: newIndex } : b))
    );
    await updateBookingInDb(bookingId, { status: newStatus, statusIndex: newIndex });
  };

  // Helper to propagate a job status change back to bookings & adminBookings (supports split jobs)
  const syncJobStateToBookings = (targetJob, nextStatus, extraFields = {}) => {
    const refBookingId = targetJob.bookingId || targetJob.id;
    const isSplitJob = !!targetJob.isSplitJob;
    const statusIndexMap = {
      assigned: 2,
      accepted: 3,
      in_progress: 3,
      completed: 4,
      paid: 5,
    };

    const updater = (b) => {
      if (b.id !== refBookingId) return b;

      if (isSplitJob && Array.isArray(b.splitJobs)) {
        const updatedSplitJobs = b.splitJobs.map((sj) =>
          sj.jobId === targetJob.id ? { ...sj, status: nextStatus, ...extraFields } : sj
        );
        const updatedItems = (b.items || []).map((it) =>
          it.splitJobId === targetJob.id ? { ...it, jobStatus: nextStatus } : it
        );

        const allPaid = updatedSplitJobs.every((sj) => sj.status === 'paid');
        const allCompletedOrPaid = updatedSplitJobs.every((sj) =>
          ['completed', 'paid'].includes(sj.status)
        );
        const anyInProgress = updatedSplitJobs.some((sj) => sj.status === 'in_progress');

        let parentStatus = b.status;
        if (allPaid) parentStatus = 'paid';
        else if (allCompletedOrPaid) parentStatus = 'completed';
        else if (anyInProgress) parentStatus = 'in_progress';

        return {
          ...b,
          status: parentStatus,
          statusIndex: statusIndexMap[parentStatus] ?? b.statusIndex,
          splitJobs: updatedSplitJobs,
          items: updatedItems,
          ...(allPaid ? { paymentStatus: 'paid', ...extraFields } : {}),
        };
      }

      return {
        ...b,
        status: nextStatus,
        statusIndex: statusIndexMap[nextStatus] ?? b.statusIndex,
        ...extraFields,
      };
    };

    setBookings((prev) => prev.map(updater));
    setAdminBookings((prev) => prev.map(updater));
  };

  // Worker Actions
  const acceptWorkerJob = async (jobId) => {
    const targetJob = workerJobs.find((j) => j.id === jobId);
    setWorkerJobs((prev) =>
      prev.map((j) => (j.id === jobId ? { ...j, status: 'accepted' } : j))
    );
    if (targetJob) {
      syncJobStateToBookings(targetJob, 'accepted');
      await updateBookingInDb(targetJob.bookingId || jobId, {
        status: targetJob.isSplitJob ? undefined : 'accepted',
        statusIndex: 3,
      });
    }
  };

  const startWorkerJob = async (jobId) => {
    const targetJob = workerJobs.find((j) => j.id === jobId);
    setWorkerJobs((prev) =>
      prev.map((j) => (j.id === jobId ? { ...j, status: 'in_progress' } : j))
    );
    if (targetJob) {
      syncJobStateToBookings(targetJob, 'in_progress');
      await updateBookingInDb(targetJob.bookingId || jobId, {
        status: targetJob.isSplitJob ? undefined : 'in_progress',
        statusIndex: 3,
      });
    }
  };

  const completeWorkerJob = async (jobId, beforePhoto, afterPhoto) => {
    const targetJob = workerJobs.find((j) => j.id === jobId || j.bookingId === jobId);
    if (!targetJob) return null;

    if (!beforePhoto?.trim() || !afterPhoto?.trim()) {
      throw new Error('Before and after photos are required to complete work.');
    }

    const updatedJob = {
      ...targetJob,
      status: 'completed',
      paymentStatus: 'pending',
      beforePhoto: beforePhoto.trim(),
      afterPhoto: afterPhoto.trim(),
      completedAt: new Date().toISOString(),
    };

    // Keep job in workerJobs with status='completed' so worker can proceed to Collect Payment
    setWorkerJobs((prev) => prev.map((j) => (j.id === targetJob.id ? updatedJob : j)));

    syncJobStateToBookings(targetJob, 'completed', {
      beforePhoto: updatedJob.beforePhoto,
      afterPhoto: updatedJob.afterPhoto,
      paymentStatus: 'pending',
    });

    const refBookingId = targetJob.bookingId || targetJob.id;
    await updateBookingInDb(refBookingId, {
      status: targetJob.isSplitJob ? undefined : 'completed',
      statusIndex: 4,
      beforePhoto: updatedJob.beforePhoto,
      afterPhoto: updatedJob.afterPhoto,
    });

    return updatedJob;
  };

  // Worker: Collect payment after completing work with photos (supports single booking or split job)
  const collectJobPayment = async (bookingOrJobId, amount, method) => {
    const targetJob = workerJobs.find(
      (j) => j.id === bookingOrJobId || j.bookingId === bookingOrJobId
    );
    const targetBooking = bookings.find((b) => b.id === bookingOrJobId);
    const record = targetJob || targetBooking;

    if (!record) {
      throw new Error('Booking not found.');
    }

    const payment = await recordBookingPayment({
      booking: {
        ...record,
        worker: record.worker || { id: verifiedStaff?.workerId, phone: user?.phone },
        workerPhone: record.worker?.phone || record.workerPhone || user?.phone,
        branchId: record.branchId || verifiedStaff?.branchId || 'poonamallee',
      },
      actorPhone: user?.phone,
      amount,
      method,
    });

    const formattedAmount = `₹${payment.amount.toLocaleString('en-IN')}`;
    const refBookingId = record.bookingId || record.id;

    // Move from active workerJobs to completed workerMyWork history
    if (targetJob) {
      const completedEntry = {
        ...targetJob,
        status: 'paid',
        date: 'Just now',
        rating: targetJob.rating || 5,
        review: targetJob.review || '',
        beforePhoto: targetJob.beforePhoto,
        afterPhoto: targetJob.afterPhoto,
        amount: `${formattedAmount} (${method.toUpperCase()})`,
        paidAmount: payment.amount,
        paymentMethod: method,
        paymentStatus: 'paid',
        paidAt: payment.paidAt,
      };
      setWorkerJobs((prev) => prev.filter((j) => j.id !== targetJob.id));
      setWorkerMyWork((prev) => [completedEntry, ...prev]);

      syncJobStateToBookings(targetJob, 'paid', {
        amount: formattedAmount,
        paidAmount: payment.amount,
        paymentMethod: method,
        paymentStatus: 'paid',
        paidAt: payment.paidAt,
        paymentDisputed: false,
      });
    } else {
      const applyPaid = (b) =>
        b.id === refBookingId
          ? {
              ...b,
              status: 'paid',
              statusIndex: 5,
              amount: formattedAmount,
              paidAmount: payment.amount,
              paymentMethod: method,
              paymentStatus: 'paid',
              paidAt: payment.paidAt,
              paymentDisputed: false,
            }
          : b;

      setBookings((prev) => prev.map(applyPaid));
      setAdminBookings((prev) => prev.map(applyPaid));
    }

    // Notify Customer & Branch Admin
    pushNotification({
      targetRole: 'customer',
      bookingId: refBookingId,
      title: 'Payment Recorded',
      message: `Payment of ${formattedAmount} (${method === 'upi' ? 'UPI' : 'Cash'}) recorded for ${record.serviceName || refBookingId}.`,
    });
    pushNotification({
      targetRole: 'admin',
      branchId: payment.branchId,
      bookingId: refBookingId,
      title: 'Payment Collected by Technician',
      message: `${user?.name || 'Technician'} collected ${formattedAmount} (${method.toUpperCase()}) for ${refBookingId}.`,
    });

    return payment;
  };

  // Super Admin: Upload or replace the single fixed company Payment QR
  const updateCompanyPaymentQr = async (qrDataUrl) => {
    const saved = await saveCompanyPaymentQr(qrDataUrl, user?.phone);
    setCompanyPaymentQr(saved);
    return saved;
  };

  // Admin: Flag a paid booking as Payment Disputed
  const disputeBookingPayment = async (bookingId) => {
    const target = adminBookings.find((b) => b.id === bookingId);
    if (!target) throw new Error('Booking not found.');

    await markBookingPaymentDisputed({ booking: target, adminPhone: user?.phone });

    const applyDispute = (b) =>
      b.id === bookingId ? { ...b, paymentStatus: 'disputed', paymentDisputed: true } : b;

    setAdminBookings((prev) => prev.map(applyDispute));
    setBookings((prev) => prev.map(applyDispute));
    setWorkerMyWork((prev) =>
      prev.map((w) =>
        w.bookingId === bookingId || w.id === bookingId
          ? { ...w, paymentStatus: 'disputed', paymentDisputed: true }
          : w
      )
    );
  };

  // Customer: Submit rating & review (without payment actions)
  const submitCustomerReview = async (bookingId, rating, review) => {
    const applyReview = (b) => (b.id === bookingId ? { ...b, rating, review } : b);
    setBookings((prev) => prev.map(applyReview));
    setAdminBookings((prev) => prev.map(applyReview));
    setWorkerMyWork((prev) =>
      prev.map((w) => (w.bookingId === bookingId || w.id === bookingId ? { ...w, rating, review } : w))
    );
    await updateBookingInDb(bookingId, { rating, review });
  };

  // Admin Actions (Syncs to Supabase)
  const assignWorkerToBooking = async (bookingId, workerObj) => {
    const targetBooking = adminBookings.find((b) => b.id === bookingId);

    const applyAssign = (b) =>
      b.id === bookingId
        ? {
            ...b,
            worker: workerObj,
            status: 'assigned',
            statusIndex: 2,
          }
        : b;

    setAdminBookings((prev) => prev.map(applyAssign));
    setBookings((prev) => prev.map(applyAssign));

    if (targetBooking) {
      const items = normalizeBookingItems(targetBooking);
      const workerJobEntry = {
        id: `JOB-${bookingId.replace('CHC-', '')}`,
        bookingId,
        isSplitJob: false,
        branchId: targetBooking.branchId,
        serviceName: targetBooking.serviceName,
        subServices: targetBooking.subServices || [],
        items,
        customerName: targetBooking.customerName,
        customerPhone: targetBooking.customerPhone,
        address: targetBooking.address,
        gpsLat: targetBooking.gpsLat || null,
        gpsLng: targetBooking.gpsLng || null,
        date: targetBooking.date,
        notes: targetBooking.notes || '',
        status: 'assigned',
        worker: workerObj,
        beforePhoto: null,
        afterPhoto: null,
      };
      setWorkerJobs((prev) => {
        const exists = prev.some((j) => j.bookingId === bookingId && !j.isSplitJob);
        return exists
          ? prev.map((j) =>
              j.bookingId === bookingId && !j.isSplitJob ? { ...j, worker: workerObj } : j
            )
          : [workerJobEntry, ...prev];
      });
    }

    // Increment worker active jobs
    setBranchWorkers((prev) =>
      prev.map((w) =>
        w.id === workerObj.id ? { ...w, activeJobsCount: w.activeJobsCount + 1 } : w
      )
    );

    await updateBookingInDb(bookingId, {
      worker: workerObj,
      status: 'assigned',
      statusIndex: 2,
    });
  };

  // Admin: Split a multi-item booking into separate jobs with separate workers
  const splitBookingIntoJobs = async (bookingId, selectedItemIds, workerObj) => {
    const targetBooking = adminBookings.find((b) => b.id === bookingId);
    if (!targetBooking) return null;

    const allItems = normalizeBookingItems(targetBooking);
    const chosenItems = allItems.filter((it) => selectedItemIds.includes(it.id));
    if (chosenItems.length === 0) return null;

    const jobId = `JOB-${Math.floor(1000 + Math.random() * 9000)}`;
    const firstItem = chosenItems[0];
    const jobTitle =
      chosenItems.length > 1
        ? `${firstItem.serviceName} + ${chosenItems.length - 1} more`
        : firstItem.subService
        ? `${firstItem.serviceName} (${firstItem.subService})`
        : firstItem.serviceName;

    const newSplitJob = {
      jobId,
      bookingId,
      worker: workerObj,
      status: 'assigned',
      items: chosenItems,
      serviceName: jobTitle,
      beforePhoto: null,
      afterPhoto: null,
      paymentStatus: 'pending',
    };

    const updatedItems = allItems.map((it) =>
      selectedItemIds.includes(it.id)
        ? {
            ...it,
            splitJobId: jobId,
            workerId: workerObj.id,
            workerPhone: workerObj.phone,
            jobStatus: 'assigned',
          }
        : it
    );

    const updatedSplitJobs = [...(targetBooking.splitJobs || []), newSplitJob];

    const applySplit = (b) =>
      b.id === bookingId
        ? {
            ...b,
            isSplit: true,
            status: 'assigned',
            statusIndex: 2,
            items: updatedItems,
            splitJobs: updatedSplitJobs,
          }
        : b;

    setAdminBookings((prev) => prev.map(applySplit));
    setBookings((prev) => prev.map(applySplit));

    // Create dedicated worker job box with only the selected items
    const workerJobEntry = {
      id: jobId,
      bookingId,
      isSplitJob: true,
      branchId: targetBooking.branchId,
      serviceName: jobTitle,
      subServices: chosenItems.map((it) =>
        it.subService ? `${it.subService} x${it.quantity}` : `${it.serviceName} x${it.quantity}`
      ),
      items: chosenItems,
      customerName: targetBooking.customerName,
      customerPhone: targetBooking.customerPhone,
      address: targetBooking.address,
      gpsLat: targetBooking.gpsLat || null,
      gpsLng: targetBooking.gpsLng || null,
      date: targetBooking.date,
      notes: targetBooking.notes || '',
      status: 'assigned',
      worker: workerObj,
      beforePhoto: null,
      afterPhoto: null,
    };
    setWorkerJobs((prev) => [workerJobEntry, ...prev]);

    setBranchWorkers((prev) =>
      prev.map((w) =>
        w.id === workerObj.id ? { ...w, activeJobsCount: w.activeJobsCount + 1 } : w
      )
    );

    await updateBookingInDb(bookingId, {
      isSplit: true,
      status: 'assigned',
      statusIndex: 2,
      splitJobs: updatedSplitJobs,
      items: updatedItems,
    });

    return newSplitJob;
  };

  const markBookingAsEnquiry = async (bookingId) => {
    setAdminBookings((prev) =>
      prev.map((b) =>
        b.id === bookingId ? { ...b, status: 'enquiry' } : b
      )
    );
    await updateBookingInDb(bookingId, { status: 'enquiry' });
  };

  const claimAdminBooking = async (bookingId, adminName) => {
    setAdminBookings((prev) =>
      prev.map((b) =>
        b.id === bookingId ? { ...b, handledBy: adminName } : b
      )
    );
    await updateBookingInDb(bookingId, { handledBy: adminName });
  };

  const reassignBookingBranch = async (bookingId, targetBranchId, targetBranchName) => {
    setAdminBookings((prev) =>
      prev.map((b) =>
        b.id === bookingId
          ? { ...b, branchId: targetBranchId, branchName: targetBranchName, worker: null, status: 'new' }
          : b
      )
    );
    await updateBookingInDb(bookingId, {
      branchId: targetBranchId,
      branchName: targetBranchName,
      worker: null,
      status: 'new',
    });
  };

  const addBranchWorker = (workerData) => {
    const newWorker = {
      id: `W-${Math.floor(100 + Math.random() * 900)}`,
      ...workerData,
      activeJobsCount: 0,
      rating: 5.0,
    };
    setBranchWorkers((prev) => [newWorker, ...prev]);
  };

  const removeBranchWorker = (workerId) => {
    setBranchWorkers((prev) => prev.filter((w) => w.id !== workerId));
  };

  return (
    <AppContext.Provider
      value={{
        lang,
        setLang,
        toggleLanguage,
        t,
        isSupabaseActive,
        isFirebaseActive,
        role,
        setRole,
        verifiedRole,
        viewMode,
        verifiedStaff,
        switchViewMode,
        isLoggedIn,
        loginSuccess,
        processVerifiedLogin,
        logout,
        user,
        setUser,
        otpConfirmation,
        setOtpConfirmation,
        adminBranch,
        setAdminBranch,
        adminRole,
        setAdminRole,
        bookings,
        currentBooking,
        addBooking,
        confirmCartBooking,
        cartItems,
        cartTotalCount,
        cartBumpTrigger,
        addToCart,
        updateCartQuantity,
        updateCartNote,
        removeFromCart,
        clearCart,
        updateBookingStatus,
        workerJobs,
        workerMyWork,
        acceptWorkerJob,
        startWorkerJob,
        completeWorkerJob,
        collectJobPayment,
        companyPaymentQr,
        updateCompanyPaymentQr,
        categoriesCatalog,
        subServicesCatalog,
        saveCategoryItem,
        reorderCategoryItem,
        saveSubServiceItem,
        toggleSubServiceActive,
        reorderSubServiceItem,
        disputeBookingPayment,
        submitCustomerReview,
        notifications,
        markNotificationRead,
        adminBookings,
        branchWorkers,
        assignWorkerToBooking,
        splitBookingIntoJobs,
        markBookingAsEnquiry,
        claimAdminBooking,
        reassignBookingBranch,
        addBranchWorker,
        removeBranchWorker,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
}
