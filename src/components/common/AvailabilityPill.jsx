import { PROVIDER_BY_ID } from '../../data/providerDirectory.js';

const AvailabilityPill = ({ availability, subscribedProviders = [] }) => {
  if (!availability || availability.state === 'unknown') {
    return <span className="text-[11px] text-zinc-500">Checking US streams</span>;
  }

  if (availability.state === 'not_available') {
    return <span className="text-[11px] text-zinc-500">Not in US</span>;
  }

  const offers = availability.offers || [];
  const subOffers = offers.filter((o) => o.access_type === 'subscription');

  if (subOffers.length > 0) {
    const mine = subOffers.filter((o) => subscribedProviders.includes(o.provider_id));
    const lead = mine[0] || subOffers[0];
    const name = PROVIDER_BY_ID[lead.provider_id]?.shortName || lead.provider_id;
    const isMine = mine.length > 0;
    return (
      <span
        className={`inline-flex items-center gap-1.5 text-[11px] font-medium truncate ${
          isMine ? 'text-emerald-400' : 'text-zinc-400'
        }`}
      >
        <span
          className={`w-1.5 h-1.5 rounded-full flex-shrink-0 ${
            isMine ? 'bg-emerald-400' : 'bg-zinc-500'
          }`}
        />
        <span className="truncate">
          {isMine ? `${name} · Included` : name}
          {subOffers.length > 1 ? ` +${subOffers.length - 1}` : ''}
        </span>
      </span>
    );
  }

  const hasRent = offers.some((o) => o.access_type === 'rent');
  return (
    <span className="text-[11px] text-zinc-400 truncate">
      {hasRent ? 'Rent · Digital' : 'Buy · Digital'}
    </span>
  );
};

export default AvailabilityPill;
