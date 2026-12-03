import { US_PROVIDER_DIRECTORY } from '../../data/providerDirectory.js';
import SvgIcon from '../common/SvgIcon.jsx';
import ProviderBadge from '../common/ProviderBadge.jsx';

/**
 * Linked Accounts panel for the Profile screen.
 *
 * Streaming services expose no public account APIs, so a "linked" account is
 * a user-confirmed active subscription with an optional private label —
 * no credentials are collected. Linking marks the service as active for
 * discovery, availability badges, and expenditure calculations.
 */
const LinkedAccountsPanel = ({ linkedAccounts, onLink, onUnlink, hasSubscription }) => (
  <div className="rounded-3xl bg-[#0D1326] border border-slate-800 p-6 space-y-5">
    <div className="flex flex-wrap items-start justify-between gap-3">
      <div>
        <h3 className="text-base font-extrabold text-white">Linked Accounts</h3>
        <p className="text-xs text-slate-400 mt-0.5">
          Connect the streaming services you actively subscribe to. Linking personalizes recommendations
          and availability badges.
        </p>
      </div>
      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-sky-500/15 border border-sky-400/40 text-[10px] font-bold text-sky-200">
        <SvgIcon name="shield" className="w-3.5 h-3.5" />
        No passwords — ever
      </span>
    </div>

    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
      {US_PROVIDER_DIRECTORY.map((p) => {
        const linked = linkedAccounts[p.provider_id];
        const hasPlan = hasSubscription(p.provider_id);
        return (
          <div
            key={p.provider_id}
            className={`p-4 rounded-2xl border space-y-3 ${
              linked ? 'bg-emerald-950/20 border-emerald-500/40' : 'bg-[#060913] border-slate-800'
            }`}
          >
            <div className="flex items-center justify-between gap-2">
              <ProviderBadge providerId={p.provider_id} isSubscribed={Boolean(linked)} size="xs" />
              <span
                className={`px-2 py-0.5 rounded text-[10px] font-extrabold uppercase border ${
                  linked
                    ? 'bg-emerald-500/15 border-emerald-400/40 text-emerald-300'
                    : hasPlan
                    ? 'bg-amber-500/15 border-amber-400/40 text-amber-300'
                    : 'bg-slate-800 border-slate-700 text-slate-400'
                }`}
              >
                {linked ? 'Linked' : hasPlan ? 'Plan tracked — not linked' : 'Not linked'}
              </span>
            </div>

            {linked ? (
              <div className="text-[11px] text-slate-300 space-y-1">
                <div className="flex items-center gap-1.5">
                  <SvgIcon name="check" className="w-3.5 h-3.5 text-emerald-400" />
                  <span className="font-bold text-white">
                    {linked.accountLabel || 'Active subscription confirmed'}
                  </span>
                </div>
                <p className="text-slate-500">
                  Linked {new Date(linked.linkedAt).toLocaleDateString()} · label stored on this device only
                </p>
              </div>
            ) : (
              <p className="text-[11px] text-slate-400 leading-relaxed">
                {p.name} offers no public account API. Linking confirms you hold an active plan — it never
                requests credentials or reads your watch history.
              </p>
            )}

            <div className="flex items-center gap-2">
              {linked ? (
                <button
                  type="button"
                  onClick={() => onUnlink(p.provider_id)}
                  className="min-h-[44px] flex-1 px-3 py-1.5 rounded-xl bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/35 text-xs font-bold text-rose-300 cursor-pointer"
                >
                  Unlink Account
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => onLink(p.provider_id)}
                  className="min-h-[44px] flex-1 px-3 py-1.5 rounded-xl bg-gradient-to-r from-blue-600 to-violet-600 hover:from-blue-500 hover:to-violet-500 text-xs font-bold text-white cursor-pointer"
                >
                  Link {p.shortName}
                </button>
              )}
              {linked?.authorized_outbound_url && (
                <a
                  href={linked.authorized_outbound_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl bg-[#0D1326] border border-slate-800 text-slate-300 hover:text-white"
                  aria-label={`Open ${p.name}`}
                >
                  <SvgIcon name="external" className="w-4 h-4" />
                </a>
              )}
            </div>
          </div>
        );
      })}
    </div>

    <p className="text-[11px] text-slate-500 leading-relaxed">
      Note: Netflix, Prime Video, Disney+, Max, and other services deliberately do not expose account
      APIs to third parties. This panel uses the same model as JustWatch and Reelgood — user-confirmed
      subscriptions — so it works within every platform&rsquo;s terms of service. When you add Supabase
      auth, your linked services and watchlist will sync across devices.
    </p>
  </div>
);

export default LinkedAccountsPanel;
