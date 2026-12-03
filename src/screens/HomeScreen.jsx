import { useState, useMemo } from 'react';
import { GENRE_LIST } from '../constants/index.js';
import { INITIAL_CATALOG } from '../data/catalog.js';
import { US_PROVIDER_DIRECTORY } from '../data/providerDirectory.js';
import { useTmdbTrending } from '../hooks/useTmdbCatalog.js';
import { isTmdbEnabled, backdropUrl, posterUrl } from '../services/dataSources.js';
import SvgIcon from '../components/common/SvgIcon.jsx';
import AvailabilityPill from '../components/common/AvailabilityPill.jsx';
import ContentCard from '../components/cards/ContentCard.jsx';
import ServiceCatalogBrowser from '../components/catalog/ServiceCatalogBrowser.jsx';

/** Horizontal scroll row — same pattern Netflix/Prime use for every section */
function ContentRow({ title, items, availabilityMap, subscribedProviders, watchlistIds, onToggleWatchlist, onOpenTitleDetail, onPlayDirect }) {
  if (!items?.length) return null;
  return (
    <section>
      <h2 className="text-[15px] font-medium text-white mb-3 px-4 sm:px-6">{title}</h2>
      <div className="flex gap-2 overflow-x-auto px-4 sm:px-6 pb-2 scrollbar-none" style={{ scrollbarWidth: 'none' }}>
        {items.map((item) => (
          <div key={item.id} className="flex-none w-32 sm:w-36 md:w-40">
            <ContentCard
              item={item}
              isSaved={watchlistIds.includes(item.id)}
              onToggleWatchlist={onToggleWatchlist}
              onOpenDetail={onOpenTitleDetail}
              availability={availabilityMap[item.id]}
              subscribedProviders={subscribedProviders}
              onPlayDirect={onPlayDirect}
            />
          </div>
        ))}
      </div>
    </section>
  );
}

