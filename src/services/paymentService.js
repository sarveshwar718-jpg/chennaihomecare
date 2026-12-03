import { supabase, isSupabaseConfigured } from '../lib/supabase';
import { checkRealStaffRole, normalizePhone } from './staffLookupService';

const QR_STORAGE_KEY = 'chc_company_payment_qr';
const PAYMENTS_STORAGE_KEY = 'chc_payments';

/**
 * Fetch the single fixed company payment QR image URL / DataURL from app_settings.
 * Never hardcoded in source code; returns null if not yet uploaded by Super Admin.
 */
export const fetchCompanyPaymentQr = async () => {
  if (isSupabaseConfigured() && supabase) {
    try {
      const { data, error } = await supabase
        .from('app_settings')
        .select('value, updated_at, updated_by')
        .eq('key', 'company_payment_qr')
        .maybeSingle();

      if (!error && data && data.value) {
        localStorage.setItem(QR_STORAGE_KEY, data.value);
        return data.value;
      }
    } catch (err) {
      console.warn('Supabase app_settings QR lookup notice:', err.message);
    }
  }

  return localStorage.getItem(QR_STORAGE_KEY) || null;
};

/**
 * Upload or replace the fixed company payment QR image.
 * Strictly allowed ONLY for Super Admin.
 */
export const saveCompanyPaymentQr = async (qrImageDataUrl, adminPhone) => {
  const staffCheck = checkRealStaffRole(adminPhone);
  if (!staffCheck.isStaff || staffCheck.role !== 'admin' || staffCheck.adminRole !== 'super_admin') {
    throw new Error('Unauthorized: Only the Super Admin can upload or replace the Payment QR.');
  }

  if (qrImageDataUrl) {
    localStorage.setItem(QR_STORAGE_KEY, qrImageDataUrl);
  } else {
    localStorage.removeItem(QR_STORAGE_KEY);
  }

  if (isSupabaseConfigured() && supabase) {
    try {
      const { error } = await supabase
        .from('app_settings')
        .upsert(
          {
            key: 'company_payment_qr',
            value: qrImageDataUrl || null,
            updated_by: normalizePhone(adminPhone),
            updated_at: new Date().toISOString(),
          },
          { onConflict: 'key' }
        );

      if (error) throw error;
    } catch (err) {
      console.warn('Supabase save payment QR notice:', err.message);
    }
  }

  return qrImageDataUrl;
};

/**
 * Record a completed payment by the assigned worker for a completed booking.
 * Enforces:
 * 1. Caller is an active worker assigned to this booking (or branch/super admin)
 * 2. Booking is completed with before & after photos
 * 3. Booking has not already been paid (no post-confirm edits)
 */
export const recordBookingPayment = async ({
  booking,
  actorPhone,
  amount,
  method,
}) => {
  const numericAmount = Number(amount);
  if (!Number.isFinite(numericAmount) || numericAmount <= 0) {
    throw new Error('Please enter a valid final amount greater than 0.');
  }
  if (!['upi', 'cash'].includes(method)) {
    throw new Error('Invalid payment method selected.');
  }
  if (!booking) {
    throw new Error('Booking record not found.');
  }
  if (booking.status === 'paid' || booking.paymentStatus === 'paid') {
    throw new Error('Payment has already been confirmed and locked for this booking.');
  }
  if (booking.status !== 'completed') {
    throw new Error('Complete the work with before and after photos before collecting payment.');
  }
  if (!booking.beforePhoto || !booking.afterPhoto) {
    throw new Error('Before and after photos are required before collecting payment.');
  }

  const realStaff = checkRealStaffRole(actorPhone);
  const cleanActorPhone = normalizePhone(actorPhone);
  const assignedWorkerPhone = normalizePhone(booking.worker?.phone || booking.workerPhone || '');

  const isAssignedWorker =
    realStaff.isStaff &&
    realStaff.role === 'worker' &&
    (!assignedWorkerPhone || assignedWorkerPhone === cleanActorPhone);

  const isAuthorizedAdmin =
    realStaff.isStaff &&
    realStaff.role === 'admin' &&
    (realStaff.adminRole === 'super_admin' || realStaff.branchId === booking.branchId);

  if (!isAssignedWorker && !isAuthorizedAdmin) {
    throw new Error('Unauthorized: Only the assigned technician or branch admin can record this payment.');
  }

  const paidAt = new Date().toISOString();
  const paymentRecord = {
    id: `PAY-${Date.now().toString().slice(-6)}`,
    bookingId: booking.bookingId || booking.id,
    branchId: booking.branchId || realStaff.branchId || 'poonamallee',
    workerId: booking.worker?.id || realStaff.workerId || null,
    workerPhone: cleanActorPhone,
    customerPhone: normalizePhone(booking.customerPhone || ''),
    amount: numericAmount,
    method,
    status: 'paid',
    paidAt,
  };

  // Persist locally
  try {
    const existing = JSON.parse(localStorage.getItem(PAYMENTS_STORAGE_KEY) || '[]');
    const filtered = existing.filter((p) => p.bookingId !== paymentRecord.bookingId);
    localStorage.setItem(PAYMENTS_STORAGE_KEY, JSON.stringify([paymentRecord, ...filtered]));
  } catch (e) {
    // ignore storage parse failure
  }

  // Persist to Supabase
  if (isSupabaseConfigured() && supabase) {
    try {
      const { error: payError } = await supabase.from('payments').insert({
        id: paymentRecord.id,
        booking_id: paymentRecord.bookingId,
        branch_id: paymentRecord.branchId,
        worker_id: paymentRecord.workerId,
        worker_phone: paymentRecord.workerPhone,
        customer_phone: paymentRecord.customerPhone,
        amount: paymentRecord.amount,
        method: paymentRecord.method,
        status: 'paid',
        paid_at: paymentRecord.paidAt,
      });
      if (payError) throw payError;

      await supabase
        .from('bookings')
        .update({
          status: 'paid',
          status_index: 5,
          amount: `₹${numericAmount.toLocaleString('en-IN')}`,
          payment_status: 'paid',
          payment_method: method,
          paid_at: paidAt,
          updated_at: paidAt,
        })
        .eq('id', paymentRecord.bookingId);
    } catch (err) {
      console.warn('Supabase payment record notice:', err.message);
    }
  }

  return paymentRecord;
};

/**
 * Mark a paid booking as "Payment Disputed" by Branch Admin or Super Admin.
 */
export const markBookingPaymentDisputed = async ({ booking, adminPhone }) => {
  const realStaff = checkRealStaffRole(adminPhone);
  if (
    !realStaff.isStaff ||
    realStaff.role !== 'admin' ||
    (realStaff.adminRole !== 'super_admin' && realStaff.branchId !== booking.branchId)
  ) {
    throw new Error('Unauthorized: Only the branch admin or super admin can dispute this payment.');
  }

  const disputedAt = new Date().toISOString();

  if (isSupabaseConfigured() && supabase) {
    try {
      await supabase
        .from('payments')
        .update({
          status: 'disputed',
          disputed_at: disputedAt,
          disputed_by: normalizePhone(adminPhone),
        })
        .eq('booking_id', booking.id);

      await supabase
        .from('bookings')
        .update({
          payment_status: 'disputed',
          updated_at: disputedAt,
        })
        .eq('id', booking.id);
    } catch (err) {
      console.warn('Supabase mark payment disputed notice:', err.message);
    }
  }

  return { bookingId: booking.id, status: 'disputed', disputedAt };
};
