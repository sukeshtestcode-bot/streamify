import { useState, useEffect } from 'react';
import { US_PROVIDER_DIRECTORY } from '../../data/providerDirectory.js';
import { isTmdbEnabled } from '../../services/dataSources.js';
import { useTmdbCatalog } from '../../hooks/useTmdbCatalog.js';
import { INITIAL_CATALOG } from '../../data/catalog.js';
import ContentCard from '../cards/ContentCard.jsx';

const CATEGORY_TABS = [
  { id: 'movie', label: 'Movies' },
  { id: 'tv', label: 'TV Series' },
  { id: 'documentary', label: 'Documentaries' },
];

function SkeletonGrid() {
  return (
    <div className="flex gap-3 overflow-x-auto pb-2 no-scrollbar">
      {Array.from({ length: 8 }).map((_, i) => (
        <div key={i} className="flex-none w-36 sm:w-40 md:w-44 rounded-xl overflow-hidden bg-[#121216] border border-white/[0.06] animate-pulse">
          <div className="aspect-[2/3] bg-zinc-800/70" />
          <div className="p-3 space-y-2">
            <div className="h-3 bg-zinc-800 rounded w-4/5" />
            <div className="h-2.5 bg-zinc-900 rounded w-3/5" />
          </div>
        </div>
      ))}
    </div>
  );
}

function ProviderTab({ provider, isActive, onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`flex-none min-h-[40px] flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-medium transition-all cursor-pointer border ${
        isActive
          ? 'bg-[#18181d] border-white/25 text-white shadow-sm'
          : 'bg-[#121216] border-white/[0.06] text-zinc-400 hover:bg-[#18181d] hover:text-zinc-200'
      }`}
    >
      <span className="w-2 h-2 rounded-full flex-shrink-0" style={{ backgroundColor: provider.accent }} />
      <span>{provider.shortName}</span>
    </button>
  );
}

function LiveCatalogPane({
  providerId,
  mediaType,
  availabilityMap,
  subscribedProviders,
  watchlistIds,
  onToggleWatchlist,
  onOpenTitleDetail,
  onPlayDirect,
  onUpdateAvailability,
}) {
  const isDocFilter = mediaType === 'documentary';
  const tmdbType = isDocFilter ? 'movie' : mediaType;

  const { items, availability, page, totalPages, totalResults, loading, error, goToPage } = useTmdbCatalog(
    providerId,
    tmdbType,
    true
  );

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
      <div className="p-5 rounded-2xl bg-rose-950/20 border border-rose-500/30 text-xs text-rose-200">
        {error}
      </div>
    );
  }

  if (loading && items.length === 0) return <SkeletonGrid />;

  if (!loading && displayItems.length === 0) {
    return (
      <div className="p-6 rounded-2xl bg-[#121216] border border-white/[0.07] text-xs text-zinc-400">
        No{isDocFilter ? ' documentary' : ''} titles found for this service. Try a different category.
      </div>
    );
  }

  const mergedAvail = { ...availabilityMap, ...availability };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-xs text-zinc-400">
          {loading ? 'Loading…' : `${totalResults.toLocaleString()} titles · Page ${page} of ${totalPages}`}
        </span>
        {totalPages > 1 && (
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              disabled={page <= 1 || loading}
              onClick={() => goToPage(page - 1)}
              className="min-h-[38px] px-3 py-1 rounded-xl bg-[#121216] border border-white/[0.08] disabled:opacity-40 text-xs font-semibold text-white cursor-pointer hover:bg-[#18181d]"
            >
              ‹ Prev
            </button>
            <span className="text-xs font-semibold text-zinc-300 px-1.5 tabular-nums">
              {page} / {totalPages}
            </span>
            <button
              type="button"
              disabled={page >= totalPages || loading}
              onClick={() => goToPage(page + 1)}
              className="min-h-[38px] px-3 py-1 rounded-xl bg-[#121216] border border-white/[0.08] disabled:opacity-40 text-xs font-semibold text-white cursor-pointer hover:bg-[#18181d]"
            >
              Next ›
            </button>
          </div>
        )}
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-5 gap-3.5">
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

function LocalCatalogPane({
  providerId,
  mediaType,
  availabilityMap,
  subscribedProviders,
  watchlistIds,
  onToggleWatchlist,
  onOpenTitleDetail,
  onPlayDirect,
}) {
  const tmdbType = mediaType === 'documentary' ? 'documentary' : mediaType === 'tv' ? 'series' : 'movie';
  const items = INITIAL_CATALOG.filter((item) => {
    const offers = availabilityMap[item.id]?.offers || [];
    if (!offers.some((o) => o.provider_id === providerId)) return false;
    if (item.type !== tmdbType) return false;
    return true;
  });

  if (items.length === 0) {
    return (
      <div className="p-6 rounded-2xl bg-[#121216] border border-white/[0.07] text-xs text-zinc-400">
        No starter catalog titles match this category on this service yet. Try another tab or connect a TMDB token in <code className="text-zinc-200">.env</code> for the full live catalog.
      </div>
    );
  }

  return (
    <div className="flex gap-3 overflow-x-auto pb-2 no-scrollbar">
      {items.map((item) => (
        <div key={item.id} className="flex-none w-36 sm:w-40 md:w-44">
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

  const activeProviders = US_PROVIDER_DIRECTORY.filter(
    (p) => linkedAccounts[p.provider_id] || subscribedProviders.includes(p.provider_id)
  );

  const [activeProviderId, setActiveProviderId] = useState(
    () => activeProviders[0]?.provider_id || US_PROVIDER_DIRECTORY[0].provider_id
  );
  const [activeCategory, setActiveCategory] = useState('movie');

  useEffect(() => {
    if (activeProviders.length && !activeProviders.find((p) => p.provider_id === activeProviderId)) {
      setActiveProviderId(activeProviders[0].provider_id);
    }
  }, [activeProviders, activeProviderId]);

  if (activeProviders.length === 0) {
    return (
      <div className="p-8 rounded-2xl bg-[#121216] border border-white/[0.07] text-center space-y-2">
        <p className="text-sm font-medium text-zinc-300">No active services selected yet.</p>
        <p className="text-xs text-zinc-500">Toggle a service below or link your streaming plans in Profile.</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar">
        {activeProviders.map((p) => (
          <ProviderTab
            key={p.provider_id}
            provider={p}
            isActive={activeProviderId === p.provider_id}
            onClick={() => setActiveProviderId(p.provider_id)}
          />
        ))}
      </div>

      <div className="flex flex-wrap items-center gap-2">
        {CATEGORY_TABS.map((cat) => (
          <button
            key={cat.id}
            type="button"
            onClick={() => setActiveCategory(cat.id)}
            className={`min-h-[38px] px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer border ${
              activeCategory === cat.id
                ? 'bg-white text-black border-white'
                : 'bg-[#121216] text-zinc-300 border-white/[0.07] hover:bg-[#18181d]'
            }`}
          >
            {cat.label}
          </button>
        ))}

        <div className="ml-auto">
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white/[0.04] border border-white/[0.06] text-[11px] text-zinc-400">
            <span className={`w-1.5 h-1.5 rounded-full ${tmdbEnabled ? 'bg-emerald-400' : 'bg-zinc-500'}`} />
            {tmdbEnabled ? 'Live · TMDB' : 'Starter Catalog'}
          </span>
        </div>
      </div>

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
