import { useState } from 'react';
import { useEscapeKey } from '../../hooks/useEscapeKey.js';
import SvgIcon from '../common/SvgIcon.jsx';

const AccountDeletionModal = ({ isOpen, onClose, userEmail, onConfirmDelete }) => {
  const [confirmPhrase, setConfirmPhrase] = useState('');
  const [exportFirst, setExportFirst] = useState(true);
  const [deleting, setDeleting] = useState(false);

  useEscapeKey(isOpen, onClose);

  if (!isOpen) return null;

  const canDelete = confirmPhrase.trim().toUpperCase() === 'DELETE';

  const handleProceed = () => {
    if (!canDelete || deleting) return;
    setDeleting(true);
    setTimeout(() => {
      onConfirmDelete({ exported: exportFirst });
      setDeleting(false);
      setConfirmPhrase('');
      onClose();
    }, 250);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Permanent Account Deletion"
      onClick={onClose}
      className="fixed inset-0 z-[10003] flex items-center justify-center p-4 bg-black/85 backdrop-blur-md overflow-y-auto"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-lg rounded-3xl bg-[#0D1326] border border-rose-500/45 p-6 space-y-4 shadow-2xl text-slate-100 my-auto"
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <SvgIcon name="alert" className="w-5 h-5 text-rose-400" />
            <h3 className="text-base font-extrabold text-white">Permanently Delete Account &amp; Data</h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close Account Deletion Dialog"
            className="min-h-[44px] min-w-[44px] rounded-full bg-slate-900 border border-slate-700 text-slate-300 flex items-center justify-center cursor-pointer"
          >
            <SvgIcon name="x" className="w-4 h-4" />
          </button>
        </div>

        <p className="text-xs text-slate-300 leading-relaxed">
          Initiating permanent deletion for <strong>{userEmail}</strong>. In compliance with Apple App Store Guideline 5.1.1(v) and Google Play User Data Policy, this action permanently erases your profile, watchlist, custom collections, subscription records, provider preferences, and local telemetry logs.
        </p>

        <label className="flex items-center gap-2.5 p-3 rounded-xl bg-[#060913] border border-slate-800 text-xs text-slate-200 cursor-pointer">
          <input type="checkbox" checked={exportFirst} onChange={(e) => setExportFirst(e.target.checked)} />
          <span>Download JSON copy of my watchlist &amp; subscription records before deletion</span>
        </label>

        <div className="space-y-1.5">
          <label htmlFor="delete-confirm-input" className="block text-xs font-bold text-rose-200">
            Type <span className="font-mono bg-rose-950/70 px-1.5 py-0.5 rounded">DELETE</span> to confirm permanent removal:
          </label>
          <input
            id="delete-confirm-input"
            type="text"
            value={confirmPhrase}
            onChange={(e) => setConfirmPhrase(e.target.value)}
            placeholder="DELETE"
            className="w-full min-h-[44px] rounded-xl bg-[#060913] border border-rose-500/40 px-3.5 py-2 text-xs font-mono text-white outline-none"
          />
        </div>

        <div className="flex items-center justify-end gap-2 pt-2">
          <button
            type="button"
            onClick={onClose}
            className="min-h-[44px] px-4 py-2 rounded-xl bg-slate-800 text-xs font-bold text-slate-200 cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="button"
            disabled={!canDelete || deleting}
            onClick={handleProceed}
            className="min-h-[44px] px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 disabled:opacity-40 text-xs font-extrabold text-white cursor-pointer"
          >
            {deleting ? 'Purging Records...' : 'Permanently Delete Account'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default AccountDeletionModal;
