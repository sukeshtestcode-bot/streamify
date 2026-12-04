import { useState } from 'react';
import { PROVIDER_BY_ID } from '../../data/providerDirectory.js';
import { useEscapeKey } from '../../hooks/useEscapeKey.js';
import SvgIcon from '../common/SvgIcon.jsx';
import ProviderBadge from '../common/ProviderBadge.jsx';

/**
 * Link Account modal.
 *
 * Honest linking model: streaming services expose no public account APIs,
 * so "linking" records that the user holds an active plan on the service
 * (with an optional private label such as the account email or profile
 * nickname). No credentials are ever requested, transmitted, or stored.
 */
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
      className="fixed inset-0 z-[10001] flex items-center justify-center p-4 bg-black/85 backdrop-blur-md overflow-y-auto"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-lg rounded-3xl bg-[#0D1326] border border-sky-500/45 p-6 space-y-4 shadow-2xl text-slate-100 my-auto"
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <ProviderBadge providerId={providerId} size="xs" />
            <h3 className="text-base font-extrabold text-white">Link {provider?.name} Account</h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close Link Account Dialog"
            className="min-h-[44px] min-w-[44px] rounded-full bg-slate-900 border border-slate-700 text-slate-300 flex items-center justify-center cursor-pointer"
          >
            <SvgIcon name="x" className="w-4 h-4" />
          </button>
        </div>

        <div className="p-3.5 rounded-xl bg-[#060913] border border-slate-800 space-y-2 text-xs text-slate-300 leading-relaxed">
          <div className="flex items-start gap-2">
            <SvgIcon name="shield" className="w-4 h-4 text-emerald-400 flex-shrink-0 mt-0.5" />
            <p>
              <strong className="text-white">What linking does:</strong> confirms you hold an active{' '}
              {provider?.name} plan so Streamlify can personalize recommendations, surface
              &ldquo;Included with Your Subscription&rdquo; badges, and include the plan in your expenditure
              calculations.
            </p>
          </div>
          <div className="flex items-start gap-2">
            <SvgIcon name="alert" className="w-4 h-4 text-amber-400 flex-shrink-0 mt-0.5" />
            <p>
              <strong className="text-white">What linking never does:</strong> {provider?.name} (like all
              streaming services) provides no public account API, so Streamlify never asks for your
              password, never reads your watch history, and cannot verify billing. Credentials are
              never requested, transmitted, or stored.
            </p>
          </div>
        </div>

        <div className="space-y-1.5">
          <label htmlFor="link-account-label" className="block text-xs font-bold text-slate-200">
            Optional private label (e.g. account email, profile nickname)
          </label>
          <input
            id="link-account-label"
            type="text"
            value={accountLabel}
            onChange={(e) => setAccountLabel(e.target.value)}
            placeholder="netflix.family@example.com"
            maxLength={80}
            className="w-full min-h-[44px] rounded-xl bg-[#060913] border border-slate-800 focus:border-sky-500 px-3.5 py-2 text-xs text-white outline-none"
          />
          <p className="text-[10px] text-slate-500">
            Stored only on this device (localStorage). Leave empty to link without a label.
          </p>
        </div>

        <div className="flex items-center justify-end gap-2 pt-1">
          <button
            type="button"
            onClick={onClose}
            className="min-h-[44px] px-4 py-2 rounded-xl bg-slate-800 text-xs font-bold text-slate-200 cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={() => onConfirm(providerId, accountLabel.trim())}
            className="min-h-[44px] px-4 py-2 rounded-xl bg-gradient-to-r from-blue-600 to-violet-600 hover:from-blue-500 hover:to-violet-500 text-xs font-extrabold text-white cursor-pointer"
          >
            Confirm Active Subscription
          </button>
        </div>
      </div>
    </div>
  );
};

export default LinkAccountModal;
