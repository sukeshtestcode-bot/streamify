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
}) => {
  const [listTypeFilter, setListTypeFilter] = useState('all');
  const [listStatusFilter, setListStatusFilter] = useState('all');
  const [listProviderFilter, setListProviderFilter] = useState('all');
  const [newCollectionName, setNewCollectionName] = useState('');

  const filteredWatchlist = useMemo(() => {
    return watchlistEntries
      .map((entry) => ({
        entry,
        item: INITIAL_CATALOG.find((c) => c.id === entry.media_id),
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
    listCollectionFilter,
    listTypeFilter,
    listStatusFilter,
    listProviderFilter,
    availabilityMap,
    subscribedProviders,
  ]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-2xl font-extrabold text-white">My Unified Watchlist</h2>
          <p className="text-xs text-slate-400 mt-0.5">
            {watchlistEntries.length} Saved Titles · Organize custom collections and track watched progress.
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
          className="flex items-center gap-2"
        >
          <input
            type="text"
            value={newCollectionName}
            onChange={(e) => setNewCollectionName(e.target.value)}
            placeholder="New collection name..."
            aria-label="New collection name"
            className="min-h-[44px] rounded-xl bg-[#0D1326] border border-slate-800 px-3 py-2 text-xs text-white"
          />
          <button
            type="submit"
            className="min-h-[44px] px-3.5 py-2 rounded-xl bg-violet-600 hover:bg-violet-500 text-xs font-bold text-white cursor-pointer"
          >
            + Collection
          </button>
        </form>
      </div>

      <div className="flex items-center gap-2 overflow-x-auto pb-1">
        {[
          { id: 'ALL', label: `All Saved (${watchlistEntries.length})` },
          {
            id: 'UNWATCHED',
            label: `Unwatched (${watchlistEntries.filter((w) => w.watch_status !== 'completed').length})`,
          },
          {
            id: 'WATCHED',
            label: `Watched (${watchlistEntries.filter((w) => w.watch_status === 'completed').length})`,
          },
        ].map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setListCollectionFilter(tab.id)}
            className={`min-h-[44px] px-3.5 py-2 rounded-xl text-xs font-bold border whitespace-nowrap cursor-pointer ${
              listCollectionFilter === tab.id
                ? 'bg-blue-600 border-sky-400 text-white'
                : 'bg-[#0D1326] border-slate-800 text-slate-300'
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
            className={`min-h-[44px] inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold border whitespace-nowrap cursor-pointer ${
              listCollectionFilter === col.id
                ? 'bg-violet-600 border-violet-400 text-white'
                : 'bg-[#0D1326] border-slate-800 text-slate-200'
            }`}
          >
            <SvgIcon name="folder" className="w-3.5 h-3.5" />
            <span>{col.name}</span>
          </button>
        ))}
      </div>

      <div className="flex flex-wrap gap-2.5">
        <select
          value={listTypeFilter}
          onChange={(e) => setListTypeFilter(e.target.value)}
          aria-label="Filter Watchlist by Type"
          className="min-h-[44px] rounded-xl bg-[#0D1326] border border-slate-800 px-3 py-2 text-xs text-slate-200"
        >
          <option value="all">All Types</option>
          <option value="movie">Movies Only</option>
          <option value="series">TV Series Only</option>
        </select>
        <select
          value={listStatusFilter}
          onChange={(e) => setListStatusFilter(e.target.value)}
          aria-label="Filter Watchlist by Status"
          className="min-h-[44px] rounded-xl bg-[#0D1326] border border-slate-800 px-3 py-2 text-xs text-slate-200"
        >
          <option value="all">All Watch States</option>
          <option value="want_to_watch">Unwatched</option>
          <option value="completed">Watched</option>
        </select>
        <select
          value={listProviderFilter}
          onChange={(e) => setListProviderFilter(e.target.value)}
          aria-label="Filter Watchlist by Provider"
          className="min-h-[44px] rounded-xl bg-[#0D1326] border border-slate-800 px-3 py-2 text-xs text-sky-300"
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

      {filteredWatchlist.length === 0 ? (
        <div className="p-10 rounded-3xl bg-[#0D1326] border border-slate-800 text-center space-y-3">
          <h3 className="text-base font-extrabold text-white">No Saved Titles in This View</h3>
          <p className="text-xs text-slate-400">
            Add movies or series from Home, Search, or Streamlify AI—or reset your filters.
          </p>
          <button
            type="button"
            onClick={onGoSearch}
            className="min-h-[44px] px-4 py-2 rounded-xl bg-blue-600 text-xs font-bold text-white cursor-pointer"
          >
            Browse Catalog
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredWatchlist.map(({ entry, item }) => {
            const isWatched = entry.watch_status === 'completed';
            return (
              <div
                key={item.id}
                className="rounded-2xl bg-[#0D1326] border border-slate-800 overflow-hidden flex flex-col justify-between"
              >
                <div
                  onClick={() => onOpenTitleDetail(item)}
                  className="flex gap-3.5 p-3.5 cursor-pointer group"
                >
                  <div className="w-20 h-28 rounded-xl overflow-hidden flex-shrink-0">
                    <PosterArtwork item={item} className="w-full h-full" />
                  </div>
                  <div className="flex-1 min-w-0 space-y-1.5">
                    <div className="flex items-center gap-1.5">
                      <span
                        className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase border ${
                          isWatched
                            ? 'bg-emerald-500/20 border-emerald-400/40 text-emerald-300'
                            : 'bg-slate-800 border-slate-700 text-slate-300'
                        }`}
                      >
                        {isWatched ? 'Watched' : 'Unwatched'}
                      </span>
                    </div>
                    <h3 className="text-sm font-extrabold text-white group-hover:text-sky-300 line-clamp-1">
                      {item.title}
                    </h3>
                    <p className="text-[11px] text-slate-400">
                      {item.releaseYear} · {item.genres.slice(0, 2).join(', ')}
                    </p>
                    <AvailabilityPill
                      availability={availabilityMap[item.id]}
                      subscribedProviders={subscribedProviders}
                    />
                  </div>
                </div>

                <div className="px-3.5 pb-3.5 pt-2.5 border-t border-slate-800/80 space-y-2.5">
                  <div className="flex flex-wrap gap-1.5">
                    {collections.map((col) => {
                      const assigned = (entry.collection_ids || []).includes(col.id);
                      return (
                        <button
                          key={col.id}
                          type="button"
                          onClick={() => onToggleItemCollection(item.id, col.id)}
                          className={`min-h-[32px] px-2 py-0.5 rounded-md text-[10px] font-bold border cursor-pointer ${
                            assigned
                              ? 'bg-violet-500/25 border-violet-400/60 text-violet-200'
                              : 'bg-[#060913] border-slate-800 text-slate-400'
                          }`}
                        >
                          {assigned ? '✓ ' : '+ '}
                          {col.name}
                        </button>
                      );
                    })}
                  </div>

                  <div className="flex items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => onOpenTitleDetail(item)}
                      className="min-h-[44px] px-3.5 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-xs font-bold text-white cursor-pointer"
                    >
                      Open
                    </button>
                    <button
                      type="button"
                      onClick={() => onToggleWatchStatus(item.id)}
                      className="min-h-[44px] px-3 py-1.5 rounded-xl bg-[#060913] hover:bg-slate-800 border border-slate-700 text-xs font-bold text-slate-200 cursor-pointer"
                    >
                      {isWatched ? 'Unmark' : 'Mark Watched'}
                    </button>
                    <button
                      type="button"
                      onClick={() => onRequestRemove(item.id)}
                      aria-label={`Remove ${item.title}`}
                      className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/35 text-rose-300 cursor-pointer"
                    >
                      <SvgIcon name="trash" className="w-3.5 h-3.5" />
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
