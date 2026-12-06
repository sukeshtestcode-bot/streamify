import { useEscapeKey } from '../../hooks/useEscapeKey.js';

const ConfirmRemoveModal = ({ mediaId, title, onConfirm, onCancel }) => {
  useEscapeKey(Boolean(mediaId), onCancel);

  if (!mediaId) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Confirm Remove from My List"
      onClick={onCancel}
      className="fixed inset-0 z-[10001] flex items-center justify-center p-4 bg-black/80 backdrop-blur-md"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-sm rounded-2xl bg-[#121216] border border-white/10 p-6 space-y-4 shadow-2xl animate-fade-in"
      >
        <h3 className="text-base font-bold text-white">
          Remove {title ? `"${title}"` : 'from My List'}?
        </h3>
        <p className="text-xs text-zinc-400 leading-relaxed">
          This title and its custom collection tags will be removed from your Watchlist.
        </p>
        <div className="flex justify-end gap-2">
          <button
            type="button"
            onClick={onCancel}
            className="min-h-[44px] px-4 py-2 rounded-xl bg-white/[0.06] hover:bg-white/10 border border-white/10 text-xs font-semibold text-zinc-200 cursor-pointer transition-colors"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={() => onConfirm()}
            className="min-h-[44px] px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-xs font-bold text-white cursor-pointer transition-colors"
          >
            Remove
          </button>
        </div>
      </div>
    </div>
  );
};

export default ConfirmRemoveModal;
