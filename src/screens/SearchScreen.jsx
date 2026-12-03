import { useState, useMemo } from 'react';
import { GENRE_LIST, LANGUAGE_LABELS, PAGE_SIZE } from '../constants/index.js';
import { INITIAL_CATALOG } from '../data/catalog.js';
import { useDebouncedValue } from '../hooks/useDebouncedValue.js';
import { useTmdbSearch } from '../hooks/useTmdbCatalog.js';
import { isTmdbEnabled } from '../services/dataSources.js';
import SvgIcon from '../components/common/SvgIcon.jsx';
import ContentCard from '../components/cards/ContentCard.jsx';

const SEARCH_TYPES = [
  { id: 'all', label: 'All' },
  { id: 'movie', label: 'Movies' },
  { id: 'series', label: 'TV Series' },
  { id: 'documentary', label: 'Docs' },
];

const SearchScreen = ({
  familySafeMode,
  availabilityMap,
  subscribedProviders,
  watchlistIds,
  onToggleWatchlist,
  onOpenTitleDetail,
  onPlayDirect,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const debouncedSearchQuery = useDebouncedValue(searchQuery, 250);
  const [searchType, setSearchType] = useState('all');
  const [searchGenre, setSearchGenre] = useState('ALL');
  const [searchYear, setSearchYear] = useState('');
  const [searchLanguage, setSearchLanguage] = useState('ALL');
  const [searchMinRating, setSearchMinRating] = useState(0);
  const [searchSortBy, setSearchSortBy] = useState('popularity');
  const [searchMySubsOnly, setSearchMySubsOnly] = useState(false);
  const [searchPage, setSearchPage] = useState(1);
  const [tmdbSearchPage, setTmdbSearchPage] = useState(1);

  const tmdbOn = isTmdbEnabled();

  // Live TMDB search (fires when query is set and TMDB key present)
  const { items: tmdbItems, totalPages: tmdbTotalPages, loading: tmdbLoading } = useTmdbSearch(
    tmdbOn ? debouncedSearchQuery : '',
    tmdbSearchPage
  );

  const filteredSearchItems = useMemo(() => {
    // With TMDB on and an active query, use TMDB results for the grid
    // Local filters (genre, year, rating, type) still apply as refinements
    const baseItems = tmdbOn && debouncedSearchQuery.trim() ? tmdbItems : INITIAL_CATALOG;

    const filtered = baseItems.filter((item) => {
      if (familySafeMode && item.contentRating === 'R') return false;
      if (!tmdbOn || !debouncedSearchQuery.trim()) {
        // local text search only when TMDB is off or query is empty
        if (debouncedSearchQuery.trim()) {
          const q = debouncedSearchQuery.toLowerCase();
          const match =
            item.title.toLowerCase().includes(q) ||
            (item.synopsis || '').toLowerCase().includes(q) ||
            (item.genres || []).some((g) => g.toLowerCase().includes(q));
          if (!match) return false;
        }
      }
      if (searchType !== 'all') {
        const mapped = searchType === 'series' ? 'series' : searchType;
        if (item.type !== mapped) return false;
      }
      if (searchGenre !== 'ALL' && !(item.genres || []).includes(searchGenre)) return false;
      if (searchYear.trim() && String(item.releaseYear) !== searchYear.trim()) return false;
      if (searchLanguage !== 'ALL' && item.originalLanguage !== searchLanguage) return false;
      if (searchMinRating > 0 && item.rating < searchMinRating) return false;
      if (searchMySubsOnly) {
        const offers = availabilityMap[item.id]?.offers || [];
        const hasMySub = offers.some(
          (o) => o.access_type === 'subscription' && subscribedProviders.includes(o.provider_id)
        );
        if (!hasMySub) return false;
      }
      return true;
    });

    // Local sort only applies when not using TMDB (TMDB returns pre-sorted)
    if (!tmdbOn || !debouncedSearchQuery.trim()) {
      return [...filtered].sort((a, b) => {
        if (searchSortBy === 'rating') return b.rating - a.rating;
        if (searchSortBy === 'year') return b.releaseYear - a.releaseYear;
        return (b.popularity || 0) - (a.popularity || 0);
      });
    }
    return filtered;
  }, [
    tmdbOn,
    tmdbItems,
    familySafeMode,
    debouncedSearchQuery,
    searchType,
    searchGenre,
    searchYear,
    searchLanguage,
    searchMinRating,
    searchSortBy,
    searchMySubsOnly,
    availabilityMap,
    subscribedProviders,
  ]);

  const totalSearchPages = tmdbOn && debouncedSearchQuery.trim() ? tmdbTotalPages : Math.max(1, Math.ceil(filteredSearchItems.length / PAGE_SIZE));
  const paginatedSearchItems = useMemo(() => {
    if (tmdbOn && debouncedSearchQuery.trim()) return filteredSearchItems; // TMDB already paged
    const safePage = Math.min(searchPage, totalSearchPages);
    const start = (safePage - 1) * PAGE_SIZE;
    return filteredSearchItems.slice(start, start + PAGE_SIZE);
  }, [filteredSearchItems, searchPage, totalSearchPages, tmdbOn, debouncedSearchQuery]);

  const resetPage = () => { setSearchPage(1); setTmdbSearchPage(1); };

  const hasActiveFilters =
    searchQuery ||
    searchGenre !== 'ALL' ||
    searchYear ||
    searchLanguage !== 'ALL' ||
    searchMinRating > 0 ||
    searchMySubsOnly;

  return (
    <div className="space-y-6 px-4 sm:px-6 py-6">
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <SvgIcon name="search" className="w-4 h-4 text-slate-400 absolute left-4 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => {
              setSearchQuery(e.target.value);
              resetPage();
            }}
            placeholder="Search movies, TV shows, genres, or keywords..."
            aria-label="Search movies and TV shows"
            className="w-full min-h-[44px] rounded-2xl bg-[#0D1326] border border-slate-800 focus:border-sky-500 pl-11 pr-4 py-3 text-sm text-white outline-none"
          />
        </div>
        <div className="flex gap-2 flex-wrap">
          {SEARCH_TYPES.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => {
                setSearchType(t.id);
                resetPage();
              }}
              className={`min-h-[44px] px-3.5 py-2.5 rounded-xl text-xs font-bold border cursor-pointer ${
                searchType === t.id
                  ? 'bg-blue-600 border-sky-400 text-white'
                  : 'bg-[#0D1326] border-slate-800 text-slate-300'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-6 gap-3">
        <select
          value={searchGenre}
          onChange={(e) => {
            setSearchGenre(e.target.value);
            resetPage();
          }}
          aria-label="Filter by Genre"
          className="min-h-[44px] rounded-xl bg-[#0D1326] border border-slate-800 px-3 py-2 text-xs text-slate-200"
        >
          <option value="ALL">All Genres</option>
          {GENRE_LIST.map((g) => (
            <option key={g} value={g}>
              {g}
            </option>
          ))}
        </select>

        <input
          type="number"
          value={searchYear}
          onChange={(e) => {
            setSearchYear(e.target.value);
            resetPage();
          }}
          placeholder="Year (e.g. 2026)"
          aria-label="Filter by Release Year"
          className="min-h-[44px] rounded-xl bg-[#0D1326] border border-slate-800 px-3 py-2 text-xs text-white"
        />

        <select
          value={searchLanguage}
          onChange={(e) => {
            setSearchLanguage(e.target.value);
            resetPage();
          }}
          aria-label="Filter by Original Language"
          className="min-h-[44px] rounded-xl bg-[#0D1326] border border-slate-800 px-3 py-2 text-xs text-slate-200"
        >
          <option value="ALL">All Languages</option>
          {Object.entries(LANGUAGE_LABELS).map(([code, label]) => (
            <option key={code} value={code}>
              {label} ({code})
            </option>
          ))}
        </select>

        <select
          value={searchMinRating}
          onChange={(e) => {
            setSearchMinRating(Number(e.target.value));
            resetPage();
          }}
          aria-label="Filter by Minimum Rating"
          className="min-h-[44px] rounded-xl bg-[#0D1326] border border-slate-800 px-3 py-2 text-xs text-slate-200"
        >
          <option value={0}>Any Rating</option>
          <option value={7}>Rating 7.0+</option>
          <option value={8}>Rating 8.0+</option>
          <option value={8.5}>Rating 8.5+</option>
        </select>

        <select
          value={searchSortBy}
          onChange={(e) => {
            setSearchSortBy(e.target.value);
            resetPage();
          }}
          aria-label="Sort Results"
          className="min-h-[44px] rounded-xl bg-[#0D1326] border border-slate-800 px-3 py-2 text-xs text-slate-200"
        >
          <option value="popularity">Sort: Popularity</option>
          <option value="rating">Sort: Highest Rated</option>
          <option value="year">Sort: Newest Year</option>
        </select>

        <button
          type="button"
          onClick={() => {
            setSearchMySubsOnly((v) => !v);
            resetPage();
          }}
          className={`min-h-[44px] px-3 py-2 rounded-xl text-xs font-bold border cursor-pointer ${
            searchMySubsOnly
              ? 'bg-emerald-500/20 border-emerald-400 text-emerald-200'
              : 'bg-[#0D1326] border-slate-800 text-slate-300'
          }`}
        >
          {searchMySubsOnly ? '✓ My Subs Only' : 'My Subs Only'}
        </button>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <span className="text-[11px] font-bold text-slate-400">Popular Searches:</span>
        {['Orbital', 'RRR', 'Thriller', 'Family', 'Science Fiction'].map((chip) => (
          <button
            key={chip}
            type="button"
            onClick={() => {
              setSearchQuery(chip);
              resetPage();
            }}
            className="min-h-[36px] px-3 py-1 rounded-lg bg-[#0D1326] hover:bg-slate-800 border border-slate-800 text-xs text-sky-300 cursor-pointer"
          >
            {chip}
          </button>
        ))}
        {hasActiveFilters && (
          <button
            type="button"
            onClick={() => {
              setSearchQuery('');
              setSearchType('all');
              setSearchGenre('ALL');
              setSearchYear('');
              setSearchLanguage('ALL');
              setSearchMinRating(0);
              setSearchSortBy('popularity');
              setSearchMySubsOnly(false);
              resetPage();
            }}
            className="min-h-[36px] px-3 py-1 rounded-lg bg-rose-500/15 border border-rose-500/35 text-xs font-bold text-rose-200 cursor-pointer"
          >
            Clear All
          </button>
        )}
      </div>

      {paginatedSearchItems.length === 0 ? (
        <div className="p-10 rounded-3xl bg-[#0D1326] border border-slate-800 text-center space-y-2">
          <h3 className="text-base font-extrabold text-white">No Matching Titles Found</h3>
          <p className="text-xs text-slate-400">
            Try adjusting your search query, minimum rating, language, or subscription filter.
          </p>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
            {paginatedSearchItems.map((item) => (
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

          {totalSearchPages > 1 && (
            <div className="flex items-center justify-center gap-3 pt-2">
              <button
                type="button"
                disabled={searchPage <= 1}
                onClick={() => setSearchPage((p) => Math.max(1, p - 1))}
                className="min-h-[44px] px-4 py-2 rounded-xl bg-[#0D1326] border border-slate-800 disabled:opacity-40 text-xs font-bold text-white cursor-pointer"
              >
                Previous
              </button>
              <span className="text-xs font-bold text-slate-300">
                Page {searchPage} of {totalSearchPages} ({filteredSearchItems.length} titles)
              </span>
              <button
                type="button"
                disabled={searchPage >= totalSearchPages}
                onClick={() => setSearchPage((p) => Math.min(totalSearchPages, p + 1))}
                className="min-h-[44px] px-4 py-2 rounded-xl bg-[#0D1326] border border-slate-800 disabled:opacity-40 text-xs font-bold text-white cursor-pointer"
              >
                Next
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default SearchScreen;
