import { useState, useMemo } from 'react';
import { GENRE_LIST } from '../constants/index.js';
import { INITIAL_CATALOG } from '../data/catalog.js';
import { US_PROVIDER_DIRECTORY } from '../data/providerDirectory.js';
import { formatPriceCents } from '../utils/format.js';
import { useTmdbTrending } from '../hooks/useTmdbCatalog.js';
import { isTmdbEnabled } from '../services/dataSources.js';
import SvgIcon from '../components/common/SvgIcon.jsx';
import AvailabilityPill from '../components/common/AvailabilityPill.jsx';
import ProviderBadge from '../components/common/ProviderBadge.jsx';
import ContentCard from '../components/cards/ContentCard.jsx';
import ServiceCatalogBrowser from '../components/catalog/ServiceCatalogBrowser.jsx';

const HomeScreen = ({
  availabilityMap,
  subscribedProviders,
  linkedAccounts,
  watchlistIds,
  favoriteGenres,
  subscriptions,
  subMetrics,
  onToggleWatchlist,
  onOpenTitleDetail,
  onToggleSubscribedProvider,
  onGoSearch,
  onGoProfile,
  onPlayDirect,
  onUpdateAvailability,
}) => {
  const [heroIndex, setHeroIndex] = useState(0);
  const [selectedGenreHome, setSelectedGenreHome] = useState('Science Fiction');

  // Live TMDB trending (replaces static trending list when key is present)
  const { items: tmdbTrending, loading: trendingLoading } = useTmdbTrending('all');
  const tmdbOn = isTmdbEnabled();
  const trendingItems = tmdbOn && tmdbTrending.length > 0 ? tmdbTrending.slice(0, 10) : INITIAL_CATALOG.filter((c) => c.trending);

  const featuredTitles = useMemo(() => INITIAL_CATALOG.filter((c) => c.featured), []);
  const activeHero = featuredTitles[heroIndex % featuredTitles.length] || INITIAL_CATALOG[0];

  const popularOnMyServices = useMemo(
    () =>
      INITIAL_CATALOG.filter((item) => {
        const offers = availabilityMap[item.id]?.offers || [];
        return offers.some((o) => o.access_type === 'subscription' && subscribedProviders.includes(o.provider_id));
      }),
    [availabilityMap, subscribedProviders]
  );

  const recommendedForYou = useMemo(
    () => INITIAL_CATALOG.filter((item) => item.genres.some((g) => favoriteGenres.includes(g))).slice(0, 5),
    [favoriteGenres]
  );

  const genreSpotlightItems = useMemo(
    () => INITIAL_CATALOG.filter((item) => item.genres.includes(selectedGenreHome)),
    [selectedGenreHome]
  );

  return (
    <div className="space-y-10">
      {/* Hero Banner */}
      <section
        style={{
          background: `linear-gradient(125deg, ${activeHero.art.c1} 0%, ${activeHero.art.c2} 55%, ${activeHero.art.c3} 100%)`,
        }}
        className="relative rounded-3xl overflow-hidden border border-white/15 p-6 sm:p-10 shadow-2xl"
      >
        <div className="absolute inset-0 bg-gradient-to-t from-[#060913] via-[#060913]/65 to-transparent pointer-events-none" />
        <div className="relative z-10 flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="max-w-2xl space-y-3">
            <div className="flex flex-wrap items-center gap-2">
              <span className="px-2.5 py-1 rounded-lg bg-blue-600/90 text-[10px] font-extrabold uppercase tracking-wider text-white">
                Featured Spotlight
              </span>
              <span className="px-2.5 py-1 rounded-lg bg-black/50 border border-white/15 text-xs font-bold text-slate-200">
                {activeHero.releaseYear} · {activeHero.genres.join(' · ')}
              </span>
              <AvailabilityPill
                availability={availabilityMap[activeHero.id]}
                subscribedProviders={subscribedProviders}
                onPlayDirect={onPlayDirect}
              />
            </div>
            <h1 className="text-3xl sm:text-5xl font-black text-white tracking-tight">
              {activeHero.title}
            </h1>
            <p className="text-xs sm:text-sm text-slate-200 leading-relaxed max-w-xl">
              {activeHero.synopsis}
            </p>
            <div className="flex flex-wrap items-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => onOpenTitleDetail(activeHero)}
                className="inline-flex items-center gap-2 min-h-[44px] px-5 py-3 rounded-2xl bg-gradient-to-r from-blue-600 to-violet-600 hover:from-blue-500 hover:to-violet-500 text-xs sm:text-sm font-extrabold text-white shadow-lg cursor-pointer"
              >
                <SvgIcon name="play" className="w-4 h-4 text-white" filled />
                <span>Open Details</span>
              </button>
              <button
                type="button"
                onClick={() => onToggleWatchlist(activeHero.id, activeHero)}
                className="inline-flex items-center gap-2 min-h-[44px] px-5 py-3 rounded-2xl bg-white/10 hover:bg-white/15 border border-white/15 text-xs sm:text-sm font-bold text-white cursor-pointer"
              >
                <SvgIcon
                  name={watchlistIds.includes(activeHero.id) ? 'check' : 'plus'}
                  className="w-4 h-4 text-emerald-300"
                />
                <span>{watchlistIds.includes(activeHero.id) ? 'Saved in My List' : 'Add to My List'}</span>
              </button>
            </div>
          </div>

          <div className="flex items-center gap-2 self-start lg:self-end">
            <button
              type="button"
              onClick={() =>
                setHeroIndex((prev) => (prev - 1 + featuredTitles.length) % featuredTitles.length)
              }
              aria-label="Previous Featured Title"
              className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl bg-black/45 hover:bg-black/70 border border-white/15 text-white cursor-pointer"
            >
              <SvgIcon name="chevronLeft" className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => setHeroIndex((prev) => (prev + 1) % featuredTitles.length)}
              aria-label="Next Featured Title"
              className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl bg-black/45 hover:bg-black/70 border border-white/15 text-white cursor-pointer"
            >
              <SvgIcon name="chevronRight" className="w-4 h-4" />
            </button>
          </div>
        </div>
      </section>

      {/* Trending Now */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg sm:text-xl font-extrabold text-white">Trending Now</h2>
            <p className="text-xs text-slate-400">
              Click any card or &ldquo;Open Details&rdquo; for cast, ratings &amp; US streaming links.
            </p>
          </div>
          <button
            type="button"
            onClick={onGoSearch}
            className="min-h-[44px] px-2 text-xs font-bold text-sky-400 hover:text-sky-300 cursor-pointer"
          >
            Explore Full Catalog →
          </button>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-5 gap-4">
          {INITIAL_CATALOG.filter((c) => c.trending).map((item) => (
            <ContentCard
              key={item.id}
              item={item}
              isSaved={watchlistIds.includes(item.id)}
              onToggleWatchlist={onToggleWatchlist}
              onOpenDetail={onOpenTitleDetail}
              availability={availabilityMap[item.id]}
              subscribedProviders={subscribedProviders}
              onPlayDirect={onPlayDirect}
            />
          ))}
        </div>
      </section>

      {/* Recommended For You */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-lg sm:text-xl font-extrabold text-white">Recommended For You</h2>
              <span className="px-2 py-0.5 rounded bg-violet-500/15 border border-violet-500/35 text-[10px] font-bold text-violet-300">
                Matched to Favorite Genres
              </span>
            </div>
            <p className="text-xs text-slate-400">
              Curated from your selected favorite genres ({favoriteGenres.join(', ') || 'All'}).
            </p>
          </div>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-5 gap-4">
          {recommendedForYou.map((item) => (
            <ContentCard
              key={item.id}
              item={item}
              isSaved={watchlistIds.includes(item.id)}
              onToggleWatchlist={onToggleWatchlist}
              onOpenDetail={onOpenTitleDetail}
              availability={availabilityMap[item.id]}
              subscribedProviders={subscribedProviders}
              onPlayDirect={onPlayDirect}
            />
          ))}
        </div>
      </section>

      {/* Popular on Your Services */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-lg sm:text-xl font-extrabold text-white">Popular on Your Services</h2>
            <p className="text-xs text-slate-400">
              Verified subscription-included titles across your {subscribedProviders.length} active US services.
            </p>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {subscribedProviders.map((pid) => (
              <ProviderBadge key={pid} providerId={pid} isSubscribed size="xs" />
            ))}
          </div>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-5 gap-4">
          {popularOnMyServices.slice(0, 5).map((item) => (
            <ContentCard
              key={item.id}
              item={item}
              isSaved={watchlistIds.includes(item.id)}
              onToggleWatchlist={onToggleWatchlist}
              onOpenDetail={onOpenTitleDetail}
              availability={availabilityMap[item.id]}
              subscribedProviders={subscribedProviders}
              onPlayDirect={onPlayDirect}
            />
          ))}
        </div>
      </section>

      {/* New Releases */}
      <section className="space-y-4">
        <div>
          <h2 className="text-lg sm:text-xl font-extrabold text-white">New Releases</h2>
          <p className="text-xs text-slate-400">Recently premiered movies and television series.</p>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-5 gap-4">
          {INITIAL_CATALOG.filter((c) => c.newRelease)
            .slice(0, 5)
            .map((item) => (
              <ContentCard
                key={item.id}
                item={item}
                isSaved={watchlistIds.includes(item.id)}
                onToggleWatchlist={onToggleWatchlist}
                onOpenDetail={onOpenTitleDetail}
                availability={availabilityMap[item.id]}
                subscribedProviders={subscribedProviders}
                onPlayDirect={onPlayDirect}
              />
            ))}
        </div>
      </section>

      {/* Browse by Service & Category — live TMDB catalog per linked service */}
      <section className="space-y-4">
        <div>
          <h2 className="text-lg sm:text-xl font-extrabold text-white">Browse by Service &amp; Category</h2>
          <p className="text-xs text-slate-400">
            Live catalog from your linked services — Movies, TV Series, and Documentaries pulled directly from TMDB.
          </p>
        </div>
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

      {/* Browse by Genre (All 10 Genres) */}
      <section className="space-y-4">
        <h2 className="text-lg sm:text-xl font-extrabold text-white">Browse by Genre</h2>
        <div className="flex flex-wrap gap-2">
          {GENRE_LIST.map((genre) => {
            const active = selectedGenreHome === genre;
            return (
              <button
                key={genre}
                type="button"
                onClick={() => setSelectedGenreHome(genre)}
                className={`min-h-[44px] px-3.5 py-2 rounded-xl text-xs font-bold border transition-colors cursor-pointer ${
                  active
                    ? 'bg-gradient-to-r from-blue-600 to-violet-600 border-sky-400 text-white'
                    : 'bg-[#0D1326] border-slate-800 text-slate-300 hover:border-slate-700'
                }`}
              >
                {genre}
              </button>
            );
          })}
        </div>
        {genreSpotlightItems.length > 0 ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-5 gap-4">
            {genreSpotlightItems.map((item) => (
              <ContentCard
                key={item.id}
                item={item}
                isSaved={watchlistIds.includes(item.id)}
                onToggleWatchlist={onToggleWatchlist}
                onOpenDetail={onOpenTitleDetail}
                availability={availabilityMap[item.id]}
                subscribedProviders={subscribedProviders}
                onPlayDirect={onPlayDirect}
              />
            ))}
          </div>
        ) : (
          <div className="p-6 rounded-2xl bg-[#0D1326] border border-slate-800 text-xs text-slate-400">
            No sample titles tagged with {selectedGenreHome} in the starter set.
          </div>
        )}
      </section>

      {/* US Streaming Services Directory */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-lg sm:text-xl font-extrabold text-white">US Streaming Services Directory</h2>
            <p className="text-xs text-slate-400">
              Toggle your active services to personalize discovery and &ldquo;Included with Your Subscription&rdquo; badges.
            </p>
          </div>
          <button
            type="button"
            onClick={onGoProfile}
            className="min-h-[44px] px-3.5 py-2 rounded-xl bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-500/40 text-xs font-bold text-emerald-200 cursor-pointer"
          >
            Edit Plan Prices &amp; Renewal Dates →
          </button>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {US_PROVIDER_DIRECTORY.map((p) => {
            const active = subscribedProviders.includes(p.provider_id);
            const sub = subscriptions.find((s) => s.provider_id === p.provider_id && s.status === 'active');
            return (
              <button
                key={p.provider_id}
                type="button"
                onClick={() => onToggleSubscribedProvider(p.provider_id)}
                className={`p-3.5 rounded-2xl border text-left transition-all cursor-pointer ${
                  active ? 'bg-[#121A2F] border-sky-500/50' : 'bg-[#0D1326] border-slate-800 opacity-75'
                }`}
              >
                <div className="flex items-center justify-between gap-1">
                  <ProviderBadge providerId={p.provider_id} isSubscribed={active} size="xs" />
                  <span className="text-[10px] font-bold text-slate-400">
                    {sub
                      ? `${formatPriceCents(sub.price_cents, sub.currency)}/${
                          sub.billing_cycle === 'annual' ? 'yr' : 'mo'
                        }`
                      : active
                      ? 'Active'
                      : 'Off'}
                  </span>
                </div>
                <p className="text-[11px] text-slate-400 mt-2">
                  {sub ? sub.plan_name : `${p.integration_status} · Click to toggle`}
                </p>
              </button>
            );
          })}
        </div>
      </section>
    </div>
  );
};

export default HomeScreen;
