import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useApp } from '../../context/AppContext';
import HeaderBar from '../../components/HeaderBar';
import AdminBottomNav from '../../components/AdminBottomNav';
import RibbonCorner from '../../components/RibbonCorner';
import EmptyState from '../../components/EmptyState';
import { BRANCHES } from '../../utils/constants';
import { Users, Plus, Trash2, Phone, X, AlertTriangle, CheckCircle2 } from 'lucide-react';

export default function AdminWorkersScreen() {
  const {
    lang,
    t,
    adminBranch,
    adminRole,
    branchWorkers,
    addBranchWorker,
    removeBranchWorker,
  } = useApp();

  const [showAddInline, setShowAddInline] = useState(false);
  const [workerName, setWorkerName] = useState('');
  const [workerPhone, setWorkerPhone] = useState('');
  const [workerTrade, setWorkerTrade] = useState('Deep Cleaning');
  const [assignedBranch, setAssignedBranch] = useState(
    adminBranch === 'all' ? 'poonamallee' : adminBranch
  );

  const [errorMessage, setErrorMessage] = useState('');
  const [reassignAlertWorker, setReassignAlertWorker] = useState(null);

  // Filter workers based on admin scope
  const workersList = branchWorkers.filter((w) => {
    if (adminRole === 'super_admin' && adminBranch === 'all') return true;
    return w.branchId === adminBranch;
  });

  const handleAddWorker = (e) => {
    e.preventDefault();
    if (!workerName.trim() || workerPhone.length !== 10) {
      setErrorMessage('Please enter a valid technician name and 10-digit mobile number');
      return;
    }

    addBranchWorker({
      name: workerName.trim(),
      phone: workerPhone.trim(),
      trade: workerTrade,
      branchId: assignedBranch,
    });

    setWorkerName('');
    setWorkerPhone('');
    setErrorMessage('');
    setShowAddInline(false);
  };

  const handleAttemptRemove = (worker) => {
    if (worker.activeJobsCount > 0) {
      setReassignAlertWorker(worker);
    } else {
      removeBranchWorker(worker.id);
    }
  };

  return (
    <motion.div
      initial={{ scale: 1.03, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      transition={{ duration: 0.22, ease: 'easeOut' }}
      className="mobile-viewport pb-24 bg-[#F4F6F8]"
    >
      <HeaderBar title={t('adminWorkers')} />

      <div className="p-4 space-y-4">
        {/* Header Action Bar */}
        <div className="flex items-center justify-between px-0.5">
          <div>
            <h2 className="text-xs font-extrabold text-gray-900  font-body">
              Branch Field Technicians
            </h2>
            <p className="text-xs text-gray-600 font-normal">
              {workersList.length} verified registered workers
            </p>
          </div>

          <motion.button
            whileTap={{ scale: 0.96 }}
            onClick={() => {
              setErrorMessage('');
              setShowAddInline(!showAddInline);
            }}
            className="bg-chc-teal hover:bg-[#0A5C64] text-white text-xs font-extrabold font-body py-2 px-3.5 rounded-xl inline-flex items-center gap-1 shadow-sm transition-colors"
          >
            {showAddInline ? <X size={14} /> : <Plus size={14} strokeWidth={2.5} />}
            <span>{showAddInline ? 'Close Form' : t('addWorkerBtn')}</span>
          </motion.button>
        </div>

        {/* INLINE COLLAPSIBLE ADD WORKER CARD (No dark modal overlay!) */}
        {showAddInline && (
          <div className="agency-card bg-white border-2 border-chc-teal p-4 space-y-3 shadow-md">
            <div className="flex items-center justify-between pb-2 border-b border-[#F1F3F5]">
              <h3 className="text-sm font-extrabold text-gray-900 font-body">
                Register New Technician
              </h3>
              <button
                type="button"
                onClick={() => setShowAddInline(false)}
                className="p-1 rounded text-gray-400 hover:text-gray-700"
              >
                <X size={16} />
              </button>
            </div>

            <form onSubmit={handleAddWorker} className="space-y-3">
              <div>
                <label className="block text-xs font-semibold text-gray-800 mb-1 font-body">
                  Full Name *
                </label>
                <input
                  type="text"
                  value={workerName}
                  onChange={(e) => setWorkerName(e.target.value)}
                  placeholder="e.g. R. Subramani"
                  className="w-full bg-[#F9FAFB] border-2 border-[#CBD5E1] rounded-xl p-2.5 text-xs font-semibold text-gray-900 placeholder:text-gray-400 focus:outline-none focus:border-chc-teal focus:bg-white"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-800 mb-1 font-body">
                  Mobile Number (10 Digits) *
                </label>
                <input
                  type="tel"
                  maxLength={10}
                  value={workerPhone}
                  onChange={(e) => setWorkerPhone(e.target.value.replace(/\D/g, ''))}
                  placeholder="98765 43210"
                  className="w-full bg-[#F9FAFB] border-2 border-[#CBD5E1] rounded-xl p-2.5 text-xs font-semibold text-gray-900 placeholder:text-gray-400 focus:outline-none focus:border-chc-teal focus:bg-white tabular-num"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-800 mb-1 font-body">
                  Primary Trade / Skill
                </label>
                <select
                  value={workerTrade}
                  onChange={(e) => setWorkerTrade(e.target.value)}
                  className="w-full bg-[#F9FAFB] border-2 border-[#CBD5E1] rounded-xl p-2.5 text-xs font-semibold text-gray-900 focus:outline-none focus:border-chc-teal focus:bg-white"
                >
                  <option value="Deep Cleaning">Deep Cleaning</option>
                  <option value="Plumber">Plumber</option>
                  <option value="Electrician">Electrician</option>
                  <option value="Painter">Painter</option>
                  <option value="Carpenter">Carpenter</option>
                  <option value="Pest Control">Pest Control</option>
                  <option value="Renovation">Renovation</option>
                </select>
              </div>

              {adminRole === 'super_admin' && (
                <div>
                  <label className="block text-xs font-semibold text-gray-800 mb-1 font-body">
                    Branch Assignment
                  </label>
                  <select
                    value={assignedBranch}
                    onChange={(e) => setAssignedBranch(e.target.value)}
                    className="w-full bg-[#F9FAFB] border-2 border-[#CBD5E1] rounded-xl p-2.5 text-xs font-semibold text-gray-900 focus:outline-none focus:border-chc-teal focus:bg-white"
                  >
                    {BRANCHES.map((b) => (
                      <option key={b.id} value={b.id}>
                        {b.name}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              {errorMessage && (
                <p className="text-xs text-chc-red font-semibold font-body">{errorMessage}</p>
              )}

              <div className="grid grid-cols-2 gap-2 pt-1 border-t border-[#F1F3F5]">
                <button
                  type="button"
                  onClick={() => setShowAddInline(false)}
                  className="w-full bg-white border border-[#CBD5E1] text-gray-700 text-xs font-semibold font-body py-2.5 rounded-xl"
                >
                  {t('cancel')}
                </button>
                <motion.button
                  whileTap={{ scale: 0.96 }}
                  type="submit"
                  className="w-full bg-chc-teal text-white text-xs font-extrabold font-body py-2.5 rounded-xl shadow-xs"
                >
                  Add to Branch
                </motion.button>
              </div>
            </form>
          </div>
        )}

        {/* INLINE ACTIVE JOB SAFEGUARD REASSIGN ALERT (No dark modal overlay!) */}
        {reassignAlertWorker && (
          <div className="agency-card bg-[#FFFBEB] border-2 border-yellow-400 p-4 space-y-2.5">
            <div className="flex items-center justify-between pb-1 border-b border-yellow-200">
              <div className="flex items-center gap-1.5">
                <AlertTriangle size={18} className="text-yellow-800" strokeWidth={2.2} />
                <h3 className="text-xs font-extrabold text-yellow-950 font-body">
                  Cannot Remove: Active Jobs Assigned
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setReassignAlertWorker(null)}
                className="text-yellow-800 hover:text-yellow-950 p-1"
              >
                <X size={14} />
              </button>
            </div>
            <p className="text-xs text-yellow-900 leading-relaxed font-normal">
              <strong>{reassignAlertWorker.name}</strong> currently has{' '}
              <strong className="underline">{reassignAlertWorker.activeJobsCount} active job(s)</strong> in progress. Please reassign their active jobs to another technician before removing them.
            </p>
            <motion.button
              whileTap={{ scale: 0.96 }}
              type="button"
              onClick={() => setReassignAlertWorker(null)}
              className="w-full bg-yellow-500 hover:bg-yellow-600 text-gray-950 font-extrabold font-body text-xs py-2 rounded-lg"
            >
              Acknowledge & Close Alert
            </motion.button>
          </div>
        )}

        {/* Worker Cards List */}
        {workersList.length === 0 ? (
          <EmptyState
            title="No Technicians Registered"
            description="Add certified technicians to dispatch on active customer requests."
            actionLabel="Add Technician"
            onAction={() => setShowAddInline(true)}
          />
        ) : (
          <div className="space-y-3">
            {workersList.map((worker) => (
              <div
                key={worker.id}
                className="agency-card bg-white border-2 border-[#D1D5DB] p-4 flex items-start justify-between relative overflow-hidden"
              >
                <div className="flex items-start gap-3 min-w-0">
                  <div className="w-10 h-10 rounded-xl bg-chc-teal text-white flex items-center justify-center font-extrabold text-sm flex-shrink-0 font-body shadow-xs">
                    {worker.name.charAt(0)}
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <h3 className="text-sm font-extrabold text-gray-900 font-body truncate">
                        {worker.name}
                      </h3>
                      <span className="text-xs text-gray-500 tabular-num font-semibold">
                        ({worker.id})
                      </span>
                    </div>

                    <p className="text-xs text-gray-600 mt-0.5 font-normal">{worker.trade}</p>

                    <div className="flex items-center gap-2 mt-1.5 text-xs">
                      <span className="tabular-num text-gray-800 font-semibold">{worker.phone}</span>
                      <span>•</span>
                      <span
                        className={`font-semibold px-1.5 py-0.2 rounded font-body ${
                          worker.activeJobsCount > 0
                            ? 'bg-yellow-100 text-yellow-950 border border-yellow-300'
                            : 'bg-green-100 text-green-950 border border-green-300'
                        }`}
                      >
                        {worker.activeJobsCount} active jobs
                      </span>
                    </div>
                  </div>
                </div>

                <div className="flex flex-col items-end gap-2 flex-shrink-0 ml-2">
                  <motion.a
                    whileTap={{ scale: 0.95 }}
                    href={`tel:${worker.phone}`}
                    className="btn-agency-call text-xs py-1 px-3 rounded-lg flex items-center gap-1 shadow-xs"
                  >
                    <Phone size={11} strokeWidth={2.2} />
                    <span>Call</span>
                  </motion.a>

                  <button
                    type="button"
                    onClick={() => handleAttemptRemove(worker)}
                    className="text-xs text-chc-red hover:underline inline-flex items-center gap-1 p-1 font-semibold font-body"
                    title="Remove Worker"
                  >
                    <Trash2 size={12} strokeWidth={2.2} />
                    <span>Remove</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <AdminBottomNav />
    </motion.div>
  );
}
