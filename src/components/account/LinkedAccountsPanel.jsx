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
  <div className="rounded-2xl bg-[#121216] border border-white/[0.08] p-6 space-y-5">
    <div className="flex flex-wrap items-start justify-between gap-3">
      <div>
        <h3 className="text-base font-bold text-white">Linked Streaming Services</h3>
        <p className="text-xs text-zinc-400 mt-0.5">
          Confirm the streaming services you subscribe to. Linking personalizes recommendations and availability badges.
        </p>
      </div>
      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-[11px] font-semibold text-emerald-300">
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
            className={`p-4 rounded-2xl border space-y-3 transition-colors ${
              linked
                ? 'bg-emerald-950/15 border-emerald-500/35'
                : 'bg-[#09090b] border-white/[0.07]'
            }`}
          >
            <div className="flex items-center justify-between gap-2">
              <ProviderBadge providerId={p.provider_id} isSubscribed={Boolean(linked)} size="xs" />
              <span
                className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase border ${
                  linked
                    ? 'bg-emerald-500/15 border-emerald-400/40 text-emerald-300'
                    : hasPlan
                    ? 'bg-amber-500/15 border-amber-400/40 text-amber-300'
                    : 'bg-white/[0.04] border-white/[0.08] text-zinc-400'
                }`}
              >
                {linked ? 'Linked' : hasPlan ? 'Plan tracked' : 'Not linked'}
              </span>
            </div>

            {linked ? (
              <div className="text-[11px] text-zinc-300 space-y-1">
                <div className="flex items-center gap-1.5">
                  <SvgIcon name="check" className="w-3.5 h-3.5 text-emerald-400" />
                  <span className="font-semibold text-white">
                    {linked.accountLabel || 'Active subscription confirmed'}
                  </span>
                </div>
                <p className="text-zinc-500">
                  Linked {new Date(linked.linkedAt).toLocaleDateString()} · stored locally on this device
                </p>
              </div>
            ) : (
              <p className="text-[11px] text-zinc-400 leading-relaxed">
                {p.name} exposes no third-party account API. Linking confirms you hold an active plan without requesting passwords or watch history.
              </p>
            )}

            <div className="flex items-center gap-2">
              {linked ? (
                <button
                  type="button"
                  onClick={() => onUnlink(p.provider_id)}
                  className="min-h-[44px] flex-1 px-3 py-1.5 rounded-xl bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/30 text-xs font-semibold text-rose-300 cursor-pointer transition-colors"
                >
                  Unlink Account
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => onLink(p.provider_id)}
                  className="min-h-[44px] flex-1 px-3 py-1.5 rounded-xl bg-white hover:bg-zinc-200 text-xs font-bold text-black cursor-pointer transition-colors"
                >
                  Link {p.shortName}
                </button>
              )}
              {linked?.authorized_outbound_url && (
                <a
                  href={linked.authorized_outbound_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl bg-white/[0.06] hover:bg-white/10 border border-white/[0.08] text-zinc-300 hover:text-white transition-colors"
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

    <p className="text-[11px] text-zinc-500 leading-relaxed">
      Streaming platforms do not provide public account APIs to third-party apps. Streamallfy uses user-confirmed
      subscriptions so it stays compliant with every platform&rsquo;s terms of service.
    </p>
  </div>
);

export default LinkedAccountsPanel;
