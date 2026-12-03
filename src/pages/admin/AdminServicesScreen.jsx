import React, { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import { useApp } from '../../context/AppContext';
import AdminBottomNav from '../../components/AdminBottomNav';
import {
  ArrowLeft,
  Plus,
  Edit3,
  Eye,
  EyeOff,
  ArrowUp,
  ArrowDown,
  Save,
  X,
  Wrench,
  Upload,
  CheckCircle2,
} from 'lucide-react';

function AdminPhotoThumb({ src, alt }) {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <div className="w-12 h-12 rounded-xl bg-[#F4F6F8] border border-gray-200 flex items-center justify-center text-gray-400 flex-shrink-0">
        <Wrench size={18} strokeWidth={1.75} />
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      onError={() => setFailed(true)}
      className="w-12 h-12 rounded-xl object-cover bg-[#E5E7EB] border border-gray-200 flex-shrink-0"
    />
  );
}

export default function AdminServicesScreen() {
  const navigate = useNavigate();
  const shouldReduceMotion = useReducedMotion();
  const {
    lang,
    categoriesCatalog,
    subServicesCatalog,
    saveCategoryItem,
    reorderCategoryItem,
    saveSubServiceItem,
    toggleSubServiceActive,
    reorderSubServiceItem,
  } = useApp();

  const [activeTab, setActiveTab] = useState('sub_services'); // 'sub_services' | 'categories'
  const [selectedCategoryId, setSelectedCategoryId] = useState('cleaning');
  const [statusMessage, setStatusMessage] = useState('');
  const [saving, setSaving] = useState(false);

  // Sub-service inline form state
  const [editingSubId, setEditingSubId] = useState(null); // null = closed, 'new' = add new, or id
  const [subForm, setSubForm] = useState({
    id: '',
    categoryId: 'cleaning',
    name: '',
    nameTa: '',
    description: '',
    descriptionTa: '',
    imageUrl: '',
    durationMin: '',
    priceFrom: '',
    active: true,
    sortOrder: 99,
  });

  // Category inline form state
  const [editingCatId, setEditingCatId] = useState(null); // null = closed, 'new' = add new, or id
  const [catForm, setCatForm] = useState({
    id: '',
    name: '',
    nameTamil: '',
    desc: '',
    descTamil: '',
    image: '',
    durationMin: '',
    priceFrom: '',
    hasSubServices: false,
    active: true,
    sortOrder: 99,
  });

  const sortedCategories = useMemo(
    () =>
      [...(categoriesCatalog || [])].sort(
        (a, b) => (a.sortOrder ?? 99) - (b.sortOrder ?? 99)
      ),
    [categoriesCatalog]
  );

  const filteredSubServices = useMemo(
    () =>
      [...(subServicesCatalog || [])]
        .filter((s) => s.categoryId === selectedCategoryId)
        .sort((a, b) => (a.sortOrder ?? 99) - (b.sortOrder ?? 99)),
    [subServicesCatalog, selectedCategoryId]
  );

  const flashNotice = (msg) => {
    setStatusMessage(msg);
    setTimeout(() => setStatusMessage(''), 2500);
  };

  const openAddSubService = () => {
    setEditingSubId('new');
    setSubForm({
      id: '',
      categoryId: selectedCategoryId,
      name: '',
      nameTa: '',
      description: '',
      descriptionTa: '',
      imageUrl: '',
      durationMin: '',
      priceFrom: '',
      active: true,
      sortOrder: filteredSubServices.length + 1,
    });
  };

  const openEditSubService = (sub) => {
    setEditingSubId(sub.id);
    setSubForm({
      id: sub.id,
      categoryId: sub.categoryId,
      name: sub.name || '',
      nameTa: sub.nameTa || '',
      description: sub.description || '',
      descriptionTa: sub.descriptionTa || '',
      imageUrl: sub.imageUrl || '',
      durationMin: sub.durationMin ? String(sub.durationMin) : '',
      priceFrom: sub.priceFrom ? String(sub.priceFrom) : '',
      active: sub.active !== false,
      sortOrder: sub.sortOrder ?? 1,
    });
  };

  const handleSubPhotoFile = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setSubForm((prev) => ({ ...prev, imageUrl: reader.result }));
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSaveSubService = async (e) => {
    e.preventDefault();
    if (!subForm.name.trim()) return;
    setSaving(true);

    try {
      const slug =
        editingSubId === 'new'
          ? subForm.name
              .trim()
              .toLowerCase()
              .replace(/[^a-z0-9]+/g, '_')
              .replace(/^_|_$/g, '') || `svc_${Date.now()}`
          : subForm.id;

      await saveSubServiceItem({
        id: slug,
        categoryId: subForm.categoryId,
        name: subForm.name.trim(),
        nameTa: subForm.nameTa.trim() || subForm.name.trim(),
        description: subForm.description.trim(),
        descriptionTa: subForm.descriptionTa.trim() || subForm.description.trim(),
        imageUrl:
          subForm.imageUrl.trim() ||
          `/images/services/${slug.replace(/_/g, '-')}.webp`,
        durationMin: subForm.durationMin ? Number(subForm.durationMin) : null,
        priceFrom: subForm.priceFrom ? Number(subForm.priceFrom) : null,
        active: !!subForm.active,
        sortOrder: Number(subForm.sortOrder) || 1,
      });

      setSelectedCategoryId(subForm.categoryId);
      setEditingSubId(null);
      flashNotice('Sub-service saved');
    } catch (err) {
      flashNotice(err?.message || 'Unable to save sub-service');
    } finally {
      setSaving(false);
    }
  };

  const openAddCategory = () => {
    setEditingCatId('new');
    setCatForm({
      id: '',
      name: '',
      nameTamil: '',
      desc: '',
      descTamil: '',
      image: '',
      durationMin: '',
      priceFrom: '',
      hasSubServices: false,
      active: true,
      sortOrder: sortedCategories.length + 1,
    });
  };

  const openEditCategory = (cat) => {
    setEditingCatId(cat.id);
    setCatForm({
      id: cat.id,
      name: cat.name || '',
      nameTamil: cat.nameTamil || '',
      desc: cat.desc || '',
      descTamil: cat.descTamil || '',
      image: cat.image || '',
      durationMin: cat.durationMin ? String(cat.durationMin) : '',
      priceFrom: cat.priceFrom ? String(cat.priceFrom) : '',
      hasSubServices: !!cat.hasSubServices,
      active: cat.active !== false,
      sortOrder: cat.sortOrder ?? 1,
    });
  };

  const handleCatPhotoFile = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setCatForm((prev) => ({ ...prev, image: reader.result }));
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSaveCategory = (e) => {
    e.preventDefault();
    if (!catForm.name.trim()) return;

    const slug =
      editingCatId === 'new'
        ? catForm.name
            .trim()
            .toLowerCase()
            .replace(/[^a-z0-9]+/g, '_')
            .replace(/^_|_$/g, '') || `cat_${Date.now()}`
        : catForm.id;

    saveCategoryItem({
      id: slug,
      name: catForm.name.trim(),
      nameTamil: catForm.nameTamil.trim() || catForm.name.trim(),
      desc: catForm.desc.trim(),
      descTamil: catForm.descTamil.trim() || catForm.desc.trim(),
      image:
        catForm.image.trim() ||
        `/images/services/${slug.replace(/_/g, '-')}.webp`,
      imageUrl:
        catForm.image.trim() ||
        `/images/services/${slug.replace(/_/g, '-')}.webp`,
      durationMin: catForm.durationMin ? Number(catForm.durationMin) : null,
      priceFrom: catForm.priceFrom ? Number(catForm.priceFrom) : null,
      hasSubServices: !!catForm.hasSubServices,
      active: !!catForm.active,
      sortOrder: Number(catForm.sortOrder) || 1,
    });

    setEditingCatId(null);
    flashNotice('Category saved');
  };

  return (
    <div className="mobile-viewport bg-[#F4F6F8] min-h-screen pb-24">
      {/* Header */}
      <header className="sticky top-0 z-30 bg-[#0A5C64] text-white px-4 py-3.5 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 min-w-0">
          <button
            type="button"
            onClick={() => navigate('/admin/profile')}
            aria-label="Back to admin profile"
            className="w-9 h-9 -ml-1 rounded-xl flex items-center justify-center hover:bg-[#084D54] active:scale-95 transition-transform flex-shrink-0"
          >
            <ArrowLeft size={19} strokeWidth={2.25} />
          </button>
          <div className="min-w-0">
            <h1 className="text-[18px] font-extrabold font-heading leading-tight truncate">
              {lang === 'ta' ? 'சேவைகள் மேலாண்மை' : 'Services'}
            </h1>
            <p className="text-[12px] text-teal-100 font-normal truncate font-body">
              {lang === 'ta'
                ? 'சூப்பர் அட்மின் கட்டுப்பாடு'
                : 'Super admin catalog control'}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={
            activeTab === 'sub_services' ? openAddSubService : openAddCategory
          }
          className="bg-[#F2B01E] text-gray-900 text-[12px] font-extrabold font-body px-3 py-2 rounded-xl inline-flex items-center gap-1.5 flex-shrink-0 active:scale-95 transition-transform"
        >
          <Plus size={14} strokeWidth={2.5} />
          <span>{activeTab === 'sub_services' ? 'Add service' : 'Add category'}</span>
        </button>
      </header>

      {/* Flash Notice */}
      <AnimatePresence>
        {statusMessage && (
          <motion.div
            initial={shouldReduceMotion ? false : { opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={shouldReduceMotion ? undefined : { opacity: 0 }}
            className="mx-4 mt-3 px-3.5 py-2.5 rounded-xl bg-[#EBF5F6] border border-[#0E7C86] text-[#0A5C64] text-[13px] font-semibold flex items-center gap-2 font-body"
          >
            <CheckCircle2 size={16} />
            <span>{statusMessage}</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Section Switcher: Sub-services vs Categories */}
      <div className="px-4 pt-3.5">
        <div className="grid grid-cols-2 gap-2 bg-white p-1 rounded-xl border border-[#E5E7EB]">
          <button
            type="button"
            onClick={() => setActiveTab('sub_services')}
            className={`py-2 rounded-lg text-[13px] font-semibold font-body transition-colors ${
              activeTab === 'sub_services'
                ? 'bg-[#0E7C86] text-white'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            Sub-services ({subServicesCatalog?.length || 0})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('categories')}
            className={`py-2 rounded-lg text-[13px] font-semibold font-body transition-colors ${
              activeTab === 'categories'
                ? 'bg-[#0E7C86] text-white'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            Categories ({sortedCategories.length})
          </button>
        </div>
      </div>

      {/* TAB 1: SUB-SERVICES */}
      {activeTab === 'sub_services' && (
        <div className="p-4 space-y-3.5">
          {/* Category Filter Chips */}
          <div className="flex items-center gap-2 overflow-x-auto pb-1">
            {sortedCategories.map((cat) => {
              const selected = cat.id === selectedCategoryId;
              const count = (subServicesCatalog || []).filter(
                (s) => s.categoryId === cat.id
              ).length;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => {
                    setSelectedCategoryId(cat.id);
                    setEditingSubId(null);
                  }}
                  className={`px-3.5 py-2 rounded-xl text-[12px] font-semibold whitespace-nowrap border transition-colors font-body ${
                    selected
                      ? 'bg-[#0A5C64] text-white border-[#0A5C64]'
                      : 'bg-white text-gray-700 border-[#E5E7EB] hover:border-[#0E7C86]'
                  }`}
                >
                  {cat.name} ({count})
                </button>
              );
            })}
          </div>

          {/* Inline Add / Edit Sub-Service Form */}
          <AnimatePresence>
            {editingSubId && (
              <motion.form
                initial={shouldReduceMotion ? false : { opacity: 0, y: -8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={shouldReduceMotion ? undefined : { opacity: 0, y: -8 }}
                onSubmit={handleSaveSubService}
                className="bg-white rounded-[22px] border border-[#0E7C86] p-4 space-y-3 shadow-soft"
              >
                <div className="flex items-center justify-between">
                  <h2 className="text-[16px] font-extrabold text-[#0A5C64] font-heading">
                    {editingSubId === 'new' ? 'New sub-service' : 'Edit sub-service'}
                  </h2>
                  <button
                    type="button"
                    onClick={() => setEditingSubId(null)}
                    className="w-8 h-8 rounded-lg bg-[#F4F6F8] flex items-center justify-center text-gray-600"
                  >
                    <X size={16} />
                  </button>
                </div>

                <div>
                  <label className="text-[12px] font-semibold text-gray-700 block mb-1 font-body">
                    Category
                  </label>
                  <select
                    value={subForm.categoryId}
                    onChange={(e) =>
                      setSubForm((p) => ({ ...p, categoryId: e.target.value }))
                    }
                    className="w-full px-3 py-2 bg-[#F4F6F8] border border-gray-200 rounded-xl text-[14px] text-gray-900 font-body"
                  >
                    {sortedCategories.map((cat) => (
                      <option key={cat.id} value={cat.id}>
                        {cat.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <div>
                    <label className="text-[12px] font-semibold text-gray-700 block mb-1 font-body">
                      Name (English)
                    </label>
                    <input
                      type="text"
                      required
                      value={subForm.name}
                      onChange={(e) =>
                        setSubForm((p) => ({ ...p, name: e.target.value }))
                      }
                      placeholder="e.g. Fan cleaning"
                      className="w-full px-3 py-2 bg-[#F4F6F8] border border-gray-200 rounded-xl text-[14px] text-gray-900 font-body"
                    />
                  </div>
                  <div>
                    <label className="text-[12px] font-semibold text-gray-700 block mb-1 font-body">
                      Name (Tamil)
                    </label>
                    <input
                      type="text"
                      value={subForm.nameTa}
                      onChange={(e) =>
                        setSubForm((p) => ({ ...p, nameTa: e.target.value }))
                      }
                      placeholder="மின்விசிறி சுத்தம்"
                      className="w-full px-3 py-2 bg-[#F4F6F8] border border-gray-200 rounded-xl text-[14px] text-gray-900 font-body"
                    />
                  </div>
                </div>

                <div>
                  <label className="text-[12px] font-semibold text-gray-700 block mb-1 font-body">
                    Description (English)
                  </label>
                  <textarea
                    rows={2}
                    value={subForm.description}
                    onChange={(e) =>
                      setSubForm((p) => ({ ...p, description: e.target.value }))
                    }
                    placeholder="Short one-sentence description"
                    className="w-full px-3 py-2 bg-[#F4F6F8] border border-gray-200 rounded-xl text-[14px] text-gray-900 font-body"
                  />
                </div>

                <div>
                  <label className="text-[12px] font-semibold text-gray-700 block mb-1 font-body">
                    Description (Tamil)
                  </label>
                  <textarea
                    rows={2}
                    value={subForm.descriptionTa}
                    onChange={(e) =>
                      setSubForm((p) => ({ ...p, descriptionTa: e.target.value }))
                    }
                    placeholder="தமிழில் சுருக்கமான விளக்கம்"
                    className="w-full px-3 py-2 bg-[#F4F6F8] border border-gray-200 rounded-xl text-[14px] text-gray-900 font-body"
                  />
                </div>

                <div className="grid grid-cols-2 gap-2.5">
                  <div>
                    <label className="text-[12px] font-semibold text-gray-700 block mb-1 font-body">
                      Time in minutes (optional)
                    </label>
                    <input
                      type="number"
                      min="0"
                      value={subForm.durationMin}
                      onChange={(e) =>
                        setSubForm((p) => ({ ...p, durationMin: e.target.value }))
                      }
                      placeholder="e.g. 30"
                      className="w-full px-3 py-2 bg-[#F4F6F8] border border-gray-200 rounded-xl text-[14px] text-gray-900 tabular-nums font-body"
                    />
                  </div>
                  <div>
                    <label className="text-[12px] font-semibold text-gray-700 block mb-1 font-body">
                      Starting price ₹ (optional)
                    </label>
                    <input
                      type="number"
                      min="0"
                      value={subForm.priceFrom}
                      onChange={(e) =>
                        setSubForm((p) => ({ ...p, priceFrom: e.target.value }))
                      }
                      placeholder="Leave blank for Price on call"
                      className="w-full px-3 py-2 bg-[#F4F6F8] border border-gray-200 rounded-xl text-[14px] text-gray-900 tabular-nums font-body"
                    />
                  </div>
                </div>

                <div>
                  <label className="text-[12px] font-semibold text-gray-700 block mb-1 font-body">
                    Photo path or upload
                  </label>
                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      value={subForm.imageUrl}
                      onChange={(e) =>
                        setSubForm((p) => ({ ...p, imageUrl: e.target.value }))
                      }
                      placeholder="/images/services/bathroom.webp"
                      className="flex-1 px-3 py-2 bg-[#F4F6F8] border border-gray-200 rounded-xl text-[13px] text-gray-900 font-body"
                    />
                    <label className="px-3 py-2 bg-[#EBF5F6] text-[#0A5C64] border border-teal-200 rounded-xl text-[12px] font-semibold cursor-pointer inline-flex items-center gap-1 flex-shrink-0 font-body">
                      <Upload size={14} />
                      <span>Photo</span>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleSubPhotoFile}
                        className="hidden"
                      />
                    </label>
                  </div>
                </div>

                <label className="flex items-center gap-2.5 pt-1 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={subForm.active}
                    onChange={(e) =>
                      setSubForm((p) => ({ ...p, active: e.target.checked }))
                    }
                    className="w-4 h-4 accent-[#0E7C86]"
                  />
                  <span className="text-[13px] font-semibold text-gray-800 font-body">
                    Active (visible to customers)
                  </span>
                </label>

                <div className="flex gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => setEditingSubId(null)}
                    className="flex-1 py-2.5 rounded-xl border border-gray-200 bg-white text-gray-700 text-[13px] font-semibold font-body"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={saving}
                    className="flex-1 py-2.5 rounded-xl bg-[#0E7C86] hover:bg-[#0A5C64] text-white text-[13px] font-extrabold inline-flex items-center justify-center gap-1.5 font-body"
                  >
                    <Save size={15} />
                    <span>{saving ? 'Saving...' : 'Save service'}</span>
                  </button>
                </div>
              </motion.form>
            )}
          </AnimatePresence>

          {/* List of Sub-Services in Selected Category */}
          {filteredSubServices.length === 0 ? (
            <div className="bg-white rounded-[22px] border border-[#E5E7EB] p-6 text-center space-y-2">
              <p className="text-[14px] font-semibold text-gray-800 font-body">
                No sub-services listed under this category.
              </p>
              <p className="text-[12px] text-gray-500 font-body">
                Categories with no sub-services appear as a single service card for customers, or tap Add service above.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {filteredSubServices.map((sub, idx) => (
                <div
                  key={sub.id}
                  className={`bg-white rounded-[22px] border p-3.5 flex items-start justify-between gap-3 ${
                    sub.active !== false
                      ? 'border-[#E5E7EB]'
                      : 'border-dashed border-gray-300 opacity-75'
                  }`}
                >
                  <div className="flex items-start gap-3 min-w-0 flex-1">
                    <AdminPhotoThumb src={sub.imageUrl} alt={sub.name} />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <h3 className="text-[15px] font-extrabold text-[#0A5C64] font-heading truncate">
                          {sub.name}
                        </h3>
                        <span
                          className={`text-[12px] font-semibold px-2 py-0.5 rounded-md font-body ${
                            sub.active !== false
                              ? 'bg-[#EBF5F6] text-[#0A5C64]'
                              : 'bg-gray-100 text-gray-600'
                          }`}
                        >
                          {sub.active !== false ? 'Active' : 'Hidden'}
                        </span>
                      </div>
                      <p className="text-[12px] text-gray-600 font-body truncate">
                        {sub.nameTa}
                      </p>
                      <p className="text-[12px] text-gray-500 tabular-nums mt-1 font-body">
                        {sub.durationMin ? `${sub.durationMin} min • ` : ''}
                        {sub.priceFrom ? `From ₹${sub.priceFrom}` : 'Price on call'}
                      </p>
                    </div>
                  </div>

                  {/* Action Controls: Reorder, Hide/Show, Edit */}
                  <div className="flex flex-col gap-1.5 flex-shrink-0">
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        disabled={idx === 0}
                        onClick={() =>
                          reorderSubServiceItem(sub.categoryId, sub.id, 'up')
                        }
                        aria-label="Move up"
                        className="w-8 h-8 rounded-lg border border-gray-200 flex items-center justify-center text-gray-600 disabled:opacity-30 hover:bg-[#F4F6F8]"
                      >
                        <ArrowUp size={14} />
                      </button>
                      <button
                        type="button"
                        disabled={idx === filteredSubServices.length - 1}
                        onClick={() =>
                          reorderSubServiceItem(sub.categoryId, sub.id, 'down')
                        }
                        aria-label="Move down"
                        className="w-8 h-8 rounded-lg border border-gray-200 flex items-center justify-center text-gray-600 disabled:opacity-30 hover:bg-[#F4F6F8]"
                      >
                        <ArrowDown size={14} />
                      </button>
                    </div>
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => toggleSubServiceActive(sub.id)}
                        aria-label={sub.active !== false ? 'Hide service' : 'Show service'}
                        className="w-8 h-8 rounded-lg border border-gray-200 flex items-center justify-center text-[#0A5C64] hover:bg-[#EBF5F6]"
                      >
                        {sub.active !== false ? <Eye size={14} /> : <EyeOff size={14} />}
                      </button>
                      <button
                        type="button"
                        onClick={() => openEditSubService(sub)}
                        aria-label="Edit service"
                        className="w-8 h-8 rounded-lg border border-teal-200 bg-[#EBF5F6] flex items-center justify-center text-[#0A5C64] hover:bg-teal-100"
                      >
                        <Edit3 size={14} />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* TAB 2: CATEGORIES */}
      {activeTab === 'categories' && (
        <div className="p-4 space-y-3.5">
          {/* Inline Add / Edit Category Form */}
          <AnimatePresence>
            {editingCatId && (
              <motion.form
                initial={shouldReduceMotion ? false : { opacity: 0, y: -8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={shouldReduceMotion ? undefined : { opacity: 0, y: -8 }}
                onSubmit={handleSaveCategory}
                className="bg-white rounded-[22px] border border-[#0E7C86] p-4 space-y-3 shadow-soft"
              >
                <div className="flex items-center justify-between">
                  <h2 className="text-[16px] font-extrabold text-[#0A5C64] font-heading">
                    {editingCatId === 'new' ? 'New category' : 'Edit category'}
                  </h2>
                  <button
                    type="button"
                    onClick={() => setEditingCatId(null)}
                    className="w-8 h-8 rounded-lg bg-[#F4F6F8] flex items-center justify-center text-gray-600"
                  >
                    <X size={16} />
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <div>
                    <label className="text-[12px] font-semibold text-gray-700 block mb-1 font-body">
                      Category name (English)
                    </label>
                    <input
                      type="text"
                      required
                      value={catForm.name}
                      onChange={(e) =>
                        setCatForm((p) => ({ ...p, name: e.target.value }))
                      }
                      className="w-full px-3 py-2 bg-[#F4F6F8] border border-gray-200 rounded-xl text-[14px] text-gray-900 font-body"
                    />
                  </div>
                  <div>
                    <label className="text-[12px] font-semibold text-gray-700 block mb-1 font-body">
                      Category name (Tamil)
                    </label>
                    <input
                      type="text"
                      value={catForm.nameTamil}
                      onChange={(e) =>
                        setCatForm((p) => ({ ...p, nameTamil: e.target.value }))
                      }
                      className="w-full px-3 py-2 bg-[#F4F6F8] border border-gray-200 rounded-xl text-[14px] text-gray-900 font-body"
                    />
                  </div>
                </div>

                <div>
                  <label className="text-[12px] font-semibold text-gray-700 block mb-1 font-body">
                    Description (English)
                  </label>
                  <input
                    type="text"
                    value={catForm.desc}
                    onChange={(e) =>
                      setCatForm((p) => ({ ...p, desc: e.target.value }))
                    }
                    className="w-full px-3 py-2 bg-[#F4F6F8] border border-gray-200 rounded-xl text-[14px] text-gray-900 font-body"
                  />
                </div>

                <div>
                  <label className="text-[12px] font-semibold text-gray-700 block mb-1 font-body">
                    Description (Tamil)
                  </label>
                  <input
                    type="text"
                    value={catForm.descTamil}
                    onChange={(e) =>
                      setCatForm((p) => ({ ...p, descTamil: e.target.value }))
                    }
                    className="w-full px-3 py-2 bg-[#F4F6F8] border border-gray-200 rounded-xl text-[14px] text-gray-900 font-body"
                  />
                </div>

                <div className="grid grid-cols-2 gap-2.5">
                  <div>
                    <label className="text-[12px] font-semibold text-gray-700 block mb-1 font-body">
                      Time in minutes (optional)
                    </label>
                    <input
                      type="number"
                      min="0"
                      value={catForm.durationMin}
                      onChange={(e) =>
                        setCatForm((p) => ({ ...p, durationMin: e.target.value }))
                      }
                      placeholder="e.g. 45"
                      className="w-full px-3 py-2 bg-[#F4F6F8] border border-gray-200 rounded-xl text-[14px] text-gray-900 tabular-nums font-body"
                    />
                  </div>
                  <div>
                    <label className="text-[12px] font-semibold text-gray-700 block mb-1 font-body">
                      Starting price ₹ (optional)
                    </label>
                    <input
                      type="number"
                      min="0"
                      value={catForm.priceFrom}
                      onChange={(e) =>
                        setCatForm((p) => ({ ...p, priceFrom: e.target.value }))
                      }
                      placeholder="Blank for Price on call"
                      className="w-full px-3 py-2 bg-[#F4F6F8] border border-gray-200 rounded-xl text-[14px] text-gray-900 tabular-nums font-body"
                    />
                  </div>
                </div>

                <div>
                  <label className="text-[12px] font-semibold text-gray-700 block mb-1 font-body">
                    Photo path or upload
                  </label>
                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      value={catForm.image}
                      onChange={(e) =>
                        setCatForm((p) => ({ ...p, image: e.target.value }))
                      }
                      placeholder="/images/services/carpenter.webp"
                      className="flex-1 px-3 py-2 bg-[#F4F6F8] border border-gray-200 rounded-xl text-[13px] text-gray-900 font-body"
                    />
                    <label className="px-3 py-2 bg-[#EBF5F6] text-[#0A5C64] border border-teal-200 rounded-xl text-[12px] font-semibold cursor-pointer inline-flex items-center gap-1 flex-shrink-0 font-body">
                      <Upload size={14} />
                      <span>Photo</span>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleCatPhotoFile}
                        className="hidden"
                      />
                    </label>
                  </div>
                </div>

                <label className="flex items-center gap-2.5 pt-1 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={catForm.active}
                    onChange={(e) =>
                      setCatForm((p) => ({ ...p, active: e.target.checked }))
                    }
                    className="w-4 h-4 accent-[#0E7C86]"
                  />
                  <span className="text-[13px] font-semibold text-gray-800 font-body">
                    Active (visible on Home)
                  </span>
                </label>

                <div className="flex gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => setEditingCatId(null)}
                    className="flex-1 py-2.5 rounded-xl border border-gray-200 bg-white text-gray-700 text-[13px] font-semibold font-body"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="flex-1 py-2.5 rounded-xl bg-[#0E7C86] hover:bg-[#0A5C64] text-white text-[13px] font-extrabold inline-flex items-center justify-center gap-1.5 font-body"
                  >
                    <Save size={15} />
                    <span>Save category</span>
                  </button>
                </div>
              </motion.form>
            )}
          </AnimatePresence>

          {/* Categories List */}
          <div className="space-y-3">
            {sortedCategories.map((cat, idx) => (
              <div
                key={cat.id}
                className={`bg-white rounded-[22px] border p-3.5 flex items-start justify-between gap-3 ${
                  cat.active !== false
                    ? 'border-[#E5E7EB]'
                    : 'border-dashed border-gray-300 opacity-75'
                }`}
              >
                <div className="flex items-start gap-3 min-w-0 flex-1">
                  <AdminPhotoThumb src={cat.image} alt={cat.name} />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <h3 className="text-[15px] font-extrabold text-[#0A5C64] font-heading truncate">
                        {cat.name}
                      </h3>
                      <span
                        className={`text-[12px] font-semibold px-2 py-0.5 rounded-md font-body ${
                          cat.active !== false
                            ? 'bg-[#EBF5F6] text-[#0A5C64]'
                            : 'bg-gray-100 text-gray-600'
                        }`}
                      >
                        {cat.active !== false ? 'Active' : 'Hidden'}
                      </span>
                    </div>
                    <p className="text-[12px] text-gray-600 font-body truncate">
                      {cat.nameTamil}
                    </p>
                    <p className="text-[12px] text-gray-500 mt-1 line-clamp-1 font-body">
                      {cat.desc}
                    </p>
                  </div>
                </div>

                <div className="flex flex-col gap-1.5 flex-shrink-0">
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      disabled={idx === 0}
                      onClick={() => reorderCategoryItem(cat.id, 'up')}
                      aria-label="Move category up"
                      className="w-8 h-8 rounded-lg border border-gray-200 flex items-center justify-center text-gray-600 disabled:opacity-30 hover:bg-[#F4F6F8]"
                    >
                      <ArrowUp size={14} />
                    </button>
                    <button
                      type="button"
                      disabled={idx === sortedCategories.length - 1}
                      onClick={() => reorderCategoryItem(cat.id, 'down')}
                      aria-label="Move category down"
                      className="w-8 h-8 rounded-lg border border-gray-200 flex items-center justify-center text-gray-600 disabled:opacity-30 hover:bg-[#F4F6F8]"
                    >
                      <ArrowDown size={14} />
                    </button>
                  </div>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() =>
                        saveCategoryItem({ ...cat, active: cat.active === false })
                      }
                      aria-label={cat.active !== false ? 'Hide category' : 'Show category'}
                      className="w-8 h-8 rounded-lg border border-gray-200 flex items-center justify-center text-[#0A5C64] hover:bg-[#EBF5F6]"
                    >
                      {cat.active !== false ? <Eye size={14} /> : <EyeOff size={14} />}
                    </button>
                    <button
                      type="button"
                      onClick={() => openEditCategory(cat)}
                      aria-label="Edit category"
                      className="w-8 h-8 rounded-lg border border-teal-200 bg-[#EBF5F6] flex items-center justify-center text-[#0A5C64] hover:bg-teal-100"
                    >
                      <Edit3 size={14} />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      <AdminBottomNav />
    </div>
  );
}
