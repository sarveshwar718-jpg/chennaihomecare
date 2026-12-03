import { supabase, isSupabaseConfigured } from '../lib/supabase';
import { INITIAL_BOOKINGS, INITIAL_BRANCH_WORKERS } from '../utils/constants';

/**
 * Normalize single-service bookings into an items array so old and cart bookings behave uniformly.
 */
export const normalizeBookingItems = (booking) => {
  if (Array.isArray(booking.items) && booking.items.length > 0) {
    return booking.items;
  }

  const subText =
    Array.isArray(booking.subServices) && booking.subServices.length > 0
      ? booking.subServices.join(', ')
      : '';

  return [
    {
      id: `ITEM-${booking.id}-1`,
      bookingId: booking.id,
      serviceId: booking.category || 'cleaning',
      subServiceId: null,
      serviceName: booking.serviceName || 'Home Service',
      subService: subText,
      quantity: 1,
      note: booking.notes || '',
      splitJobId: null,
    },
  ];
};

/**
 * Converts Supabase DB snake_case record to App camelCase format.
 */
export const mapDbBookingToApp = (dbItem, dbBookingItems = []) => {
  const mappedItems =
    dbBookingItems.length > 0
      ? dbBookingItems.map((it) => ({
          id: it.id,
          bookingId: it.booking_id,
          serviceId: it.service_id,
          subServiceId: it.sub_service_id || null,
          serviceName: it.service_name || it.service_id,
          subService: it.sub_service || '',
          quantity: it.quantity || 1,
          note: it.note || '',
          splitJobId: it.split_job_id || null,
          workerId: it.worker_id || null,
          workerPhone: it.worker_phone || null,
          jobStatus: it.job_status || 'new',
        }))
      : null;

  const base = {
    id: dbItem.id,
    category: dbItem.category,
    serviceName: dbItem.service_name,
    subServices: dbItem.sub_services || [],
    customerName: dbItem.customer_name,
    customerPhone: dbItem.customer_phone,
    address: dbItem.address,
    gpsPin: dbItem.gps_pin,
    gpsLat: dbItem.gps_lat,
    gpsLng: dbItem.gps_lng,
    date: dbItem.date,
    timeSlot: dbItem.time_slot,
    status: dbItem.status,
    statusIndex: dbItem.status_index ?? 0,
    branch: dbItem.branch_name || 'Poonamallee',
    branchId: dbItem.branch_id || 'poonamallee',
    branchName: dbItem.branch_name || 'Poonamallee',
    worker: dbItem.worker_id
      ? {
          id: dbItem.worker_id,
          name: dbItem.worker_name,
          phone: dbItem.worker_phone,
          trade: dbItem.worker_trade,
        }
      : null,
    handledBy: dbItem.handled_by || null,
    notes: dbItem.notes || '',
    amount: dbItem.amount || 'Confirmed on Call',
    paymentStatus: dbItem.payment_status || (dbItem.status === 'paid' ? 'paid' : 'pending'),
    paymentMethod: dbItem.payment_method || null,
    paidAt: dbItem.paid_at || null,
    paymentDisputed: dbItem.payment_status === 'disputed',
    beforePhoto: dbItem.before_photo,
    afterPhoto: dbItem.after_photo,
    rating: dbItem.rating,
    review: dbItem.review,
    isSplit: !!dbItem.is_split,
    splitJobs: Array.isArray(dbItem.split_jobs) ? dbItem.split_jobs : [],
    items: mappedItems,
  };

  base.items = normalizeBookingItems(base);
  return base;
};

/**
 * Converts App camelCase booking into Supabase DB snake_case columns.
 */
