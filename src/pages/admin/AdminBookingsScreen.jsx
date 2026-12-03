import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useApp } from '../../context/AppContext';
import HeaderBar from '../../components/HeaderBar';
import AdminBottomNav from '../../components/AdminBottomNav';
import EmptyState from '../../components/EmptyState';
import RibbonCorner from '../../components/RibbonCorner';
import { ADMIN_BOOKING_TABS, BRANCHES } from '../../utils/constants';
import {
  Phone, UserCheck, CheckCircle2, MapPin, GitBranch,
  AlertCircle, HelpCircle, X, Check, Building2, Bell, IndianRupee,
} from 'lucide-react';

export default function AdminBookingsScreen() {
  const {
    lang,
    t,
    adminBranch,
    setAdminBranch,
    adminRole,
    user,
    adminBookings,
    branchWorkers,
    assignWorkerToBooking,
    splitBookingIntoJobs,
    markBookingAsEnquiry,
    claimAdminBooking,
    reassignBookingBranch,
    disputeBookingPayment,
    notifications,
    markNotificationRead,
  } = useApp();

  const [activeTab, setActiveTab] = useState('all');
  const [assignModalBooking, setAssignModalBooking] = useState(null);
  const [selectedWorkerId, setSelectedWorkerId] = useState('');
  const [splitModalBooking, setSplitModalBooking] = useState(null);
  const [selectedSplitItemIds, setSelectedSplitItemIds] = useState([]);
  const [splitWorkerId, setSplitWorkerId] = useState('');
  const [reassignBranchModalBooking, setReassignBranchModalBooking] = useState(null);
  const [targetBranchId, setTargetBranchId] = useState('poonamallee');
  const [disputingBookingId, setDisputingBookingId] = useState(null);

  // Filter by branch
  const branchFiltered = adminBookings.filter((b) => {
    if (adminRole === 'super_admin') {
      if (adminBranch === 'all') return true;
      return b.branchId === adminBranch;
    }
    return b.branchId === adminBranch;
  });

  // Filter by status tab
  const tabFiltered = branchFiltered.filter((b) => {
    if (activeTab === 'all') return true;
    return b.status === activeTab;
  });

  // Workers available for the active booking's branch
  const availableWorkersForBranch = (bBranchId) => {
    return branchWorkers.filter(
      (w) => w.branchId === bBranchId || bBranchId === 'chennai'
    );
  };

  const handleOpenAssignModal = (booking) => {
    setAssignModalBooking(booking);
    const workers = availableWorkersForBranch(booking.branchId);
    if (workers.length > 0) {
      setSelectedWorkerId(workers[0].id);
    }
  };

  const handleConfirmAssignment = () => {
    if (!assignModalBooking || !selectedWorkerId) return;
    const workerObj = branchWorkers.find((w) => w.id === selectedWorkerId);
    if (workerObj) {
      assignWorkerToBooking(assignModalBooking.id, workerObj);
    }
    setAssignModalBooking(null);
  };

  const handleConfirmBranchReassign = () => {
    if (!reassignBranchModalBooking || !targetBranchId) return;
    const bObj = BRANCHES.find((b) => b.id === targetBranchId);
    if (bObj) {
      reassignBookingBranch(reassignBranchModalBooking.id, bObj.id, bObj.name);
    }
    setReassignBranchModalBooking(null);
  };

  const handleOpenSplitModal = (booking) => {
    const unassigned = (booking.items || []).filter((it) => !it.splitJobId);
    setSplitModalBooking(booking);
    setSelectedSplitItemIds(unassigned.length > 0 ? [unassigned[0].id] : []);
    const workers = availableWorkersForBranch(booking.branchId);
    if (workers.length > 0) setSplitWorkerId(workers[0].id);
  };

  const toggleSplitItem = (itemId) => {
    setSelectedSplitItemIds((prev) =>
      prev.includes(itemId) ? prev.filter((id) => id !== itemId) : [...prev, itemId]
    );
  };

  const handleConfirmSplit = () => {
    if (!splitModalBooking || selectedSplitItemIds.length === 0 || !splitWorkerId) return;
    const workerObj = branchWorkers.find((w) => w.id === splitWorkerId);
    if (workerObj) {
      splitBookingIntoJobs(splitModalBooking.id, selectedSplitItemIds, workerObj);
    }
    setSplitModalBooking(null);
    setSelectedSplitItemIds([]);
  };

  const getBranchLabel = (bId) => {
    const f = BRANCHES.find((b) => b.id === bId);
    return f ? (lang === 'ta' ? f.nameTamil : f.name) : bId;
  };

  return (
    <motion.div
      initial={{ scale: 1.03, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      transition={{ duration: 0.22, ease: 'easeOut' }}
      className="mobile-viewport pb-24 bg-[#F4F6F8]"
    >
      <HeaderBar title={t('adminBookings')} />

      <div className="p-4 space-y-3.5">
        {/* Admin Notifications (e.g., Payment Collected Alerts) */}
        {(notifications || [])
          .filter(
            (n) =>
              n.targetRole === 'admin' &&
              !n.read &&
              (adminRole === 'super_admin' || adminBranch === 'all' || !n.branchId || n.branchId === adminBranch)
          )
          .map((notif) => (
            <div
              key={notif.id}
              className="agency-card bg-[#E8F5F5] border-2 border-chc-teal p-3 flex items-start justify-between gap-2"
            >
              <div className="flex items-start gap-2.5">
                <Bell size={16} className="text-chc-teal flex-shrink-0 mt-0.5" />
                <div>
                  <p className="text-xs font-extrabold text-gray-900 font-body">
                    {notif.title}
                  </p>
                  <p className="text-xs text-gray-700 font-normal mt-0.5">
                    {notif.message}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => markNotificationRead(notif.id)}
                className="p-1 text-gray-500 hover:text-gray-900"
                aria-label="Dismiss notification"
              >
                <X size={14} />
              </button>
            </div>
          ))}

        {/* Branch Scope Header Box */}
        <div className="agency-card bg-white border-2 border-[#D1D5DB] p-3.5">
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-1.5">
              <Building2 size={16} className="text-chc-teal" strokeWidth={2.2} />
              <span className="text-xs font-extrabold text-gray-900  font-body">
                {adminRole === 'super_admin' ? 'Super Admin Portal' : 'Branch Scope'}
              </span>
            </div>
            <span className="text-xs font-semibold text-chc-teal bg-[#E8F5F5] px-2.5 py-0.5 rounded-md border border-teal-200 font-body">
              {adminRole === 'super_admin' ? 'All branches' : getBranchLabel(adminBranch)}
            </span>
          </div>

          {/* If Super admin, show quick branch switch pills */}
          {adminRole === 'super_admin' && (
            <div className="flex gap-1.5 overflow-x-auto pb-1 scrollbar-thin pt-1">
              <button
                type="button"
                onClick={() => setAdminBranch('all')}
                className={`text-xs font-semibold font-body px-2.5 py-1 rounded-md border-2 flex-shrink-0 transition-colors ${
                  adminBranch === 'all'
                    ? 'border-chc-teal bg-chc-teal text-white shadow-xs'
                    : 'border-[#E5E7EB] bg-[#F9FAFB] text-gray-700 hover:bg-white'
                }`}
              >
                All ({adminBookings.length})
              </button>
              {BRANCHES.map((b) => (
                <button
                  key={b.id}
                  type="button"
                  onClick={() => setAdminBranch(b.id)}
                  className={`text-xs font-semibold font-body px-2.5 py-1 rounded-md border-2 flex-shrink-0 transition-colors ${
                    adminBranch === b.id
                      ? 'border-chc-teal bg-chc-teal text-white shadow-xs'
                      : 'border-[#E5E7EB] bg-[#F9FAFB] text-gray-700 hover:bg-white'
                  }`}
                >
                  {lang === 'ta' ? b.nameTamil : b.name}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Status Filter Tabs */}
        <div className="flex gap-1.5 overflow-x-auto pb-1 scrollbar-thin">
          {ADMIN_BOOKING_TABS.map((tab) => {
            const isSelected = activeTab === tab.key;
            const count =
              tab.key === 'all'
                ? branchFiltered.length
                : branchFiltered.filter((b) => b.status === tab.key).length;

            return (
              <button
                key={tab.key}
                type="button"
                onClick={() => setActiveTab(tab.key)}
                className={`text-xs font-extrabold font-body px-3 py-1.5 rounded-lg border-2 flex-shrink-0 flex items-center gap-1.5 transition-all ${
                  isSelected
                    ? 'border-chc-teal bg-chc-teal text-white shadow-xs'
                    : 'border-[#CBD5E1] bg-white text-gray-700 hover:bg-[#F9FAFB]'
                }`}
              >
                <span>{lang === 'ta' ? tab.labelTamil : tab.label}</span>
                <span
                  className={`text-xs px-1.5 py-0.2 rounded tabular-num font-semibold ${
                    isSelected ? 'bg-white/25 text-white' : 'bg-[#F4F6F8] text-gray-700'
                  }`}
                >
                  {count}
                </span>
              </button>
            );
          })}
        </div>

        {/* Bookings List */}
        {tabFiltered.length === 0 ? (
          <EmptyState
            title="No Bookings in this Filter"
            description="No requests match the current branch and status filter."
          />
        ) : (
          <div className="space-y-3.5">
            {tabFiltered.map((item) => {
              const isHandled = !!item.handledBy;
              const isHandledByMe = item.handledBy === user?.name;
              const isNew = item.status === 'new';
              const isEnquiry = item.status === 'enquiry';
              const isAssigningThis = assignModalBooking?.id === item.id;
              const isSplittingThis = splitModalBooking?.id === item.id;
              const isReassigningBranch = reassignBranchModalBooking?.id === item.id;

              const bookingItems = Array.isArray(item.items) ? item.items : [];
              const unassignedItems = bookingItems.filter((it) => !it.splitJobId);
              const firstItem = bookingItems[0];
              const firstItemSubtitle = firstItem
                ? firstItem.subService
                  ? `${firstItem.serviceName} (${firstItem.subService})`
                  : firstItem.serviceName
                : null;

              return (
                <div
                  key={item.id}
                  className={`agency-card bg-white border-2 p-4 relative overflow-hidden space-y-3 ${
                    isNew ? 'border-yellow-400 bg-yellow-50/15' : 'border-[#D1D5DB]'
                  }`}
                >
                  <RibbonCorner size={26} position="top-right" />

                  {/* Card Header */}
                  <div className="flex items-start justify-between pb-2.5 border-b border-[#F1F3F5]">
                    <div>
                      <span className="text-xs text-gray-500 tabular-num font-semibold block ">
                        {item.id} • {item.date}
                      </span>
                      <h3 className="text-sm font-extrabold text-gray-900 leading-snug font-body">
                        {bookingItems.length > 1
                          ? `${bookingItems.length} services`
                          : item.serviceName}
                      </h3>
                      {bookingItems.length > 1 && firstItemSubtitle && (
                        <p className="text-xs font-semibold text-chc-teal mt-0.5">
                          Starts with: {firstItemSubtitle}
                        </p>
                      )}
                    </div>

                    <div className="text-right mr-3">
                      <span className="text-xs font-semibold px-2 py-0.5 rounded-md border-2  block bg-[#F4F6F8] text-gray-900 font-body">
                        {item.status.replace('_', ' ')}
                      </span>
                      <span className="text-xs text-chc-teal font-extrabold font-body mt-0.5 block">
                        {item.branchName}
                      </span>
                    </div>
                  </div>

                  {/* Full List of Items with Quantities & Notes */}
                  {bookingItems.length > 0 && (
                    <div className="space-y-1.5">
                      {bookingItems.map((it) => (
                        <div
                          key={it.id}
                          className="p-2 rounded-lg bg-[#F9FAFB] border border-[#E5E7EB] flex items-start justify-between gap-2 text-xs"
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
                          <div className="flex items-center gap-1.5 flex-shrink-0">
                            {it.splitJobId && (
                              <span className="text-xs tabular-num font-semibold bg-teal-50 border border-teal-200 text-chc-teal px-1.5 py-0.5 rounded">
                                {it.splitJobId}
                              </span>
                            )}
                            <span className="text-xs tabular-num font-extrabold text-[#0A5C64] bg-[#E8F5F5] px-1.5 py-0.5 rounded">
                              x{it.quantity || 1}
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Customer Info Box */}
                  <div className="bg-[#F9FAFB] rounded-xl p-3 border-2 border-[#E5E7EB] space-y-2 text-xs text-gray-700">
                    <div className="flex items-center justify-between">
                      <span className="font-extrabold text-gray-900 font-body">{item.customerName}</span>
                      <motion.a
                        whileTap={{ scale: 0.95 }}
                        href={`tel:${item.customerPhone}`}
                        className="btn-agency-call text-xs py-1 px-2.5 rounded-lg flex items-center gap-1 shadow-xs"
                      >
                        <Phone size={11} strokeWidth={2.2} />
                        <span>Call Customer</span>
                      </motion.a>
                    </div>

                    <div className="flex items-start gap-1.5 text-gray-600">
                      <MapPin size={13} className="text-chc-teal flex-shrink-0 mt-0.5" strokeWidth={2} />
                      <span className="line-clamp-2 leading-relaxed font-normal">{item.address}</span>
                    </div>

                    {item.notes && (
                      <p className="text-xs text-gray-600 italic pt-1 border-t border-[#E5E7EB] font-normal">
                        "{item.notes}"
                      </p>
                    )}
                  </div>

                  {/* Anti-Collision handling button for new bookings */}
                  {!isHandled ? (
                    <motion.button
                      whileTap={{ scale: 0.96 }}
                      type="button"
                      onClick={() => claimAdminBooking(item.id, user?.name || 'Branch Admin')}
                      className="w-full bg-[#F2B01E] hover:bg-[#D99B15] text-gray-950 font-body font-extrabold text-xs py-2.5 px-3 rounded-xl flex items-center justify-center gap-1.5 shadow-sm transition-colors"
                    >
                      <Phone size={13} strokeWidth={2.2} />
                      <span>{t('contactCustomerBtn')}</span>
                    </motion.button>
                  ) : (
                    <div className="p-2.5 rounded-xl border-2 border-[#E5E7EB] bg-[#F9FAFB] text-xs text-gray-800 flex items-center justify-between">
                      <span className="font-extrabold font-body">
                        {isHandledByMe ? 'Being handled by you' : `Handled by: ${item.handledBy}`}
                      </span>
                      <CheckCircle2 size={15} className="text-green-700" strokeWidth={2.5} />
                    </div>
                  )}

                  {/* Worker status info */}
                  {item.worker && (
                    <div className="p-2.5 rounded-xl border-2 border-teal-200 bg-[#E8F5F5] text-xs flex items-center justify-between">
                      <div>
                        <span className="text-xs font-semibold text-gray-500  block font-body">
                          Assigned Technician:
                        </span>
                        <span className="font-extrabold text-gray-900 font-body">{item.worker.name}</span>
                        <span className="text-xs text-gray-600 block font-normal">
                          {item.worker.trade} • {item.worker.phone}
                        </span>
                      </div>
                      {item.status !== 'completed' && item.status !== 'paid' && (
                        <button
                          type="button"
                          onClick={() => handleOpenAssignModal(item)}
                          className="text-xs font-semibold text-chc-teal hover:underline px-2.5 py-1.5 border border-teal-200 rounded-md bg-white font-body shadow-xs"
                        >
                          {t('changeWorkerBtn')}
                        </button>
                      )}
                    </div>
                  )}

                  {/* Payment Summary & Dispute Control for Paid Bookings */}
                  {(item.status === 'paid' || item.paymentStatus === 'paid' || item.paymentDisputed) && (
                    <div
                      className={`p-3 rounded-xl border-2 space-y-2 ${
                        item.paymentDisputed || item.paymentStatus === 'disputed'
                          ? 'border-red-400 bg-red-50'
                          : 'border-green-300 bg-[#F0FDF4]'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <IndianRupee
                            size={15}
                            className={
                              item.paymentDisputed || item.paymentStatus === 'disputed'
                                ? 'text-chc-red'
                                : 'text-green-800'
                            }
                          />
                          <div>
                            <span className="text-xs font-semibold  text-gray-500 block font-body">
                              Payment Recorded
                            </span>
                            <p className="text-xs font-extrabold text-gray-900 tabular-num">
                              {item.amount || (item.paidAmount ? `₹${item.paidAmount}` : 'Paid')} •{' '}
                              {(item.paymentMethod || 'upi').toUpperCase()}
                            </p>
                          </div>
                        </div>

                        {item.paymentDisputed || item.paymentStatus === 'disputed' ? (
                          <span className="text-xs font-extrabold text-white bg-chc-red px-2.5 py-1 rounded-md font-body">
                            Payment Disputed
                          </span>
                        ) : disputingBookingId === item.id ? null : (
                          <button
                            type="button"
                            onClick={() => setDisputingBookingId(item.id)}
                            className="text-xs font-semibold text-chc-red bg-white border border-red-300 hover:bg-red-50 px-2.5 py-1 rounded-lg font-body inline-flex items-center gap-1"
                          >
                            <AlertCircle size={12} />
                            <span>Payment Disputed</span>
                          </button>
                        )}
                      </div>

                      {disputingBookingId === item.id && (
                        <div className="p-2.5 rounded-lg bg-white border border-red-300 space-y-2">
                          <p className="text-xs font-semibold text-gray-800 font-body">
                            Flag this booking as Payment Disputed (money did not arrive)?
                          </p>
                          <div className="grid grid-cols-2 gap-2">
                            <button
                              type="button"
                              onClick={() => setDisputingBookingId(null)}
                              className="py-1.5 rounded border border-gray-300 text-xs font-semibold text-gray-700 bg-white font-body"
                            >
                              Cancel
                            </button>
                            <button
                              type="button"
                              onClick={async () => {
                                await disputeBookingPayment(item.id);
                                setDisputingBookingId(null);
                              }}
                              className="py-1.5 rounded bg-chc-red text-white text-xs font-extrabold font-body"
                            >
                              Confirm Dispute
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  )}

                  {/* INLINE EXPANDED ASSIGN WORKER CARD (No dark modal overlay!) */}
                  {isAssigningThis && (
                    <div className="border-2 border-chc-teal rounded-xl p-3.5 bg-[#E8F5F5] space-y-3">
                      <div className="flex items-center justify-between pb-2 border-b border-teal-200">
                        <div className="flex items-center gap-1.5">
                          <UserCheck size={16} className="text-chc-teal" strokeWidth={2.2} />
                          <h4 className="text-xs font-extrabold text-gray-900 font-body">
                            {t('assignWorkerBtn')} ({item.id})
                          </h4>
                        </div>
                        <button
                          type="button"
                          onClick={() => setAssignModalBooking(null)}
                          className="p-1 rounded bg-white border border-teal-200 text-gray-600 hover:text-gray-900"
                        >
                          <X size={14} />
                        </button>
                      </div>

                      <p className="text-xs text-gray-700 font-normal">
                        Select a certified technician from the roster. Check active jobs to balance load:
                      </p>

                      <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
                        {availableWorkersForBranch(item.branchId).map((worker) => {
                          const isSelected = selectedWorkerId === worker.id;

                          return (
                            <div
                              key={worker.id}
                              onClick={() => setSelectedWorkerId(worker.id)}
                              className={`border-2 rounded-xl p-2.5 flex items-start justify-between cursor-pointer transition-all ${
                                isSelected
                                  ? 'border-chc-teal bg-white font-semibold'
                                  : 'border-[#CBD5E1] bg-[#F9FAFB] hover:bg-white'
                              }`}
                            >
                              <div className="flex items-start gap-2.5">
                                <div className="w-7 h-7 rounded-lg bg-chc-teal text-white flex items-center justify-center font-semibold text-xs flex-shrink-0 font-body">
                                  {worker.name.charAt(0)}
                                </div>
                                <div>
                                  <div className="flex items-center gap-1.5">
                                    <span className="text-xs font-extrabold text-gray-900 font-body">
                                      {worker.name}
                                    </span>
                                    <span className="text-xs tabular-num px-1.5 py-0.2 rounded bg-gray-200 text-gray-800 font-semibold">
                                      {worker.activeJobsCount} active
                                    </span>
                                  </div>
                                  <p className="text-xs text-gray-600 mt-0.5">
                                    {worker.trade} • {worker.phone}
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

                      <div className="grid grid-cols-2 gap-2 pt-1">
                        <button
                          type="button"
                          onClick={() => setAssignModalBooking(null)}
                          className="w-full bg-white border border-[#CBD5E1] text-gray-700 text-xs font-semibold font-body py-2 rounded-lg"
                        >
                          {t('cancel')}
                        </button>
                        <motion.button
                          whileTap={{ scale: 0.96 }}
                          type="button"
                          onClick={handleConfirmAssignment}
                          className="w-full bg-chc-teal text-white text-xs font-extrabold font-body py-2 rounded-lg shadow-xs"
                        >
                          Confirm Assignment
                        </motion.button>
                      </div>
                    </div>
                  )}

                  {/* INLINE REASSIGN BRANCH CARD (No dark modal overlay!) */}
                  {isReassigningBranch && (
                    <div className="border-2 border-teal-500 rounded-xl p-3.5 bg-white space-y-3">
                      <div className="flex items-center justify-between pb-2 border-b border-gray-200">
                        <h4 className="text-xs font-extrabold text-gray-900 font-body">
                          Reassign Booking Branch ({item.id})
                        </h4>
                        <button
                          type="button"
                          onClick={() => setReassignBranchModalBooking(null)}
                          className="p-1 rounded text-gray-500 hover:text-gray-900"
                        >
                          <X size={14} />
                        </button>
                      </div>

                      <div className="space-y-2">
                        {BRANCHES.map((b) => (
                          <div
                            key={b.id}
                            onClick={() => setTargetBranchId(b.id)}
                            className={`border-2 rounded-xl p-2.5 flex items-center justify-between cursor-pointer transition-all ${
                              targetBranchId === b.id
                                ? 'border-chc-teal bg-[#E8F5F5] font-extrabold'
                                : 'border-[#CBD5E1] bg-white'
                            }`}
                          >
                            <span className="text-xs font-semibold text-gray-900 font-body">{b.name}</span>
                            <span className="text-xs tabular-num text-gray-600 font-semibold">{b.phone}</span>
                          </div>
                        ))}
                      </div>

                      <motion.button
                        whileTap={{ scale: 0.96 }}
                        onClick={handleConfirmBranchReassign}
                        className="w-full bg-chc-teal text-white text-xs font-extrabold font-body py-2.5 rounded-lg shadow-xs"
                      >
                        Update Branch Allocation
                      </motion.button>
                    </div>
                  )}

                  {/* Split Jobs Status Cards (if split into separate trade jobs) */}
                  {item.isSplit && Array.isArray(item.splitJobs) && item.splitJobs.length > 0 && (
                    <div className="space-y-2">
                      <span className="text-xs font-semibold text-chc-teal  block font-body">
                        Split Jobs ({item.splitJobs.length})
                      </span>
                      {item.splitJobs.map((sj) => (
                        <div
                          key={sj.jobId}
                          className="p-2.5 rounded-xl border-2 border-teal-200 bg-[#E8F5F5] text-xs space-y-1"
                        >
                          <div className="flex items-center justify-between">
                            <span className="font-extrabold text-gray-900 font-body">
                              {sj.jobId} • {sj.serviceName}
                            </span>
                            <span className="text-xs font-semibold px-2 py-0.5 rounded bg-white border border-teal-200 text-chc-teal font-body">
                              {(sj.status || 'assigned').replace('_', ' ')}
                            </span>
                          </div>
                          {sj.worker && (
                            <p className="text-xs text-gray-700 font-normal">
                              Worker: <strong>{sj.worker.name}</strong> ({sj.worker.phone})
                            </p>
                          )}
                        </div>
                      ))}
                    </div>
                  )}

                  {/* INLINE SPLIT INTO SEPARATE JOBS CARD */}
                  {isSplittingThis && (
                    <div className="border-2 border-chc-teal rounded-xl p-3.5 bg-[#E8F5F5] space-y-3">
                      <div className="flex items-center justify-between pb-2 border-b border-teal-200">
                        <div className="flex items-center gap-1.5">
                          <GitBranch size={16} className="text-chc-teal" strokeWidth={2.2} />
                          <h4 className="text-xs font-extrabold text-gray-900 font-body">
                            Split into Separate Job ({item.id})
                          </h4>
                        </div>
                        <button
                          type="button"
                          onClick={() => setSplitModalBooking(null)}
                          className="p-1 rounded bg-white border border-teal-200 text-gray-600"
                        >
                          <X size={14} />
                        </button>
                      </div>

                      <div className="space-y-1.5">
                        <span className="text-xs font-semibold text-gray-700  block font-body">
                          1. Select Items for this Job:
                        </span>
                        {unassignedItems.map((it) => {
                          const checked = selectedSplitItemIds.includes(it.id);
                          return (
                            <div
                              key={it.id}
                              onClick={() => toggleSplitItem(it.id)}
                              className={`p-2 rounded-lg border-2 cursor-pointer flex items-center justify-between text-xs ${
                                checked ? 'border-chc-teal bg-white font-semibold' : 'border-gray-200 bg-[#F9FAFB]'
                              }`}
                            >
                              <span>
                                {it.serviceName}
                                {it.subService ? ` • ${it.subService}` : ''} (x{it.quantity})
                              </span>
                              <div
                                className={`w-4 h-4 rounded border-2 flex items-center justify-center ${
                                  checked ? 'border-chc-teal bg-chc-teal text-white' : 'border-gray-400 bg-white'
                                }`}
                              >
                                {checked && <Check size={10} strokeWidth={3} />}
                              </div>
                            </div>
                          );
                        })}
                      </div>

                      <div className="space-y-1.5">
                        <span className="text-xs font-semibold text-gray-700  block font-body">
                          2. Assign Worker for Selected Items:
                        </span>
                        <div className="space-y-1.5 max-h-40 overflow-y-auto">
                          {availableWorkersForBranch(item.branchId).map((w) => {
                            const isSelected = splitWorkerId === w.id;
                            return (
                              <div
                                key={w.id}
                                onClick={() => setSplitWorkerId(w.id)}
                                className={`p-2 rounded-lg border-2 cursor-pointer flex items-center justify-between text-xs ${
                                  isSelected ? 'border-chc-teal bg-white font-semibold' : 'border-gray-200 bg-[#F9FAFB]'
                                }`}
                              >
                                <div>
                                  <span className="font-semibold text-gray-900">{w.name}</span>
                                  <span className="text-xs text-gray-500 block">
                                    {w.trade} • {w.activeJobsCount} active
                                  </span>
                                </div>
                                <div
                                  className={`w-4 h-4 rounded-full border-2 flex items-center justify-center ${
                                    isSelected ? 'border-chc-teal bg-chc-teal text-white' : 'border-gray-400 bg-white'
                                  }`}
                                >
                                  {isSelected && <Check size={10} strokeWidth={3} />}
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-2">
                        <button
                          type="button"
                          onClick={() => setSplitModalBooking(null)}
                          className="w-full bg-white border border-[#CBD5E1] text-gray-700 text-xs font-semibold font-body py-2 rounded-lg"
                        >
                          Cancel
                        </button>
                        <button
                          type="button"
                          disabled={selectedSplitItemIds.length === 0 || !splitWorkerId}
                          onClick={handleConfirmSplit}
                          className="w-full bg-chc-teal text-white text-xs font-extrabold font-body py-2 rounded-lg disabled:opacity-50"
                        >
                          Create Split Job
                        </button>
                      </div>
                    </div>
                  )}

                  {/* Action Bar */}
                  {!isAssigningThis && !isSplittingThis && !isReassigningBranch && (
                    <div className="flex flex-wrap gap-2 pt-1 border-t border-[#F1F3F5]">
                      {!item.worker && !item.isSplit && (
                        <motion.button
                          whileTap={{ scale: 0.96 }}
                          type="button"
                          onClick={() => handleOpenAssignModal(item)}
                          className="flex-1 bg-chc-teal hover:bg-[#0A5C64] text-white py-2.5 px-3 rounded-xl font-body font-extrabold text-xs  transition-colors shadow-sm flex items-center justify-center gap-1.5"
                        >
                          <UserCheck size={14} strokeWidth={2.2} />
                          <span>{t('assignWorkerBtn')}</span>
                        </motion.button>
                      )}

                      {!item.worker && unassignedItems.length > 0 && bookingItems.length > 1 && (
                        <motion.button
                          whileTap={{ scale: 0.96 }}
                          type="button"
                          onClick={() => handleOpenSplitModal(item)}
                          className="flex-1 bg-[#FFFBEB] hover:bg-yellow-100 border-2 border-[#F2B01E] text-gray-900 py-2.5 px-3 rounded-xl font-body font-extrabold text-xs transition-colors shadow-xs flex items-center justify-center gap-1.5"
                        >
                          <GitBranch size={14} strokeWidth={2.2} />
                          <span>Split into separate jobs</span>
                        </motion.button>
                      )}

                      {!isEnquiry && item.status !== 'completed' && item.status !== 'paid' && (
                        <motion.button
                          whileTap={{ scale: 0.96 }}
                          type="button"
                          onClick={() => markBookingAsEnquiry(item.id)}
                          className="flex-1 bg-white border-2 border-[#CBD5E1] text-gray-800 py-2.5 px-3 rounded-xl font-body font-extrabold text-xs transition-colors shadow-xs flex items-center justify-center gap-1.5"
                        >
                          <HelpCircle size={14} strokeWidth={2.2} />
                          <span>{t('markAsEnquiryBtn')}</span>
                        </motion.button>
                      )}

                      {adminRole === 'super_admin' && (
                        <button
                          type="button"
                          onClick={() => setReassignBranchModalBooking(item)}
                          className="border-2 border-[#CBD5E1] rounded-xl px-2.5 py-1.5 text-xs font-semibold text-gray-800 hover:bg-[#F9FAFB] font-body"
                        >
                          Reassign Branch
                        </button>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>

      <AdminBottomNav />
    </motion.div>
  );
}
