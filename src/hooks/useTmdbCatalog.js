import { useState, useEffect, useCallback, useRef } from 'react';
import {
  isTmdbEnabled,
  fetchProviderCatalogPage,
  fetchTmdbTrending,
  searchTmdb,
} from '../services/dataSources.js';

const PAGE_CACHE = new Map(); // key: `${providerId}:${mediaType}:${page}` → result

function cacheKey(providerId, mediaType, page) {
  return `${providerId}:${mediaType}:${page}`;
}

/**
 * Hook: live TMDB catalog for a given provider + media type.
 * Falls back gracefully when the token is absent.
 */
export function useTmdbCatalog(providerId, mediaType, enabled = true) {
  const [items, setItems] = useState([]);
  const [availability, setAvailability] = useState({});
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalResults, setTotalResults] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const abortRef = useRef(null);

  const load = useCallback(
    async (p) => {
      if (!enabled || !isTmdbEnabled() || !providerId) return;
      if (abortRef.current) abortRef.current.abort();
      const ctrl = new AbortController();
      abortRef.current = ctrl;

      const ck = cacheKey(providerId, mediaType, p);
      if (PAGE_CACHE.has(ck)) {
        const cached = PAGE_CACHE.get(ck);
        setItems(cached.items);
        setAvailability(cached.availability);
        setTotalPages(cached.totalPages);
        setTotalResults(cached.totalResults);
        setPage(p);
        return;
      }

      setLoading(true);
      setError('');
      try {
        const result = await fetchProviderCatalogPage(providerId, mediaType, p);
        if (ctrl.signal.aborted) return;
        PAGE_CACHE.set(ck, result);
        setItems(result.items);
        setAvailability(result.availability);
        setTotalPages(result.totalPages);
        setTotalResults(result.totalResults);
        setPage(p);
      } catch (err) {
        if (!ctrl.signal.aborted) setError(err.message || 'Failed to load catalog');
      } finally {
        if (!ctrl.signal.aborted) setLoading(false);
      }
    },
    [providerId, mediaType, enabled]
  );

  useEffect(() => {
    setItems([]);
    setPage(1);
    load(1);
    return () => abortRef.current?.abort();
  }, [load]);

  return {
    items,
    availability,
    page,
    totalPages,
    totalResults,
    loading,
    error,
    goToPage: load,
  };
}

/**
 * Hook: TMDB trending (week) with optional media type filter.
 */
export function useTmdbTrending(mediaType = 'all') {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!isTmdbEnabled()) return;
    let cancelled = false;
    setLoading(true);
    fetchTmdbTrending(mediaType)
      .then((r) => { if (!cancelled) { setItems(r.items); setLoading(false); } })
      .catch((e) => { if (!cancelled) { setError(e.message); setLoading(false); } });
    return () => { cancelled = true; };
  }, [mediaType]);

  return { items, loading, error };
}

/**
 * Hook: TMDB search.
 */
export function useTmdbSearch(query, page = 1) {
  const [items, setItems] = useState([]);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!isTmdbEnabled() || !query?.trim()) {
      setItems([]);
      return;
    }
    let cancelled = false;
    setLoading(true);
    searchTmdb(query, page)
      .then((r) => {
        if (!cancelled) {
          setItems(r.items);
          setTotalPages(r.totalPages);
          setLoading(false);
        }
      })
      .catch((e) => { if (!cancelled) { setError(e.message); setLoading(false); } });
    return () => { cancelled = true; };
  }, [query, page]);

  return { items, totalPages, loading, error };
}
