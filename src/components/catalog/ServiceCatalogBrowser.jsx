import { useState, useEffect, useCallback } from 'react';
import { US_PROVIDER_DIRECTORY, PROVIDER_BY_ID } from '../../data/providerDirectory.js';
import { isTmdbEnabled } from '../../services/dataSources.js';
import { useTmdbCatalog } from '../../hooks/useTmdbCatalog.js';
import { INITIAL_CATALOG } from '../../data/catalog.js';
import SvgIcon from '../common/SvgIcon.jsx';
import ContentCard from '../cards/ContentCard.jsx';

const CATEGORY_TABS = [
  { id: 'movie', label: 'Movies' },
  { id: 'tv', label: 'TV Series' },
  { id: 'documentary', label: 'Documentaries' },
];

const SORT_OPTIONS = [
  { id: 'popularity.desc', label: 'Most Popular' },
  { id: 'vote_average.desc', label: 'Highest Rated' },
  { id: 'primary_release_date.desc', label: 'Newest First' },
];

function SkeletonGrid() {
  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-5 gap-4">
      {Array.from({ length: 10 }).map((_, i) => (
        <div key={i} className="rounded-2xl bg-[#0D1326] border border-slate-800 overflow-hidden animate-pulse">
          <div className="aspect-[2/3] bg-slate-800" />
          <div className="p-3.5 space-y-2">
            <div className="h-3 bg-slate-700 rounded w-4/5" />
            <div className="h-2.5 bg-slate-800 rounded w-3/5" />
          </div>
        </div>
      ))}
    </div>
  );
}

function ProviderTab({ provider, isActive, titleCount, onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`min-h-[44px] inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold border whitespace-nowrap cursor-pointer transition-all ${
        isActive
          ? 'bg-gradient-to-r from-blue-600 to-violet-600 border-sky-400 text-white shadow-lg shadow-blue-600/20'
          : 'bg-[#0D1326] border-slate-800 text-slate-300 hover:border-slate-600'
      }`}
    >
      <span className="w-2.5 h-2.5 rounded-full flex-shrink-0" style={{ backgroundColor: provider.accent }} />
      <span>{provider.shortName}</span>
      {titleCount != null && (
        <span className={`text-[10px] font-extrabold ${isActive ? 'text-sky-200' : 'text-slate-500'}`}>
          {titleCount.toLocaleString()}
        </span>
      )}
    </button>
  );
}

function LiveCatalogPane({ providerId, mediaType, availabilityMap, subscribedProviders, watchlistIds, onToggleWatchlist, onOpenTitleDetail, onPlayDirect, onUpdateAvailability }) {
  const isDocFilter = mediaType === 'documentary';
  const tmdbType = isDocFilter ? 'movie' : mediaType;

  const { items, availability, page, totalPages, totalResults, loading, error, goToPage } = useTmdbCatalog(
    providerId,
    tmdbType,
    true
  );

  // Push new availability entries up to app state
  useEffect(() => {
    if (Object.keys(availability).length > 0) {
      onUpdateAvailability(availability);
    }
  }, [availability, onUpdateAvailability]);

  const displayItems = isDocFilter
    ? items.filter((item) => item.genres?.includes('Documentary'))
    : items;

  if (error) {
    return (
      <div className="p-6 rounded-2xl bg-rose-950/20 border border-rose-500/35 text-xs text-rose-200">
        {error}
      </div>
    );
  }

  if (loading && items.length === 0) return <SkeletonGrid />;

  if (!loading && displayItems.length === 0) {
    return (
      <div className="p-6 rounded-2xl bg-[#0D1326] border border-slate-800 text-xs text-slate-400">
        No{isDocFilter ? ' documentary' : ''} titles found for this service. Try a different category.
      </div>
    );
  }

  const mergedAvail = { ...availabilityMap, ...availability };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-xs text-slate-400">
          {loading ? 'Loading…' : `${totalResults.toLocaleString()} titles · Page ${page} of ${totalPages}`}
        </span>
        {totalPages > 1 && (
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              disabled={page <= 1 || loading}
              onClick={() => goToPage(page - 1)}
              className="min-h-[36px] px-3 py-1 rounded-xl bg-[#0D1326] border border-slate-800 disabled:opacity-40 text-xs font-bold text-white cursor-pointer"
            >
              ‹ Prev
            </button>
            <span className="text-xs font-bold text-slate-300 px-1">{page} / {totalPages}</span>
            <button
              type="button"
              disabled={page >= totalPages || loading}
              onClick={() => goToPage(page + 1)}
              className="min-h-[36px] px-3 py-1 rounded-xl bg-[#0D1326] border border-slate-800 disabled:opacity-40 text-xs font-bold text-white cursor-pointer"
            >
              Next ›
            </button>
          </div>
        )}
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-5 gap-4">
        {displayItems.map((item) => (
          <ContentCard
            key={item.id}
            item={item}
            isSaved={watchlistIds.includes(item.id)}
            onToggleWatchlist={onToggleWatchlist}
            onOpenDetail={onOpenTitleDetail}
            availability={mergedAvail[item.id]}
            subscribedProviders={subscribedProviders}
            onPlayDirect={onPlayDirect}
          />
        ))}
      </div>
    </div>
  );
}

