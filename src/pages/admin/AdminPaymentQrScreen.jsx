import React, { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useApp } from '../../context/AppContext';
import HeaderBar from '../../components/HeaderBar';
import AdminBottomNav from '../../components/AdminBottomNav';
import RibbonCorner from '../../components/RibbonCorner';
import { QrCode, Upload, Trash2, CheckCircle2, ShieldAlert, Lock } from 'lucide-react';

export default function AdminPaymentQrScreen() {
  const navigate = useNavigate();
  const { adminRole, companyPaymentQr, updateCompanyPaymentQr } = useApp();
  const fileInputRef = useRef(null);

  const [saving, setSaving] = useState(false);
  const [statusMessage, setStatusMessage] = useState('');
  const [error, setError] = useState('');

  // Enforce Super Admin only access inside the view as well
  if (adminRole !== 'super_admin') {
    return (
      <div className="mobile-viewport pb-24 bg-[#F4F6F8] min-h-screen">
        <HeaderBar title="Payment QR Settings" onBack={() => navigate('/admin/bookings')} />
        <div className="p-4">
          <div className="agency-card bg-white border-2 border-red-300 p-5 text-center space-y-3">
            <ShieldAlert size={28} className="text-chc-red mx-auto" />
            <h2 className="text-sm font-extrabold text-gray-900 font-body">
              Super Admin Access Required
            </h2>
            <p className="text-xs text-gray-600">
              Only the Super Admin can upload or replace the company Payment QR.
            </p>
            <button
              type="button"
              onClick={() => navigate('/admin/bookings', { replace: true })}
              className="w-full bg-chc-teal text-white font-body font-semibold text-xs py-3 rounded-xl"
            >
              Back to Branch Bookings
            </button>
          </div>
        </div>
        <AdminBottomNav />
      </div>
    );
  }

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      setError('Please select a valid QR image file (PNG, JPG, WebP).');
      return;
    }

    setError('');
    setSaving(true);
    setStatusMessage('');

    const reader = new FileReader();
    reader.onload = async () => {
      try {
        await updateCompanyPaymentQr(reader.result);
        setStatusMessage('Company Payment QR saved and synced across all branches.');
      } catch (err) {
        setError(err.message || 'Failed to save Payment QR.');
      } finally {
        setSaving(false);
      }
    };
    reader.onerror = () => {
      setSaving(false);
      setError('Could not read the selected image file.');
    };
    reader.readAsDataURL(file);
  };

  const handleClearQr = async () => {
    setError('');
    setSaving(true);
    setStatusMessage('');
    try {
      await updateCompanyPaymentQr(null);
      setStatusMessage('Company Payment QR cleared. Workers will see Cash-only until a new QR is uploaded.');
    } catch (err) {
      setError(err.message || 'Failed to clear Payment QR.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="mobile-viewport pb-24 bg-[#F4F6F8] min-h-screen">
      <HeaderBar title="Payment QR Settings" onBack={() => navigate('/admin/profile')} />

      <div className="p-4 space-y-4">
        {/* Permission Banner */}
        <div className="agency-card bg-[#0A5C64] text-white p-4 relative overflow-hidden">
          <RibbonCorner size={28} position="top-right" />
          <div className="flex items-center gap-2 text-yellow-300 text-xs font-semibold font-body">
            <Lock size={12} />
            <span>Super Admin settings</span>
          </div>
          <h2 className="text-lg font-extrabold font-heading mt-1">
            Company UPI Payment QR
          </h2>
          <p className="text-sm text-teal-100 mt-1 font-normal">
            This QR image is shown after every completed job. Only Super Admin can update it.
          </p>
        </div>

        {/* Current QR Preview Card */}
        <div className="agency-card bg-white border-2 border-[#D1D5DB] p-5 text-center space-y-4">
          {companyPaymentQr ? (
            <>
              <div className="bg-white p-4 rounded-2xl border-2 border-chc-teal inline-block mx-auto shadow-xs">
                <img
                  src={companyPaymentQr}
                  alt="Company UPI Payment QR"
                  className="w-56 h-56 object-contain mx-auto"
                />
              </div>
              <p className="text-xs font-semibold text-green-800 flex items-center justify-center gap-1.5 font-body">
                <CheckCircle2 size={15} />
                <span>Active Fixed QR (Used on all Worker Collect Payment screens)</span>
              </p>
            </>
          ) : (
            <div className="py-8 px-4 border-2 border-dashed border-[#CBD5E1] rounded-xl bg-[#F9FAFB] space-y-2">
              <QrCode size={36} className="text-gray-400 mx-auto" />
              <p className="text-xs font-extrabold text-gray-800 font-body">
                No Company Payment QR Uploaded Yet
              </p>
              <p className="text-xs text-gray-500">
                Upload your official UPI QR code image below. Until uploaded, workers can only record Cash payments.
              </p>
            </div>
          )}

          {statusMessage && (
            <div className="p-3 rounded-xl bg-[#F0FDF4] border border-green-300 text-xs font-semibold text-green-900 font-body">
              {statusMessage}
            </div>
          )}

          {error && (
            <div className="p-3 rounded-xl bg-red-50 border border-red-300 text-xs font-semibold text-chc-red font-body">
              {error}
            </div>
          )}

          {/* Hidden File Input */}
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            onChange={handleFileChange}
            className="hidden"
          />

          <div className="space-y-2.5 pt-1">
            <motion.button
              whileTap={{ scale: 0.97 }}
              type="button"
              disabled={saving}
              onClick={() => fileInputRef.current?.click()}
              className="w-full bg-chc-teal hover:bg-[#0A5C64] text-white font-body font-extrabold text-xs  py-3.5 px-4 rounded-xl shadow-sm flex items-center justify-center gap-2 disabled:opacity-50"
            >
              <Upload size={16} />
              <span>{saving ? 'Saving QR...' : companyPaymentQr ? 'Replace Payment QR Image' : 'Upload Payment QR Image'}</span>
            </motion.button>

            {companyPaymentQr && (
              <button
                type="button"
                disabled={saving}
                onClick={handleClearQr}
                className="w-full bg-white border-2 border-[#E5E7EB] hover:border-red-300 text-chc-red font-body font-semibold text-xs py-2.5 px-4 rounded-xl flex items-center justify-center gap-1.5 transition-colors"
              >
                <Trash2 size={14} />
                <span>Remove QR Image</span>
              </button>
            )}
          </div>
        </div>
      </div>

      <AdminBottomNav />
    </div>
  );
}
