import { supabase, isSupabaseConfigured } from '../lib/supabase';
import { SERVICE_CATEGORIES, INITIAL_SUB_SERVICES } from '../utils/constants';
import { checkRealStaffRole } from './staffLookupService';

const CATEGORIES_STORAGE_KEY = 'chc_categories_catalog';
const SUB_SERVICES_STORAGE_KEY = 'chc_sub_services_catalog';

const ensureSuperAdmin = (phone) => {
  const realStaff = checkRealStaffRole(phone);
  if (!realStaff.isStaff || realStaff.role !== 'admin' || realStaff.adminRole !== 'super_admin') {
    throw new Error('Only Super Admin can change services and pricing.');
  }
};

export const mapDbSubService = (row) => ({
  id: row.id,
  categoryId: row.category_id,
  name: row.name,
  nameTa: row.name_ta || row.name,
  description: row.description,
  descriptionTa: row.description_ta || row.description,
  durationMin: row.duration_min !== null && row.duration_min !== undefined ? Number(row.duration_min) : null,
  priceFrom: row.price_from !== null && row.price_from !== undefined ? Number(row.price_from) : null,
  imageUrl: row.image_url || `/images/services/${row.id.replace(/_/g, '-')}.webp`,
  active: row.active !== false,
  sortOrder: Number(row.sort_order ?? 0),
});

export const fetchCategoriesCatalog = () => {
  try {
    const saved = localStorage.getItem(CATEGORIES_STORAGE_KEY);
    if (saved) {
      const parsed = JSON.parse(saved);
      if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    }
  } catch {
    // ignore
  }
  return SERVICE_CATEGORIES.map((cat, idx) => ({
    ...cat,
    active: cat.active !== false,
    sortOrder: idx + 1,
    durationMin: null,
    priceFrom: null,
  }));
};

export const saveCategoriesCatalog = (categories, adminPhone) => {
  ensureSuperAdmin(adminPhone);
  localStorage.setItem(CATEGORIES_STORAGE_KEY, JSON.stringify(categories));
  return categories;
};

export const fetchSubServicesCatalog = async () => {
  if (isSupabaseConfigured() && supabase) {
    try {
      const { data, error } = await supabase
        .from('sub_services')
        .select('*')
        .order('sort_order', { ascending: true });
      if (!error && Array.isArray(data) && data.length > 0) {
        const mapped = data.map(mapDbSubService);
        localStorage.setItem(SUB_SERVICES_STORAGE_KEY, JSON.stringify(mapped));
        return mapped;
      }
    } catch (err) {
      console.warn('Supabase fetch sub_services notice:', err.message);
    }
  }

  try {
    const saved = localStorage.getItem(SUB_SERVICES_STORAGE_KEY);
    if (saved) {
      const parsed = JSON.parse(saved);
      if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    }
  } catch {
    // ignore
  }
  return INITIAL_SUB_SERVICES;
};

export const saveSubServiceRecord = async (subService, adminPhone) => {
  ensureSuperAdmin(adminPhone);

  const normalized = {
    id: subService.id || `sub_${Date.now()}`,
    categoryId: subService.categoryId,
    name: subService.name.trim(),
    nameTa: (subService.nameTa || subService.name).trim(),
    description: subService.description.trim(),
    descriptionTa: (subService.descriptionTa || subService.description).trim(),
    durationMin:
      subService.durationMin !== '' && subService.durationMin !== null && subService.durationMin !== undefined
        ? Number(subService.durationMin)
        : null,
    priceFrom:
      subService.priceFrom !== '' && subService.priceFrom !== null && subService.priceFrom !== undefined
        ? Number(subService.priceFrom)
        : null,
    imageUrl:
      subService.imageUrl?.trim() ||
      `/images/services/${(subService.id || subService.name).toLowerCase().replace(/[^a-z0-9]+/g, '-')}.webp`,
    active: subService.active !== false,
    sortOrder: Number(subService.sortOrder ?? 99),
  };

  if (isSupabaseConfigured() && supabase) {
    try {
      const { error } = await supabase.from('sub_services').upsert(
        {
          id: normalized.id,
          category_id: normalized.categoryId,
          name: normalized.name,
          name_ta: normalized.nameTa,
          description: normalized.description,
          description_ta: normalized.descriptionTa,
          duration_min: normalized.durationMin,
          price_from: normalized.priceFrom,
          image_url: normalized.imageUrl,
          active: normalized.active,
          sort_order: normalized.sortOrder,
          updated_at: new Date().toISOString(),
        },
        { onConflict: 'id' }
      );
      if (error) throw error;
    } catch (err) {
      console.warn('Supabase upsert sub_service notice:', err.message);
    }
  }

  return normalized;
};

export const persistSubServicesCache = (list) => {
  localStorage.setItem(SUB_SERVICES_STORAGE_KEY, JSON.stringify(list));
  if (isSupabaseConfigured() && supabase) {
    const rows = list.map((s) => ({
      id: s.id,
      category_id: s.categoryId,
      name: s.name,
      name_ta: s.nameTa,
      description: s.description,
      description_ta: s.descriptionTa,
      duration_min: s.durationMin,
      price_from: s.priceFrom,
      image_url: s.imageUrl,
      active: s.active,
      sort_order: s.sortOrder,
      updated_at: new Date().toISOString(),
    }));
    supabase.from('sub_services').upsert(rows, { onConflict: 'id' }).catch(() => {});
  }
};