export const mapAppBookingToDb = (appItem) => {
  return {
    id: appItem.id,
    category: appItem.category || 'cleaning',
    service_name: appItem.serviceName,
    sub_services: appItem.subServices || [],
    customer_name: appItem.customerName || 'Customer',
    customer_phone: appItem.customerPhone || '9840123456',
    address: appItem.address,
    gps_pin: appItem.gpsPin || null,
    gps_lat: appItem.gpsLat || null,
    gps_lng: appItem.gpsLng || null,
    date: appItem.date,
    time_slot: appItem.timeSlot,
    status: appItem.status || 'new',
    status_index: appItem.statusIndex || 0,
    branch_id: appItem.branchId || 'poonamallee',
    branch_name: appItem.branchName || 'Poonamallee',
    worker_id: appItem.worker?.id || null,
    worker_name: appItem.worker?.name || null,
    worker_phone: appItem.worker?.phone || null,
    worker_trade: appItem.worker?.trade || null,
    handled_by: appItem.handledBy || null,
    notes: appItem.notes || '',
    amount: appItem.amount || 'Confirmed on Call',
    payment_status: appItem.paymentStatus || (appItem.status === 'paid' ? 'paid' : 'pending'),
    payment_method: appItem.paymentMethod || null,
    paid_at: appItem.paidAt || null,
    before_photo: appItem.beforePhoto || null,
    after_photo: appItem.afterPhoto || null,
    rating: appItem.rating || null,
    review: appItem.review || null,
    is_split: !!appItem.isSplit,
    split_jobs: appItem.splitJobs || [],
  };
};

/**
 * Fetch all bookings (including booking_items) from Supabase with automatic local fallback.
 */
export const fetchAllBookings = async () => {
  if (!isSupabaseConfigured() || !supabase) {
    const saved = localStorage.getItem('chc_bookings');
    if (saved) {
      try {
        return JSON.parse(saved).map((b) => ({ ...b, items: normalizeBookingItems(b) }));
      } catch (e) {
        // fallback
      }
    }
    return INITIAL_BOOKINGS.map((b) => ({ ...b, items: normalizeBookingItems(b) }));
  }

  try {
    const { data, error } = await supabase
      .from('bookings')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) throw error;

    let itemsByBooking = {};
    try {
      const { data: itemsData } = await supabase.from('booking_items').select('*');
      if (Array.isArray(itemsData)) {
        itemsData.forEach((it) => {
          if (!itemsByBooking[it.booking_id]) itemsByBooking[it.booking_id] = [];
          itemsByBooking[it.booking_id].push(it);
        });
      }
    } catch (itemErr) {
      console.warn('booking_items fetch notice:', itemErr.message);
    }

    if (data && data.length > 0) {
      const mapped = data.map((row) => mapDbBookingToApp(row, itemsByBooking[row.id] || []));
      localStorage.setItem('chc_bookings', JSON.stringify(mapped));
      return mapped;
    }
    return INITIAL_BOOKINGS.map((b) => ({ ...b, items: normalizeBookingItems(b) }));
  } catch (err) {
    console.warn('Supabase fetch bookings error, using local fallback:', err.message);
    const saved = localStorage.getItem('chc_bookings');
    return saved
      ? JSON.parse(saved).map((b) => ({ ...b, items: normalizeBookingItems(b) }))
      : INITIAL_BOOKINGS.map((b) => ({ ...b, items: normalizeBookingItems(b) }));
  }
};

/**
 * Save new booking + booking_items to Supabase and local cache.
 */
export const saveNewBookingToDb = async (bookingData) => {
  const normalized = { ...bookingData, items: normalizeBookingItems(bookingData) };

  // Always update local cache
  const localList = JSON.parse(localStorage.getItem('chc_bookings') || '[]');
  const updatedLocal = [normalized, ...localList.filter((b) => b.id !== normalized.id)];
  localStorage.setItem('chc_bookings', JSON.stringify(updatedLocal));

  if (!isSupabaseConfigured() || !supabase) {
    return { success: true, mode: 'local', data: normalized };
  }

  try {
    const dbPayload = mapAppBookingToDb(normalized);
    const { data, error } = await supabase
      .from('bookings')
      .upsert(dbPayload, { onConflict: 'id' })
      .select()
      .single();

    if (error) throw error;

    // Insert items into booking_items table
    if (normalized.items.length > 0) {
      const itemRows = normalized.items.map((it) => ({
        id: it.id,
        booking_id: normalized.id,
        service_id: it.serviceId,
        sub_service_id: it.subServiceId || null,
        service_name: it.serviceName,
        sub_service: it.subService || null,
        quantity: it.quantity || 1,
        note: it.note || null,
        split_job_id: it.splitJobId || null,
        worker_id: it.workerId || null,
        worker_phone: it.workerPhone || null,
        job_status: it.jobStatus || 'new',
      }));
      await supabase.from('booking_items').upsert(itemRows, { onConflict: 'id' });
    }

    return { success: true, mode: 'supabase', data: mapDbBookingToApp(data, normalized.items) };
  } catch (err) {
    console.error('Supabase save booking error:', err.message);
    return { success: false, mode: 'fallback', data: normalized, error: err.message };
  }
};

