import { useState } from 'react';
import { PROVIDER_BY_ID } from '../../data/providerDirectory.js';
import { useEscapeKey } from '../../hooks/useEscapeKey.js';
import SvgIcon from '../common/SvgIcon.jsx';
import ProviderBadge from '../common/ProviderBadge.jsx';

const LinkAccountModal = ({ providerId, onClose, onConfirm }) => {
  const [accountLabel, setAccountLabel] = useState('');

  useEscapeKey(Boolean(providerId), onClose);

  if (!providerId) return null;
  const provider = PROVIDER_BY_ID[providerId];

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`Link ${provider?.name} account`}
      onClick={onClose}
      className="fixed inset-0 z-[10001] flex items-center justify-center p-4 bg-black/80 backdrop-blur-md overflow-y-auto"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-lg rounded-2xl bg-[#121216] border border-white/10 p-6 space-y-4 shadow-2xl text-zinc-100 my-auto animate-fade-in"
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <ProviderBadge providerId={providerId} size="xs" />
            <h3 className="text-base font-bold text-white">Link {provider?.name} Account</h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close Link Account Dialog"
            className="min-h-[44px] min-w-[44px] rounded-full bg-white/[0.06] hover:bg-white/10 border border-white/10 text-zinc-300 flex items-center justify-center cursor-pointer transition-colors"
          >
            <SvgIcon name="x" className="w-4 h-4" />
          </button>
        </div>

        <div className="p-4 rounded-xl bg-[#09090b] border border-white/[0.07] space-y-2.5 text-xs text-zinc-300 leading-relaxed">
          <div className="flex items-start gap-2.5">
            <SvgIcon name="shield" className="w-4 h-4 text-emerald-400 flex-shrink-0 mt-0.5" />
            <p>
              <strong className="text-white">What linking does:</strong> confirms you hold an active{' '}
              {provider?.name} plan so Streamallfy can personalize recommendations, surface
              &ldquo;Included with Your Subscription&rdquo; badges, and include the plan in your spend calculations.
            </p>
          </div>
          <div className="flex items-start gap-2.5">
            <SvgIcon name="alert" className="w-4 h-4 text-amber-400 flex-shrink-0 mt-0.5" />
            <p>
              <strong className="text-white">What linking never does:</strong> {provider?.name} provides no
              public account API, so Streamallfy never asks for your password, never reads your watch history,
              and never stores credentials.
            </p>
          </div>
        </div>

        <div className="space-y-1.5">
          <label htmlFor="link-account-label" className="block text-xs font-semibold text-zinc-200">
            Optional private label (e.g. account email, profile nickname)
          </label>
          <input
            id="link-account-label"
            type="text"
            value={accountLabel}
            onChange={(e) => setAccountLabel(e.target.value)}
            placeholder="family.plan@example.com"
            maxLength={80}
            className="w-full min-h-[44px] rounded-xl bg-[#09090b] border border-white/10 focus:border-white/30 px-3.5 py-2 text-xs text-white placeholder:text-zinc-500 outline-none"
          />
          <p className="text-[11px] text-zinc-500">
            Stored only on this device (localStorage). Leave empty to link without a label.
          </p>
        </div>

        <div className="flex items-center justify-end gap-2 pt-1">
          <button
            type="button"
            onClick={onClose}
            className="min-h-[44px] px-4 py-2 rounded-xl bg-white/[0.06] hover:bg-white/10 border border-white/10 text-xs font-semibold text-zinc-200 cursor-pointer transition-colors"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={() => onConfirm(providerId, accountLabel.trim())}
            className="min-h-[44px] px-4 py-2 rounded-xl bg-white hover:bg-zinc-200 text-xs font-bold text-black cursor-pointer transition-colors"
          >
            Confirm Active Subscription
          </button>
        </div>
      </div>
    </div>
  );
};

export default LinkAccountModal;
