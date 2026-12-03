import { useState } from 'react';
import { GENRE_LIST, SUPPORTED_CURRENCIES } from '../constants/index.js';
import { US_PROVIDER_DIRECTORY, PROVIDER_BY_ID } from '../data/providerDirectory.js';
import { formatPriceCents } from '../utils/format.js';
import { inspectFrontendSecretSecurity } from '../security/secretGuard.js';
import SvgIcon from '../components/common/SvgIcon.jsx';
import ProviderBadge from '../components/common/ProviderBadge.jsx';
import LinkedAccountsPanel from '../components/account/LinkedAccountsPanel.jsx';

const ProfileScreen = ({
  profileInfo,
  setProfileInfo,
  favoriteGenres,
  setFavoriteGenres,
  subscriptions,
  setSubscriptions,
  onAddSubscription,
  subMetrics,
  analyticsConsent,
  analyticsEvents,
  onToggleAnalyticsConsent,
  onOpenLaunchHub,
  onOpenAccountDeletion,
  notify,
  onRemoveSubscription,
  linkedAccounts,
  onLinkAccount,
  onUnlinkAccount,
  hasTrackedSubscription,
}) => {
  const [backendCfg, setBackendCfg] = useState({ supabaseUrl: '', supabaseAnonKey: '' });
  const [backendStatusMsg, setBackendStatusMsg] = useState('');
  const [subForm, setSubForm] = useState({
    provider_id: 'prime',
    custom_service_name: '',
    plan_name: '',
    billing_cycle: 'monthly',
    price: '',
    currency: 'USD',
    billing_start_date: '2026-11-30',
    renewal_date: '2026-12-30',
  });
  const [subFormError, setSubFormError] = useState('');

  const handleSubmitSubscription = (e) => {
    e.preventDefault();
    setSubFormError('');
    const numPrice = Number(subForm.price);
    if (!subForm.plan_name.trim()) {
      setSubFormError('Please enter the exact plan name.');
      return;
    }
    if (!subForm.price || Number.isNaN(numPrice) || numPrice <= 0) {
      setSubFormError('Please enter a valid price greater than 0.00.');
      return;
    }
    if (subForm.renewal_date < subForm.billing_start_date) {
      setSubFormError('Renewal date cannot be earlier than billing date.');
      return;
    }
    onAddSubscription(subForm, setSubForm);
  };

  return (
    <div className="max-w-4xl space-y-6">
      <div className="rounded-3xl bg-[#0D1326] border border-slate-800 p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-blue-500 to-violet-600 flex items-center justify-center text-lg font-black text-white">
              {profileInfo.displayName.slice(0, 2).toUpperCase()}
            </div>
            <div>
              <h2 className="text-xl font-extrabold text-white">{profileInfo.displayName}</h2>
              <p className="text-xs text-slate-400">{profileInfo.email} · Region: United States</p>
            </div>
          </div>
          <label className="min-h-[44px] inline-flex items-center gap-2 text-xs font-bold text-slate-200 cursor-pointer">
            <input
              type="checkbox"
              checked={profileInfo.familySafeMode}
              onChange={(e) => setProfileInfo((p) => ({ ...p, familySafeMode: e.target.checked }))}
            />
            <span>Family Filter (Hide R-Rated)</span>
          </label>
        </div>

        <div>
          <span className="text-xs font-bold text-slate-400 block mb-2">Favorite Genres</span>
          <div className="flex flex-wrap gap-2">
            {GENRE_LIST.map((g) => {
              const active = favoriteGenres.includes(g);
              return (
                <button
                  key={g}
                  type="button"
                  onClick={() =>
                    setFavoriteGenres((prev) => (prev.includes(g) ? prev.filter((x) => x !== g) : [...prev, g]))
                  }
                  className={`min-h-[40px] px-3 py-1.5 rounded-xl text-xs font-bold border cursor-pointer ${
                    active
                      ? 'bg-blue-600/25 border-sky-400 text-sky-200'
                      : 'bg-[#060913] border-slate-800 text-slate-400'
                  }`}
                >
                  {active ? '✓ ' : ''}
                  {g}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      <LinkedAccountsPanel
        linkedAccounts={linkedAccounts}
        onLink={onLinkAccount}
        onUnlink={onUnlinkAccount}
        hasSubscription={hasTrackedSubscription}
      />

      <div className="rounded-3xl bg-[#0D1326] border border-slate-800 p-6 space-y-5">
        <div>
          <h3 className="text-lg font-extrabold text-white">Subscription &amp; Expenditure Manager</h3>
          <p className="text-xs text-slate-400">
            All monthly, annual, and potential savings figures are computed strictly from your exact user-entered plan prices.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="p-4 rounded-2xl bg-[#060913] border border-slate-800">
            <span className="text-[11px] font-bold uppercase text-slate-400">Monthly Expenditure</span>
            <div className="text-2xl font-black text-white mt-1">
              {formatPriceCents(subMetrics.primary.monthlyCents, subMetrics.primary.currency)}{' '}
              <span className="text-xs text-sky-400">{subMetrics.primary.currency}/mo</span>
            </div>
          </div>
          <div className="p-4 rounded-2xl bg-[#060913] border border-slate-800">
            <span className="text-[11px] font-bold uppercase text-slate-400">Annual Expenditure</span>
            <div className="text-2xl font-black text-white mt-1">
              {formatPriceCents(subMetrics.primary.annualCents, subMetrics.primary.currency)}{' '}
              <span className="text-xs text-violet-400">{subMetrics.primary.currency}/yr</span>
            </div>
          </div>
          <div className="p-4 rounded-2xl bg-emerald-950/25 border border-emerald-500/40">
            <span className="text-[11px] font-bold uppercase text-emerald-300">Potential Annual Savings</span>
            <div className="text-2xl font-black text-emerald-300 mt-1">
              {formatPriceCents(
                subMetrics.primary.underutilizedAnnualCents + subMetrics.primary.pausedAnnualCents,
                subMetrics.primary.currency
              )}{' '}
              <span className="text-xs">{subMetrics.primary.currency}/yr</span>
            </div>
          </div>
        </div>

        <form onSubmit={handleSubmitSubscription} className="p-4 rounded-2xl bg-[#060913] border border-slate-800 space-y-3">
          <div className="text-xs font-extrabold text-white">Add Streaming Subscription</div>
          {subFormError && (
            <div className="p-2.5 rounded-xl bg-rose-500/15 border border-rose-500/40 text-xs text-rose-200">
              {subFormError}
            </div>
          )}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <select
              value={subForm.provider_id}
              onChange={(e) => setSubForm((f) => ({ ...f, provider_id: e.target.value }))}
              aria-label="Streaming Service"
              className="min-h-[44px] rounded-xl bg-[#0D1326] border border-slate-800 px-3 py-2 text-xs text-white"
            >
              {US_PROVIDER_DIRECTORY.map((p) => (
                <option key={p.provider_id} value={p.provider_id}>
                  {p.name}
                </option>
              ))}
              <option value="custom">+ Custom Service</option>
            </select>

            {subForm.provider_id === 'custom' && (
              <input
                type="text"
                value={subForm.custom_service_name}
                onChange={(e) => setSubForm((f) => ({ ...f, custom_service_name: e.target.value }))}
                placeholder="Custom service name"
                className="min-h-[44px] rounded-xl bg-[#0D1326] border border-slate-800 px-3 py-2 text-xs text-white"
              />
            )}

            <input
              type="text"
              value={subForm.plan_name}
              onChange={(e) => setSubForm((f) => ({ ...f, plan_name: e.target.value }))}
              placeholder="Plan name (e.g. Standard, Duo)"
              className="min-h-[44px] rounded-xl bg-[#0D1326] border border-slate-800 px-3 py-2 text-xs text-white"
            />

            <div className="flex gap-1.5">
              <select
                value={subForm.currency}
                onChange={(e) => setSubForm((f) => ({ ...f, currency: e.target.value }))}
                aria-label="Currency"
                className="min-h-[44px] rounded-xl bg-[#0D1326] border border-slate-800 px-2 py-2 text-xs font-bold text-sky-300"
              >
                {SUPPORTED_CURRENCIES.map((c) => (
                  <option key={c.code} value={c.code}>
                    {c.code}
                  </option>
                ))}
              </select>
              <input
                type="number"
                step="0.01"
                min="0.01"
                value={subForm.price}
                onChange={(e) => setSubForm((f) => ({ ...f, price: e.target.value }))}
                placeholder="Exact price"
                className="flex-1 min-h-[44px] rounded-xl bg-[#0D1326] border border-slate-800 px-3 py-2 text-xs text-white"
              />
            </div>

            <select
              value={subForm.billing_cycle}
              onChange={(e) => setSubForm((f) => ({ ...f, billing_cycle: e.target.value }))}
              aria-label="Billing Cycle"
              className="min-h-[44px] rounded-xl bg-[#0D1326] border border-slate-800 px-3 py-2 text-xs text-white"
            >
              <option value="monthly">Monthly (/mo)</option>
              <option value="annual">Annual (/yr)</option>
            </select>

            <input
              type="date"
              value={subForm.billing_start_date}
              onChange={(e) => setSubForm((f) => ({ ...f, billing_start_date: e.target.value }))}
              aria-label="Billing date"
              className="min-h-[44px] rounded-xl bg-[#0D1326] border border-slate-800 px-3 py-2 text-xs text-white"
            />

            <input
              type="date"
              value={subForm.renewal_date}
              onChange={(e) => setSubForm((f) => ({ ...f, renewal_date: e.target.value }))}
              aria-label="Renewal date"
              className="min-h-[44px] rounded-xl bg-[#0D1326] border border-slate-800 px-3 py-2 text-xs text-white"
            />
          </div>
          <button
            type="submit"
            className="min-h-[44px] px-4 py-2 rounded-xl bg-gradient-to-r from-blue-600 to-violet-600 text-xs font-bold text-white cursor-pointer"
          >
            Save Subscription
          </button>
        </form>

        <div className="space-y-2.5">
          {subscriptions.map((sub) => {
            const provider = PROVIDER_BY_ID[sub.provider_id];
            const name =
              sub.provider_id === 'custom'
                ? sub.custom_service_name || 'Custom Service'
                : provider?.name || sub.provider_id;
            return (
              <div
                key={sub.id}
                className="p-3.5 rounded-2xl bg-[#060913] border border-slate-800 flex flex-wrap items-center justify-between gap-3"
              >
                <div>
                  <div className="flex items-center gap-2 flex-wrap">
                    {provider ? (
                      <ProviderBadge
                        providerId={sub.provider_id}
                        isSubscribed={sub.status === 'active'}
                        size="xs"
                      />
                    ) : (
                      <span className="text-xs font-bold text-white">{name}</span>
                    )}
                    <span className="text-xs font-extrabold text-white">{sub.plan_name}</span>
                    <span className="px-2 py-0.5 rounded bg-slate-800 text-[10px] font-bold uppercase text-slate-300">
                      {sub.status}
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-400 mt-1">
                    Billed: {sub.billing_start_date} · Renews: {sub.renewal_date}
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <span className="text-sm font-black text-white mr-2">
                    {formatPriceCents(sub.price_cents, sub.currency)} {sub.currency}/
                    {sub.billing_cycle === 'annual' ? 'yr' : 'mo'}
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      setSubscriptions((prev) =>
                        prev.map((s) =>
                          s.id === sub.id ? { ...s, status: s.status === 'active' ? 'paused' : 'active' } : s
                        )
                      )
                    }
                    className="min-h-[44px] px-3 py-1.5 rounded-xl bg-slate-900 border border-slate-700 text-[11px] font-bold text-slate-200 cursor-pointer"
                  >
                    {sub.status === 'active' ? 'Pause' : 'Resume'}
                  </button>
                  <button
                    type="button"
                    onClick={() => onRemoveSubscription(sub.id)}
                    aria-label="Delete subscription"
                    className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl bg-rose-500/10 border border-rose-500/35 text-rose-300 cursor-pointer"
                  >
                    <SvgIcon name="trash" className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <div className="rounded-3xl bg-[#0D1326] border border-slate-800 p-6 space-y-3">
        <div className="flex items-center gap-2">
          <SvgIcon name="shield" className="w-5 h-5 text-sky-400" />
          <h3 className="text-base font-extrabold text-white">Supabase &amp; Edge Proxy Security Guard</h3>
        </div>
        <p className="text-xs text-slate-400">
          Privileged keys (`service_role`, `sb_secret_`, or OpenAI `sk-...`) are strictly blocked from frontend configuration.
        </p>
        {backendStatusMsg && (
          <div className="p-3 rounded-xl bg-slate-900 border border-slate-700 text-xs text-sky-200">
            {backendStatusMsg}
          </div>
        )}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <input
            type="url"
            value={backendCfg.supabaseUrl}
            onChange={(e) => setBackendCfg((c) => ({ ...c, supabaseUrl: e.target.value }))}
            placeholder="https://your-project.supabase.co"
            className="min-h-[44px] rounded-xl bg-[#060913] border border-slate-800 px-3 py-2 text-xs text-white"
          />
          <input
            type="password"
            value={backendCfg.supabaseAnonKey}
            onChange={(e) => setBackendCfg((c) => ({ ...c, supabaseAnonKey: e.target.value }))}
            placeholder="Publishable Anon Key (eyJ... or sb_publishable_...)"
            className="min-h-[44px] rounded-xl bg-[#060913] border border-slate-800 px-3 py-2 text-xs text-white"
          />
        </div>
        <button
          type="button"
          onClick={() => {
            const check = inspectFrontendSecretSecurity(backendCfg.supabaseAnonKey);
            if (!check.safe) {
              setBackendStatusMsg(check.reason);
              return;
            }
            setBackendStatusMsg('Verified safe publishable anon key configuration.');
            notify('Backend configuration verified');
          }}
          className="min-h-[44px] px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-xs font-bold text-white cursor-pointer"
        >
          Validate &amp; Save Keys
        </button>
      </div>

      <div className="rounded-3xl bg-[#0D1326] border border-slate-800 p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="text-base font-extrabold text-white">
              Privacy, Analytics Consent &amp; Account Deletion
            </h3>
            <p className="text-xs text-slate-400">
              Control telemetry consent, inspect production readiness, or permanently erase your account and data.
            </p>
          </div>
          <button
            type="button"
            onClick={onOpenLaunchHub}
            className="min-h-[44px] px-3.5 py-2 rounded-xl bg-sky-500/15 border border-sky-400/40 text-xs font-bold text-sky-200 cursor-pointer"
          >
            Open Launch Readiness Hub
          </button>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 p-4 rounded-2xl bg-[#060913] border border-slate-800">
          <div>
            <div className="text-xs font-bold text-white">Opt-In Analytics &amp; Diagnostic Telemetry</div>
            <div className="text-[11px] text-slate-400">
              {analyticsConsent
                ? `Opted in (${analyticsEvents.length} session events recorded locally).`
                : 'Opted out: Zero analytics events are recorded.'}
            </div>
          </div>
          <button
            type="button"
            onClick={onToggleAnalyticsConsent}
            aria-pressed={analyticsConsent}
            className={`min-h-[44px] px-4 py-2 rounded-xl text-xs font-bold border cursor-pointer ${
              analyticsConsent
                ? 'bg-emerald-500/20 border-emerald-400 text-emerald-200'
                : 'bg-slate-900 border-slate-700 text-slate-300'
            }`}
          >
            {analyticsConsent ? 'Enabled (Opt-Out)' : 'Disabled (Opt-In)'}
          </button>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 p-4 rounded-2xl bg-rose-950/20 border border-rose-500/35">
          <div>
            <div className="text-xs font-bold text-rose-200">Delete Account &amp; Associated Data</div>
            <div className="text-[11px] text-slate-400">
              Complies with Apple App Store Guideline 5.1.1(v) &amp; Google Play User Data Deletion requirements.
            </div>
          </div>
          <button
            type="button"
            onClick={onOpenAccountDeletion}
            className="min-h-[44px] px-4 py-2 rounded-xl bg-rose-600/25 hover:bg-rose-600/35 border border-rose-500/50 text-xs font-extrabold text-rose-200 cursor-pointer"
          >
            Delete Account...
          </button>
        </div>
      </div>
    </div>
  );
};

export default ProfileScreen;
