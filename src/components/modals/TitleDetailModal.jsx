import { LANGUAGE_LABELS } from '../../constants/index.js';
import { PROVIDER_BY_ID } from '../../data/providerDirectory.js';
import { formatPriceCents } from '../../utils/format.js';
import { backdropUrl, posterUrl } from '../../services/dataSources.js';
import { AVAILABILITY_TTL_MS } from '../../constants/index.js';
import { useEscapeKey } from '../../hooks/useEscapeKey.js';
import SvgIcon from '../common/SvgIcon.jsx';

const TitleDetailModal = ({
  item,
  onClose,
  isSaved,
  watchlistEntry,
  collections,
  onToggleWatchlist,
  onToggleWatchStatus,
  onToggleItemCollection,
  subscribedProviders,
  availability,
  onRefreshAvailability,
  onLaunchOffer,
  onPlayDirect,
}) => {
  useEscapeKey(Boolean(item), onClose);
  if (!item) return null;

  const isWatched = watchlistEntry?.watch_status === 'completed';
  const isStale = availability?.verifiedAt &&
    Date.now() - new Date(availability.verifiedAt).getTime() > AVAILABILITY_TTL_MS;

  const bgImg = item.backdropPath
    ? backdropUrl(item.backdropPath, 'w1280')
    : item.posterPath
    ? posterUrl(item.posterPath, 'w780')
    : null;

  const offers = availability?.offers || [];
  const subOffers = offers.filter((o) => o.access_type === 'subscription');
  const mySubOffer = subOffers.find((o) => subscribedProviders.includes(o.provider_id));
  const anySubOffer = subOffers[0];
  const displayOffer = mySubOffer || anySubOffer;
  const otherOffers = offers.filter((o) => o !== displayOffer);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={item.title}
      onClick={onClose}
      className="fixed inset-0 z-[9999] flex items-start justify-center p-0 sm:p-6 bg-black/75 overflow-y-auto"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full sm:max-w-3xl bg-[#141414] sm:rounded-lg overflow-hidden shadow-2xl animate-fade-in relative"
      >
        {/* Backdrop */}
        <div className="relative h-48 sm:h-72 overflow-hidden bg-zinc-900">
          {bgImg ? (
            <img src={bgImg} alt={item.title} className="w-full h-full object-cover" />
          ) : (
            <div
              className="w-full h-full"
              style={{ background: `linear-gradient(160deg, ${item.art?.c1 || '#141414'} 0%, ${item.art?.c2 || '#1f1f1f'} 100%)` }}
            />
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-[#141414] via-[#141414]/20 to-transparent" />

          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="absolute top-3 right-3 w-9 h-9 rounded-full bg-black/70 flex items-center justify-center text-white hover:bg-black cursor-pointer"
          >
            <SvgIcon name="x" className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <div className="px-5 sm:px-7 pb-7 -mt-4 space-y-5">
          {/* Title row */}
          <div>
            <h2 className="text-2xl sm:text-3xl font-semibold text-white leading-tight">{item.title}</h2>
            {item.tagline && (
              <p className="text-sm text-zinc-400 mt-1 italic">{item.tagline}</p>
            )}
          </div>

          {/* Quick meta */}
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-zinc-400">
            {item.releaseYear > 0 && <span>{item.releaseYear}</span>}
            {item.durationLabel && <span>{item.durationLabel}</span>}
            {item.contentRating && (
              <span className="border border-zinc-600 text-zinc-400 text-[11px] px-1.5 py-0.5 rounded-sm">
                {item.contentRating}
              </span>
            )}
            {item.rating > 0 && (
              <span className="text-white font-medium">{item.rating.toFixed(1)} <span className="text-zinc-500 font-normal text-xs">/ 10</span></span>
            )}
            {item.originalLanguage && item.originalLanguage !== 'en' && (
              <span>{LANGUAGE_LABELS[item.originalLanguage] || item.originalLanguage}</span>
            )}
          </div>

          {/* Primary actions */}
          <div className="flex flex-wrap gap-2.5">
            {(item.openLicenseStream || item.tmdbId) && onPlayDirect && (
              <button
                type="button"
                onClick={() => onPlayDirect(item)}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded bg-white text-black text-sm font-semibold hover:bg-zinc-200 transition-colors cursor-pointer"
              >
                <SvgIcon name="play" className="w-4 h-4" filled />
                {item.openLicenseStream ? 'Play' : 'Play Trailer'}
              </button>
            )}
            <button
              type="button"
              onClick={() => onToggleWatchlist(item.id, item)}
              className={`inline-flex items-center gap-2 px-4 py-2.5 rounded text-sm font-medium border transition-colors cursor-pointer ${
                isSaved
                  ? 'bg-zinc-700 border-zinc-600 text-white'
                  : 'bg-transparent border-zinc-500 text-white hover:border-white'
              }`}
            >
              <SvgIcon name={isSaved ? 'check' : 'plus'} className="w-4 h-4" />
              {isSaved ? 'In My List' : '+ My List'}
            </button>
            {isSaved && (
              <button
                type="button"
                onClick={() => onToggleWatchStatus(item.id)}
                className={`inline-flex items-center gap-2 px-4 py-2.5 rounded text-sm font-medium border transition-colors cursor-pointer ${
                  isWatched
                    ? 'bg-zinc-700 border-zinc-600 text-white'
                    : 'bg-transparent border-zinc-600 text-zinc-300 hover:border-zinc-400'
                }`}
              >
                <SvgIcon name="eye" className="w-4 h-4" />
                {isWatched ? 'Watched' : 'Mark watched'}
              </button>
            )}
          </div>

          {/* Synopsis */}
          <p className="text-sm text-zinc-300 leading-relaxed">{item.synopsis}</p>

          {/* Genres */}
          {(item.genres || []).length > 0 && (
            <div className="flex flex-wrap gap-1.5">
              {item.genres.map((g) => (
                <span key={g} className="text-xs text-zinc-400 bg-zinc-800 px-2.5 py-1 rounded-sm">{g}</span>
              ))}
            </div>
          )}

          {/* Collections */}
          {isSaved && collections.length > 0 && (
            <div className="space-y-2">
              <p className="text-xs font-medium text-zinc-400 uppercase tracking-wide">Collections</p>
              <div className="flex flex-wrap gap-2">
                {collections.map((col) => {
                  const assigned = (watchlistEntry?.collection_ids || []).includes(col.id);
                  return (
                    <button
                      key={col.id}
                      type="button"
                      onClick={() => onToggleItemCollection(item.id, col.id)}
                      className={`text-xs px-2.5 py-1 rounded border cursor-pointer transition-colors ${
                        assigned
                          ? 'border-zinc-500 bg-zinc-700 text-white'
                          : 'border-zinc-700 text-zinc-400 hover:border-zinc-500'
                      }`}
                    >
                      {assigned ? '✓ ' : '+ '}{col.name}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Cast */}
          {(item.castAndCrew || []).length > 0 && (
            <div className="space-y-2">
              <p className="text-xs font-medium text-zinc-400 uppercase tracking-wide">Cast & Crew</p>
              <div className="flex flex-wrap gap-y-1 gap-x-4 text-sm">
                {item.castAndCrew.map((p, i) => (
                  <span key={i} className="text-zinc-300">
                    {p.name}
                    {p.role && <span className="text-zinc-500"> · {p.role}</span>}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Where to watch */}
          <div className="space-y-3 pt-1 border-t border-zinc-800">
            <div className="flex items-center justify-between gap-2">
              <p className="text-xs font-medium text-zinc-400 uppercase tracking-wide">Where to Watch</p>
              <button
                type="button"
                onClick={() => onRefreshAvailability(item.id)}
                className="text-xs text-zinc-500 hover:text-zinc-300 cursor-pointer transition-colors"
              >
                Refresh
              </button>
            </div>

            {availability?.state === 'not_available' ? (
              <p className="text-sm text-zinc-500">Not available in the US on any service.</p>
            ) : offers.length > 0 ? (
              <div className="space-y-2">
                {offers.map((offer, idx) => {
                  const provider = PROVIDER_BY_ID[offer.provider_id];
                  const isMine = subscribedProviders.includes(offer.provider_id);
                  return (
                    <div
                      key={idx}
                      className="flex items-center justify-between gap-3 py-2 border-b border-zinc-800/60 last:border-0"
                    >
                      <div className="flex items-center gap-2.5">
                        <span
                          className="w-2.5 h-2.5 rounded-full flex-shrink-0"
                          style={{ backgroundColor: provider?.accent || '#888' }}
                        />
                        <div>
                          <span className="text-sm text-white">{provider?.name || offer.provider_id}</span>
                          <span className="text-xs text-zinc-500 ml-2">
                            {offer.access_type === 'subscription'
                              ? isMine ? 'Included with your plan' : 'Subscription'
                              : offer.access_type === 'rent'
                              ? `Rent${offer.price_cents ? ` · ${formatPriceCents(offer.price_cents)}` : ''}`
                              : `Buy${offer.price_cents ? ` · ${formatPriceCents(offer.price_cents)}` : ''}`}
                          </span>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => onLaunchOffer({ offer, title: item.title, provider })}
                        className="text-xs text-[#e50914] hover:text-red-400 font-medium cursor-pointer transition-colors flex items-center gap-1"
                      >
                        Watch <SvgIcon name="external" className="w-3 h-3" />
                      </button>
                    </div>
                  );
                })}
              </div>
            ) : (
              <p className="text-sm text-zinc-500">US streaming availability not confirmed yet.</p>
            )}

            {isStale && (
              <p className="text-xs text-zinc-600">Availability data is over 24 hours old.</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default TitleDetailModal;
