import { useState, useEffect, useCallback, useMemo } from 'react';
import { adminApi } from '../services/authApi.js';
import { useEscapeKey } from '../hooks/useEscapeKey.js';
import SvgIcon from '../components/common/SvgIcon.jsx';

const ROLE_STYLES = {
  admin: 'bg-[#e50914]/20 border-[#e50914]/45 text-red-200',
  moderator: 'bg-amber-500/15 border-amber-400/40 text-amber-200',
  member: 'bg-white/[0.06] border-white/10 text-zinc-300',
};

function ResetPasswordModal({ user, onClose, onDone, notify }) {
  const [customPass, setCustomPass] = useState('');
  const [sendEmail, setSendEmail] = useState(true);
  const [sendSms, setSendSms] = useState(false);
  const [smsMethod, setSmsMethod] = useState('carrier_gateway');
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');

  useEscapeKey(Boolean(user), onClose);
  if (!user) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const res = await adminApi.resetPassword(user.id, {
        newPassword: customPass.trim() || undefined,
        sendEmail,
        sendSms,
        smsMethod,
      });
      setResult(res);
      notify(`Password reset for @${user.username}`);
      onDone();
    } catch (err) {
      setError(err?.message || 'Password reset failed');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`Reset password for ${user.username}`}
      onClick={onClose}
      className="fixed inset-0 z-[10002] flex items-center justify-center p-4 bg-black/80 backdrop-blur-md overflow-y-auto"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-lg rounded-2xl bg-[#121216] border border-white/10 p-6 space-y-4 shadow-2xl my-auto animate-fade-in"
      >
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-base font-bold text-white">Reset Password</h3>
            <p className="text-xs text-zinc-400">
              @{user.username} ({user.email})
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close Reset Password Modal"
            className="min-h-[44px] min-w-[44px] rounded-full bg-white/[0.06] hover:bg-white/10 border border-white/10 text-zinc-300 flex items-center justify-center cursor-pointer"
          >
            <SvgIcon name="x" className="w-4 h-4" />
          </button>
        </div>

        {error && (
          <div className="p-3 rounded-xl bg-rose-950/40 border border-rose-500/40 text-xs text-rose-200">
            {error}
          </div>
        )}

        {result ? (
          <div className="space-y-3">
            <div className="p-4 rounded-xl bg-emerald-950/25 border border-emerald-500/35 space-y-1.5">
              <div className="text-xs font-bold text-emerald-300">Password Updated Successfully</div>
              <div className="text-xs text-zinc-300">
                Temporary Password:{' '}
                <code className="px-2 py-0.5 rounded bg-black/60 text-white font-mono select-all">
                  {result.temporaryPassword}
                </code>
              </div>
            </div>

            {result.deliveries?.email && (
              <div
                className={`p-3 rounded-xl border text-xs ${
                  result.deliveries.email.ok
                    ? 'bg-[#09090b] border-white/10 text-zinc-200'
                    : 'bg-rose-950/30 border-rose-500/35 text-rose-200'
                }`}
              >
                {result.deliveries.email.ok ? (
                  <div className="space-y-1">
                    <div>
                      Email sent via {result.deliveries.email.smtpHost} ({result.deliveries.email.smtpMode})
                    </div>
                    {result.deliveries.email.previewUrl && (
                      <a
                        href={result.deliveries.email.previewUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-emerald-400 hover:underline font-semibold"
                      >
                        View Delivered Email on Ethereal <SvgIcon name="external" className="w-3 h-3" />
                      </a>
                    )}
                  </div>
                ) : (
                  <div>Email error: {result.deliveries.email.error}</div>
                )}
              </div>
            )}

            {result.deliveries?.sms && (
              <div
                className={`p-3 rounded-xl border text-xs ${
                  result.deliveries.sms.ok
                    ? 'bg-[#09090b] border-white/10 text-zinc-200'
                    : 'bg-rose-950/30 border-rose-500/35 text-rose-200'
                }`}
              >
                {result.deliveries.sms.ok ? (
                  <div className="space-y-1">
                    <div>SMS sent via {result.deliveries.sms.providerLabel}</div>
                    {result.deliveries.sms.previewUrl && (
                      <a
                        href={result.deliveries.sms.previewUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-emerald-400 hover:underline font-semibold"
                      >
                        View Carrier Gateway SMS <SvgIcon name="external" className="w-3 h-3" />
                      </a>
                    )}
                  </div>
                ) : (
                  <div>SMS error: {result.deliveries.sms.error}</div>
                )}
              </div>
            )}

            <button
              type="button"
              onClick={onClose}
              className="w-full min-h-[44px] rounded-xl bg-white hover:bg-zinc-200 text-xs font-bold text-black cursor-pointer"
            >
              Done
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-1.5">
              <label htmlFor="reset-pass-input" className="block text-xs font-semibold text-zinc-300">
                New Password (leave blank to auto-generate a secure temporary password)
              </label>
              <input
                id="reset-pass-input"
                type="text"
                value={customPass}
                onChange={(e) => setCustomPass(e.target.value)}
                placeholder="Auto-generate secure password (or min 8 chars)"
                className="w-full min-h-[44px] rounded-xl bg-[#09090b] border border-white/10 px-3.5 py-2 text-xs text-white placeholder:text-zinc-500 outline-none"
              />
            </div>

            <div className="space-y-2 p-3.5 rounded-xl bg-[#09090b] border border-white/[0.07]">
              <label className="flex items-center gap-2.5 text-xs text-zinc-200 cursor-pointer">
                <input
                  type="checkbox"
                  checked={sendEmail}
                  onChange={(e) => setSendEmail(e.target.checked)}
                />
                <span>Email temporary password to {user.email} via external SMTP</span>
              </label>

              <label className="flex items-center gap-2.5 text-xs text-zinc-200 cursor-pointer">
                <input
                  type="checkbox"
                  checked={sendSms}
                  onChange={(e) => setSendSms(e.target.checked)}
                />
                <span>Send free SMS alert to {user.phone || 'user phone'}</span>
              </label>

              {sendSms && (
                <select
                  value={smsMethod}
                  onChange={(e) => setSmsMethod(e.target.value)}
                  className="w-full min-h-[40px] mt-1 rounded-lg bg-[#121216] border border-white/10 px-3 py-1.5 text-xs text-zinc-200 outline-none"
                >
                  <option value="carrier_gateway">Free Carrier Email-to-SMS Gateway (Unlimited)</option>
                  <option value="textbelt">Textbelt Free/Open-Source API (1 free/day)</option>
                </select>
              )}
            </div>

            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={onClose}
                className="min-h-[44px] px-4 py-2 rounded-xl bg-white/[0.06] border border-white/10 text-xs font-semibold text-zinc-200 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="min-h-[44px] px-4 py-2 rounded-xl bg-[#e50914] hover:bg-[#f6121d] disabled:opacity-50 text-xs font-bold text-white cursor-pointer"
              >
                {submitting ? 'Resetting...' : 'Reset Password'}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}

function SendEmailModal({ user, smtpMode, onClose, onSent, onOpenServerTab, notify }) {
  const [toEmail, setToEmail] = useState(user?.email || '');
  const [subject, setSubject] = useState('Streamallfy Account Update');
  const [message, setMessage] = useState(
    user ? `Hi ${user.displayName},\n\nYour Streamallfy account is active. Let us know if you need anything!` : ''
  );
  const [sending, setSending] = useState(false);
  const [receipt, setReceipt] = useState(null);
  const [error, setError] = useState('');

  useEscapeKey(Boolean(user), onClose);
  if (!user) return null;

  const isSandbox = smtpMode !== 'custom';

  const handleSend = async (e) => {
    e.preventDefault();
    setError('');
    setSending(true);
    try {
      const res = await adminApi.sendEmail(user.id, { to: toEmail, subject, message });
      setReceipt(res.delivery);
      notify(`Email dispatched to ${toEmail}`);
      onSent();
    } catch (err) {
      setError(err?.message || 'Failed to send email');
    } finally {
      setSending(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`Send email to ${user.email}`}
      onClick={onClose}
      className="fixed inset-0 z-[10002] flex items-center justify-center p-4 bg-black/80 backdrop-blur-md overflow-y-auto"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-lg rounded-2xl bg-[#121216] border border-white/10 p-6 space-y-4 shadow-2xl my-auto animate-fade-in"
      >
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-base font-bold text-white">Send External Email</h3>
            <p className="text-xs text-zinc-400">User: {user.displayName} (@{user.username})</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close Email Modal"
            className="min-h-[44px] min-w-[44px] rounded-full bg-white/[0.06] hover:bg-white/10 border border-white/10 text-zinc-300 flex items-center justify-center cursor-pointer"
          >
            <SvgIcon name="x" className="w-4 h-4" />
          </button>
        </div>

        {isSandbox && (
          <div className="p-3 rounded-xl bg-amber-950/30 border border-amber-500/35 text-xs text-amber-200 space-y-1">
            <div className="font-bold">Sandbox Mode (Ethereal SMTP)</div>
            <p>
              Emails are captured at <code>ethereal.email</code> for preview and will <strong>not</strong> arrive in a real inbox until you add Gmail/Brevo/Outlook SMTP in{' '}
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onOpenServerTab();
                }}
                className="underline font-bold text-white cursor-pointer"
              >
                Email &amp; SMS Server
              </button>.
            </p>
          </div>
        )}

        {error && (
          <div className="p-3 rounded-xl bg-rose-950/40 border border-rose-500/40 text-xs text-rose-200">
            {error}
          </div>
        )}

        {receipt ? (
          <div className="space-y-3">
            <div className="p-4 rounded-xl bg-emerald-950/25 border border-emerald-500/35 text-xs text-emerald-200 space-y-1.5">
              <div className="font-bold">
                {receipt.isSandbox ? 'Captured in Ethereal Sandbox' : 'Delivered'} via {receipt.smtpHost} ({receipt.smtpMode})
              </div>
              <div className="font-mono text-[11px] text-zinc-300">Message ID: {receipt.messageId}</div>
              {receipt.previewUrl && (
                <a
                  href={receipt.previewUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-white underline font-semibold pt-1"
                >
                  Open Email Preview in Browser <SvgIcon name="external" className="w-3.5 h-3.5" />
                </a>
              )}
            </div>
            <button
              type="button"
              onClick={onClose}
              className="w-full min-h-[44px] rounded-xl bg-white hover:bg-zinc-200 text-xs font-bold text-black cursor-pointer"
            >
              Close
            </button>
          </div>
        ) : (
          <form onSubmit={handleSend} className="space-y-3.5">
            <div className="space-y-1">
              <label className="text-xs font-semibold text-zinc-300 block">Recipient Email</label>
              <input
                type="email"
                required
                value={toEmail}
                onChange={(e) => setToEmail(e.target.value)}
                className="w-full min-h-[44px] rounded-xl bg-[#09090b] border border-white/10 px-3.5 py-2 text-xs text-white outline-none"
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-semibold text-zinc-300 block">Subject</label>
              <input
                type="text"
                required
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                className="w-full min-h-[44px] rounded-xl bg-[#09090b] border border-white/10 px-3.5 py-2 text-xs text-white outline-none"
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-semibold text-zinc-300 block">Message</label>
              <textarea
                rows={4}
                required
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                className="w-full rounded-xl bg-[#09090b] border border-white/10 p-3.5 text-xs text-white outline-none"
              />
            </div>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={onClose}
                className="min-h-[44px] px-4 py-2 rounded-xl bg-white/[0.06] border border-white/10 text-xs font-semibold text-zinc-200 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={sending}
                className="min-h-[44px] px-4 py-2 rounded-xl bg-white hover:bg-zinc-200 disabled:opacity-50 text-xs font-bold text-black cursor-pointer"
              >
                {sending ? 'Sending...' : 'Send Email'}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}

function SendSmsModal({ user, carriers, smtpMode, onClose, onSent, onOpenServerTab, notify }) {
  const isSandboxSmtp = smtpMode !== 'custom';
  const [phone, setPhone] = useState(user?.phone || '');
  const [carrier, setCarrier] = useState(user?.carrier || 'verizon');
  const [method, setMethod] = useState(isSandboxSmtp ? 'ntfy' : 'carrier_gateway');
  const defaultDigits = String(user?.phone || '').replace(/\D/g, '').slice(-10) || (user?.username || 'alerts');
  const [ntfyTopic, setNtfyTopic] = useState(`streamallfy-${defaultDigits}`);
  const [message, setMessage] = useState(
    user ? `Streamallfy: Hi ${user.displayName}, check your inbox for an update from Admin.` : ''
  );
  const [sending, setSending] = useState(false);
  const [receipt, setReceipt] = useState(null);
  const [error, setError] = useState('');

  useEscapeKey(Boolean(user), onClose);
  if (!user) return null;

  const handleSend = async (e) => {
    e.preventDefault();
    setError('');
    setSending(true);
    try {
      const res = await adminApi.sendSms(user.id, { phone, carrier, method, ntfyTopic, message });
      setReceipt(res.delivery);
      notify(method === 'ntfy' ? `Push alert sent to ntfy topic ${res.delivery.ntfyTopic}` : `SMS sent to ${phone}`);
      onSent();
    } catch (err) {
      setError(err?.message || 'Failed to send text/alert');
    } finally {
      setSending(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`Send text message to ${user.displayName}`}
      onClick={onClose}
      className="fixed inset-0 z-[10002] flex items-center justify-center p-4 bg-black/80 backdrop-blur-md overflow-y-auto"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-lg rounded-2xl bg-[#121216] border border-white/10 p-6 space-y-4 shadow-2xl my-auto animate-fade-in"
      >
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-base font-bold text-white">Send Free Text (SMS)</h3>
            <p className="text-xs text-zinc-400">Recipient: {user.displayName} (@{user.username})</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close SMS Modal"
            className="min-h-[44px] min-w-[44px] rounded-full bg-white/[0.06] hover:bg-white/10 border border-white/10 text-zinc-300 flex items-center justify-center cursor-pointer"
          >
            <SvgIcon name="x" className="w-4 h-4" />
          </button>
        </div>

        {method === 'carrier_gateway' && isSandboxSmtp && (
          <div className="p-3 rounded-xl bg-amber-950/30 border border-amber-500/35 text-xs text-amber-200 space-y-1">
            <div className="font-bold">Carrier Gateway Requires Real SMTP</div>
            <p>
              Carrier Email-to-SMS uses your SMTP server. While SMTP is in Ethereal sandbox mode, carrier SMS won&rsquo;t reach a phone—use <strong>ntfy.sh (100% Free Phone Push)</strong> below or configure Gmail/Brevo SMTP in{' '}
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onOpenServerTab();
                }}
                className="underline font-bold text-white cursor-pointer"
              >
                Email &amp; SMS Server
              </button>.
            </p>
          </div>
        )}

        {method === 'textbelt' && (
          <div className="p-3 rounded-xl bg-amber-950/30 border border-amber-500/35 text-xs text-amber-200 space-y-1">
            <div className="font-bold">Textbelt Free Public Key Note</div>
            <p>
              Textbelt&rsquo;s free <code>textbelt</code> key is blocked in the US/several regions due to abuse. Use a paid/self-hosted Textbelt key, <strong>Carrier Email-to-SMS</strong> (with real SMTP), or <strong>ntfy.sh</strong> (free open-source phone push).
            </p>
          </div>
        )}

        {error && (
          <div className="p-3 rounded-xl bg-rose-950/40 border border-rose-500/40 text-xs text-rose-200">
            {error}
          </div>
        )}

        {receipt ? (
          <div className="space-y-3">
            <div className="p-4 rounded-xl bg-emerald-950/25 border border-emerald-500/35 text-xs text-emerald-200 space-y-1.5">
              <div className="font-bold">Text Dispatched via {receipt.providerLabel}</div>
              {receipt.gatewayAddress && (
                <div className="font-mono text-[11px] text-zinc-300">Gateway: {receipt.gatewayAddress}</div>
              )}
              {receipt.ntfyUrl && (
                <div className="space-y-1">
                  <div className="font-mono text-[11px] text-zinc-300">
                    ntfy Topic: <strong>{receipt.ntfyTopic}</strong>
                  </div>
                  <p className="text-[11px] text-zinc-300">
                    Subscribe to <code>{receipt.ntfyTopic}</code> in the free open-source <strong>ntfy</strong> iOS/Android app or open:
                  </p>
                  <a
                    href={receipt.ntfyUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-white underline font-semibold"
                  >
                    {receipt.ntfyUrl} <SvgIcon name="external" className="w-3.5 h-3.5" />
                  </a>
                </div>
              )}
              {receipt.textId && !receipt.ntfyUrl && (
                <div className="font-mono text-[11px] text-zinc-300">
                  Textbelt ID: {receipt.textId} (Remaining quota: {receipt.quotaRemaining})
                </div>
              )}
              {receipt.previewUrl && (
                <a
                  href={receipt.previewUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-white underline font-semibold pt-1"
                >
                  Inspect Carrier Gateway Dispatch <SvgIcon name="external" className="w-3.5 h-3.5" />
                </a>
              )}
            </div>
            <button
              type="button"
              onClick={onClose}
              className="w-full min-h-[44px] rounded-xl bg-white hover:bg-zinc-200 text-xs font-bold text-black cursor-pointer"
            >
              Close
            </button>
          </div>
        ) : (
          <form onSubmit={handleSend} className="space-y-3.5">
            <div className="space-y-1">
              <label className="text-xs font-semibold text-zinc-300 block">Free Phone Delivery Method</label>
              <select
                value={method}
                onChange={(e) => setMethod(e.target.value)}
                className="w-full min-h-[44px] rounded-xl bg-[#09090b] border border-white/10 px-3 py-2 text-xs text-white outline-none"
              >
                <option value="carrier_gateway">Free Carrier Email-to-SMS Gateway (Unlimited, needs Real SMTP)</option>
                <option value="ntfy">ntfy.sh (100% Free Open-Source Phone Push — zero config)</option>
                <option value="textbelt">Textbelt API (Requires paid or self-hosted key in US)</option>
              </select>
            </div>

            {method === 'ntfy' ? (
              <div className="space-y-1">
                <label className="text-xs font-semibold text-zinc-300 block">ntfy Topic Name (Free Open-Source App)</label>
                <input
                  type="text"
                  required
                  value={ntfyTopic}
                  onChange={(e) => setNtfyTopic(e.target.value)}
                  placeholder="streamallfy-2012896157"
                  className="w-full min-h-[44px] rounded-xl bg-[#09090b] border border-white/10 px-3.5 py-2 text-xs font-mono text-white outline-none"
                />
                <p className="text-[11px] text-zinc-500">
                  Install the free open-source <strong>ntfy</strong> app on iOS/Android and subscribe to this topic for instant phone notifications.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-zinc-300 block">Phone Number</label>
                  <input
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+15551234567"
                    className="w-full min-h-[44px] rounded-xl bg-[#09090b] border border-white/10 px-3.5 py-2 text-xs text-white outline-none"
                  />
                </div>
                {method === 'carrier_gateway' && (
                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-zinc-300 block">US Carrier</label>
                    <select
                      value={carrier}
                      onChange={(e) => setCarrier(e.target.value)}
                      className="w-full min-h-[44px] rounded-xl bg-[#09090b] border border-white/10 px-3 py-2 text-xs text-white outline-none"
                    >
                      {Object.entries(carriers).map(([id, info]) => (
                        <option key={id} value={id}>
                          {info.label}
                        </option>
                      ))}
                    </select>
                  </div>
                )}
              </div>
            )}

            <div className="space-y-1">
              <div className="flex justify-between text-xs">
                <label className="font-semibold text-zinc-300">Text Message</label>
                <span className="text-zinc-500 tabular-nums">{message.length}/160</span>
              </div>
              <textarea
                rows={3}
                required
                maxLength={160}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                className="w-full rounded-xl bg-[#09090b] border border-white/10 p-3.5 text-xs text-white outline-none"
              />
            </div>

            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={onClose}
                className="min-h-[44px] px-4 py-2 rounded-xl bg-white/[0.06] border border-white/10 text-xs font-semibold text-zinc-200 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={sending}
                className="min-h-[44px] px-4 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 disabled:opacity-50 text-xs font-bold text-black cursor-pointer"
              >
                {sending ? 'Sending SMS...' : 'Send Free Text'}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}

function EditUserModal({ user, carriers, onClose, onSaved, notify }) {
  const [displayName, setDisplayName] = useState(user?.displayName || '');
  const [email, setEmail] = useState(user?.email || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [carrier, setCarrier] = useState(user?.carrier || 'verizon');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEscapeKey(Boolean(user), onClose);
  if (!user) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSaving(true);
    try {
      const res = await adminApi.updateUser(user.id, { displayName, email, phone, carrier });
      notify(`Updated @${user.username}`);
      onSaved(res.user);
      onClose();
    } catch (err) {
      setError(err?.message || 'Failed to update user');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`Edit ${user.username}`}
      onClick={onClose}
      className="fixed inset-0 z-[10002] flex items-center justify-center p-4 bg-black/80 backdrop-blur-md overflow-y-auto"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-lg rounded-2xl bg-[#121216] border border-white/10 p-6 space-y-4 shadow-2xl my-auto animate-fade-in"
      >
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-base font-bold text-white">Edit User Details</h3>
            <p className="text-xs text-zinc-400">@{user.username}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close Edit User Modal"
            className="min-h-[44px] min-w-[44px] rounded-full bg-white/[0.06] hover:bg-white/10 border border-white/10 text-zinc-300 flex items-center justify-center cursor-pointer"
          >
            <SvgIcon name="x" className="w-4 h-4" />
          </button>
        </div>

        {error && (
          <div className="p-3 rounded-xl bg-rose-950/40 border border-rose-500/40 text-xs text-rose-200">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-3.5">
          <div className="space-y-1">
            <label className="text-xs font-semibold text-zinc-300 block">Display Name</label>
            <input
              type="text"
              required
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              className="w-full min-h-[44px] rounded-xl bg-[#09090b] border border-white/10 px-3.5 py-2 text-xs text-white outline-none"
            />
          </div>
          <div className="space-y-1">
            <label className="text-xs font-semibold text-zinc-300 block">Email Address</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full min-h-[44px] rounded-xl bg-[#09090b] border border-white/10 px-3.5 py-2 text-xs text-white outline-none"
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1">
              <label className="text-xs font-semibold text-zinc-300 block">Phone Number</label>
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+15551234567"
                className="w-full min-h-[44px] rounded-xl bg-[#09090b] border border-white/10 px-3.5 py-2 text-xs text-white outline-none"
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-semibold text-zinc-300 block">US Carrier</label>
              <select
                value={carrier}
                onChange={(e) => setCarrier(e.target.value)}
                className="w-full min-h-[44px] rounded-xl bg-[#09090b] border border-white/10 px-3 py-2 text-xs text-white outline-none"
              >
                {Object.entries(carriers).map(([id, info]) => (
                  <option key={id} value={id}>
                    {info.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-1">
            <button
              type="button"
              onClick={onClose}
              className="min-h-[44px] px-4 py-2 rounded-xl bg-white/[0.06] border border-white/10 text-xs font-semibold text-zinc-200 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="min-h-[44px] px-4 py-2 rounded-xl bg-white hover:bg-zinc-200 disabled:opacity-50 text-xs font-bold text-black cursor-pointer"
            >
              {saving ? 'Saving...' : 'Save Changes'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default function AdminScreen({ currentUser, onCurrentUserUpdated, notify }) {
  const [subTab, setSubTab] = useState('users'); // 'users' | 'messaging'
  const [users, setUsers] = useState([]);
  const [carriers, setCarriers] = useState({});
  const [messaging, setMessaging] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Filters
  const [query, setQuery] = useState('');
  const [roleFilter, setRoleFilter] = useState('ALL');

  // Add User Form
  const [showAddForm, setShowAddForm] = useState(false);
  const [newUser, setNewUser] = useState({
    username: '',
    displayName: '',
    email: '',
    phone: '',
    carrier: 'verizon',
    role: 'member',
    password: '',
  });

  // Modals
  const [editTarget, setEditTarget] = useState(null);
  const [resetTarget, setResetTarget] = useState(null);
  const [emailTarget, setEmailTarget] = useState(null);
  const [smsTarget, setSmsTarget] = useState(null);

  // SMTP / SMS config form
  const [smtpForm, setSmtpForm] = useState({
    host: '',
    port: 587,
    secure: false,
    user: '',
    pass: '',
    from: '',
  });
  const [smsForm, setSmsForm] = useState({
    defaultProvider: 'carrier_gateway',
    textbeltUrl: 'https://textbelt.com/text',
    textbeltKey: 'textbelt',
  });
  const [smtpStatus, setSmtpStatus] = useState('');

  const loadAll = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [uRes, mRes] = await Promise.all([adminApi.listUsers(), adminApi.getMessaging()]);
      setUsers(uRes.users || []);
      setCarriers(uRes.carriers || {});
      setMessaging(mRes);
      setSmtpForm({
        host: mRes.smtp?.host || '',
        port: mRes.smtp?.port || 587,
        secure: Boolean(mRes.smtp?.secure),
        user: mRes.smtp?.user || '',
        pass: '',
        from: mRes.smtp?.from || '',
      });
      setSmsForm({
        defaultProvider: mRes.sms?.defaultProvider || 'carrier_gateway',
        textbeltUrl: mRes.sms?.textbeltUrl || 'https://textbelt.com/text',
        textbeltKey: mRes.sms?.textbeltKey || 'textbelt',
      });
    } catch (err) {
      setError(err?.message || 'Failed to load admin console');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  const filteredUsers = useMemo(() => {
    const q = query.trim().toLowerCase();
    return users.filter((u) => {
      if (roleFilter !== 'ALL' && u.role !== roleFilter) return false;
      if (!q) return true;
      return (
        u.username.toLowerCase().includes(q) ||
        u.displayName.toLowerCase().includes(q) ||
        u.email.toLowerCase().includes(q) ||
        (u.phone || '').toLowerCase().includes(q)
      );
    });
  }, [users, query, roleFilter]);

  const handleRoleChange = async (userId, role) => {
    try {
      const res = await adminApi.updateUser(userId, { role });
      setUsers((prev) => prev.map((u) => (u.id === userId ? res.user : u)));
      notify(`Updated role to ${role}`);
    } catch (err) {
      notify(err?.message || 'Could not update role');
    }
  };

  const handleToggleLock = async (user) => {
    const nextStatus = user.status === 'active' ? 'locked' : 'active';
    try {
      const res = await adminApi.updateUser(user.id, { status: nextStatus });
      setUsers((prev) => prev.map((u) => (u.id === user.id ? res.user : u)));
      notify(`${nextStatus === 'locked' ? 'Locked' : 'Unlocked'} @${user.username}`);
    } catch (err) {
      notify(err?.message || 'Could not update status');
    }
  };

  const handleCreateUser = async (e) => {
    e.preventDefault();
    try {
      const res = await adminApi.createUser(newUser);
      setUsers((prev) => [...prev, res.user]);
      setNewUser({
        username: '',
        displayName: '',
        email: '',
        phone: '',
        carrier: 'verizon',
        role: 'member',
        password: '',
      });
      setShowAddForm(false);
      notify(`Created user @${res.user.username}`);
    } catch (err) {
      notify(err?.message || 'Could not create user');
    }
  };

  const handleSaveMessaging = async (e) => {
    e.preventDefault();
    setSmtpStatus('');
    try {
      await adminApi.saveMessaging({ smtp: smtpForm, sms: smsForm });
      setSmtpStatus('Saved external email & SMS settings.');
      notify('Saved messaging settings');
      loadAll();
    } catch (err) {
      setSmtpStatus(err?.message || 'Failed to save settings');
    }
  };

  const handleProvisionEthereal = async () => {
    setSmtpStatus('Provisioning free external Ethereal SMTP account...');
    try {
      const res = await adminApi.provisionEthereal();
      setSmtpStatus(`Provisioned free external SMTP: ${res.smtp.user} @ ${res.smtp.host}`);
      notify('Provisioned free Ethereal external SMTP');
      loadAll();
    } catch (err) {
      setSmtpStatus(err?.message || 'Failed to provision Ethereal account');
    }
  };

  const handleVerifySmtp = async () => {
    setSmtpStatus('Verifying external SMTP connection...');
    try {
      const res = await adminApi.verifySmtp();
      setSmtpStatus(`Connected to ${res.host}:${res.port} (${res.mode}) successfully.`);
      notify('External SMTP verified');
    } catch (err) {
      setSmtpStatus(`SMTP verify failed: ${err?.message || 'Unknown error'}`);
    }
  };

  const adminCount = users.filter((u) => u.role === 'admin').length;
  const activeCount = users.filter((u) => u.status === 'active').length;
  const logs = messaging?.logs || [];

  return (
    <div className="space-y-6 px-4 sm:px-6 py-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-2 px-2.5 py-0.5 rounded-full bg-[#e50914]/15 border border-[#e50914]/35 text-[10px] font-bold uppercase tracking-wider text-red-200 mb-1.5">
            RBAC Admin Console
          </div>
          <h1 className="text-2xl font-extrabold text-white tracking-tight">Users, Email &amp; Free SMS</h1>
          <p className="text-xs text-zinc-400 mt-0.5">
            Manage roles, reset passwords, send external SMTP emails, and dispatch free SMS texts.
          </p>
        </div>

        <div className="inline-flex p-1 rounded-xl bg-[#121216] border border-white/[0.08] gap-1">
          <button
            type="button"
            onClick={() => setSubTab('users')}
            className={`min-h-[40px] px-4 py-1.5 rounded-lg text-xs font-bold cursor-pointer transition-colors ${
              subTab === 'users' ? 'bg-white text-black' : 'text-zinc-400 hover:text-white'
            }`}
          >
            All Users ({users.length})
          </button>
          <button
            type="button"
            onClick={() => setSubTab('messaging')}
            className={`min-h-[40px] px-4 py-1.5 rounded-lg text-xs font-bold cursor-pointer transition-colors ${
              subTab === 'messaging' ? 'bg-white text-black' : 'text-zinc-400 hover:text-white'
            }`}
          >
            Email &amp; SMS Server ({logs.length})
          </button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="p-4 rounded-2xl bg-[#121216] border border-white/[0.08]">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-zinc-400">Total Users</span>
          <div className="text-2xl font-extrabold text-white mt-1 tabular-nums">{users.length}</div>
        </div>
        <div className="p-4 rounded-2xl bg-[#121216] border border-white/[0.08]">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-zinc-400">Admins</span>
          <div className="text-2xl font-extrabold text-white mt-1 tabular-nums">{adminCount}</div>
        </div>
        <div className="p-4 rounded-2xl bg-[#121216] border border-white/[0.08]">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-zinc-400">Active Accounts</span>
          <div className="text-2xl font-extrabold text-emerald-400 mt-1 tabular-nums">{activeCount}</div>
        </div>
        <div className="p-4 rounded-2xl bg-[#121216] border border-white/[0.08]">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-zinc-400">Messages Sent</span>
          <div className="text-2xl font-extrabold text-white mt-1 tabular-nums">{logs.length}</div>
        </div>
      </div>

      {messaging?.smtp?.mode !== 'custom' && !loading && (
        <div className="p-4 rounded-2xl bg-amber-950/25 border border-amber-500/35 flex flex-wrap items-center justify-between gap-3 text-xs text-amber-200">
          <div className="space-y-0.5 max-w-2xl">
            <div className="font-bold text-amber-100">
              Sandbox Mode Active ({messaging?.smtp?.host || 'ethereal.email'}) — External Delivery Paused
            </div>
            <p>
              Ethereal captures test emails &amp; carrier-gateway SMS at <code>ethereal.email</code> for preview only—they do <strong>not</strong> go to real inboxes or phones. To send real emails and unlimited free carrier texts, connect a real SMTP server (e.g. Gmail App Password or Brevo Free SMTP).
            </p>
          </div>
          <button
            type="button"
            onClick={() => setSubTab('messaging')}
            className="min-h-[40px] px-4 py-2 rounded-xl bg-amber-400 hover:bg-amber-300 text-xs font-bold text-black cursor-pointer"
          >
            Configure Real SMTP →
          </button>
        </div>
      )}

      {error && (
        <div className="p-4 rounded-2xl bg-rose-950/30 border border-rose-500/40 text-xs text-rose-200">
          {error}
        </div>
      )}

      {loading ? (
        <div className="p-10 rounded-2xl bg-[#121216] border border-white/[0.07] text-center text-xs text-zinc-400">
          Loading admin records...
        </div>
      ) : subTab === 'users' ? (
        <div className="space-y-4">
          {/* Toolbar */}
          <div className="flex flex-col md:flex-row gap-3 items-stretch md:items-center justify-between">
            <div className="flex flex-wrap items-center gap-2 flex-1">
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search users by name, @username, email, or phone..."
                className="flex-1 min-w-[220px] min-h-[44px] rounded-xl bg-[#121216] border border-white/10 px-3.5 py-2 text-xs text-white placeholder:text-zinc-500 outline-none"
              />
              {['ALL', 'admin', 'moderator', 'member'].map((r) => (
                <button
                  key={r}
                  type="button"
                  onClick={() => setRoleFilter(r)}
                  className={`min-h-[40px] px-3 py-1.5 rounded-xl text-xs font-semibold border cursor-pointer capitalize ${
                    roleFilter === r
                      ? 'bg-white text-black border-white'
                      : 'bg-[#121216] border-white/[0.08] text-zinc-300'
                  }`}
                >
                  {r === 'ALL' ? 'All Roles' : r}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={() => setShowAddForm((v) => !v)}
              className="min-h-[44px] px-4 py-2 rounded-xl bg-[#e50914] hover:bg-[#f6121d] text-xs font-bold text-white cursor-pointer transition-colors"
            >
              {showAddForm ? 'Close Add User' : '+ Add User'}
            </button>
          </div>

          {showAddForm && (
            <form
              onSubmit={handleCreateUser}
              className="p-5 rounded-2xl bg-[#121216] border border-white/10 space-y-3"
            >
              <h3 className="text-sm font-bold text-white">Create New User</h3>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <input
                  type="text"
                  required
                  value={newUser.username}
                  onChange={(e) => setNewUser((u) => ({ ...u, username: e.target.value }))}
                  placeholder="Username (e.g. sam.reed)"
                  className="min-h-[44px] rounded-xl bg-[#09090b] border border-white/10 px-3 py-2 text-xs text-white outline-none"
                />
                <input
                  type="text"
                  value={newUser.displayName}
                  onChange={(e) => setNewUser((u) => ({ ...u, displayName: e.target.value }))}
                  placeholder="Display Name"
                  className="min-h-[44px] rounded-xl bg-[#09090b] border border-white/10 px-3 py-2 text-xs text-white outline-none"
                />
                <input
                  type="email"
                  required
                  value={newUser.email}
                  onChange={(e) => setNewUser((u) => ({ ...u, email: e.target.value }))}
                  placeholder="Email Address"
                  className="min-h-[44px] rounded-xl bg-[#09090b] border border-white/10 px-3 py-2 text-xs text-white outline-none"
                />
                <input
                  type="tel"
                  value={newUser.phone}
                  onChange={(e) => setNewUser((u) => ({ ...u, phone: e.target.value }))}
                  placeholder="Phone (+15551234567)"
                  className="min-h-[44px] rounded-xl bg-[#09090b] border border-white/10 px-3 py-2 text-xs text-white outline-none"
                />
                <select
                  value={newUser.carrier}
                  onChange={(e) => setNewUser((u) => ({ ...u, carrier: e.target.value }))}
                  className="min-h-[44px] rounded-xl bg-[#09090b] border border-white/10 px-3 py-2 text-xs text-white outline-none"
                >
                  {Object.entries(carriers).map(([id, info]) => (
                    <option key={id} value={id}>
                      {info.label}
                    </option>
                  ))}
                </select>
                <select
                  value={newUser.role}
                  onChange={(e) => setNewUser((u) => ({ ...u, role: e.target.value }))}
                  className="min-h-[44px] rounded-xl bg-[#09090b] border border-white/10 px-3 py-2 text-xs text-white outline-none"
                >
                  <option value="member">Role: Member</option>
                  <option value="moderator">Role: Moderator</option>
                  <option value="admin">Role: Admin</option>
                </select>
                <input
                  type="text"
                  required
                  minLength={8}
                  value={newUser.password}
                  onChange={(e) => setNewUser((u) => ({ ...u, password: e.target.value }))}
                  placeholder="Initial Password (min 8 chars)"
                  className="min-h-[44px] rounded-xl bg-[#09090b] border border-white/10 px-3 py-2 text-xs text-white outline-none sm:col-span-2"
                />
                <button
                  type="submit"
                  className="min-h-[44px] rounded-xl bg-white hover:bg-zinc-200 text-xs font-bold text-black cursor-pointer"
                >
                  Create User
                </button>
              </div>
            </form>
          )}

          {/* User Cards */}
          <div className="space-y-3">
            {filteredUsers.map((u) => {
              const isSelf = u.id === currentUser?.id;
              return (
                <div
                  key={u.id}
                  className="p-4 sm:p-5 rounded-2xl bg-[#121216] border border-white/[0.08] flex flex-col lg:flex-row lg:items-center justify-between gap-4"
                >
                  <div className="flex items-start gap-3.5 min-w-0">
                    <div className="w-11 h-11 rounded-xl bg-zinc-800 border border-white/10 flex items-center justify-center text-xs font-bold text-white flex-shrink-0">
                      {u.displayName.slice(0, 2).toUpperCase()}
                    </div>
                    <div className="min-w-0 space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-sm font-bold text-white">{u.displayName}</span>
                        <span className="text-xs font-mono text-zinc-400">@{u.username}</span>
                        <span
                          className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase border ${
                            ROLE_STYLES[u.role] || ROLE_STYLES.member
                          }`}
                        >
                          {u.role}
                        </span>
                        <span
                          className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase border ${
                            u.status === 'active'
                              ? 'bg-emerald-500/15 border-emerald-500/35 text-emerald-300'
                              : 'bg-rose-500/15 border-rose-500/35 text-rose-300'
                          }`}
                        >
                          {u.status}
                        </span>
                        {u.mustChangePassword && (
                          <span className="px-2 py-0.5 rounded-full bg-amber-500/15 border border-amber-500/35 text-[10px] font-semibold text-amber-300">
                            Reset Pending
                          </span>
                        )}
                      </div>
                      <div className="text-xs text-zinc-400 flex flex-wrap gap-x-3 gap-y-0.5">
                        <span>{u.email}</span>
                        <span>·</span>
                        <span>
                          {u.phone || 'No phone'} ({carriers[u.carrier]?.label || u.carrier})
                        </span>
                        <span>·</span>
                        <span>
                          Last login: {u.lastLoginAt ? new Date(u.lastLoginAt).toLocaleString() : 'Never'}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Admin Actions */}
                  <div className="flex flex-wrap items-center gap-2">
                    <select
                      aria-label={`Role for ${u.username}`}
                      disabled={isSelf}
                      value={u.role}
                      onChange={(e) => handleRoleChange(u.id, e.target.value)}
                      className="min-h-[40px] rounded-xl bg-[#09090b] border border-white/10 disabled:opacity-50 px-2.5 py-1.5 text-xs text-white outline-none"
                    >
                      <option value="admin">admin</option>
                      <option value="moderator">moderator</option>
                      <option value="member">member</option>
                    </select>

                    <button
                      type="button"
                      disabled={isSelf}
                      onClick={() => handleToggleLock(u)}
                      className="min-h-[40px] px-3 py-1.5 rounded-xl bg-white/[0.06] hover:bg-white/10 disabled:opacity-40 border border-white/10 text-xs font-semibold text-zinc-200 cursor-pointer"
                    >
                      {u.status === 'active' ? 'Lock' : 'Unlock'}
                    </button>

                    <button
                      type="button"
                      onClick={() => setEditTarget(u)}
                      className="min-h-[40px] px-3 py-1.5 rounded-xl bg-white/[0.06] hover:bg-white/10 border border-white/10 text-xs font-semibold text-zinc-200 cursor-pointer"
                    >
                      Edit
                    </button>

                    <button
                      type="button"
                      onClick={() => setResetTarget(u)}
                      className="min-h-[40px] px-3 py-1.5 rounded-xl bg-[#e50914]/15 hover:bg-[#e50914]/25 border border-[#e50914]/40 text-xs font-bold text-red-200 cursor-pointer"
                    >
                      Reset Password
                    </button>

                    <button
                      type="button"
                      onClick={() => setEmailTarget(u)}
                      className="min-h-[40px] px-3 py-1.5 rounded-xl bg-white hover:bg-zinc-200 text-xs font-bold text-black cursor-pointer"
                    >
                      Email
                    </button>

                    <button
                      type="button"
                      onClick={() => setSmsTarget(u)}
                      className="min-h-[40px] px-3 py-1.5 rounded-xl bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-500/35 text-xs font-bold text-emerald-300 cursor-pointer"
                    >
                      Text (SMS)
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      ) : (
        <div className="space-y-6">
          {/* External SMTP & Free SMS Configuration */}
          <form
            onSubmit={handleSaveMessaging}
            className="rounded-2xl bg-[#121216] border border-white/[0.08] p-6 space-y-5"
          >
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-base font-bold text-white">External Email Server (Nodemailer SMTP)</h2>
                <p className="text-xs text-zinc-400 mt-0.5">
                  Active Mode:{' '}
                  <strong className="text-white uppercase">{messaging?.smtp?.mode || 'unconfigured'}</strong>{' '}
                  {messaging?.smtp?.host ? `(${messaging.smtp.host}:${messaging.smtp.port})` : ''}
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={handleProvisionEthereal}
                  className="min-h-[40px] px-3.5 py-2 rounded-xl bg-white/[0.07] hover:bg-white/15 border border-white/10 text-xs font-semibold text-white cursor-pointer"
                >
                  Use Free Ethereal External SMTP
                </button>
                <button
                  type="button"
                  onClick={handleVerifySmtp}
                  className="min-h-[40px] px-3.5 py-2 rounded-xl bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-500/35 text-xs font-semibold text-emerald-300 cursor-pointer"
                >
                  Verify SMTP
                </button>
              </div>
            </div>

            {/* Quick Presets */}
            <div className="space-y-2">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-[11px] font-semibold text-zinc-500">Real Free Mail Servers:</span>
                {[
                  { label: 'Gmail (500/day free)', host: 'smtp.gmail.com', port: 587, secure: false },
                  { label: 'Brevo (300/day free)', host: 'smtp-relay.brevo.com', port: 587, secure: false },
                  { label: 'Mailjet (200/day free)', host: 'in-v3.mailjet.com', port: 587, secure: false },
                  { label: 'Resend (100/day free)', host: 'smtp.resend.com', port: 465, secure: true },
                  { label: 'Outlook / 365', host: 'smtp.office365.com', port: 587, secure: false },
                ].map((preset) => (
                  <button
                    key={preset.label}
                    type="button"
                    onClick={() =>
                      setSmtpForm((f) => ({
                        ...f,
                        host: preset.host,
                        port: preset.port,
                        secure: preset.secure,
                        user: f.user.includes('@ethereal.email') ? '' : f.user,
                        from: f.from.includes('@ethereal.email') ? '' : f.from,
                      }))
                    }
                    className="px-3 py-1 rounded-full bg-[#09090b] hover:bg-white/[0.06] border border-white/[0.08] text-[11px] text-zinc-300 cursor-pointer"
                  >
                    {preset.label}
                  </button>
                ))}
              </div>
              <p className="text-[11px] text-zinc-500">
                Real mail servers require your own free account credentials to prevent spam: for <strong>Gmail</strong>, use your Gmail address + a 16-character Google App Password (<em>myaccount.google.com/apppasswords</em>); for <strong>Brevo</strong> or <strong>Mailjet</strong>, create a free account and paste your SMTP key.
              </p>
            </div>

            {smtpStatus && (
              <div className="p-3 rounded-xl bg-[#09090b] border border-white/10 text-xs text-zinc-200">
                {smtpStatus}
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <input
                type="text"
                value={smtpForm.host}
                onChange={(e) => setSmtpForm((f) => ({ ...f, host: e.target.value }))}
                placeholder="SMTP Host (e.g. smtp.gmail.com)"
                className="min-h-[44px] rounded-xl bg-[#09090b] border border-white/10 px-3 py-2 text-xs text-white outline-none"
              />
              <input
                type="number"
                value={smtpForm.port}
                onChange={(e) => setSmtpForm((f) => ({ ...f, port: Number(e.target.value) }))}
                placeholder="Port (587 or 465)"
                className="min-h-[44px] rounded-xl bg-[#09090b] border border-white/10 px-3 py-2 text-xs text-white outline-none"
              />
              <label className="min-h-[44px] flex items-center gap-2 px-3 rounded-xl bg-[#09090b] border border-white/10 text-xs text-zinc-300 cursor-pointer">
                <input
                  type="checkbox"
                  checked={smtpForm.secure}
                  onChange={(e) => setSmtpForm((f) => ({ ...f, secure: e.target.checked }))}
                />
                <span>Use SSL/TLS (Port 465)</span>
              </label>
              <input
                type="text"
                value={smtpForm.user}
                onChange={(e) => setSmtpForm((f) => ({ ...f, user: e.target.value }))}
                placeholder="SMTP Username / Email"
                className="min-h-[44px] rounded-xl bg-[#09090b] border border-white/10 px-3 py-2 text-xs text-white outline-none"
              />
              <input
                type="password"
                value={smtpForm.pass}
                onChange={(e) => setSmtpForm((f) => ({ ...f, pass: e.target.value }))}
                placeholder={messaging?.smtp?.hasPassword ? '•••••••• (unchanged)' : 'SMTP Password / App Password'}
                className="min-h-[44px] rounded-xl bg-[#09090b] border border-white/10 px-3 py-2 text-xs text-white outline-none"
              />
              <input
                type="text"
                value={smtpForm.from}
                onChange={(e) => setSmtpForm((f) => ({ ...f, from: e.target.value }))}
                placeholder="From (e.g. Streamallfy <you@gmail.com>)"
                className="min-h-[44px] rounded-xl bg-[#09090b] border border-white/10 px-3 py-2 text-xs text-white outline-none"
              />
            </div>

            <div className="pt-4 border-t border-white/[0.07] space-y-3">
              <div>
                <h3 className="text-sm font-bold text-white">Free Text (SMS) &amp; Phone Push Settings</h3>
                <p className="text-xs text-zinc-400">
                  Use <strong>Carrier Email-to-SMS Gateways</strong> (unlimited free SMS via your SMTP server), <strong>ntfy.sh</strong> (free open-source iOS/Android push notifications with zero signup), or a paid/self-hosted <strong>Textbelt</strong> instance (Textbelt&rsquo;s free <code>textbelt</code> key is disabled in the US).
                </p>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <select
                  value={smsForm.defaultProvider}
                  onChange={(e) => setSmsForm((f) => ({ ...f, defaultProvider: e.target.value }))}
                  className="min-h-[44px] rounded-xl bg-[#09090b] border border-white/10 px-3 py-2 text-xs text-white outline-none"
                >
                  <option value="carrier_gateway">Carrier Email-to-SMS (Free via SMTP)</option>
                  <option value="ntfy">ntfy.sh (Open-Source Phone Push)</option>
                  <option value="textbelt">Textbelt API (Paid / Self-Hosted)</option>
                </select>
                <input
                  type="url"
                  value={smsForm.textbeltUrl}
                  onChange={(e) => setSmsForm((f) => ({ ...f, textbeltUrl: e.target.value }))}
                  placeholder="https://textbelt.com/text"
                  className="min-h-[44px] rounded-xl bg-[#09090b] border border-white/10 px-3 py-2 text-xs text-white outline-none"
                />
                <input
                  type="text"
                  value={smsForm.textbeltKey}
                  onChange={(e) => setSmsForm((f) => ({ ...f, textbeltKey: e.target.value }))}
                  placeholder="textbelt"
                  className="min-h-[44px] rounded-xl bg-[#09090b] border border-white/10 px-3 py-2 text-xs text-white outline-none"
                />
              </div>
            </div>

            <button
              type="submit"
              className="min-h-[44px] px-5 py-2 rounded-xl bg-white hover:bg-zinc-200 text-xs font-bold text-black cursor-pointer"
            >
              Save Messaging Configuration
            </button>
          </form>

          {/* Delivery Log */}
          <div className="rounded-2xl bg-[#121216] border border-white/[0.08] p-6 space-y-3">
            <h3 className="text-base font-bold text-white">Recent Email &amp; SMS Delivery Log</h3>
            {logs.length === 0 ? (
              <p className="text-xs text-zinc-500">No emails or SMS messages sent yet.</p>
            ) : (
              <div className="space-y-2">
                {logs.map((log) => (
                  <div
                    key={log.id}
                    className="p-3.5 rounded-xl bg-[#09090b] border border-white/[0.07] flex flex-wrap items-center justify-between gap-3 text-xs"
                  >
                    <div className="space-y-0.5">
                      <div className="flex items-center gap-2">
                        <span className="px-2 py-0.5 rounded bg-white/[0.06] text-[10px] font-bold uppercase text-zinc-200">
                          {log.channel}
                        </span>
                        <span className="font-semibold text-white">{log.to}</span>
                        <span
                          className={`text-[10px] font-bold uppercase ${
                            log.status === 'sent' ? 'text-emerald-400' : 'text-rose-400'
                          }`}
                        >
                          {log.status}
                        </span>
                      </div>
                      <div className="text-zinc-400">
                        {log.subject} · {log.provider || log.error}
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      {log.previewUrl && (
                        <a
                          href={log.previewUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-emerald-400 hover:underline font-semibold inline-flex items-center gap-1"
                        >
                          Preview <SvgIcon name="external" className="w-3 h-3" />
                        </a>
                      )}
                      <span className="text-[11px] text-zinc-500">
                        {new Date(log.ts).toLocaleTimeString()}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Admin Action Modals */}
      <EditUserModal
        key={`edit-${editTarget?.id || 'none'}`}
        user={editTarget}
        carriers={carriers}
        onClose={() => setEditTarget(null)}
        onSaved={(updated) => {
          setUsers((prev) => prev.map((u) => (u.id === updated.id ? updated : u)));
          if (updated.id === currentUser?.id && onCurrentUserUpdated) {
            onCurrentUserUpdated(updated);
          }
        }}
        notify={notify}
      />
      <ResetPasswordModal
        key={`reset-${resetTarget?.id || 'none'}`}
        user={resetTarget}
        onClose={() => setResetTarget(null)}
        onDone={loadAll}
        notify={notify}
      />
      <SendEmailModal
        key={`email-${emailTarget?.id || 'none'}`}
        user={emailTarget}
        smtpMode={messaging?.smtp?.mode || 'unconfigured'}
        onClose={() => setEmailTarget(null)}
        onSent={loadAll}
        onOpenServerTab={() => setSubTab('messaging')}
        notify={notify}
      />
      <SendSmsModal
        key={`sms-${smsTarget?.id || 'none'}`}
        user={smsTarget}
        carriers={carriers}
        smtpMode={messaging?.smtp?.mode || 'unconfigured'}
        onClose={() => setSmsTarget(null)}
        onSent={loadAll}
        onOpenServerTab={() => setSubTab('messaging')}
        notify={notify}
      />
    </div>
  );
}