export default function HomeScreen({
  availabilityMap,
  subscribedProviders,
  linkedAccounts,
  watchlistIds,
  favoriteGenres,
  subscriptions,
  onToggleWatchlist,
  onOpenTitleDetail,
  onToggleSubscribedProvider,
  onGoSearch,
  onGoProfile,
  onPlayDirect,
  onUpdateAvailability,
}) {
  const [heroIndex, setHeroIndex] = useState(0);
  const [selectedGenre, setSelectedGenre] = useState('Science Fiction');

  const { items: tmdbTrending } = useTmdbTrending('all');
  const tmdbOn = isTmdbEnabled();
  const trendingItems = tmdbOn && tmdbTrending.length > 0
    ? tmdbTrending.slice(0, 20)
    : INITIAL_CATALOG.filter((c) => c.trending);

  const featuredTitles = useMemo(() => INITIAL_CATALOG.filter((c) => c.featured), []);
  const hero = featuredTitles[heroIndex % Math.max(1, featuredTitles.length)] || INITIAL_CATALOG[0];

  const popularOnMyServices = useMemo(
    () => INITIAL_CATALOG.filter((item) => {
      const offers = availabilityMap[item.id]?.offers || [];
      return offers.some((o) => o.access_type === 'subscription' && subscribedProviders.includes(o.provider_id));
    }),
    [availabilityMap, subscribedProviders]
  );

  const recommendedForYou = useMemo(
    () => INITIAL_CATALOG.filter((item) => item.genres.some((g) => favoriteGenres.includes(g))).slice(0, 15),
    [favoriteGenres]
  );

  const newReleases = useMemo(
    () => INITIAL_CATALOG.filter((c) => c.newRelease).slice(0, 15),
    []
  );

  const genreItems = useMemo(
    () => INITIAL_CATALOG.filter((item) => item.genres.includes(selectedGenre)),
    [selectedGenre]
  );

  // Hero backdrop image
  const heroBg = hero.backdropPath
    ? backdropUrl(hero.backdropPath, 'w1280')
    : hero.posterPath
    ? posterUrl(hero.posterPath, 'w780')
    : null;

  const heroAvail = availabilityMap[hero.id];
  const heroOffers = heroAvail?.offers || [];
  const heroSubOffer = heroOffers.find((o) => o.access_type === 'subscription' && subscribedProviders.includes(o.provider_id));

  return (
    <div className="space-y-10 pb-8">
      {/* ── Hero ── */}
      <section className="relative -mx-4 sm:-mx-6 -mt-6 h-[56vw] min-h-[320px] max-h-[560px] overflow-hidden">
        {heroBg ? (
          <img
            src={heroBg}
            alt={hero.title}
            className="absolute inset-0 w-full h-full object-cover"
          />
        ) : (
          <div
            className="absolute inset-0"
            style={{ background: `linear-gradient(160deg, ${hero.art?.c1 || '#141414'} 0%, ${hero.art?.c2 || '#1f1f1f'} 100%)` }}
          />
        )}

        {/* Gradient scrim */}
        <div className="absolute inset-0 bg-gradient-to-t from-[#0a0a0a] via-[#0a0a0a]/40 to-transparent" />
        <div className="absolute inset-0 bg-gradient-to-r from-[#0a0a0a]/80 via-transparent to-transparent" />

        {/* Content */}
        <div className="absolute bottom-0 left-0 px-4 sm:px-6 pb-10 max-w-xl">
          <h1 className="text-3xl sm:text-4xl font-semibold text-white leading-tight mb-2">
            {hero.title}
          </h1>
          <p className="text-sm text-zinc-300 leading-relaxed mb-4 line-clamp-2 hidden sm:block">
            {hero.synopsis}
          </p>
          <div className="flex items-center gap-3 flex-wrap">
            <button
              type="button"
              onClick={() => onPlayDirect && onPlayDirect(hero)}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded bg-white text-black text-sm font-semibold hover:bg-zinc-200 transition-colors cursor-pointer"
            >
              <SvgIcon name="play" className="w-4 h-4" filled />
              {hero.openLicenseStream ? 'Play' : 'Play Trailer'}
            </button>
            <button
              type="button"
              onClick={() => onOpenTitleDetail(hero)}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded bg-zinc-600/70 text-white text-sm font-medium hover:bg-zinc-500/70 transition-colors cursor-pointer"
            >
              <SvgIcon name="alert" className="w-4 h-4" />
              More Info
            </button>
            <button
              type="button"
              onClick={() => onToggleWatchlist(hero.id, hero)}
              className="w-10 h-10 rounded-full border border-zinc-500/60 flex items-center justify-center text-white hover:border-white transition-colors cursor-pointer"
              aria-label={watchlistIds.includes(hero.id) ? 'Remove from list' : 'Add to list'}
            >
              <SvgIcon name={watchlistIds.includes(hero.id) ? 'check' : 'plus'} className="w-4 h-4" />
            </button>
          </div>
          {heroSubOffer && (
            <p className="text-xs text-zinc-400 mt-3">
              Included with your subscription
            </p>
          )}
        </div>

        {/* Hero nav dots */}
        <div className="absolute right-4 sm:right-6 bottom-4 flex flex-col gap-1.5">
          {featuredTitles.map((_, i) => (
            <button
              key={i}
              type="button"
              onClick={() => setHeroIndex(i)}
              className={`w-1 rounded-full transition-all cursor-pointer ${
                i === heroIndex % featuredTitles.length
                  ? 'h-6 bg-white'
                  : 'h-3 bg-white/30 hover:bg-white/50'
              }`}
              aria-label={`Go to featured title ${i + 1}`}
            />
          ))}
        </div>
      </section>

      {/* ── Content rows ── */}
      <ContentRow
        title="Trending Now"
        items={trendingItems}
        availabilityMap={availabilityMap}
        subscribedProviders={subscribedProviders}
        watchlistIds={watchlistIds}
        onToggleWatchlist={onToggleWatchlist}
        onOpenTitleDetail={onOpenTitleDetail}
        onPlayDirect={onPlayDirect}
      />

      {recommendedForYou.length > 0 && (
        <ContentRow
          title="Recommended For You"
          items={recommendedForYou}
          availabilityMap={availabilityMap}
          subscribedProviders={subscribedProviders}
          watchlistIds={watchlistIds}
          onToggleWatchlist={onToggleWatchlist}
          onOpenTitleDetail={onOpenTitleDetail}
          onPlayDirect={onPlayDirect}
        />
      )}

      {popularOnMyServices.length > 0 && (
        <ContentRow
          title="On Your Services"
          items={popularOnMyServices}
          availabilityMap={availabilityMap}
          subscribedProviders={subscribedProviders}
          watchlistIds={watchlistIds}
          onToggleWatchlist={onToggleWatchlist}
          onOpenTitleDetail={onOpenTitleDetail}
          onPlayDirect={onPlayDirect}
        />
      )}

      {newReleases.length > 0 && (
        <ContentRow
          title="New Releases"
          items={newReleases}
          availabilityMap={availabilityMap}
          subscribedProviders={subscribedProviders}
          watchlistIds={watchlistIds}
          onToggleWatchlist={onToggleWatchlist}
          onOpenTitleDetail={onOpenTitleDetail}
          onPlayDirect={onPlayDirect}
        />
      )}

      {/* ── Browse by Service (live TMDB) ── */}
      <section className="px-4 sm:px-6">
        <h2 className="text-[15px] font-medium text-white mb-4">Browse by Service</h2>
        <ServiceCatalogBrowser
          linkedAccounts={linkedAccounts}
          subscribedProviders={subscribedProviders}
          availabilityMap={availabilityMap}
          watchlistIds={watchlistIds}
          onToggleWatchlist={onToggleWatchlist}
          onOpenTitleDetail={onOpenTitleDetail}
          onPlayDirect={onPlayDirect}
          onUpdateAvailability={onUpdateAvailability}
        />
      </section>

      {/* ── Browse by Genre ── */}
      <section className="px-4 sm:px-6 space-y-4">
        <h2 className="text-[15px] font-medium text-white">Browse by Genre</h2>
        <div className="flex flex-wrap gap-2">
          {GENRE_LIST.map((genre) => (
            <button
              key={genre}
              type="button"
              onClick={() => setSelectedGenre(genre)}
              className={`px-3.5 py-1.5 rounded text-sm transition-colors cursor-pointer ${
                selectedGenre === genre
                  ? 'bg-white text-black font-medium'
                  : 'bg-zinc-800 text-zinc-300 hover:bg-zinc-700'
              }`}
            >
              {genre}
            </button>
          ))}
        </div>
        {genreItems.length > 0 ? (
          <div className="flex gap-2 overflow-x-auto pb-2" style={{ scrollbarWidth: 'none' }}>
            {genreItems.map((item) => (
              <div key={item.id} className="flex-none w-32 sm:w-36 md:w-40">
                <ContentCard
                  item={item}
                  isSaved={watchlistIds.includes(item.id)}
                  onToggleWatchlist={onToggleWatchlist}
                  onOpenDetail={onOpenTitleDetail}
                  availability={availabilityMap[item.id]}
                  subscribedProviders={subscribedProviders}
                  onPlayDirect={onPlayDirect}
                />
              </div>
            ))}
          </div>
        ) : (
          <p className="text-sm text-zinc-500">No titles in {selectedGenre} yet.</p>
        )}
      </section>

      {/* ── Services directory ── */}
      <section className="px-4 sm:px-6 space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-[15px] font-medium text-white">Your Services</h2>
          <button
            type="button"
            onClick={onGoProfile}
            className="text-xs text-zinc-400 hover:text-white transition-colors cursor-pointer"
          >
            Manage →
          </button>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          {US_PROVIDER_DIRECTORY.map((p) => {
            const active = subscribedProviders.includes(p.provider_id);
            return (
              <button
                key={p.provider_id}
                type="button"
                onClick={() => onToggleSubscribedProvider(p.provider_id)}
                className={`flex items-center gap-2.5 px-3.5 py-3 rounded text-left transition-colors cursor-pointer ${
                  active
                    ? 'bg-zinc-800 text-white'
                    : 'bg-zinc-900 text-zinc-500 hover:bg-zinc-800/50'
                }`}
              >
                <span className="w-2 h-2 rounded-full flex-shrink-0" style={{ backgroundColor: active ? p.accent : '#52525b' }} />
                <span className="text-sm truncate">{p.shortName}</span>
                {active && <span className="ml-auto text-green-500 text-[10px]">✓</span>}
              </button>
            );
          })}
        </div>
      </section>
    </div>
  );
}