function LocalCatalogPane({ providerId, mediaType, availabilityMap, subscribedProviders, watchlistIds, onToggleWatchlist, onOpenTitleDetail, onPlayDirect }) {
  const tmdbType = mediaType === 'documentary' ? 'documentary' : mediaType === 'tv' ? 'series' : 'movie';
  const items = INITIAL_CATALOG.filter((item) => {
    const offers = availabilityMap[item.id]?.offers || [];
    if (!offers.some((o) => o.provider_id === providerId)) return false;
    if (item.type !== tmdbType) return false;
    return true;
  });

  if (items.length === 0) {
    return (
      <div className="p-6 rounded-2xl bg-[#0D1326] border border-slate-800 text-xs text-slate-400">
        No local titles match this combination. Add a TMDB API key to load the full live catalog.
      </div>
    );
  }

  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-5 gap-4">
      {items.map((item) => (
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
  );
}

export default function ServiceCatalogBrowser({
  linkedAccounts,
  subscribedProviders,
  availabilityMap,
  watchlistIds,
  onToggleWatchlist,
  onOpenTitleDetail,
  onPlayDirect,
  onUpdateAvailability,
}) {
  const tmdbEnabled = isTmdbEnabled();

  // Available service tabs = linked + subscribed providers that have a TMDB mapping
  const activeProviders = US_PROVIDER_DIRECTORY.filter(
    (p) => linkedAccounts[p.provider_id] || subscribedProviders.includes(p.provider_id)
  );

  const [activeProviderId, setActiveProviderId] = useState(
    () => activeProviders[0]?.provider_id || US_PROVIDER_DIRECTORY[0].provider_id
  );
  const [activeCategory, setActiveCategory] = useState('movie');

  // If linked accounts change and current provider is no longer active, reset
  useEffect(() => {
    if (activeProviders.length && !activeProviders.find((p) => p.provider_id === activeProviderId)) {
      setActiveProviderId(activeProviders[0].provider_id);
    }
  }, [activeProviders, activeProviderId]);

  const activeProvider = PROVIDER_BY_ID[activeProviderId];

  if (activeProviders.length === 0) {
    return (
      <div className="p-8 rounded-3xl bg-[#0D1326] border border-slate-800 text-center space-y-3">
        <SvgIcon name="bookmark" className="w-8 h-8 text-slate-600 mx-auto" />
        <h3 className="text-sm font-extrabold text-white">No linked services yet</h3>
        <p className="text-xs text-slate-400">
          Link your streaming services in Profile → Linked Accounts to browse their catalogs here.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      {/* Provider tabs */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1 -mx-1 px-1">
        {activeProviders.map((p) => (
          <ProviderTab
            key={p.provider_id}
            provider={p}
            isActive={activeProviderId === p.provider_id}
            titleCount={null}
            onClick={() => setActiveProviderId(p.provider_id)}
          />
        ))}
      </div>

      {/* Category tabs */}
      <div className="flex flex-wrap gap-2">
        {CATEGORY_TABS.map((cat) => (
          <button
            key={cat.id}
            type="button"
            onClick={() => setActiveCategory(cat.id)}
            className={`min-h-[40px] px-3.5 py-2 rounded-xl text-xs font-bold border cursor-pointer transition-all ${
              activeCategory === cat.id
                ? 'bg-blue-600 border-sky-400 text-white'
                : 'bg-[#0D1326] border-slate-800 text-slate-300 hover:border-slate-600'
            }`}
          >
            {cat.label}
          </button>
        ))}

        <div className="ml-auto flex items-center gap-1.5">
          <SvgIcon name="shield" className="w-3.5 h-3.5 text-emerald-400" />
          <span className="text-[10px] text-slate-400">
            {tmdbEnabled ? 'Live TMDB catalog · US flatrate' : 'Local catalog · Add TMDB key for live data'}
          </span>
        </div>
      </div>

      {/* Catalog grid */}
      {tmdbEnabled ? (
        <LiveCatalogPane
          key={`${activeProviderId}-${activeCategory}`}
          providerId={activeProviderId}
          mediaType={activeCategory}
          availabilityMap={availabilityMap}
          subscribedProviders={subscribedProviders}
          watchlistIds={watchlistIds}
          onToggleWatchlist={onToggleWatchlist}
          onOpenTitleDetail={onOpenTitleDetail}
          onPlayDirect={onPlayDirect}
          onUpdateAvailability={onUpdateAvailability}
        />
      ) : (
        <LocalCatalogPane
          providerId={activeProviderId}
          mediaType={activeCategory}
          availabilityMap={availabilityMap}
          subscribedProviders={subscribedProviders}
          watchlistIds={watchlistIds}
          onToggleWatchlist={onToggleWatchlist}
          onOpenTitleDetail={onOpenTitleDetail}
          onPlayDirect={onPlayDirect}
        />
      )}
    </div>
  );
}
