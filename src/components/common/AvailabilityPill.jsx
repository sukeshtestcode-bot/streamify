import { PROVIDER_BY_ID } from '../../data/providerDirectory.js';

const AvailabilityPill = ({ availability, subscribedProviders = [] }) => {
  if (!availability || availability.state === 'unknown') return null;

  if (availability.state === 'not_available') {
    return (
      <span className="text-[11px] text-zinc-500">Not available in US</span>
    );
  }

  const offers = availability.offers || [];
  const subOffers = offers.filter((o) => o.access_type === 'subscription');

  if (subOffers.length > 0) {
    const mine = subOffers.filter((o) => subscribedProviders.includes(o.provider_id));
    const lead = mine[0] || subOffers[0];
    const name = PROVIDER_BY_ID[lead.provider_id]?.shortName || lead.provider_id;
    const isMine = mine.length > 0;
    return (
      <span className={`text-[11px] font-medium ${isMine ? 'text-green-500' : 'text-zinc-400'}`}>
        {isMine ? `Included · ${name}` : `Available · ${name}`}
        {subOffers.length > 1 ? ` +${subOffers.length - 1}` : ''}
      </span>
    );
  }

  const hasRent = offers.some((o) => o.access_type === 'rent');
  return (
    <span className="text-[11px] text-zinc-400">{hasRent ? 'Available to rent' : 'Available to buy'}</span>
  );
};

export default AvailabilityPill;
