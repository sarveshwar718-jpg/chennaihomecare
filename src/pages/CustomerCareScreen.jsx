import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import HeaderBar from '../components/HeaderBar';
import BottomNav from '../components/BottomNav';
import { CARE_EXECUTIVES, FIELD_WORKERS } from '../utils/constants';
import {
  Bell, Phone, UserCheck, CheckCircle2, Clock, MapPin,
  Wrench, AlertCircle, Users, Check, X,
} from 'lucide-react';

export default function CustomerCareScreen() {
  const { lang, t, careQueue, claimBooking, assignWorker } = useApp();

  // Current active logged-in customer care executive (can switch among 6 to test collision avoidance)
  const [currentExecutive, setCurrentExecutive] = useState(CARE_EXECUTIVES[0]);

  // Modal state for assigning worker
  const [assigningBookingId, setAssigningBookingId] = useState(null);
  const [selectedWorker, setSelectedWorker] = useState(FIELD_WORKERS[0]);

  const activeBookingForAssignment = careQueue.find((b) => b.id === assigningBookingId);

  const handleClaim = (bookingId) => {
    claimBooking(bookingId, currentExecutive.name);
  };

  const handleConfirmAssignment = () => {
    if (assigningBookingId && selectedWorker) {
      assignWorker(assigningBookingId, selectedWorker);
      setAssigningBookingId(null);
    }
  };

  const pendingCallsCount = careQueue.filter((b) => !b.handledBy).length;

  return (
    <div className="mobile-viewport pb-20 screen-enter">
      <HeaderBar title={t('carePanel')} showLocation={false} />

      <div className="p-4 space-y-4">
        {/* Executive Switcher Toolbar */}
        <div className="border border-gray-200 rounded p-3 bg-white">
          <div className="flex items-center justify-between mb-2 pb-1.5 border-b border-gray-100">
            <span className="text-xs font-semibold text-gray-900 tracking-wide">
              Logged in Executive (1 of 6 Lines)
            </span>
            <span className="text-xs tabular-num text-chc-teal font-semibold">
              {currentExecutive.phone}
            </span>
          </div>

          <p className="text-xs text-gray-500 mb-2">
            Switch executive to test real-time call collision prevention across all 6 numbers:
          </p>

          <div className="grid grid-cols-3 gap-1.5">
            {CARE_EXECUTIVES.map((exec) => {
              const isSelected = exec.id === currentExecutive.id;
              return (
                <button
                  key={exec.id}
                  onClick={() => setCurrentExecutive(exec)}
                  className={`py-1.5 px-2 rounded border text-xs font-semibold truncate transition-colors ${
                    isSelected
                      ? 'border-chc-teal bg-chc-teal text-white'
                      : 'border-gray-200 bg-gray-50 text-gray-700 hover:bg-gray-100'
                  }`}
                >
                  {exec.name}
                </button>
              );
            })}
          </div>
        </div>

        {/* Incoming Alert Header Box */}
        <div className="border border-yellow-300 rounded p-3 bg-yellow-50 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Bell size={18} className="text-yellow-700 animate-pulse" />
            <div>
              <p className="text-xs font-semibold text-yellow-900">
                {pendingCallsCount} Unclaimed Bookings
              </p>
              <p className="text-xs text-yellow-800">
                Broadcasted simultaneously to all 6 customer care lines
              </p>
            </div>
          </div>
          <span className="text-xs tabular-num font-semibold bg-white border border-yellow-300 px-2 py-0.5 rounded text-yellow-900">
            Live
          </span>
        </div>

        {/* Bookings Queue */}
        <div className="space-y-3.5">
          {careQueue.map((booking) => {
            const isHandled = !!booking.handledBy;
            const isHandledByMe = booking.handledBy === currentExecutive.name;
            const hasWorker = !!booking.worker;

            return (
              <div
                key={booking.id}
                className={`border rounded p-4 bg-white shadow-sm transition-all ${
                  !isHandled
                    ? 'border-yellow-400 bg-yellow-50/20'
                    : 'border-gray-200'
                }`}
              >
                {/* Top Info */}
                <div className="flex items-start justify-between pb-2 border-b border-gray-100 mb-2.5">
                  <div>
                    <span className="text-xs tabular-num text-gray-400 block">
                      {booking.id} • {booking.receivedTime}
                    </span>
                    <h3 className="text-sm font-semibold text-gray-900">
                      {booking.serviceName}
                    </h3>
                  </div>

                  <span className="text-xs font-semibold px-2 py-0.5 rounded border border-gray-200 bg-gray-50 text-gray-700">
                    {booking.branchName} Branch
                  </span>
                </div>

                {/* Customer Details Box */}
                <div className="bg-gray-50 rounded p-2.5 border border-gray-200 space-y-1.5 text-xs text-gray-700 mb-3">
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-gray-900">{booking.customerName}</span>
                    <a
                      href={`tel:${booking.customerPhone}`}
                      className="tabular-num text-chc-teal font-semibold hover:underline flex items-center gap-1"
                    >
                      <Phone size={11} />
                      <span>{booking.customerPhone}</span>
                    </a>
                  </div>
                  <div className="flex items-center gap-2 text-gray-600">
                    <Clock size={12} className="text-gray-400" />
                    <span>{booking.date}</span>
                  </div>
                  <div className="flex items-start gap-2 text-gray-600">
                    <MapPin size={12} className="text-gray-400 flex-shrink-0 mt-0.5" />
                    <span className="line-clamp-1">{booking.address}</span>
                  </div>
                </div>

                {/* Sub Services */}
                {booking.subServices && (
                  <div className="flex flex-wrap gap-1 mb-3">
                    {booking.subServices.map((sub, i) => (
                      <span
                        key={i}
                        className="text-xs bg-white text-gray-700 px-2 py-0.5 rounded border border-gray-200"
                      >
                        {sub}
                      </span>
                    ))}
                  </div>
                )}

                {/* Action Area: Prevent Double Calling */}
                {!isHandled ? (
                  <button
                    type="button"
                    onClick={() => handleClaim(booking.id)}
                    className="btn-yellow text-xs py-2.5"
                  >
                    <Phone size={14} />
                    <span>{t('contactCustomerBtn')}</span>
                  </button>
                ) : (
                  <div className="space-y-2">
                    {/* Handled status banner */}
                    <div
                      className={`p-2.5 rounded border text-xs flex items-center gap-2 ${
                        isHandledByMe
                          ? 'border-green-300 bg-green-50 text-green-900 font-semibold'
                          : 'border-gray-200 bg-gray-100 text-gray-700'
                      }`}
                    >
                      <CheckCircle2 size={16} className={isHandledByMe ? 'text-green-700' : 'text-gray-500'} />
                      <div className="flex-1">
                        <span>
                          {isHandledByMe
                            ? t('handledByYou')
                            : `${t('handledByOther')} ${booking.handledBy}`}
                        </span>
                        <p className="text-xs font-normal text-gray-500 mt-0.5">
                          {isHandledByMe
                            ? 'You have claimed this call. Other 5 executives see this locked.'
                            : 'Do not call customer. Handled by teammate.'}
                        </p>
                      </div>
                    </div>

                    {/* Worker Assignment Section */}
                    {hasWorker ? (
                      <div className="p-2.5 rounded border border-blue-200 bg-blue-50/50 flex items-center justify-between text-xs">
                        <div className="flex items-center gap-2">
                          <UserCheck size={16} className="text-blue-700" />
                          <div>
                            <span className="text-xs text-gray-500 block">Assigned Technician:</span>
                            <span className="font-semibold text-gray-900">{booking.worker.name}</span>
                            <span className="text-xs text-gray-600 block">
                              {booking.worker.trade} • {booking.worker.phone}
                            </span>
                          </div>
                        </div>
                        <button
                          onClick={() => setAssigningBookingId(booking.id)}
                          className="text-xs font-semibold text-chc-teal hover:underline px-2 py-1 border border-gray-200 rounded bg-white"
                        >
                          Change
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setAssigningBookingId(booking.id)}
                        className="btn-primary text-xs py-2"
                      >
                        <Wrench size={14} />
                        <span>{t('assignWorkerBtn')}</span>
                      </button>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* INLINE ASSIGN WORKER CARD (No dark modal overlay!) */}
      {assigningBookingId && activeBookingForAssignment && (
        <div className="agency-card bg-[#E8F5F5] border-2 border-chc-teal p-4 space-y-3 mb-4">
          <div className="flex items-center justify-between pb-2 border-b border-teal-200">
            <div>
              <h3 className="text-xs font-extrabold text-gray-900 font-body">
                {t('assignWorkerBtn')} ({activeBookingForAssignment.id})
              </h3>
              <p className="text-xs text-gray-600 font-normal">
                {activeBookingForAssignment.serviceName}
              </p>
            </div>
            <button
              onClick={() => setAssigningBookingId(null)}
              className="p-1 rounded bg-white border border-teal-200 text-gray-600 hover:text-gray-900"
            >
              <X size={15} />
            </button>
          </div>

          <p className="text-xs text-gray-700 font-normal">
            {t('selectWorkerPrompt')}
          </p>

          {/* List of CHC Field Workers */}
          <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
            {FIELD_WORKERS.map((worker) => {
              const isSelected = selectedWorker?.id === worker.id;

              return (
                <div
                  key={worker.id}
                  onClick={() => setSelectedWorker(worker)}
                  className={`border-2 rounded-xl p-2.5 flex items-start justify-between cursor-pointer transition-all ${
                    isSelected
                      ? 'border-chc-teal bg-white font-semibold'
                      : 'border-[#CBD5E1] bg-[#F9FAFB] hover:bg-white'
                  }`}
                >
                  <div className="flex items-start gap-2.5">
                    <div className="w-8 h-8 rounded-lg bg-chc-teal text-white flex items-center justify-center font-semibold text-xs flex-shrink-0 font-body">
                      {worker.name.charAt(0)}
                    </div>
                    <div>
                      <div className="flex items-center gap-1.5">
                        <span className="text-xs font-extrabold text-gray-900 font-body">{worker.name}</span>
                        <span className="text-xs text-yellow-900 font-semibold bg-yellow-100 px-1.5 rounded">
                          ★ {worker.rating}
                        </span>
                      </div>
                      <p className="text-xs text-gray-600 mt-0.5">{worker.trade}</p>
                      <p className="text-xs tabular-num text-gray-500 mt-0.5">
                        {worker.phone} • {worker.experience} exp
                      </p>
                    </div>
                  </div>

                  <div
                    className={`w-4 h-4 rounded-full border-2 flex items-center justify-center mt-1 flex-shrink-0 ${
                      isSelected
                        ? 'border-chc-teal bg-chc-teal text-white'
                        : 'border-[#CBD5E1] bg-white'
                    }`}
                  >
                    {isSelected && <Check size={10} strokeWidth={3} />}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Actions */}
          <div className="grid grid-cols-2 gap-2 pt-1 border-t border-teal-200">
            <button
              type="button"
              onClick={() => setAssigningBookingId(null)}
              className="w-full bg-white border border-[#CBD5E1] text-gray-700 text-xs font-semibold font-body py-2 rounded-lg"
            >
              {t('cancel')}
            </button>
            <button
              type="button"
              onClick={handleConfirmAssignment}
              className="w-full bg-chc-teal text-white text-xs font-extrabold font-body py-2 rounded-lg shadow-xs"
            >
              {t('confirmAssignment')}
            </button>
          </div>
        </div>
      )}

      <BottomNav />
    </div>
  );
}
