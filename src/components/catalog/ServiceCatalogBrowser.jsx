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
    <div className="flex gap-2 overflow-x-auto pb-2" style={{ scrollbarWidth: 'none' }}>
      {Array.from({ length: 8 }).map((_, i) => (
        <div key={i} className="flex-none w-32 sm:w-36 md:w-40 rounded overflow-hidden bg-zinc-800 animate-pulse">
          <div className="aspect-[2/3]" />
          <div className="p-2.5 space-y-2">
            <div className="h-2.5 bg-zinc-700 rounded w-4/5" />
            <div className="h-2 bg-zinc-800 rounded w-3/5" />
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
      className={`flex-none flex items-center gap-1.5 px-3.5 py-2 rounded text-sm transition-colors cursor-pointer ${
        isActive
          ? 'bg-zinc-700 text-white font-medium'
          : 'bg-zinc-900 text-zinc-400 hover:bg-zinc-800 hover:text-zinc-200'
      }`}
    >
      <span className="w-2 h-2 rounded-full flex-shrink-0" style={{ backgroundColor: provider.accent }} />
      <span>{provider.shortName}</span>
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
    <div className="flex gap-2 overflow-x-auto pb-2" style={{ scrollbarWidth: 'none' }}>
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
      <div className="py-8 text-center space-y-2">
        <p className="text-sm text-zinc-400">No linked services yet.</p>
        <p className="text-xs text-zinc-600">Link your streaming services in Profile → Linked Accounts.</p>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      {/* Provider tabs */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1" style={{ scrollbarWidth: 'none' }}>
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
            className={`px-3.5 py-1.5 rounded text-sm transition-colors cursor-pointer ${
              activeCategory === cat.id
                ? 'bg-white text-black font-medium'
                : 'bg-zinc-800 text-zinc-300 hover:bg-zinc-700'
            }`}
          >
            {cat.label}
          </button>
        ))}

        <div className="ml-auto">
          <span className="text-xs text-zinc-600">
            {isTmdbEnabled() ? 'Live · TMDB' : 'Local catalog'}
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