/**
 * Update booking status, split jobs, or worker assignment in Supabase.
 */
export const updateBookingInDb = async (bookingId, updates) => {
  if (!isSupabaseConfigured() || !supabase) {
    return { success: true, mode: 'local' };
  }

  try {
    const dbUpdates = {};
    if (updates.status !== undefined) dbUpdates.status = updates.status;
    if (updates.statusIndex !== undefined) dbUpdates.status_index = updates.statusIndex;
    if (updates.handledBy !== undefined) dbUpdates.handled_by = updates.handledBy;
    if (updates.worker !== undefined) {
      dbUpdates.worker_id = updates.worker?.id || null;
      dbUpdates.worker_name = updates.worker?.name || null;
      dbUpdates.worker_phone = updates.worker?.phone || null;
      dbUpdates.worker_trade = updates.worker?.trade || null;
    }
    if (updates.branchId !== undefined) dbUpdates.branch_id = updates.branchId;
    if (updates.branchName !== undefined) dbUpdates.branch_name = updates.branchName;
    if (updates.amount !== undefined) dbUpdates.amount = updates.amount;
    if (updates.paymentStatus !== undefined) dbUpdates.payment_status = updates.paymentStatus;
    if (updates.paymentMethod !== undefined) dbUpdates.payment_method = updates.paymentMethod;
    if (updates.paidAt !== undefined) dbUpdates.paid_at = updates.paidAt;
    if (updates.beforePhoto !== undefined) dbUpdates.before_photo = updates.beforePhoto;
    if (updates.afterPhoto !== undefined) dbUpdates.after_photo = updates.afterPhoto;
    if (updates.rating !== undefined) dbUpdates.rating = updates.rating;
    if (updates.review !== undefined) dbUpdates.review = updates.review;
    if (updates.isSplit !== undefined) dbUpdates.is_split = updates.isSplit;
    if (updates.splitJobs !== undefined) dbUpdates.split_jobs = updates.splitJobs;
    dbUpdates.updated_at = new Date().toISOString();

    const { error } = await supabase
      .from('bookings')
      .update(dbUpdates)
      .eq('id', bookingId);

    if (error) throw error;

    // Sync booking_items split assignment if provided
    if (Array.isArray(updates.items)) {
      const itemRows = updates.items.map((it) => ({
        id: it.id,
        booking_id: bookingId,
        service_id: it.serviceId,
        sub_service_id: it.subServiceId || null,
        service_name: it.serviceName,
        sub_service: it.subService || null,
        quantity: it.quantity || 1,
        note: it.note || null,
        split_job_id: it.splitJobId || null,
        worker_id: it.workerId || null,
        worker_phone: it.workerPhone || null,
        job_status: it.jobStatus || 'new',
      }));
      await supabase.from('booking_items').upsert(itemRows, { onConflict: 'id' });
    }

    return { success: true, mode: 'supabase' };
  } catch (err) {
    console.warn('Supabase update booking warning:', err.message);
    return { success: false, error: err.message };
  }
};

/**
 * Fetch registered technicians from Supabase.
 */
export const fetchRegisteredWorkers = async () => {
  if (!isSupabaseConfigured() || !supabase) {
    const saved = localStorage.getItem('chc_workers');
    return saved ? JSON.parse(saved) : INITIAL_BRANCH_WORKERS;
  }

  try {
    const { data, error } = await supabase
      .from('workers')
      .select('*')
      .eq('active', true)
      .order('name');

    if (error) throw error;
    if (data && data.length > 0) {
      const mapped = data.map((w) => ({
        id: w.id,
        name: w.name,
        phone: w.phone,
        trade: w.trade,
        branchId: w.branch_id,
        activeJobsCount: w.active_jobs_count || 0,
        rating: w.rating || 4.9,
      }));
      localStorage.setItem('chc_workers', JSON.stringify(mapped));
      return mapped;
    }
    return INITIAL_BRANCH_WORKERS;
  } catch (err) {
    console.warn('Supabase fetch workers error, using local fallback:', err.message);
    const saved = localStorage.getItem('chc_workers');
    return saved ? JSON.parse(saved) : INITIAL_BRANCH_WORKERS;
  }
};
