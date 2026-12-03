import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useApp } from '../../context/AppContext';
import HeaderBar from '../../components/HeaderBar';
import WorkerBottomNav from '../../components/WorkerBottomNav';
import RibbonCorner from '../../components/RibbonCorner';
import EmptyState from '../../components/EmptyState';
import PullToRefresh from '../../components/PullToRefresh';
import { getGoogleMapsDirectionsUrl } from '../../services/gpsService';
import {
  Phone, Calendar, MapPin, CheckCircle, Play, IndianRupee,
  Camera, X, Navigation, FileText, Loader2, Upload,
} from 'lucide-react';

export default function WorkerJobsScreen() {
  const navigate = useNavigate();
  const { lang, t, workerJobs, acceptWorkerJob, startWorkerJob, completeWorkerJob } = useApp();

  // In-page completion expansion state (before & after photos required)
  const [activeJobForCompletion, setActiveJobForCompletion] = useState(null);
  const [beforePhoto, setBeforePhoto] = useState('');
  const [afterPhoto, setAfterPhoto] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [photoError, setPhotoError] = useState('');

  const handleOpenCompletionInline = (job) => {
    setActiveJobForCompletion(job);
    setBeforePhoto(job.beforePhoto || '');
    setAfterPhoto(job.afterPhoto || '');
    setPhotoError('');
  };

  const handlePhotoFileSelect = (setter, label, e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setter(`${label}: ${file.name} (${new Date().toLocaleTimeString()})`);
    setPhotoError('');
  };

  const handleCompleteSubmission = async () => {
    if (!beforePhoto.trim() || !afterPhoto.trim()) {
      setPhotoError(
        lang === 'ta'
          ? 'வேலைக்கு முன் மற்றும் பின் புகைப்படங்களை இணைக்கவும்'
          : 'Please attach or capture both Before and After photos to continue.'
      );
      return;
    }

    setSubmitting(true);
    try {
      const targetRef = activeJobForCompletion.id;
      await completeWorkerJob(activeJobForCompletion.id, beforePhoto, afterPhoto);
      setSubmitting(false);
      setActiveJobForCompletion(null);
      navigate(`/worker/collect-payment/${targetRef}`);
    } catch (err) {
      setSubmitting(false);
      setPhotoError(err.message || 'Unable to complete job.');
    }
  };

  return (
    <motion.div
      initial={{ scale: 1.03, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      transition={{ duration: 0.22, ease: 'easeOut' }}
      className="mobile-viewport pb-24 bg-[#F4F6F8]"
    >
      <HeaderBar title={t('assignedJobsTitle')} />

      <PullToRefresh onRefresh={async () => {}}>
        <div className="p-4 space-y-4">
        {/* Worker badge notification bar */}
        <div className="agency-card bg-white border-2 border-[#D1D5DB] p-3.5 flex items-center justify-between">
          <div>
            <span className="text-xs font-semibold text-gray-400  block font-body">
              Technician Live Dispatch
            </span>
            <p className="text-xs font-extrabold text-gray-900 font-body">
              {workerJobs.length} {lang === 'ta' ? 'செயலில் உள்ள பணிகள்' : 'Active Assigned Jobs'}
            </p>
          </div>
          <span className="text-xs font-semibold px-2.5 py-1 rounded-md border-2 border-teal-200 bg-[#E8F5F5] text-chc-teal font-body">
            Certified Tech
          </span>
        </div>

        {/* Jobs List */}
        {workerJobs.length === 0 ? (
          <EmptyState
            title={t('noAssignedJobs')}
            description="New service bookings will appear here immediately once assigned by the branch admin."
          />
        ) : (
          <div className="space-y-4">
            {workerJobs.map((job) => {
              const isAssigned = job.status === 'assigned';
              const isAccepted = job.status === 'accepted';
              const isInProgress = job.status === 'in_progress';
              const isCompleted = job.status === 'completed';
              const isCompletingThis = activeJobForCompletion?.id === job.id;

              const mapsUrl = getGoogleMapsDirectionsUrl(job.gpsLat, job.gpsLng, job.address);

              return (
                <div
                  key={job.id}
                  className="agency-card bg-white border-2 border-[#D1D5DB] p-4 relative overflow-hidden space-y-3.5"
                >
                  <RibbonCorner size={28} position="top-right" />

                  {/* Top Bar: Job ID & Status Tag */}
                  <div className="flex items-start justify-between pb-3 border-b border-[#F1F3F5]">
                    <div>
                      <span className="text-xs text-gray-500 tabular-num font-semibold block ">
                        {job.id} • {job.bookingId}
                      </span>
                      <h3 className="text-sm font-extrabold text-gray-900 leading-snug font-body">
                        {job.serviceName}
                      </h3>
                    </div>

                    <span
                      className={`text-xs font-semibold px-2 py-0.5 rounded-md border-2  font-body mr-4 ${
                        isAssigned
                          ? 'border-yellow-400 bg-[#FFFBEB] text-yellow-950'
                          : isAccepted
                          ? 'border-blue-400 bg-blue-50 text-blue-950'
                          : isCompleted
                          ? 'border-teal-400 bg-[#E8F5F5] text-chc-teal'
                          : 'border-green-400 bg-green-50 text-green-950'
                      }`}
                    >
                      {isAssigned
                        ? 'New Assigned'
                        : isAccepted
                        ? 'Accepted'
                        : isCompleted
                        ? 'Awaiting Payment'
                        : 'In Progress'}
                    </span>
                  </div>

                  {/* Assigned Items List (with quantities and notes) */}
                  {Array.isArray(job.items) && job.items.length > 0 ? (
                    <div className="space-y-1.5">
                      {job.items.map((it) => (
                        <div
                          key={it.id}
                          className="p-2.5 rounded-lg bg-[#F9FAFB] border border-[#E5E7EB] flex items-start justify-between gap-2 text-xs"
                        >
                          <div className="min-w-0">
                            <span className="font-semibold text-gray-900 font-body">
                              {it.serviceName}
                              {it.subService ? ` • ${it.subService}` : ''}
                            </span>
                            {it.note && (
                              <span className="text-xs text-gray-500 block mt-0.5">
                                Note: {it.note}
                              </span>
                            )}
                          </div>
                          <span className="text-xs tabular-num font-extrabold text-[#0A5C64] bg-[#E8F5F5] px-2 py-0.5 rounded flex-shrink-0">
                            x{it.quantity || 1}
                          </span>
                        </div>
                      ))}
                    </div>
                  ) : (
                    job.subServices &&
                    job.subServices.length > 0 && (
                      <div className="flex flex-wrap gap-1.5">
                        {job.subServices.map((sub, idx) => (
                          <span
                            key={idx}
                            className="text-xs font-semibold bg-[#F4F6F8] text-gray-800 px-2 py-0.5 rounded border border-[#CBD5E1]"
                          >
                            {sub}
                          </span>
                        ))}
                      </div>
                    )
                  )}

                  {/* Customer Details Box */}
                  <div className="bg-[#F9FAFB] rounded-xl p-3 border-2 border-[#E5E7EB] space-y-2.5 text-xs text-gray-700">
                    <div className="flex items-center justify-between">
                      <div>
                        <span className="text-xs font-semibold text-gray-400  block font-body">
                          Customer
                        </span>
                        <span className="font-extrabold text-gray-900 text-xs font-body">
                          {job.customerName}
                        </span>
                      </div>
                      <motion.a
                        whileTap={{ scale: 0.95 }}
                        href={`tel:${job.customerPhone}`}
                        className="btn-agency-call text-xs py-1 px-3 rounded-lg flex items-center gap-1.5 shadow-xs"
                      >
                        <Phone size={12} strokeWidth={2.2} />
                        <span>{t('callCustomer')}</span>
                      </motion.a>
                    </div>

                    <div className="flex items-start gap-2 pt-1 border-t border-[#E5E7EB]">
                      <MapPin size={14} className="text-chc-teal flex-shrink-0 mt-0.5" strokeWidth={2.2} />
                      <span className="line-clamp-2 leading-relaxed font-normal">
                        {job.address}
                      </span>
                    </div>

                    <div className="flex items-center justify-between pt-1 border-t border-[#E5E7EB]">
                      <div className="flex items-center gap-2">
                        <Calendar size={14} className="text-chc-teal" strokeWidth={2.2} />
                        <span className="font-semibold text-gray-800 font-body">{job.date}</span>
                      </div>

                      {/* Open Location in Google Maps */}
                      <motion.a
                        whileTap={{ scale: 0.95 }}
                        href={mapsUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 text-xs font-extrabold text-chc-teal bg-[#E8F5F5] px-2 py-1 rounded border border-teal-200 font-body"
                      >
                        <Navigation size={11} strokeWidth={2.2} />
                        <span>Maps Route</span>
                      </motion.a>
                    </div>

                    {job.notes && (
                      <div className="flex items-start gap-1.5 text-xs text-gray-600 pt-1 border-t border-[#E5E7EB] font-normal">
                        <FileText size={12} className="flex-shrink-0 mt-0.5 text-gray-400" />
                        <span>Note: {job.notes}</span>
                      </div>
                    )}
                  </div>

                  {/* INLINE EXPANDED PHOTO COMPLETION CARD */}
                  {isCompletingThis && (
                    <div className="border-2 border-green-500 rounded-xl p-3.5 bg-[#F0FDF4] space-y-3">
                      <div className="flex items-center justify-between pb-2 border-b border-green-200">
                        <div className="flex items-center gap-1.5">
                          <Camera size={16} className="text-green-800" strokeWidth={2.2} />
                          <h4 className="text-xs font-extrabold text-green-950 font-body">
                            {t('uploadPhotosTitle')}
                          </h4>
                        </div>
                        <button
                          type="button"
                          onClick={() => setActiveJobForCompletion(null)}
                          className="p-1 rounded bg-white border border-green-200 text-gray-600 hover:text-gray-900"
                        >
                          <X size={14} />
                        </button>
                      </div>

                      <p className="text-xs text-green-900 leading-relaxed font-normal">
                        Both before and after photos are required before proceeding to Collect Payment.
                      </p>

                      {/* Before Photo Box */}
                      <div className="border-2 border-[#D1D5DB] rounded-lg p-2.5 bg-white space-y-1.5">
                        <span className="text-xs font-semibold text-gray-900 block font-body">
                          1. Before Photo *
                        </span>
                        <div className="p-2 border border-dashed border-[#CBD5E1] rounded bg-[#F9FAFB] text-center space-y-1.5">
                          <span className="text-xs font-semibold text-gray-700 block">
                            {beforePhoto || 'No before photo attached yet'}
                          </span>
                          <div className="flex items-center justify-center gap-2">
                            <label className="cursor-pointer inline-flex items-center gap-1 text-xs font-semibold text-chc-teal bg-[#E8F5F5] px-2.5 py-1 rounded border border-teal-200 font-body">
                              <Upload size={11} />
                              <span>Upload File</span>
                              <input
                                type="file"
                                accept="image/*"
                                capture="environment"
                                onChange={(e) => handlePhotoFileSelect(setBeforePhoto, 'Before Photo', e)}
                                className="hidden"
                              />
                            </label>
                            <button
                              type="button"
                              onClick={() => {
                                setBeforePhoto('Pre-work site photo captured: ' + new Date().toLocaleTimeString());
                                setPhotoError('');
                              }}
                              className="text-xs font-semibold text-gray-700 bg-white px-2.5 py-1 rounded border border-gray-300 font-body"
                            >
                              Quick Capture
                            </button>
                          </div>
                        </div>
                      </div>

                      {/* After Photo Box */}
                      <div className="border-2 border-green-300 rounded-lg p-2.5 bg-white space-y-1.5">
                        <span className="text-xs font-semibold text-green-950 block font-body">
                          2. After Photo *
                        </span>
                        <div className="p-2 border border-dashed border-green-300 rounded bg-[#F0FDF4] text-center space-y-1.5">
                          <span className="text-xs font-semibold text-gray-800 block">
                            {afterPhoto || 'No after photo attached yet'}
                          </span>
                          <div className="flex items-center justify-center gap-2">
                            <label className="cursor-pointer inline-flex items-center gap-1 text-xs font-semibold text-green-800 bg-green-100 px-2.5 py-1 rounded border border-green-300 font-body">
                              <Upload size={11} />
                              <span>Upload File</span>
                              <input
                                type="file"
                                accept="image/*"
                                capture="environment"
                                onChange={(e) => handlePhotoFileSelect(setAfterPhoto, 'After Photo', e)}
                                className="hidden"
                              />
                            </label>
                            <button
                              type="button"
                              onClick={() => {
                                setAfterPhoto('Finished work photo verified: ' + new Date().toLocaleTimeString());
                                setPhotoError('');
                              }}
                              className="text-xs font-semibold text-green-900 bg-white px-2.5 py-1 rounded border border-green-300 font-body"
                            >
                              Quick Capture
                            </button>
                          </div>
                        </div>
                      </div>

                      {photoError && (
                        <p className="text-xs text-chc-red font-semibold font-body">{photoError}</p>
                      )}

                      <div className="grid grid-cols-2 gap-2 pt-1">
                        <button
                          type="button"
                          onClick={() => setActiveJobForCompletion(null)}
                          className="w-full bg-white border border-[#CBD5E1] text-gray-700 text-xs font-semibold font-body py-2 rounded-lg"
                        >
                          {t('cancel')}
                        </button>
                        <motion.button
                          whileTap={{ scale: 0.96 }}
                          type="button"
                          onClick={handleCompleteSubmission}
                          disabled={submitting}
                          className="w-full bg-green-700 hover:bg-green-800 text-white text-xs font-extrabold font-body py-2 rounded-lg shadow-xs flex items-center justify-center gap-1"
                        >
                          {submitting ? (
                            <>
                              <Loader2 size={13} className="animate-spin" />
                              <span>Submitting...</span>
                            </>
                          ) : (
                            <span>Complete & Collect Pay</span>
                          )}
                        </motion.button>
                      </div>
                    </div>
                  )}

                  {/* Action Buttons based on Job Stage */}
                  {!isCompletingThis && (
                    <div className="pt-1">
                      {isAssigned && (
                        <motion.button
                          whileTap={{ scale: 0.96 }}
                          type="button"
                          onClick={() => acceptWorkerJob(job.id)}
                          className="w-full bg-chc-teal hover:bg-[#0A5C64] text-white py-3 px-4 rounded-xl font-body font-extrabold text-xs  transition-colors shadow-sm flex items-center justify-center gap-2"
                        >
                          <CheckCircle size={16} strokeWidth={2.2} />
                          <span>{t('acceptJob')}</span>
                        </motion.button>
                      )}

                      {isAccepted && (
                        <motion.button
                          whileTap={{ scale: 0.96 }}
                          type="button"
                          onClick={() => startWorkerJob(job.id)}
                          className="w-full bg-[#F2B01E] hover:bg-[#D99B15] text-gray-950 py-3 px-4 rounded-xl font-body font-extrabold text-xs  transition-colors shadow-sm flex items-center justify-center gap-2"
                        >
                          <Play size={16} strokeWidth={2.2} />
                          <span>{t('startWork')}</span>
                        </motion.button>
                      )}

                      {isInProgress && (
                        <motion.button
                          whileTap={{ scale: 0.96 }}
                          type="button"
                          onClick={() => handleOpenCompletionInline(job)}
                          className="w-full bg-green-700 hover:bg-green-800 text-white py-3 px-4 rounded-xl font-body font-extrabold text-xs  transition-colors shadow-sm flex items-center justify-center gap-2"
                        >
                          <Camera size={16} strokeWidth={2.2} />
                          <span>{t('completeWork')} (Photos Required)</span>
                        </motion.button>
                      )}

                      {isCompleted && (
                        <motion.button
                          whileTap={{ scale: 0.96 }}
                          type="button"
                          onClick={() => navigate(`/worker/collect-payment/${job.id}`)}
                          className="w-full bg-chc-teal hover:bg-[#0A5C64] text-white py-3 px-4 rounded-xl font-body font-extrabold text-xs  transition-colors shadow-sm flex items-center justify-center gap-2"
                        >
                          <IndianRupee size={16} strokeWidth={2.5} />
                          <span>Collect Payment</span>
                        </motion.button>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
        </div>
      </PullToRefresh>

      <WorkerBottomNav />
    </motion.div>
  );
}
