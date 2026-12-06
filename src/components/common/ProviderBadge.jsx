import { PROVIDER_BY_ID } from '../../data/providerDirectory.js';

const ProviderBadge = ({ providerId, isSubscribed = false, size = 'sm' }) => {
  const provider = PROVIDER_BY_ID[providerId];
  if (!provider) return null;

  if (size === 'xs') {
    return (
      <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md bg-white/[0.05] border border-white/[0.07] text-[11px] text-zinc-200">
        <span className="w-1.5 h-1.5 rounded-full flex-shrink-0" style={{ backgroundColor: provider.accent }} />
        <span>{provider.shortName}</span>
        {isSubscribed && <span className="text-emerald-400 text-[10px] font-bold">✓</span>}
      </span>
    );
  }

  return (
    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-white/[0.06] border border-white/[0.08] text-xs font-medium text-zinc-100">
      <span className="w-2 h-2 rounded-full flex-shrink-0" style={{ backgroundColor: provider.accent }} />
      <span>{provider.shortName}</span>
      {isSubscribed && <span className="text-emerald-400 text-[11px] font-bold">✓</span>}
    </span>
  );
};

export default ProviderBadge;
