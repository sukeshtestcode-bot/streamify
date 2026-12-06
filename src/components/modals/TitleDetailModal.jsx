import { LANGUAGE_LABELS, AVAILABILITY_TTL_MS } from '../../constants/index.js';
import { PROVIDER_BY_ID } from '../../data/providerDirectory.js';
import { formatPriceCents } from '../../utils/format.js';
import { backdropUrl, posterUrl } from '../../services/dataSources.js';
import { useEscapeKey } from '../../hooks/useEscapeKey.js';
import SvgIcon from '../common/SvgIcon.jsx';
import PosterArtwork from '../common/PosterArtwork.jsx';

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
  const isStale =
    availability?.verifiedAt &&
    Date.now() - new Date(availability.verifiedAt).getTime() > AVAILABILITY_TTL_MS;

  const bgImg = item.backdropPath
    ? backdropUrl(item.backdropPath, 'w1280')
    : item.posterPath
    ? posterUrl(item.posterPath, 'w780')
    : null;

  const offers = availability?.offers || [];

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={item.title}
      onClick={onClose}
      className="fixed inset-0 z-[9999] flex items-start justify-center p-0 sm:p-6 bg-black/80 backdrop-blur-md overflow-y-auto"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full sm:max-w-3xl bg-[#121216] sm:rounded-2xl overflow-hidden shadow-2xl ring-1 ring-white/10 animate-fade-in relative my-auto"
      >
        {/* Backdrop */}
        <div className="relative h-52 sm:h-72 overflow-hidden bg-zinc-900">
          {bgImg ? (
            <>
              <img
                src={bgImg}
                alt={item.title}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover object-top scale-105 blur-[2px] opacity-60"
              />
              <div className="absolute inset-0 bg-gradient-to-r from-[#121216] via-[#121216]/70 to-transparent" />
            </>
          ) : (
            <div
              className="w-full h-full"
              style={{
                background: `radial-gradient(circle at 75% 25%, ${item.art?.c3 || '#e50914'}45 0%, transparent 55%), linear-gradient(155deg, ${item.art?.c1 || '#121216'} 0%, ${item.art?.c2 || '#27272a'} 65%, #121216 100%)`,
              }}
            />
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-[#121216] via-[#121216]/35 to-transparent" />

          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="absolute top-3.5 right-3.5 min-h-[44px] min-w-[44px] rounded-full bg-black/65 hover:bg-black border border-white/15 flex items-center justify-center text-white cursor-pointer transition-colors"
          >
            <SvgIcon name="x" className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <div className="px-5 sm:px-7 pb-7 -mt-14 relative z-10 space-y-5">
          <div className="flex items-end gap-4">
            <div className="w-24 sm:w-28 aspect-[2/3] rounded-xl overflow-hidden flex-shrink-0 ring-1 ring-white/20 shadow-2xl bg-zinc-900">
              <PosterArtwork item={item} showBadge={false} className="w-full h-full" />
            </div>
            <div className="pb-1 min-w-0">
              <h2 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight leading-tight">
                {item.title}
              </h2>
              {item.tagline && (
                <p className="text-sm text-zinc-400 mt-1 italic">{item.tagline}</p>
              )}
            </div>
          </div>

          {/* Quick meta */}
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 text-xs sm:text-sm text-zinc-300">
            {item.releaseYear > 0 && <span className="font-semibold text-white">{item.releaseYear}</span>}
            {item.durationLabel && <span className="text-zinc-400">{item.durationLabel}</span>}
            {item.contentRating && (
              <span className="border border-white/15 bg-white/[0.05] text-zinc-200 text-[11px] font-semibold px-2 py-0.5 rounded">
                {item.contentRating}
              </span>
            )}
            {item.rating > 0 && (
              <span className="inline-flex items-center gap-1 text-amber-300 font-semibold">
                <SvgIcon name="star" className="w-3.5 h-3.5 text-amber-400" filled />
                {item.rating.toFixed(1)}
                <span className="text-zinc-500 font-normal text-xs">/ 10</span>
              </span>
            )}
            {item.originalLanguage && item.originalLanguage !== 'en' && (
              <span className="text-zinc-400">
                {LANGUAGE_LABELS[item.originalLanguage] || item.originalLanguage}
              </span>
            )}
          </div>

          {/* Primary actions */}
          <div className="flex flex-wrap gap-2.5">
            {(item.openLicenseStream || item.trailerKey || item.tmdbId) && onPlayDirect && (
              <button
                type="button"
                onClick={() => onPlayDirect(item)}
                className="min-h-[44px] inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-white text-black text-sm font-bold hover:bg-zinc-200 transition-colors cursor-pointer"
              >
                <SvgIcon name="play" className="w-4 h-4" filled />
                {item.openLicenseStream ? 'Watch Now' : 'Play Trailer'}
              </button>
            )}
            <button
              type="button"
              onClick={() => onToggleWatchlist(item.id, item)}
              className={`min-h-[44px] inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold border transition-colors cursor-pointer ${
                isSaved
                  ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-300'
                  : 'bg-white/[0.06] border-white/15 text-white hover:bg-white/10'
              }`}
            >
              <SvgIcon name={isSaved ? 'check' : 'plus'} className="w-4 h-4" />
              {isSaved ? 'In My List' : 'Add to My List'}
            </button>
            {isSaved && (
              <button
                type="button"
                onClick={() => onToggleWatchStatus(item.id)}
                className={`min-h-[44px] inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold border transition-colors cursor-pointer ${
                  isWatched
                    ? 'bg-white text-black border-white'
                    : 'bg-white/[0.05] border-white/10 text-zinc-300 hover:text-white'
                }`}
              >
                <SvgIcon name="eye" className="w-4 h-4" />
                {isWatched ? 'Watched' : 'Mark Watched'}
              </button>
            )}
          </div>

          {/* Synopsis */}
          <p className="text-sm text-zinc-300 leading-relaxed">{item.synopsis}</p>

          {/* Genres */}
          {(item.genres || []).length > 0 && (
            <div className="flex flex-wrap gap-1.5">
              {item.genres.map((g) => (
                <span
                  key={g}
                  className="text-xs text-zinc-300 bg-white/[0.06] border border-white/[0.06] px-2.5 py-1 rounded-full"
                >
                  {g}
                </span>
              ))}
            </div>
          )}

          {/* Collections */}
          {isSaved && collections.length > 0 && (
            <div className="space-y-2 pt-1">
              <p className="text-[11px] font-semibold text-zinc-400 uppercase tracking-wider">Collections</p>
              <div className="flex flex-wrap gap-2">
                {collections.map((col) => {
                  const assigned = (watchlistEntry?.collection_ids || []).includes(col.id);
                  return (
                    <button
                      key={col.id}
                      type="button"
                      onClick={() => onToggleItemCollection(item.id, col.id)}
                      className={`min-h-[36px] text-xs font-semibold px-3 py-1 rounded-full border cursor-pointer transition-colors ${
                        assigned
                          ? 'border-[#e50914] bg-[#e50914]/20 text-red-200'
                          : 'border-white/10 bg-white/[0.04] text-zinc-400 hover:text-white'
                      }`}
                    >
                      {assigned ? '✓ ' : '+ '}
                      {col.name}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Cast */}
          {(item.castAndCrew || []).length > 0 && (
            <div className="space-y-2">
              <p className="text-[11px] font-semibold text-zinc-400 uppercase tracking-wider">Cast &amp; Crew</p>
              <div className="flex flex-wrap gap-y-1.5 gap-x-4 text-xs sm:text-sm">
                {item.castAndCrew.map((p, i) => (
                  <span key={i} className="text-zinc-200">
                    {p.name}
                    {p.role && <span className="text-zinc-500"> · {p.role}</span>}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Where to watch */}
          <div className="space-y-3 pt-4 border-t border-white/[0.08]">
            <div className="flex items-center justify-between gap-2">
              <p className="text-[11px] font-semibold text-zinc-400 uppercase tracking-wider">Where to Watch (US)</p>
              <button
                type="button"
                onClick={() => onRefreshAvailability(item.id)}
                className="text-xs font-semibold text-zinc-400 hover:text-white cursor-pointer transition-colors"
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
                      className="flex items-center justify-between gap-3 p-3 rounded-xl bg-[#09090b] border border-white/[0.07]"
                    >
                      <div className="flex items-center gap-3">
                        <span
                          className="w-2.5 h-2.5 rounded-full flex-shrink-0"
                          style={{ backgroundColor: provider?.accent || '#888' }}
                        />
                        <div>
                          <span className="text-sm font-semibold text-white">
                            {provider?.name || offer.provider_id}
                          </span>
                          <span
                            className={`text-xs ml-2 ${
                              isMine && offer.access_type === 'subscription'
                                ? 'text-emerald-400 font-medium'
                                : 'text-zinc-400'
                            }`}
                          >
                            {offer.access_type === 'subscription'
                              ? isMine
                                ? 'Included with your plan'
                                : 'Subscription'
                              : offer.access_type === 'rent'
                              ? `Rent${offer.price_cents ? ` · ${formatPriceCents(offer.price_cents)}` : ''}`
                              : `Buy${offer.price_cents ? ` · ${formatPriceCents(offer.price_cents)}` : ''}`}
                          </span>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => onLaunchOffer({ offer, title: item.title, provider })}
                        className="min-h-[38px] px-3.5 py-1.5 rounded-xl bg-[#e50914] hover:bg-[#f6121d] text-xs font-bold text-white cursor-pointer transition-colors inline-flex items-center gap-1.5"
                      >
                        <span>Watch</span>
                        <SvgIcon name="external" className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  );
                })}
              </div>
            ) : (
              <p className="text-sm text-zinc-500">US streaming availability not confirmed yet.</p>
            )}

            {isStale && (
              <p className="text-xs text-zinc-500">Availability data is over 24 hours old.</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default TitleDetailModal;
