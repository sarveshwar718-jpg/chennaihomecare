import { ADMIN_ACCOUNTS, INITIAL_BRANCH_WORKERS } from '../utils/constants';
import { supabase, isSupabaseConfigured } from '../lib/supabase';

/**
 * Normalizes phone number to 10 digits (removes +91, spaces, hyphens).
 */
export const normalizePhone = (phone = '') => {
  if (!phone) return '';
  const cleaned = phone.toString().replace(/\D/g, '');
  if (cleaned.length > 10 && cleaned.startsWith('91')) {
    return cleaned.slice(-10);
  }
  return cleaned.slice(-10);
};

/**
 * Look up verified phone number in the staff database.
 * The role is decided solely by this lookup, never by user choice or localStorage.
 */
export const lookupStaffByPhone = async (rawPhone) => {
  const phone = normalizePhone(rawPhone);
  if (!phone) {
    return { isStaff: false, type: 'customer', role: 'customer', name: 'Customer', active: true };
  }

  // 1. Check Admin / Super Admin accounts
  const adminAccount = ADMIN_ACCOUNTS.find((a) => normalizePhone(a.phone) === phone);
  if (adminAccount) {
    return {
      isStaff: true,
      type: 'admin',
      role: 'admin',
      adminRole: adminAccount.role, // 'super_admin' or 'branch_admin'
      branchId: adminAccount.branchId,
      branchName: adminAccount.branchName,
      name: adminAccount.name,
      active: true,
    };
  }

  // 2. Check registered workers (via Supabase if configured, or branchWorkers list)
  let workersList = [];
  try {
    const saved = localStorage.getItem('chc_workers');
    workersList = saved ? JSON.parse(saved) : INITIAL_BRANCH_WORKERS;
  } catch (e) {
    workersList = INITIAL_BRANCH_WORKERS;
  }

  // Also query Supabase if available
  if (isSupabaseConfigured() && supabase) {
    try {
      const { data, error } = await supabase
        .from('workers')
        .select('*')
        .eq('phone', phone)
        .maybeSingle();

      if (!error && data) {
        if (data.active === false) {
          return {
            isStaff: false,
            type: 'deactivated_worker',
            role: 'customer',
            name: data.name,
            active: false,
          };
        }
        return {
          isStaff: true,
          type: 'worker',
          role: 'worker',
          workerId: data.id,
          name: data.name,
          trade: data.trade,
          branchId: data.branch_id,
          active: true,
        };
      }
    } catch (err) {
      console.warn('Supabase worker lookup warning:', err.message);
    }
  }

  // Local/Cached workers lookup
  const workerAccount = workersList.find((w) => normalizePhone(w.phone) === phone);
  if (workerAccount) {
    if (workerAccount.active === false) {
      return {
        isStaff: false,
        type: 'deactivated_worker',
        role: 'customer',
        name: workerAccount.name,
        active: false,
      };
    }
    return {
      isStaff: true,
      type: 'worker',
      role: 'worker',
      workerId: workerAccount.id,
      name: workerAccount.name,
      trade: workerAccount.trade,
      branchId: workerAccount.branchId,
      active: true,
    };
  }

  // 3. Not staff -> Customer
  return {
    isStaff: false,
    type: 'customer',
    role: 'customer',
    name: 'Customer',
    active: true,
  };
};

/**
 * Synchronous re-check for route protection.
 */
export const checkRealStaffRole = (rawPhone) => {
  const phone = normalizePhone(rawPhone);
  if (!phone) return { isStaff: false, role: 'customer', active: true };

  const adminAccount = ADMIN_ACCOUNTS.find((a) => normalizePhone(a.phone) === phone);
  if (adminAccount) {
    return {
      isStaff: true,
      type: 'admin',
      role: 'admin',
      adminRole: adminAccount.role,
      branchId: adminAccount.branchId,
      active: true,
    };
  }

  let workersList = INITIAL_BRANCH_WORKERS;
  try {
    const saved = localStorage.getItem('chc_workers');
    if (saved) workersList = JSON.parse(saved);
  } catch (e) {
    // fallback
  }

  const workerAccount = workersList.find((w) => normalizePhone(w.phone) === phone);
  if (workerAccount) {
    if (workerAccount.active === false) {
      return { isStaff: false, type: 'deactivated_worker', role: 'customer', active: false };
    }
    return {
      isStaff: true,
      type: 'worker',
      role: 'worker',
      workerId: workerAccount.id,
      branchId: workerAccount.branchId,
      active: true,
    };
  }

  return { isStaff: false, type: 'customer', role: 'customer', active: true };
};
