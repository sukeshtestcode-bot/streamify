import { PROVIDER_BY_ID } from '../../data/providerDirectory.js';

const ProviderBadge = ({ providerId, isSubscribed = false, size = 'sm' }) => {
  const provider = PROVIDER_BY_ID[providerId];
  if (!provider) return null;

  if (size === 'xs') {
    return (
      <span className="inline-flex items-center gap-1 text-[11px] text-zinc-300">
        <span className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: provider.accent }} />
        <span>{provider.shortName}</span>
        {isSubscribed && <span className="text-green-500 text-[10px]">✓</span>}
      </span>
    );
  }

  return (
    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded bg-zinc-800 text-[12px] text-zinc-200">
      <span className="w-2 h-2 rounded-full" style={{ backgroundColor: provider.accent }} />
      <span>{provider.shortName}</span>
      {isSubscribed && <span className="text-green-500 text-[10px]">✓</span>}
    </span>
  );
};

export default ProviderBadge;
