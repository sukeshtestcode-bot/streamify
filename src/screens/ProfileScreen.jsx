import { useState } from 'react';
import { GENRE_LIST, SUPPORTED_CURRENCIES } from '../constants/index.js';
import { US_PROVIDER_DIRECTORY, PROVIDER_BY_ID } from '../data/providerDirectory.js';
import { formatPriceCents } from '../utils/format.js';
import { inspectFrontendSecretSecurity } from '../security/secretGuard.js';
import { authApi } from '../services/authApi.js';
import SvgIcon from '../components/common/SvgIcon.jsx';
import ProviderBadge from '../components/common/ProviderBadge.jsx';
import LinkedAccountsPanel from '../components/account/LinkedAccountsPanel.jsx';

const ProfileScreen = ({
  profileInfo,
  setProfileInfo,
  currentUser,
  onUserUpdated,
  onLogout,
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
  const [pwForm, setPwForm] = useState({ current: '', next: '' });
  const [pwMsg, setPwMsg] = useState('');
  const [editingProfile, setEditingProfile] = useState(false);
  const [acctForm, setAcctForm] = useState({
    displayName: currentUser?.displayName || profileInfo.displayName,
    email: currentUser?.email || profileInfo.email,
    phone: currentUser?.phone || '',
  });
  const [acctMsg, setAcctMsg] = useState('');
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

  // Visual spend breakdown for active primary currency subscriptions
  const activePrimarySubs = subscriptions.filter(
    (s) => s.status === 'active' && (s.currency || 'USD') === subMetrics.primary.currency
  );
  const totalMonthlyCents = subMetrics.primary.monthlyCents || 0;

  return (
    <div className="max-w-4xl mx-auto space-y-6 px-4 sm:px-6 py-6">
      {/* Profile & Preferences */}
      <div className="rounded-2xl bg-[#121216] border border-white/[0.08] p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-[#e50914] to-rose-700 flex items-center justify-center text-lg font-extrabold text-white shadow-lg shadow-[#e50914]/20">
              {profileInfo.displayName.slice(0, 2).toUpperCase()}
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h1 className="text-xl font-extrabold text-white tracking-tight">{profileInfo.displayName}</h1>
                {currentUser?.role && (
                  <span className="px-2.5 py-0.5 rounded-full bg-white/[0.08] border border-white/15 text-[10px] font-bold uppercase tracking-wider text-zinc-200">
                    {currentUser.role}
                  </span>
                )}
              </div>
              <p className="text-xs text-zinc-400 mt-0.5">
                {currentUser?.username ? `@${currentUser.username} · ` : ''}
                {profileInfo.email} · United States
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              role="switch"
              aria-checked={profileInfo.familySafeMode}
              onClick={() => setProfileInfo((p) => ({ ...p, familySafeMode: !p.familySafeMode }))}
              className="min-h-[44px] inline-flex items-center gap-3 px-3.5 py-2 rounded-xl bg-[#09090b] border border-white/[0.08] text-xs font-semibold text-zinc-200 cursor-pointer"
            >
              <span>Family Filter (Hide R-Rated)</span>
              <span
                className={`w-10 h-5 rounded-full relative transition-colors ${
                  profileInfo.familySafeMode ? 'bg-emerald-500' : 'bg-zinc-700'
                }`}
              >
                <span
                  className={`absolute top-0.5 w-4 h-4 rounded-full bg-white transition-transform ${
                    profileInfo.familySafeMode ? 'left-5' : 'left-0.5'
                  }`}
                />
              </span>
            </button>

            {onLogout && (
              <button
                type="button"
                onClick={onLogout}
                className="min-h-[44px] px-4 py-2 rounded-xl bg-white/[0.06] hover:bg-white/10 border border-white/10 text-xs font-semibold text-zinc-200 cursor-pointer"
              >
                Sign Out
              </button>
            )}
          </div>
        </div>

        {/* Edit Profile / Email */}
        {currentUser && (
          <div className="p-4 rounded-2xl bg-[#09090b] border border-white/[0.07] space-y-3">
            <div className="flex items-center justify-between gap-2">
              <div>
                <div className="text-xs font-bold text-white">Account Contact Info</div>
                <div className="text-[11px] text-zinc-400">
                  {currentUser.email} {currentUser.phone ? `· ${currentUser.phone}` : ''}
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  setAcctForm({
                    displayName: currentUser.displayName || profileInfo.displayName,
                    email: currentUser.email || profileInfo.email,
                    phone: currentUser.phone || '',
                  });
                  setAcctMsg('');
                  setEditingProfile((v) => !v);
                }}
                className="min-h-[38px] px-3.5 py-1.5 rounded-xl bg-white/[0.06] hover:bg-white/10 border border-white/10 text-xs font-semibold text-zinc-200 cursor-pointer"
              >
                {editingProfile ? 'Cancel' : 'Edit Email / Phone'}
              </button>
            </div>

            {acctMsg && <p className="text-xs text-zinc-300">{acctMsg}</p>}

            {editingProfile && (
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  setAcctMsg('');
                  try {
                    const res = await authApi.updateMe(acctForm);
                    if (onUserUpdated) onUserUpdated(res.user);
                    setEditingProfile(false);
                    notify('Updated profile contact details');
                  } catch (err) {
                    setAcctMsg(err?.message || 'Could not update email/contact');
                  }
                }}
                className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 pt-1"
              >
                <input
                  type="text"
                  required
                  value={acctForm.displayName}
                  onChange={(e) => setAcctForm((f) => ({ ...f, displayName: e.target.value }))}
                  placeholder="Display Name"
                  className="min-h-[42px] rounded-xl bg-[#121216] border border-white/[0.08] px-3 py-2 text-xs text-white outline-none"
                />
                <input
                  type="email"
                  required
                  value={acctForm.email}
                  onChange={(e) => setAcctForm((f) => ({ ...f, email: e.target.value }))}
                  placeholder="Email Address"
                  className="min-h-[42px] rounded-xl bg-[#121216] border border-white/[0.08] px-3 py-2 text-xs text-white outline-none"
                />
                <div className="flex gap-2">
                  <input
                    type="tel"
                    value={acctForm.phone}
                    onChange={(e) => setAcctForm((f) => ({ ...f, phone: e.target.value }))}
                    placeholder="Phone (+15551234567)"
                    className="flex-1 min-h-[42px] rounded-xl bg-[#121216] border border-white/[0.08] px-3 py-2 text-xs text-white outline-none"
                  />
                  <button
                    type="submit"
                    className="min-h-[42px] px-4 py-2 rounded-xl bg-white hover:bg-zinc-200 text-xs font-bold text-black cursor-pointer"
                  >
                    Save
                  </button>
                </div>
              </form>
            )}
          </div>
        )}

        {/* Change Password */}
        {currentUser && (
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              setPwMsg('');
              try {
                await authApi.changePassword(pwForm.current, pwForm.next);
                setPwForm({ current: '', next: '' });
                setPwMsg('Password updated successfully.');
                notify('Password updated');
              } catch (err) {
                setPwMsg(err?.message || 'Could not update password');
              }
            }}
            className="p-4 rounded-2xl bg-[#09090b] border border-white/[0.07] space-y-2.5"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-bold text-white">Account Password</span>
              {currentUser.mustChangePassword && (
                <span className="px-2 py-0.5 rounded-full bg-amber-500/15 border border-amber-500/35 text-[10px] font-semibold text-amber-300">
                  Admin reset pending — please set a new password
                </span>
              )}
            </div>
            {pwMsg && <p className="text-xs text-zinc-300">{pwMsg}</p>}
            <div className="flex flex-col sm:flex-row gap-2">
              <input
                type="password"
                required
                value={pwForm.current}
                onChange={(e) => setPwForm((f) => ({ ...f, current: e.target.value }))}
                placeholder="Current / temporary password"
                className="flex-1 min-h-[42px] rounded-xl bg-[#121216] border border-white/[0.08] px-3 py-2 text-xs text-white outline-none"
              />
              <input
                type="password"
                required
                minLength={8}
                value={pwForm.next}
                onChange={(e) => setPwForm((f) => ({ ...f, next: e.target.value }))}
                placeholder="New password (min 8 chars)"
                className="flex-1 min-h-[42px] rounded-xl bg-[#121216] border border-white/[0.08] px-3 py-2 text-xs text-white outline-none"
              />
              <button
                type="submit"
                className="min-h-[42px] px-4 py-2 rounded-xl bg-white hover:bg-zinc-200 text-xs font-bold text-black cursor-pointer"
              >
                Update Password
              </button>
            </div>
          </form>
        )}

        <div className="space-y-2.5">
          <span className="text-xs font-semibold text-zinc-400 block">Favorite Genres</span>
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
                  className={`min-h-[38px] px-3.5 py-1.5 rounded-full text-xs font-semibold border cursor-pointer transition-all ${
                    active
                      ? 'bg-white border-white text-black'
                      : 'bg-[#09090b] border-white/[0.08] text-zinc-400 hover:text-zinc-200'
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

      {/* Linked Accounts */}
      <LinkedAccountsPanel
        linkedAccounts={linkedAccounts}
        onLink={onLinkAccount}
        onUnlink={onUnlinkAccount}
        hasSubscription={hasTrackedSubscription}
      />

      {/* Subscription & Expenditure Manager */}
      <div className="rounded-2xl bg-[#121216] border border-white/[0.08] p-6 space-y-5">
        <div>
          <h2 className="text-lg font-bold text-white tracking-tight">Subscription &amp; Spend Manager</h2>
          <p className="text-xs text-zinc-400 mt-0.5">
            Monthly, annual, and potential savings figures are computed strictly from your exact user-entered plan prices.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="p-4 rounded-2xl bg-[#09090b] border border-white/[0.07]">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-zinc-400">Monthly Spend</span>
            <div className="text-2xl font-extrabold text-white mt-1 tabular-nums">
              {formatPriceCents(subMetrics.primary.monthlyCents, subMetrics.primary.currency)}{' '}
              <span className="text-xs font-medium text-zinc-500">{subMetrics.primary.currency}/mo</span>
            </div>
          </div>
          <div className="p-4 rounded-2xl bg-[#09090b] border border-white/[0.07]">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-zinc-400">Annual Spend</span>
            <div className="text-2xl font-extrabold text-white mt-1 tabular-nums">
              {formatPriceCents(subMetrics.primary.annualCents, subMetrics.primary.currency)}{' '}
              <span className="text-xs font-medium text-zinc-500">{subMetrics.primary.currency}/yr</span>
            </div>
          </div>
          <div className="p-4 rounded-2xl bg-emerald-950/20 border border-emerald-500/35">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-emerald-300">
              Potential Annual Savings
            </span>
            <div className="text-2xl font-extrabold text-emerald-300 mt-1 tabular-nums">
              {formatPriceCents(
                subMetrics.primary.underutilizedAnnualCents + subMetrics.primary.pausedAnnualCents,
                subMetrics.primary.currency
              )}{' '}
              <span className="text-xs font-medium">{subMetrics.primary.currency}/yr</span>
            </div>
          </div>
        </div>

        {/* Visual Monthly Breakdown Bar */}
        {totalMonthlyCents > 0 && activePrimarySubs.length > 0 && (
          <div className="p-4 rounded-2xl bg-[#09090b] border border-white/[0.07] space-y-2.5">
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold text-zinc-300">Monthly Spend Breakdown</span>
              <span className="text-zinc-500">{activePrimarySubs.length} active plan(s)</span>
            </div>
            <div className="h-2.5 w-full rounded-full bg-white/[0.06] overflow-hidden flex gap-0.5">
              {activePrimarySubs.map((sub) => {
                const monthly = sub.billing_cycle === 'annual' ? Math.round(sub.price_cents / 12) : sub.price_cents;
                const pct = Math.max(4, Math.round((monthly / totalMonthlyCents) * 100));
                const provider = PROVIDER_BY_ID[sub.provider_id];
                return (
                  <div
                    key={sub.id}
                    title={`${provider?.shortName || sub.custom_service_name || sub.provider_id}: ${formatPriceCents(monthly, sub.currency)}/mo`}
                    style={{
                      width: `${pct}%`,
                      backgroundColor: provider?.accent || '#e50914',
                    }}
                    className="h-full rounded-full transition-all"
                  />
                );
              })}
            </div>
          </div>
        )}

        {/* Add Subscription Form */}
        <form onSubmit={handleSubmitSubscription} className="p-4 rounded-2xl bg-[#09090b] border border-white/[0.07] space-y-3">
          <div className="text-xs font-bold text-white">Add Streaming Subscription</div>
          {subFormError && (
            <div className="p-2.5 rounded-xl bg-rose-500/15 border border-rose-500/35 text-xs text-rose-200">
              {subFormError}
            </div>
          )}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            <select
              value={subForm.provider_id}
              onChange={(e) => setSubForm((f) => ({ ...f, provider_id: e.target.value }))}
              aria-label="Streaming Service"
              className="min-h-[44px] rounded-xl bg-[#121216] border border-white/[0.08] px-3 py-2 text-xs text-white outline-none"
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
                className="min-h-[44px] rounded-xl bg-[#121216] border border-white/[0.08] px-3 py-2 text-xs text-white placeholder:text-zinc-500 outline-none"
              />
            )}

            <input
              type="text"
              value={subForm.plan_name}
              onChange={(e) => setSubForm((f) => ({ ...f, plan_name: e.target.value }))}
              placeholder="Plan name (e.g. Standard, Duo)"
              className="min-h-[44px] rounded-xl bg-[#121216] border border-white/[0.08] px-3 py-2 text-xs text-white placeholder:text-zinc-500 outline-none"
            />

            <div className="flex gap-1.5">
              <select
                value={subForm.currency}
                onChange={(e) => setSubForm((f) => ({ ...f, currency: e.target.value }))}
                aria-label="Currency"
                className="min-h-[44px] rounded-xl bg-[#121216] border border-white/[0.08] px-2.5 py-2 text-xs font-bold text-zinc-200 outline-none"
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
                className="flex-1 min-h-[44px] rounded-xl bg-[#121216] border border-white/[0.08] px-3 py-2 text-xs text-white placeholder:text-zinc-500 outline-none"
              />
            </div>

            <select
              value={subForm.billing_cycle}
              onChange={(e) => setSubForm((f) => ({ ...f, billing_cycle: e.target.value }))}
              aria-label="Billing Cycle"
              className="min-h-[44px] rounded-xl bg-[#121216] border border-white/[0.08] px-3 py-2 text-xs text-white outline-none"
            >
              <option value="monthly">Monthly (/mo)</option>
              <option value="annual">Annual (/yr)</option>
            </select>

            <input
              type="date"
              value={subForm.billing_start_date}
              onChange={(e) => setSubForm((f) => ({ ...f, billing_start_date: e.target.value }))}
              aria-label="Billing date"
              className="min-h-[44px] rounded-xl bg-[#121216] border border-white/[0.08] px-3 py-2 text-xs text-white outline-none"
            />

            <input
              type="date"
              value={subForm.renewal_date}
              onChange={(e) => setSubForm((f) => ({ ...f, renewal_date: e.target.value }))}
              aria-label="Renewal date"
              className="min-h-[44px] rounded-xl bg-[#121216] border border-white/[0.08] px-3 py-2 text-xs text-white outline-none"
            />
          </div>
          <button
            type="submit"
            className="min-h-[44px] px-5 py-2 rounded-xl bg-white hover:bg-zinc-200 text-xs font-bold text-black cursor-pointer transition-colors"
          >
            Save Subscription
          </button>
        </form>

        {/* Subscription Rows */}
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
                className="p-4 rounded-2xl bg-[#09090b] border border-white/[0.07] flex flex-wrap items-center justify-between gap-3"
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
                    <span className="text-xs font-bold text-white">{sub.plan_name}</span>
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase border ${
                        sub.status === 'active'
                          ? 'bg-emerald-500/15 border-emerald-500/35 text-emerald-300'
                          : 'bg-white/[0.05] border-white/10 text-zinc-400'
                      }`}
                    >
                      {sub.status}
                    </span>
                  </div>
                  <p className="text-[11px] text-zinc-500 mt-1">
                    Billed: {sub.billing_start_date} · Renews: {sub.renewal_date}
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <span className="text-sm font-extrabold text-white mr-2 tabular-nums">
                    {formatPriceCents(sub.price_cents, sub.currency)}{' '}
                    <span className="text-xs font-normal text-zinc-400">
                      {sub.currency}/{sub.billing_cycle === 'annual' ? 'yr' : 'mo'}
                    </span>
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
                    className="min-h-[44px] px-3.5 py-1.5 rounded-xl bg-white/[0.06] hover:bg-white/10 border border-white/[0.08] text-xs font-semibold text-zinc-200 cursor-pointer transition-colors"
                  >
                    {sub.status === 'active' ? 'Pause' : 'Resume'}
                  </button>
                  <button
                    type="button"
                    onClick={() => onRemoveSubscription(sub.id)}
                    aria-label="Delete subscription"
                    className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/30 text-rose-300 cursor-pointer transition-colors"
                  >
                    <SvgIcon name="trash" className="w-4 h-4" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Backend Security Guard */}
      <div className="rounded-2xl bg-[#121216] border border-white/[0.08] p-6 space-y-3">
        <div className="flex items-center gap-2">
          <SvgIcon name="shield" className="w-5 h-5 text-emerald-400" />
          <h3 className="text-base font-bold text-white">Supabase &amp; Edge Proxy Security Guard</h3>
        </div>
        <p className="text-xs text-zinc-400">
          Privileged keys (<code className="text-zinc-300">service_role</code>, <code className="text-zinc-300">sb_secret_</code>, or OpenAI <code className="text-zinc-300">sk-...</code>) are strictly blocked from frontend configuration.
        </p>
        {backendStatusMsg && (
          <div className="p-3 rounded-xl bg-[#09090b] border border-white/10 text-xs text-zinc-200">
            {backendStatusMsg}
          </div>
        )}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <input
            type="url"
            value={backendCfg.supabaseUrl}
            onChange={(e) => setBackendCfg((c) => ({ ...c, supabaseUrl: e.target.value }))}
            placeholder="https://your-project.supabase.co"
            className="min-h-[44px] rounded-xl bg-[#09090b] border border-white/[0.08] px-3.5 py-2 text-xs text-white placeholder:text-zinc-500 outline-none"
          />
          <input
            type="password"
            value={backendCfg.supabaseAnonKey}
            onChange={(e) => setBackendCfg((c) => ({ ...c, supabaseAnonKey: e.target.value }))}
            placeholder="Publishable Anon Key (eyJ... or sb_publishable_...)"
            className="min-h-[44px] rounded-xl bg-[#09090b] border border-white/[0.08] px-3.5 py-2 text-xs text-white placeholder:text-zinc-500 outline-none"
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
          className="min-h-[44px] px-4 py-2 rounded-xl bg-white/[0.08] hover:bg-white/15 border border-white/10 text-xs font-semibold text-white cursor-pointer transition-colors"
        >
          Validate &amp; Save Keys
        </button>
      </div>

      {/* Privacy & Account Deletion */}
      <div className="rounded-2xl bg-[#121216] border border-white/[0.08] p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="text-base font-bold text-white">Privacy, Analytics Consent &amp; Account Deletion</h3>
            <p className="text-xs text-zinc-400">
              Control telemetry consent, inspect production readiness, or permanently erase your account and data.
            </p>
          </div>
          <button
            type="button"
            onClick={onOpenLaunchHub}
            className="min-h-[44px] px-4 py-2 rounded-xl bg-white/[0.07] hover:bg-white/15 border border-white/10 text-xs font-semibold text-white cursor-pointer transition-colors"
          >
            Open Launch Readiness Hub
          </button>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 p-4 rounded-2xl bg-[#09090b] border border-white/[0.07]">
          <div>
            <div className="text-xs font-bold text-white">Opt-In Analytics &amp; Diagnostic Telemetry</div>
            <div className="text-[11px] text-zinc-400 mt-0.5">
              {analyticsConsent
                ? `Opted in (${analyticsEvents.length} session events recorded locally).`
                : 'Opted out: Zero analytics events are recorded.'}
            </div>
          </div>
          <button
            type="button"
            onClick={onToggleAnalyticsConsent}
            aria-pressed={analyticsConsent}
            className={`min-h-[44px] px-4 py-2 rounded-xl text-xs font-semibold border cursor-pointer transition-colors ${
              analyticsConsent
                ? 'bg-emerald-500/15 border-emerald-400/50 text-emerald-300'
                : 'bg-white/[0.05] border-white/10 text-zinc-300 hover:bg-white/10'
            }`}
          >
            {analyticsConsent ? 'Enabled (Opt-Out)' : 'Disabled (Opt-In)'}
          </button>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 p-4 rounded-2xl bg-rose-950/15 border border-rose-500/30">
          <div>
            <div className="text-xs font-bold text-rose-200">Delete Account &amp; Associated Data</div>
            <div className="text-[11px] text-zinc-400 mt-0.5">
              Complies with Apple App Store Guideline 5.1.1(v) &amp; Google Play User Data Deletion requirements.
            </div>
          </div>
          <button
            type="button"
            onClick={onOpenAccountDeletion}
            className="min-h-[44px] px-4 py-2 rounded-xl bg-rose-600/20 hover:bg-rose-600/35 border border-rose-500/45 text-xs font-bold text-rose-200 cursor-pointer transition-colors"
          >
            Delete Account...
          </button>
        </div>
      </div>
    </div>
  );
};

export default ProfileScreen;
