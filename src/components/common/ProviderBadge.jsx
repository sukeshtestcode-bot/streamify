import { PROVIDER_BY_ID } from '../../data/providerDirectory.js';
import SvgIcon from './SvgIcon.jsx';

const ProviderBadge = ({ providerId, isSubscribed = false, size = 'sm' }) => {
  const provider = PROVIDER_BY_ID[providerId];
  if (!provider) return null;
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-lg border font-bold ${provider.badgeClass} ${
        size === 'xs' ? 'px-2 py-0.5 text-[10px]' : 'px-2.5 py-1 text-xs'
      }`}
    >
      <span className="w-2 h-2 rounded-full" style={{ backgroundColor: provider.accent }} />
      <span>{provider.shortName}</span>
      {isSubscribed && <SvgIcon name="check" className="w-3 h-3 text-emerald-400" />}
    </span>
  );
};

export default ProviderBadge;
