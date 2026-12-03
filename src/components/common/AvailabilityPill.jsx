import { PROVIDER_BY_ID } from '../../data/providerDirectory.js';
import SvgIcon from './SvgIcon.jsx';

const AvailabilityPill = ({ availability, subscribedProviders = [] }) => {
  if (!availability || availability.state === 'unknown') {
    return (
      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-slate-900 border border-slate-700 text-[10px] font-semibold text-slate-400">
        <SvgIcon name="alert" className="w-3 h-3 text-slate-500" />
        <span>Availability Unknown</span>
      </span>
    );
  }
  if (availability.state === 'not_available') {
    return (
      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-rose-950/65 border border-rose-500/35 text-[10px] font-semibold text-rose-200">
        <span>Not Available (US)</span>
      </span>
    );
  }
  const offers = availability.offers || [];
  const subOffers = offers.filter((o) => o.access_type === 'subscription');
  if (subOffers.length > 0) {
    const mine = subOffers.filter((o) => subscribedProviders.includes(o.provider_id));
    const lead = mine[0] || subOffers[0];
    return (
      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-emerald-950/75 border border-emerald-500/45 text-[10px] font-bold text-emerald-200">
        <SvgIcon name="check" className="w-3 h-3 text-emerald-400" />
        <span>
          Included: {PROVIDER_BY_ID[lead.provider_id]?.shortName || lead.provider_id}
          {subOffers.length > 1 ? ` +${subOffers.length - 1}` : ''}
        </span>
      </span>
    );
  }
  const hasRent = offers.some((o) => o.access_type === 'rent');
  return (
    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-amber-950/70 border border-amber-500/40 text-[10px] font-bold text-amber-200">
      <span>{hasRent ? 'Available for Rental' : 'Available for Purchase'}</span>
    </span>
  );
};

export default AvailabilityPill;
