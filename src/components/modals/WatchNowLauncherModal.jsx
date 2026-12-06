import { useState } from 'react';
import { PROVIDER_BY_ID } from '../../data/providerDirectory.js';
import { buildTitleLaunchUrl } from '../../services/providerLaunch.js';
import { useEscapeKey } from '../../hooks/useEscapeKey.js';
import SvgIcon from '../common/SvgIcon.jsx';

const WatchNowLauncherModal = ({ launchState, onClose }) => {
  const [handoffPlatform, setHandoffPlatform] = useState('web');

  useEscapeKey(Boolean(launchState), onClose);

  if (!launchState) return null;
  const { offer, title, provider } = launchState;

  const providerId = offer?.provider_id || provider?.provider_id;
  const launchUrl = buildTitleLaunchUrl(providerId, title, handoffPlatform);
  const isScheme = launchUrl.startsWith('nflx://');
  const approved =
    Boolean(launchUrl) &&
    (isScheme ||
      (() => {
        try {
          const parsed = new URL(launchUrl);
          const p = PROVIDER_BY_ID[providerId];
          return (
            p &&
            [...p.approved_domains, 'www.themoviedb.org', 'themoviedb.org'].includes(
              parsed.hostname.toLowerCase()
            )
          );
        } catch {
          return false;
        }
      })());

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Authorized Provider Handoff"
      onClick={onClose}
      className="fixed inset-0 z-[10000] flex items-center justify-center p-4 bg-black/80 backdrop-blur-md"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md rounded-2xl bg-[#121216] border border-white/10 p-6 space-y-4 shadow-2xl text-zinc-100 animate-fade-in"
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <SvgIcon name="shield" className="w-5 h-5 text-emerald-400" />
            <h3 className="text-base font-bold text-white">Authorized Provider Handoff</h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close Launcher"
            className="min-h-[44px] min-w-[44px] rounded-full bg-white/[0.06] hover:bg-white/10 border border-white/10 text-zinc-300 flex items-center justify-center cursor-pointer transition-colors"
          >
            <SvgIcon name="x" className="w-4 h-4" />
          </button>
        </div>

        <p className="text-xs text-zinc-300 leading-relaxed">
          Opening <strong className="text-white">{title}</strong> on{' '}
          <strong className="text-white">{provider?.name || providerId}</strong> — the service opens with this exact title pre-loaded.
        </p>

        <div className="grid grid-cols-3 gap-1.5 p-1 rounded-xl bg-[#09090b] border border-white/[0.07]">
          {[
            { id: 'web', label: 'Browser Web' },
            { id: 'ios', label: 'iOS Universal' },
            { id: 'android', label: 'Android App' },
          ].map((plat) => (
            <button
              key={plat.id}
              type="button"
              onClick={() => setHandoffPlatform(plat.id)}
              className={`min-h-[40px] py-1.5 rounded-lg text-[11px] font-semibold cursor-pointer transition-colors ${
                handoffPlatform === plat.id
                  ? 'bg-white text-black'
                  : 'text-zinc-400 hover:text-white'
              }`}
            >
              {plat.label}
            </button>
          ))}
        </div>

        <div className="p-3.5 rounded-xl bg-[#09090b] border border-white/[0.07] space-y-1">
          <div className="text-[10px] font-bold uppercase tracking-wider text-zinc-400">
            {handoffPlatform === 'ios'
              ? provider?.universal_link
                ? 'iOS: Native App Link + 1200ms Safari Fallback'
                : 'Browser Fallback'
              : handoffPlatform === 'android'
              ? provider?.android_app_link
                ? 'Android: App Link + 1200ms Chrome Fallback'
                : 'Browser Fallback (Direct HTTPS)'
              : 'Title-Targeted HTTPS Launch URL'}
          </div>
          <div className="text-[11px] font-mono text-zinc-300 break-all">
            {launchUrl || 'No launch URL'}
          </div>
        </div>

        {approved ? (
          <a
            href={launchUrl}
            target="_blank"
            rel="noopener noreferrer"
            onClick={onClose}
            className="w-full min-h-[44px] inline-flex items-center justify-center gap-2 py-2.5 rounded-xl bg-[#e50914] hover:bg-[#f6121d] text-xs font-bold text-white transition-colors"
          >
            <span>Open {title} on {provider?.name || 'Provider'}</span>
            <SvgIcon name="external" className="w-3.5 h-3.5" />
          </a>
        ) : (
          <div className="p-3 rounded-xl bg-rose-950/35 border border-rose-500/35 text-xs text-rose-200">
            Blocked unverified outbound link. Only HTTPS URLs matching allowlisted provider domains can be opened.
          </div>
        )}
      </div>
    </div>
  );
};

export default WatchNowLauncherModal;
