const ConfirmRemoveModal = ({ mediaId, onConfirm, onCancel }) => {
  if (!mediaId) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      onClick={onCancel}
      className="fixed inset-0 z-[10001] flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-sm rounded-3xl bg-[#0D1326] border border-slate-700 p-6 space-y-4 shadow-2xl"
      >
        <h3 className="text-base font-extrabold text-white">Remove from My List?</h3>
        <p className="text-xs text-slate-300">
          This title and its custom collection tags will be removed from your Watchlist.
        </p>
        <div className="flex justify-end gap-2">
          <button
            type="button"
            onClick={onCancel}
            className="min-h-[44px] px-4 py-2 rounded-xl bg-slate-800 text-xs font-bold text-slate-200 cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={() => onConfirm()}
            className="min-h-[44px] px-4 py-2 rounded-xl bg-rose-600 text-xs font-bold text-white cursor-pointer"
          >
            Remove
          </button>
        </div>
      </div>
    </div>
  );
};

export default ConfirmRemoveModal;
