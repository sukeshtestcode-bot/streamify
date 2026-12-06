import { useMemo, useState } from 'react';
import { INITIAL_CATALOG } from '../data/catalog.js';
import { US_PROVIDER_DIRECTORY } from '../data/providerDirectory.js';
import SvgIcon from '../components/common/SvgIcon.jsx';
import PosterArtwork from '../components/common/PosterArtwork.jsx';
import AvailabilityPill from '../components/common/AvailabilityPill.jsx';

const MyListScreen = ({
  watchlistEntries,
  collections,
  onCreateCollection,
  availabilityMap,
  subscribedProviders,
  listCollectionFilter,
  setListCollectionFilter,
  onOpenTitleDetail,
  onToggleWatchStatus,
  onToggleItemCollection,
  onRequestRemove,
  onGoSearch,
  onPlayDirect,
  knownItemsMap = {},
}) => {
  const [listTypeFilter, setListTypeFilter] = useState('all');
  const [listStatusFilter, setListStatusFilter] = useState('all');
  const [listProviderFilter, setListProviderFilter] = useState('all');
  const [newCollectionName, setNewCollectionName] = useState('');

  const watchedCount = watchlistEntries.filter((w) => w.watch_status === 'completed').length;
  const unwatchedCount = watchlistEntries.length - watchedCount;
  const watchedPct = watchlistEntries.length > 0 ? Math.round((watchedCount / watchlistEntries.length) * 100) : 0;

  const filteredWatchlist = useMemo(() => {
    return watchlistEntries
      .map((entry) => ({
        entry,
        item:
          INITIAL_CATALOG.find((c) => c.id === entry.media_id) ||
          knownItemsMap[entry.media_id] ||
          entry.itemSnapshot ||
          null,
      }))
      .filter(({ entry, item }) => {
        if (!item) return false;
        if (listCollectionFilter === 'UNWATCHED' && entry.watch_status === 'completed') return false;
        if (listCollectionFilter === 'WATCHED' && entry.watch_status !== 'completed') return false;
        if (
          !['ALL', 'UNWATCHED', 'WATCHED'].includes(listCollectionFilter) &&
          !(entry.collection_ids || []).includes(listCollectionFilter)
        ) {
          return false;
        }
        if (listTypeFilter !== 'all' && item.type !== listTypeFilter) return false;
        if (listStatusFilter !== 'all' && entry.watch_status !== listStatusFilter) return false;
        if (listProviderFilter !== 'all') {
          const offers = availabilityMap[item.id]?.offers || [];
          const subPids = offers.filter((o) => o.access_type === 'subscription').map((o) => o.provider_id);
          if (listProviderFilter === 'my_services') {
            if (!subscribedProviders.some((sp) => subPids.includes(sp))) return false;
          } else if (!subPids.includes(listProviderFilter)) {
            return false;
          }
        }
        return true;
      });
  }, [
    watchlistEntries,
    knownItemsMap,
    listCollectionFilter,
    listTypeFilter,
    listStatusFilter,
    listProviderFilter,
    availabilityMap,
    subscribedProviders,
  ]);

  return (
    <div className="space-y-6 px-4 sm:px-6 py-6">
      {/* Header + Create Collection */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-white tracking-tight">My Watchlist</h1>
          <p className="text-xs text-zinc-400 mt-0.5">
            {watchlistEntries.length} saved title{watchlistEntries.length === 1 ? '' : 's'} ·{' '}
            {unwatchedCount} to watch · {watchedCount} watched
          </p>
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            const trimmed = newCollectionName.trim();
            if (onCreateCollection(trimmed)) {
              setNewCollectionName('');
            }
          }}
          className="flex items-center gap-2 w-full sm:w-auto"
        >
          <input
            type="text"
            value={newCollectionName}
            onChange={(e) => setNewCollectionName(e.target.value)}
            placeholder="New collection name..."
            aria-label="New collection name"
            className="flex-1 sm:w-52 min-h-[44px] rounded-xl bg-[#121216] border border-white/10 focus:border-white/30 px-3.5 py-2 text-xs text-white placeholder:text-zinc-500 outline-none"
          />
          <button
            type="submit"
            className="min-h-[44px] px-4 py-2 rounded-xl bg-white hover:bg-zinc-200 text-xs font-bold text-black cursor-pointer transition-colors whitespace-nowrap"
          >
            + Collection
          </button>
        </form>
      </div>

      {/* Progress strip */}
      {watchlistEntries.length > 0 && (
        <div className="p-4 rounded-2xl bg-[#121216] border border-white/[0.07] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <span className="text-xs font-semibold text-zinc-300">Watchlist Progress</span>
            <span className="text-xs font-bold text-white tabular-nums">{watchedPct}% complete</span>
          </div>
          <div className="flex-1 max-w-md h-2 rounded-full bg-white/[0.07] overflow-hidden">
            <div
              className="h-full rounded-full bg-gradient-to-r from-[#e50914] to-emerald-400 transition-all duration-300"
              style={{ width: `${watchedPct}%` }}
            />
          </div>
        </div>
      )}

      {/* Collection tabs */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar">
        {[
          { id: 'ALL', label: `All (${watchlistEntries.length})` },
          { id: 'UNWATCHED', label: `To Watch (${unwatchedCount})` },
          { id: 'WATCHED', label: `Watched (${watchedCount})` },
        ].map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setListCollectionFilter(tab.id)}
            className={`min-h-[40px] px-3.5 py-2 rounded-xl text-xs font-semibold border whitespace-nowrap cursor-pointer transition-all ${
              listCollectionFilter === tab.id
                ? 'bg-white border-white text-black'
                : 'bg-[#121216] border-white/[0.08] text-zinc-300 hover:bg-[#18181d]'
            }`}
          >
            {tab.label}
          </button>
        ))}
        {collections.map((col) => (
          <button
            key={col.id}
            type="button"
            onClick={() => setListCollectionFilter(col.id)}
            className={`min-h-[40px] inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold border whitespace-nowrap cursor-pointer transition-all ${
              listCollectionFilter === col.id
                ? 'bg-[#e50914] border-[#e50914] text-white'
                : 'bg-[#121216] border-white/[0.08] text-zinc-300 hover:bg-[#18181d]'
            }`}
          >
            <SvgIcon name="folder" className="w-3.5 h-3.5" />
            <span>{col.name}</span>
          </button>
        ))}
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-2.5">
        <select
          value={listTypeFilter}
          onChange={(e) => setListTypeFilter(e.target.value)}
          aria-label="Filter Watchlist by Type"
          className="min-h-[44px] rounded-xl bg-[#121216] border border-white/[0.08] px-3 py-2 text-xs text-zinc-200 outline-none"
        >
          <option value="all">All Formats</option>
          <option value="movie">Movies Only</option>
          <option value="series">TV Series Only</option>
        </select>
        <select
          value={listStatusFilter}
          onChange={(e) => setListStatusFilter(e.target.value)}
          aria-label="Filter Watchlist by Status"
          className="min-h-[44px] rounded-xl bg-[#121216] border border-white/[0.08] px-3 py-2 text-xs text-zinc-200 outline-none"
        >
          <option value="all">All Watch States</option>
          <option value="want_to_watch">To Watch</option>
          <option value="completed">Watched</option>
        </select>
        <select
          value={listProviderFilter}
          onChange={(e) => setListProviderFilter(e.target.value)}
          aria-label="Filter Watchlist by Provider"
          className="min-h-[44px] rounded-xl bg-[#121216] border border-white/[0.08] px-3 py-2 text-xs text-zinc-200 outline-none"
        >
          <option value="all">All Services</option>
          <option value="my_services">Included in My Services</option>
          {US_PROVIDER_DIRECTORY.map((p) => (
            <option key={p.provider_id} value={p.provider_id}>
              {p.name}
            </option>
          ))}
        </select>
      </div>

      {/* Grid */}
      {filteredWatchlist.length === 0 ? (
        <div className="p-12 rounded-2xl bg-[#121216] border border-white/[0.07] text-center space-y-3">
          <h3 className="text-base font-bold text-white">No Saved Titles in This View</h3>
          <p className="text-xs text-zinc-400 max-w-md mx-auto">
            Add movies or series from Home, Search, or Streamallfy AI—or adjust your active filters.
          </p>
          <button
            type="button"
            onClick={onGoSearch}
            className="min-h-[44px] px-5 py-2 rounded-xl bg-white hover:bg-zinc-200 text-xs font-bold text-black cursor-pointer transition-colors"
          >
            Browse Catalog
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredWatchlist.map(({ entry, item }) => {
            const isWatched = entry.watch_status === 'completed';
            const canPlay = Boolean((item.openLicenseStream || item.trailerKey || item.tmdbId) && onPlayDirect);
            return (
              <div
                key={item.id}
                className="rounded-2xl bg-[#121216] border border-white/[0.08] hover:border-white/20 overflow-hidden flex flex-col justify-between transition-all"
              >
                <div
                  onClick={() => onOpenTitleDetail(item)}
                  className="flex gap-3.5 p-4 cursor-pointer group"
                >
                  <div className="w-20 h-28 rounded-xl overflow-hidden flex-shrink-0 ring-1 ring-white/10">
                    <PosterArtwork item={item} showBadge={false} className="w-full h-full" />
                  </div>
                  <div className="flex-1 min-w-0 space-y-1.5">
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase border ${
                          isWatched
                            ? 'bg-emerald-500/15 border-emerald-400/40 text-emerald-300'
                            : 'bg-white/[0.06] border-white/10 text-zinc-300'
                        }`}
                      >
                        {isWatched ? 'Watched' : 'To Watch'}
                      </span>
                      {item.rating > 0 && (
                        <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-amber-300 tabular-nums">
                          <SvgIcon name="star" className="w-3 h-3 text-amber-400" filled />
                          {item.rating.toFixed(1)}
                        </span>
                      )}
                    </div>
                    <h3 className="text-sm font-bold text-white group-hover:text-zinc-300 line-clamp-1">
                      {item.title}
                    </h3>
                    <p className="text-[11px] text-zinc-400">
                      {item.releaseYear} · {(item.genres || []).slice(0, 2).join(', ')}
                    </p>
                    <AvailabilityPill
                      availability={availabilityMap[item.id]}
                      subscribedProviders={subscribedProviders}
                    />
                  </div>
                </div>

                <div className="px-4 pb-4 pt-3 border-t border-white/[0.06] space-y-3">
                  {collections.length > 0 && (
                    <div className="flex flex-wrap gap-1.5">
                      {collections.map((col) => {
                        const assigned = (entry.collection_ids || []).includes(col.id);
                        return (
                          <button
                            key={col.id}
                            type="button"
                            onClick={() => onToggleItemCollection(item.id, col.id)}
                            className={`min-h-[30px] px-2.5 py-0.5 rounded-full text-[10px] font-semibold border cursor-pointer transition-colors ${
                              assigned
                                ? 'bg-[#e50914]/20 border-[#e50914]/50 text-red-200'
                                : 'bg-white/[0.04] border-white/[0.07] text-zinc-400 hover:text-zinc-200'
                            }`}
                          >
                            {assigned ? '✓ ' : '+ '}
                            {col.name}
                          </button>
                        );
                      })}
                    </div>
                  )}

                  <div className="flex items-center gap-2">
                    {canPlay ? (
                      <button
                        type="button"
                        onClick={() => onPlayDirect(item)}
                        className="min-h-[44px] inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white hover:bg-zinc-200 text-xs font-bold text-black cursor-pointer transition-colors"
                      >
                        <SvgIcon name="play" className="w-3.5 h-3.5" filled />
                        <span>{item.openLicenseStream ? 'Play' : 'Trailer'}</span>
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => onOpenTitleDetail(item)}
                        className="min-h-[44px] px-3.5 py-2 rounded-xl bg-white hover:bg-zinc-200 text-xs font-bold text-black cursor-pointer transition-colors"
                      >
                        Details
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={() => onToggleWatchStatus(item.id)}
                      className="flex-1 min-h-[44px] px-3 py-2 rounded-xl bg-white/[0.06] hover:bg-white/10 border border-white/[0.08] text-xs font-semibold text-zinc-200 cursor-pointer transition-colors"
                    >
                      {isWatched ? 'Mark Unwatched' : 'Mark Watched'}
                    </button>

                    <button
                      type="button"
                      onClick={() => onRequestRemove(item.id)}
                      aria-label={`Remove ${item.title}`}
                      className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/30 text-rose-300 cursor-pointer transition-colors"
                    >
                      <SvgIcon name="trash" className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default MyListScreen;
