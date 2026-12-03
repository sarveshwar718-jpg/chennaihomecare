import React from 'react';
import { motion } from 'framer-motion';
import { useApp } from '../../context/AppContext';
import HeaderBar from '../../components/HeaderBar';
import WorkerBottomNav from '../../components/WorkerBottomNav';
import StarRating from '../../components/StarRating';
import CountUpNumber from '../../components/CountUpNumber';
import EmptyState from '../../components/EmptyState';
import RibbonCorner from '../../components/RibbonCorner';
import { CheckSquare, Calendar, MapPin, User, CheckCircle2, Award } from 'lucide-react';

export default function WorkerMyWorkScreen() {
  const { lang, t, workerMyWork } = useApp();

  return (
    <div className="mobile-viewport pb-24 bg-[#F4F6F8]">
      <HeaderBar title={t('workerMyWork')} />

      <div className="p-4 space-y-4">
        {/* Performance summary box */}
        <div className="agency-card p-4 bg-white flex items-center justify-between relative overflow-hidden">
          <RibbonCorner size={28} position="top-right" />
          <div>
            <span className="text-xs font-semibold text-gray-400  block font-body">
              Verified Work Records
            </span>
            <p className="text-base font-extrabold text-gray-900 font-body mt-0.5">
              <CountUpNumber value={workerMyWork.length} /> {lang === 'ta' ? 'முடிக்கப்பட்ட பணிகள்' : 'Completed Jobs'}
            </p>
          </div>
          <div className="flex items-center gap-1 bg-[#FFFBEB] border border-yellow-300 px-3 py-1.5 rounded-lg shadow-xs mr-3">
            <Award size={15} className="text-yellow-700" strokeWidth={2.2} />
            <span className="text-xs font-semibold text-yellow-900 font-body">4.9 ★ Rating</span>
          </div>
        </div>

        {/* Completed Jobs List */}
        {workerMyWork.length === 0 ? (
          <EmptyState
            title={t('noCompletedJobs')}
            description="Completed jobs with customer ratings, photo proof, and settlement will be listed here."
          />
        ) : (
          <div className="space-y-4">
            {workerMyWork.map((item, index) => (
              <motion.div
                key={item.id}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.05, duration: 0.3 }}
                className="agency-card p-4 bg-white space-y-3"
              >
                {/* Header */}
                <div className="flex items-start justify-between pb-3 border-b border-[#F1F3F5]">
                  <div>
                    <span className="text-xs text-gray-400 tabular-num font-semibold block ">
                      {item.id} • {item.bookingId}
                    </span>
                    <h3 className="text-sm font-semibold text-gray-900 leading-snug font-body">
                      {item.serviceName}
                    </h3>
                  </div>
                  <span className="text-xs font-semibold px-2 py-0.5 rounded-md border border-green-200 bg-[#F0FDF4] text-green-800  flex items-center gap-1 font-body">
                    <CheckCircle2 size={11} strokeWidth={2.5} />
                    <span>Completed</span>
                  </span>
                </div>

                {/* Sub Services */}
                {item.subServices && (
                  <div className="flex flex-wrap gap-1">
                    {item.subServices.map((sub, idx) => (
                      <span
                        key={idx}
                        className="text-xs font-normal bg-[#F4F6F8] text-gray-700 px-2 py-0.5 rounded border border-[#E5E7EB]"
                      >
                        {sub}
                      </span>
                    ))}
                  </div>
                )}

                {/* Meta details */}
                <div className="bg-[#F9FAFB] rounded-lg p-3 border border-[#E5E7EB] space-y-1.5 text-xs text-gray-700">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-1.5">
                      <User size={13} className="text-gray-400" />
                      <span className="font-semibold text-gray-900 font-body">{item.customerName}</span>
                    </div>
                    <span className="text-xs font-semibold text-gray-700 tabular-num">
                      {item.amount || 'Confirmed on Call'}
                    </span>
                  </div>

                  <div className="flex items-start gap-1.5 text-gray-600">
                    <MapPin size={13} className="text-chc-teal flex-shrink-0 mt-0.5" strokeWidth={2} />
                    <span className="line-clamp-1">{item.address}</span>
                  </div>

                  <div className="flex items-center gap-1.5 text-gray-500 text-xs">
                    <Calendar size={13} />
                    <span className="font-normal">{item.date}</span>
                  </div>
                </div>

                {/* Customer Rating Box */}
                <div className="border border-yellow-200 rounded-lg p-3 bg-[#FFFBEB] space-y-1.5">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-yellow-950 font-body">
                      {t('customerRatingLabel')}
                    </span>
                    <StarRating rating={item.rating || 5} size={15} readOnly={true} />
                  </div>
                  {item.review && (
                    <p className="text-xs text-gray-700 italic border-l-2 border-yellow-400 pl-2 mt-1">
                      "{item.review}"
                    </p>
                  )}
                </div>

                {/* Before / After Verification Thumbnails */}
                {(item.beforePhoto || item.afterPhoto) && (
                  <div className="grid grid-cols-2 gap-2 text-xs">
                    <div className="border border-[#E5E7EB] rounded-lg p-2.5 bg-[#F9FAFB]">
                      <span className="font-semibold text-gray-600 block text-xs font-body">
                        Before Photo
                      </span>
                      <span className="text-gray-700 truncate block mt-0.5 text-xs">
                        {item.beforePhoto || 'Photo verified'}
                      </span>
                    </div>
                    <div className="border border-green-200 rounded-lg p-2.5 bg-[#F0FDF4]">
                      <span className="font-semibold text-green-800 block text-xs font-body">
                        After Photo
                      </span>
                      <span className="text-green-900 truncate block mt-0.5 text-xs">
                        {item.afterPhoto || 'Photo verified'}
                      </span>
                    </div>
                  </div>
                )}
              </motion.div>
            ))}
          </div>
        )}
      </div>

      <WorkerBottomNav />
    </div>
  );
}
