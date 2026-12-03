import { AVAILABILITY_TTL_MS, LANGUAGE_LABELS } from '../../constants/index.js';
import { PROVIDER_BY_ID } from '../../data/providerDirectory.js';
import { formatPriceCents } from '../../utils/format.js';
import { useEscapeKey } from '../../hooks/useEscapeKey.js';
import SvgIcon from '../common/SvgIcon.jsx';
import PosterArtwork from '../common/PosterArtwork.jsx';
import ProviderBadge from '../common/ProviderBadge.jsx';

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

  const isStale =
    availability?.verifiedAt && Date.now() - new Date(availability.verifiedAt).getTime() > AVAILABILITY_TTL_MS;
  const isWatched = watchlistEntry?.watch_status === 'completed';

  return (
    <div
      data-testid="title-detail-modal"
      role="dialog"
      aria-modal="true"
      aria-label={item.title}
      onClick={onClose}
      className="fixed inset-0 z-[9999] flex items-center justify-center p-3 sm:p-6 bg-black/85 backdrop-blur-md overflow-y-auto"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-3xl rounded-3xl bg-[#0D1326] border border-slate-700/90 overflow-hidden shadow-2xl my-auto text-slate-100"
      >
        <div className="relative h-52 sm:h-64 w-full">
          <PosterArtwork item={item} className="w-full h-full" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0D1326] via-[#0D1326]/55 to-black/30" />

          <button
            type="button"
            onClick={onClose}
            aria-label="Close Title Details"
            className="absolute top-4 right-4 min-h-[44px] min-w-[44px] rounded-full bg-black/75 hover:bg-black border border-white/20 text-white flex items-center justify-center cursor-pointer"
          >
            <SvgIcon name="x" className="w-4 h-4" />
          </button>

          <div className="absolute bottom-4 left-5 right-5 sm:left-6 sm:right-6 flex flex-wrap items-end justify-between gap-3">
            <div className="space-y-1">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="px-2.5 py-0.5 rounded-md bg-blue-600/90 text-[10px] font-extrabold uppercase tracking-wider text-white">
                  {item.source === 'tmdb_verified' ? 'TMDB Verified Record' : 'Streamify Catalog'}
                </span>
                <span className="px-2 py-0.5 rounded-md bg-black/60 border border-white/15 text-[10px] font-bold uppercase text-sky-300">
                  {item.type === 'series' ? 'TV Series' : item.type === 'documentary' ? 'Documentary' : 'Movie'}
                </span>
              </div>
              <h2 className="text-2xl sm:text-3xl font-black text-white">{item.title}</h2>
              {item.tagline && <p className="text-xs italic text-sky-200/90">&ldquo;{item.tagline}&rdquo;</p>}
            </div>

            <div className="flex items-center gap-2 flex-wrap">
              {(item.openLicenseStream || item.tmdbId) && onPlayDirect && (
                <button
                  type="button"
                  onClick={() => onPlayDirect(item)}
                  className={`inline-flex items-center gap-2 min-h-[44px] px-4 py-2.5 rounded-xl text-xs font-bold text-white cursor-pointer ${
                    item.openLicenseStream
                      ? 'bg-gradient-to-r from-emerald-600 to-sky-600 hover:from-emerald-500 hover:to-sky-500'
                      : 'bg-gradient-to-r from-sky-600 to-violet-600 hover:from-sky-500 hover:to-violet-500'
                  }`}
                >
                  <SvgIcon name="play" className="w-4 h-4 text-white" filled />
                  <span>{item.openLicenseStream ? 'Play in Streamify' : '▶ Play Trailer'}</span>
                </button>
              )}
              <button
                type="button"
                onClick={() => onToggleWatchlist(item.id, item)}
                aria-pressed={isSaved}
                className={`inline-flex items-center gap-2 min-h-[44px] px-4 py-2.5 rounded-xl text-xs font-bold border cursor-pointer ${
                  isSaved
                    ? 'bg-emerald-500/20 border-emerald-400 text-emerald-200'
                    : 'bg-gradient-to-r from-blue-600 to-violet-600 border-sky-400/40 text-white'
                }`}
              >
                <SvgIcon name={isSaved ? 'check' : 'plus'} className="w-4 h-4" />
                <span>{isSaved ? 'Saved in My List' : 'Add to My List'}</span>
              </button>

              {isSaved && (
                <button
                  type="button"
                  onClick={() => onToggleWatchStatus(item.id)}
                  aria-pressed={isWatched}
                  className={`inline-flex items-center gap-1.5 min-h-[44px] px-3.5 py-2.5 rounded-xl text-xs font-bold border cursor-pointer ${
                    isWatched
                      ? 'bg-violet-500/25 border-violet-400 text-violet-200'
                      : 'bg-slate-900 border-slate-700 text-slate-200'
                  }`}
                >
                  <SvgIcon name="eye" className="w-3.5 h-3.5" />
                  <span>{isWatched ? 'Watched ✓' : 'Mark Watched'}</span>
                </button>
              )}
            </div>
          </div>
        </div>

        <div className="p-5 sm:p-6 space-y-5 max-h-[70vh] overflow-y-auto">
          <div className="flex flex-wrap items-center gap-2.5 text-xs text-slate-300">
            <span className="font-extrabold text-white">{item.releaseYear}</span>
            <span>·</span>
            <span>{item.durationLabel || `${item.runtimeMinutes} min`}</span>
            <span>·</span>
            <span className="inline-flex items-center gap-1 text-amber-300 font-bold">
              <SvgIcon name="star" className="w-3.5 h-3.5 text-amber-400" filled />
              <span>TMDB {Number(item.rating || 0).toFixed(1)}</span>
            </span>
            {item.imdbRating && (
              <>
                <span>·</span>
                <span className="px-2 py-0.5 rounded bg-amber-500/15 border border-amber-500/35 text-[10px] font-bold text-amber-200">
                  IMDb {item.imdbRating}
                </span>
              </>
            )}
            {item.contentRating && (
              <span className="px-2 py-0.5 rounded bg-slate-800 border border-slate-700 text-[10px] font-bold text-slate-200">
                {item.contentRating}
              </span>
            )}
            <span className="px-2 py-0.5 rounded bg-slate-800 border border-slate-700 text-[10px] font-bold text-sky-300">
              {LANGUAGE_LABELS[item.originalLanguage] || item.originalLanguage}
            </span>
            <span className="ml-auto font-mono text-[10px] text-slate-500">ID: {item.id}</span>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {(item.genres || []).map((genre) => (
              <span
                key={genre}
                className="px-2.5 py-1 rounded-lg bg-[#121A2F] border border-slate-800 text-[11px] font-bold text-slate-200"
              >
                {genre}
              </span>
            ))}
          </div>

          <p className="text-sm text-slate-200 leading-relaxed">{item.synopsis}</p>

          {isSaved && collections.length > 0 && (
            <div className="p-3.5 rounded-2xl bg-[#060913] border border-slate-800 flex flex-wrap items-center gap-2">
              <span className="text-[11px] font-extrabold uppercase tracking-wider text-violet-300 mr-1">
                Collections:
              </span>
              {collections.map((col) => {
                const assigned = (watchlistEntry?.collection_ids || []).includes(col.id);
                return (
                  <button
                    key={col.id}
                    type="button"
                    onClick={() => onToggleItemCollection(item.id, col.id)}
                    className={`min-h-[36px] px-2.5 py-1 rounded-lg text-xs font-bold border cursor-pointer ${
                      assigned
                        ? 'bg-violet-600/30 border-violet-400 text-white'
                        : 'bg-[#0D1326] border-slate-800 text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    {assigned ? '✓ ' : '+ '}
                    {col.name}
                  </button>
                );
              })}
            </div>
          )}

          <div className="p-4 rounded-2xl bg-[#060913] border border-slate-800 space-y-2.5">
            <h3 className="text-xs font-extrabold uppercase tracking-wider text-violet-300">Cast &amp; Crew</h3>
            {Array.isArray(item.castAndCrew) && item.castAndCrew.length > 0 ? (
              <div className="flex flex-wrap gap-2">
                {item.castAndCrew.map((person, idx) => (
                  <span
                    key={`${person.name}-${idx}`}
                    className="px-3 py-1.5 rounded-xl bg-[#0D1326] border border-slate-800 text-xs text-slate-200"
                  >
                    <strong className="font-bold text-white">{person.name}</strong>
                    {person.role ? <span className="text-slate-400"> · {person.role}</span> : null}
                  </span>
                ))}
              </div>
            ) : (
              <p className="text-xs text-slate-400">Cast and crew credits not available for this record.</p>
            )}
          </div>

          <div className="p-4 rounded-2xl bg-[#060913] border border-slate-800 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="text-xs font-extrabold uppercase tracking-wider text-sky-400">
                  Where to Watch — United States (US)
                </h3>
                <p className="text-[11px] text-slate-400 mt-0.5">
                  {availability?.verifiedAt
                    ? `Verified ${new Date(availability.verifiedAt).toLocaleString()} · ${availability.dataSource}`
                    : 'No verified US availability record stored for this title.'}
                </p>
              </div>
              <button
                type="button"
                onClick={() => onRefreshAvailability(item.id)}
                className="min-h-[44px] px-3 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-xs font-bold text-sky-300 cursor-pointer"
              >
                Re-Verify US Status
              </button>
            </div>

            {isStale && (
              <div className="p-2.5 rounded-xl bg-amber-950/45 border border-amber-500/45 text-xs text-amber-200 flex items-center gap-2">
                <SvgIcon name="clock" className="w-4 h-4 text-amber-400 flex-shrink-0" />
                <span>
                  <strong>Stale Availability Notice:</strong> Cached verification is older than 24 hours. Click Re-Verify US Status to refresh timestamp.
                </span>
              </div>
            )}

            {availability?.state === 'not_available' ? (
              <div className="p-3.5 rounded-xl bg-rose-950/30 border border-rose-500/35 text-xs text-rose-200">
                <strong>State 4 — Not Available in US:</strong> Verified across major US streaming and digital storefronts with zero active offers.
              </div>
            ) : availability?.offers?.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {availability.offers.map((offer, idx) => {
                  const provider = PROVIDER_BY_ID[offer.provider_id];
                  const isMine = subscribedProviders.includes(offer.provider_id);
                  const accessText =
                    offer.access_type === 'subscription'
                      ? isMine
                        ? '1. Included with Your Subscription'
                        : '1. Included with Subscription'
                      : offer.access_type === 'rent'
                      ? `2. Available for Rental${offer.price_cents ? ` (${formatPriceCents(offer.price_cents)})` : ''}`
                      : `3. Available for Purchase${offer.price_cents ? ` (${formatPriceCents(offer.price_cents)})` : ''}`;

                  return (
                    <div
                      key={`${offer.provider_id}-${offer.access_type}-${idx}`}
                      className="p-3 rounded-xl bg-[#0D1326] border border-slate-800 flex items-center justify-between gap-2"
                    >
                      <div className="space-y-1">
                        <ProviderBadge providerId={offer.provider_id} isSubscribed={isMine} size="xs" />
                        <div className="text-[11px] font-semibold text-slate-300">{accessText}</div>
                      </div>
                      <button
                        type="button"
                        onClick={() => onLaunchOffer({ offer, title: item.title, provider })}
                        className="inline-flex items-center gap-1.5 min-h-[44px] px-3.5 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-xs font-bold text-white cursor-pointer"
                      >
                        <span>Watch Now</span>
                        <SvgIcon name="external" className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="p-3.5 rounded-xl bg-[#0D1326] border border-slate-800 text-xs text-slate-300">
                <strong>State 5 — Availability Unknown:</strong> No verified US streaming, rental, or purchase offer has been confirmed yet. Streamify never fabricates provider links.
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default TitleDetailModal;
