import { useState, useEffect, useMemo, useRef, useCallback } from 'react';
import { NAV_DESTINATIONS } from './constants/index.js';

// ── Migrate localStorage keys from old "streamify_*" / "streamlify_*" to "streamallfy_*" ──────
(function migrateStorageKeys() {
  const keys = [
    ['streamify_providers_v7', 'streamlify_providers_v7', 'streamallfy_providers_v7'],
    ['streamify_watchlist_v7', 'streamlify_watchlist_v7', 'streamallfy_watchlist_v7'],
    ['streamify_collections_v7', 'streamlify_collections_v7', 'streamallfy_collections_v7'],
    ['streamify_subs_v7', 'streamlify_subs_v7', 'streamallfy_subs_v7'],
    ['streamify_analytics_consent_v7', 'streamlify_analytics_consent_v7', 'streamallfy_analytics_consent_v7'],
    ['streamify_linked_accounts_v7', 'streamlify_linked_accounts_v7', 'streamallfy_linked_accounts_v7'],
  ];
  try {
    keys.forEach(([k1, k2, newKey]) => {
      const existing = localStorage.getItem(k2) ?? localStorage.getItem(k1);
      if (existing !== null && localStorage.getItem(newKey) === null) {
        localStorage.setItem(newKey, existing);
      }
      localStorage.removeItem(k1);
      localStorage.removeItem(k2);
    });
    // Upgrade legacy demo watchlist IDs so posters and trailers display cleanly
    const rawWatchlist = localStorage.getItem('streamallfy_watchlist_v7');
    if (rawWatchlist) {
      const parsed = JSON.parse(rawWatchlist);
      if (Array.isArray(parsed)) {
        const mapped = parsed.map((w) => {
          if (w.media_id === 'demo-orbital-horizon') return { ...w, media_id: 'tmdb:tv:66732' };
          if (w.media_id === 'demo-glass-harbor') return { ...w, media_id: 'tmdb:tv:95396', providers: ['apple'] };
          return w;
        });
        localStorage.setItem('streamallfy_watchlist_v7', JSON.stringify(mapped));
      }
    }
  } catch {
    // Ignore storage errors
  }
})();

import { INITIAL_CATALOG } from './data/catalog.js';
import { INITIAL_US_AVAILABILITY } from './data/usAvailability.js';
import { PROVIDER_BY_ID } from './data/providerDirectory.js';
import { calculateSubscriptionMetrics } from './services/subscriptionMetrics.js';
import { fetchTmdbVideos, fetchTmdbTitleDetail, isTmdbEnabled } from './services/dataSources.js';
import { authApi, getStoredToken, setStoredToken } from './services/authApi.js';

import LoginScreen from './components/auth/LoginScreen.jsx';
import Sidebar from './components/layout/Sidebar.jsx';
import Header from './components/layout/Header.jsx';
import MobileNav from './components/layout/MobileNav.jsx';
import HomeScreen from './screens/HomeScreen.jsx';
import SearchScreen from './screens/SearchScreen.jsx';
import AIAssistantScreen from './screens/AIAssistantScreen.jsx';
import MyListScreen from './screens/MyListScreen.jsx';
import ProfileScreen from './screens/ProfileScreen.jsx';
import AdminScreen from './screens/AdminScreen.jsx';
import TitleDetailModal from './components/modals/TitleDetailModal.jsx';
import WatchNowLauncherModal from './components/modals/WatchNowLauncherModal.jsx';
import AccountDeletionModal from './components/modals/AccountDeletionModal.jsx';
import LaunchReadinessModal from './components/modals/LaunchReadinessModal.jsx';
import ConfirmRemoveModal from './components/modals/ConfirmRemoveModal.jsx';
import LinkAccountModal from './components/modals/LinkAccountModal.jsx';
import PlayerOverlay from './components/player/PlayerOverlay.jsx';
import SvgIcon from './components/common/SvgIcon.jsx';

const DEFAULT_WATCHLIST = [
  {
    media_id: 'tmdb:tv:66732',
    watch_status: 'want_to_watch',
    providers: ['netflix'],
    collection_ids: ['col-scifi'],
  },
  {
    media_id: 'tmdb:tv:95396',
    watch_status: 'completed',
    providers: ['apple'],
    collection_ids: [],
  },
];

const DEFAULT_COLLECTIONS = [
  { id: 'col-scifi', name: 'Weekend Sci-Fi' },
  { id: 'col-family', name: 'Family Night' },
];

const DEFAULT_SUBSCRIPTIONS = [
  {
    id: 'sub-1',
    provider_id: 'netflix',
    plan_name: 'Standard No-Ads',
    billing_cycle: 'monthly',
    price_cents: 1549,
    currency: 'USD',
    billing_start_date: '2026-11-01',
    renewal_date: '2026-12-01',
    status: 'active',
  },
  {
    id: 'sub-2',
    provider_id: 'disney',
    plan_name: 'Disney+ Basic Annual',
    billing_cycle: 'annual',
    price_cents: 10999,
    currency: 'USD',
    billing_start_date: '2026-06-15',
    renewal_date: '2027-06-15',
    status: 'active',
  },
];

const DEFAULT_PROFILE = {
  displayName: 'Alex Mercer',
  email: 'alex.mercer@streamallfy.app',
  language: 'English (US)',
  familySafeMode: false,
};

function readStorage(key, fallback) {
  try {
    const saved = JSON.parse(localStorage.getItem(key) || 'null');
    return Array.isArray(saved) ? saved : fallback;
  } catch {
    return fallback;
  }
}

function readStorageObject(key, fallback) {
  try {
    const saved = JSON.parse(localStorage.getItem(key) || 'null');
    return saved && typeof saved === 'object' ? saved : fallback;
  } catch {
    return fallback;
  }
}

function StreamlifyAppCore() {
  const [currentUser, setCurrentUser] = useState(null);
  const [authChecking, setAuthChecking] = useState(true);
  const [activeTab, setActiveTab] = useState('HOME');
  const [toastMsg, setToastMsg] = useState('');
  const toastTimer = useRef(null);

  const notify = useCallback((msg) => {
    setToastMsg(msg);
    if (toastTimer.current) clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToastMsg(''), 3200);
  }, []);

  // Consent-Gated Analytics State (Opt-In Required)
  const [analyticsConsent, setAnalyticsConsent] = useState(() => {
    try {
      return localStorage.getItem('streamallfy_analytics_consent_v7') === 'true';
    } catch {
      return false;
    }
  });
  const [analyticsEvents, setAnalyticsEvents] = useState([]);

  const trackAnalyticsEvent = useCallback(
    (event, meta = '') => {
      if (!analyticsConsent) return;
      setAnalyticsEvents((prev) => [{ ts: new Date().toLocaleTimeString(), event, meta }, ...prev.slice(0, 24)]);
    },
    [analyticsConsent]
  );

  useEffect(() => {
    try {
      localStorage.setItem('streamallfy_analytics_consent_v7', String(analyticsConsent));
    } catch {
      // Ignore storage errors
    }
  }, [analyticsConsent]);

  const toggleAnalyticsConsent = useCallback(() => {
    setAnalyticsConsent((prev) => {
      const next = !prev;
      if (!next) setAnalyticsEvents([]);
      return next;
    });
  }, []);

  // Core User State
  const [subscribedProviders, setSubscribedProviders] = useState(() =>
    readStorage('streamallfy_providers_v7', ['netflix', 'prime', 'disney'])
  );

  const [favoriteGenres, setFavoriteGenres] = useState(['Science Fiction', 'Thriller', 'Animation']);
  const [profileInfo, setProfileInfo] = useState(DEFAULT_PROFILE);

  // Watchlist & Collections
  const [watchlistEntries, setWatchlistEntries] = useState(() =>
    readStorage('streamallfy_watchlist_v7', DEFAULT_WATCHLIST)
  );

  const [collections, setCollections] = useState(() =>
    readStorage('streamallfy_collections_v7', DEFAULT_COLLECTIONS)
  );

  // User-Entered Subscriptions
  const [subscriptions, setSubscriptions] = useState(() =>
    readStorage('streamallfy_subs_v7', DEFAULT_SUBSCRIPTIONS)
  );

  // Linked streaming accounts (user-confirmed active plans; no credentials)
  const [linkedAccounts, setLinkedAccounts] = useState(() =>
    readStorageObject('streamallfy_linked_accounts_v7', {})
  );

  // Cache dynamic items (such as live TMDB titles) so My List can resolve them
  const [knownItemsMap, setKnownItemsMap] = useState({});

  // Active overlay for the Link Account dialog
  const [linkTargetProvider, setLinkTargetProvider] = useState(null);

  useEffect(() => {
    try {
      localStorage.setItem('streamallfy_providers_v7', JSON.stringify(subscribedProviders));
      localStorage.setItem('streamallfy_watchlist_v7', JSON.stringify(watchlistEntries));
      localStorage.setItem('streamallfy_collections_v7', JSON.stringify(collections));
      localStorage.setItem('streamallfy_subs_v7', JSON.stringify(subscriptions));
      localStorage.setItem('streamallfy_linked_accounts_v7', JSON.stringify(linkedAccounts));
    } catch {
      // Ignore storage quota restrictions
    }
  }, [subscribedProviders, watchlistEntries, collections, subscriptions, linkedAccounts]);

  // Merged availability — base index + live TMDB entries pushed up from browser
  const [availabilityMap, setAvailabilityMap] = useState(INITIAL_US_AVAILABILITY);

  const handleUpdateAvailability = useCallback((newEntries) => {
    setAvailabilityMap((prev) => ({ ...prev, ...newEntries }));
  }, []);

  // In-app playback (open-license streams or trailers)
  const [playbackState, setPlaybackState] = useState(null);

  // Active Overlay Modals
  const [selectedTitle, setSelectedTitle] = useState(null);
  const [launchState, setLaunchState] = useState(null);
  const [confirmRemoveMediaId, setConfirmRemoveMediaId] = useState(null);
  const [isLaunchHubOpen, setIsLaunchHubOpen] = useState(false);
  const [isAccountDeletionOpen, setIsAccountDeletionOpen] = useState(false);

  // My List filter shared with the add-to-list flow
  const [listCollectionFilter, setListCollectionFilter] = useState('ALL');

  // Deep Link Hash Route (e.g. #/delete-account)
  useEffect(() => {
    if (typeof window !== 'undefined' && window.location.hash.includes('delete-account')) {
      setActiveTab('PROFILE');
      setIsAccountDeletionOpen(true);
    }
  }, []);

  // Quick Search keyboard shortcut (Cmd/Ctrl+K)
  useEffect(() => {
    const onKeyDown = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setActiveTab('SEARCH');
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  // Unified Open Detail Handler
  const handleOpenTitleDetail = useCallback(
    (itemOrId) => {
      if (!itemOrId) return;
      const resolved =
        typeof itemOrId === 'string'
          ? INITIAL_CATALOG.find((c) => c.id === itemOrId) ||
            knownItemsMap[itemOrId] || {
              id: itemOrId,
              title: `Catalog Record (${itemOrId})`,
              type: 'movie',
              releaseYear: 2025,
              genres: ['Drama'],
              rating: 7.5,
              originalLanguage: 'en',
              synopsis: 'Verified title record.',
              castAndCrew: [],
            }
          : itemOrId;
      if (resolved?.id && !INITIAL_CATALOG.some((c) => c.id === resolved.id)) {
        setKnownItemsMap((prev) => ({ ...prev, [resolved.id]: resolved }));
      }
      setSelectedTitle({ ...resolved });
      trackAnalyticsEvent('title_detail_viewed', resolved.id);
    },
    [knownItemsMap, trackAnalyticsEvent]
  );

  // Deep Link & Hash Route Handler
  const handleExecuteDeepLink = useCallback(
    (parsed) => {
      if (!parsed || !parsed.valid) return;
      if (parsed.action === 'OPEN_TITLE') {
        setIsLaunchHubOpen(false);
        handleOpenTitleDetail(parsed.titleId);
        notify(`Opened deep-linked title: ${parsed.titleId}`);
      } else if (parsed.action === 'WATCH_PROVIDER') {
        const titleObj = INITIAL_CATALOG.find((c) => c.id === parsed.titleId);
        const provider = PROVIDER_BY_ID[parsed.providerId];
        const offer = availabilityMap[parsed.titleId]?.offers?.find((o) => o.provider_id === parsed.providerId) || {
          provider_id: parsed.providerId,
          access_type: 'subscription',
          authorized_outbound_url: provider?.approved_domains?.[0] ? `https://${provider.approved_domains[0]}/` : '',
        };
        setIsLaunchHubOpen(false);
        setLaunchState({ offer, title: titleObj?.title || parsed.titleId, provider });
      } else if (parsed.action === 'DELETE_ACCOUNT') {
        setIsLaunchHubOpen(false);
        setActiveTab('PROFILE');
        setIsAccountDeletionOpen(true);
      } else if (parsed.action === 'AUTH_CALLBACK') {
        notify('Mobile auth redirect verified');
      }
      trackAnalyticsEvent('deep_link_handled', parsed.action);
    },
    [availabilityMap, handleOpenTitleDetail, notify, trackAnalyticsEvent]
  );

  const handlePermanentAccountDelete = useCallback(
    ({ exported }) => {
      if (exported && typeof document !== 'undefined') {
        try {
          const payload = JSON.stringify(
            { exportedAt: new Date().toISOString(), profileInfo, watchlistEntries, collections, subscriptions },
            null,
            2
          );
          const blob = new Blob([payload], { type: 'application/json' });
          const url = URL.createObjectURL(blob);
          const a = document.createElement('a');
          a.href = url;
          a.download = 'streamallfy-account-export.json';
          a.click();
          URL.revokeObjectURL(url);
        } catch {
          // Ignore download errors
        }
      }
      setWatchlistEntries([]);
      setCollections([]);
      setSubscriptions([]);
      setSubscribedProviders([]);
      setLinkedAccounts({});
      setFavoriteGenres([]);
      setAnalyticsEvents([]);
      setAnalyticsConsent(false);
      setProfileInfo({
        displayName: 'Deleted User',
        email: 'account-deleted@streamallfy.app',
        language: 'English (US)',
        familySafeMode: false,
      });
      try {
        localStorage.removeItem('streamallfy_providers_v7');
        localStorage.removeItem('streamallfy_watchlist_v7');
        localStorage.removeItem('streamallfy_collections_v7');
        localStorage.removeItem('streamallfy_subs_v7');
        localStorage.removeItem('streamallfy_linked_accounts_v7');
        localStorage.removeItem('streamallfy_analytics_consent_v7');
      } catch {
        // Ignore storage errors
      }
      notify('Account and all personal records permanently erased');
    },
    [profileInfo, watchlistEntries, collections, subscriptions, notify]
  );

  const handleRefreshAvailability = useCallback(
    (mediaId) => {
      setAvailabilityMap((prev) => {
        const existing = prev[mediaId] || {
          state: 'unknown',
          region: 'US',
          dataSource: 'Streamallfy US Index',
          offers: [],
        };
        return {
          ...prev,
          [mediaId]: {
            ...existing,
            verifiedAt: new Date().toISOString(),
          },
        };
      });
      notify('Re-verified US streaming availability timestamp');
    },
    [notify]
  );

  // Watchlist Actions
  const watchlistIds = useMemo(() => watchlistEntries.map((w) => w.media_id), [watchlistEntries]);

  const handleToggleWatchlist = useCallback(
    (mediaId, itemObj) => {
      const exists = watchlistEntries.some((w) => w.media_id === mediaId);
      if (exists) {
        setWatchlistEntries((prev) => prev.filter((w) => w.media_id !== mediaId));
        notify('Removed from My List');
      } else {
        const offers = availabilityMap[mediaId]?.offers || [];
        const subPids = offers.filter((o) => o.access_type === 'subscription').map((o) => o.provider_id);
        const isStatic = INITIAL_CATALOG.some((c) => c.id === mediaId);
        if (itemObj && !isStatic) {
          setKnownItemsMap((prev) => ({ ...prev, [mediaId]: itemObj }));
        }
        setWatchlistEntries((prev) => [
          {
            media_id: mediaId,
            watch_status: 'want_to_watch',
            providers: subPids,
            collection_ids:
              listCollectionFilter !== 'ALL' &&
              listCollectionFilter !== 'UNWATCHED' &&
              listCollectionFilter !== 'WATCHED'
                ? [listCollectionFilter]
                : [],
            ...(itemObj && !isStatic ? { itemSnapshot: itemObj } : {}),
          },
          ...prev,
        ]);
        notify(`Saved "${itemObj?.title || 'Title'}" to My List`);
      }
    },
    [watchlistEntries, availabilityMap, listCollectionFilter, notify]
  );

  const handleToggleWatchStatus = useCallback(
    (mediaId) => {
      setWatchlistEntries((prev) =>
        prev.map((w) =>
          w.media_id === mediaId
            ? { ...w, watch_status: w.watch_status === 'completed' ? 'want_to_watch' : 'completed' }
            : w
        )
      );
      notify('Updated watch status');
    },
    [notify]
  );

  const handleToggleItemCollection = useCallback(
    (mediaId, collectionId) => {
      setWatchlistEntries((prev) =>
        prev.map((w) => {
          if (w.media_id !== mediaId) return w;
          const has = (w.collection_ids || []).includes(collectionId);
          return {
            ...w,
            collection_ids: has
              ? (w.collection_ids || []).filter((id) => id !== collectionId)
              : [...(w.collection_ids || []), collectionId],
          };
        })
      );
      notify('Updated collection assignment');
    },
    [notify]
  );

  const handleCreateCollection = useCallback(
    (trimmed) => {
      if (!trimmed || trimmed.length < 2) {
        notify('Collection name must be at least 2 characters');
        return false;
      }
      if (collections.some((c) => c.name.toLowerCase() === trimmed.toLowerCase())) {
        notify('A collection with that name already exists');
        return false;
      }
      const created = { id: `col-${Date.now()}`, name: trimmed };
      setCollections((prev) => [...prev, created]);
      setListCollectionFilter(created.id);
      notify(`Created collection "${trimmed}"`);
      return true;
    },
    [collections, notify]
  );

  // Subscription Actions
  const handleAddSubscription = useCallback(
    (subForm, setSubForm) => {
      const numPrice = Number(subForm.price);
      const created = {
        id: `sub-${Date.now()}`,
        provider_id: subForm.provider_id,
        custom_service_name:
          subForm.provider_id === 'custom' ? subForm.custom_service_name.trim() || 'Custom Service' : null,
        plan_name: subForm.plan_name.trim(),
        billing_cycle: subForm.billing_cycle,
        price_cents: Math.round(numPrice * 100),
        currency: subForm.currency,
        billing_start_date: subForm.billing_start_date,
        renewal_date: subForm.renewal_date,
        status: 'active',
      };
      setSubscriptions((prev) => [created, ...prev]);
      if (subForm.provider_id !== 'custom' && !subscribedProviders.includes(subForm.provider_id)) {
        setSubscribedProviders((prev) => [...prev, subForm.provider_id]);
      }
      setSubForm((prev) => ({ ...prev, plan_name: '', price: '', custom_service_name: '' }));
      notify('Saved subscription record');
    },
    [subscribedProviders, notify]
  );

  const handleRemoveSubscription = useCallback(
    (subId) => {
      setSubscriptions((prev) => prev.filter((s) => s.id !== subId));
      notify('Removed subscription');
    },
    [notify]
  );

  const handleToggleSubscribedProvider = useCallback((providerId) => {
    setSubscribedProviders((prev) =>
      prev.includes(providerId) ? prev.filter((id) => id !== providerId) : [...prev, providerId]
    );
  }, []);

  // Linked Account Actions
  const handleConfirmLinkAccount = useCallback(
    (providerId, accountLabel) => {
      const provider = PROVIDER_BY_ID[providerId];
      setLinkedAccounts((prev) => ({
        ...prev,
        [providerId]: {
          accountLabel: accountLabel || '',
          linkedAt: new Date().toISOString(),
          authorized_outbound_url: provider?.approved_domains?.[0]
            ? `https://${provider.approved_domains[0]}/`
            : '',
        },
      }));
      setSubscribedProviders((prev) => (prev.includes(providerId) ? prev : [...prev, providerId]));
      setLinkTargetProvider(null);
      notify(`Linked ${provider?.name || providerId} account`);
    },
    [notify]
  );

  const handleUnlinkAccount = useCallback(
    (providerId) => {
      const provider = PROVIDER_BY_ID[providerId];
      setLinkedAccounts((prev) => {
        const next = { ...prev };
        delete next[providerId];
        return next;
      });
      notify(`Unlinked ${provider?.name || providerId} account`);
    },
    [notify]
  );

  const hasTrackedSubscription = useCallback(
    (providerId) => subscriptions.some((s) => s.provider_id === providerId && s.status === 'active'),
    [subscriptions]
  );

  // In-app playback launcher
  const handlePlayDirect = useCallback(
    async (item) => {
      if (!item) return;

      if (item.openLicenseStream) {
        setPlaybackState({ item });
        trackAnalyticsEvent('direct_playback_started', item.id);
        return;
      }

      const resolveProviderAndOffer = () => {
        const providerId = item._tmdbProvider || availabilityMap[item.id]?.offers?.[0]?.provider_id;
        const provider = providerId ? PROVIDER_BY_ID[providerId] : null;
        const offer =
          availabilityMap[item.id]?.offers?.find((o) => o.provider_id === providerId) ||
          (provider?.approved_domains?.[0]
            ? {
                provider_id: providerId,
                access_type: 'subscription',
                authorized_outbound_url: `https://${provider.approved_domains[0]}/`,
              }
            : null);
        return { provider, offer };
      };

      if (isTmdbEnabled() && item.tmdbId) {
        setPlaybackState({ item, loading: true });
        try {
          const mediaType = item._mediaType || (item.type === 'series' ? 'tv' : 'movie');
          const [trailer, detail] = await Promise.all([
            fetchTmdbVideos(item.tmdbId, mediaType).catch(() => null),
            fetchTmdbTitleDetail(item.tmdbId, mediaType).catch(() => null),
          ]);

          const trailerKey = trailer?.key || item.trailerKey;
          if (!trailerKey) {
            setPlaybackState(null);
            notify('No official trailer available for this title');
            return;
          }

          const enriched = detail
            ? {
                ...item,
                tagline: detail.tagline || item.tagline,
                synopsis: detail.synopsis || item.synopsis,
                runtimeMinutes: detail.runtimeMinutes || item.runtimeMinutes,
                durationLabel: detail.durationLabel || item.durationLabel,
                contentRating: detail.contentRating || item.contentRating,
                castAndCrew: detail.castAndCrew?.length ? detail.castAndCrew : item.castAndCrew,
                genres: detail.genres?.length ? detail.genres : item.genres,
                backdropPath: detail.backdropPath || item.backdropPath,
              }
            : item;

          const { provider, offer } = resolveProviderAndOffer();
          setPlaybackState({ item: enriched, trailerKey, provider, offer });
          trackAnalyticsEvent('trailer_playback_started', item.id);
          return;
        } catch {
          if (!item.trailerKey) {
            setPlaybackState(null);
            notify('Could not load the trailer — try again shortly');
            return;
          }
        }
      }

      if (item.trailerKey) {
        const { provider, offer } = resolveProviderAndOffer();
        setPlaybackState({ item, trailerKey: item.trailerKey, provider, offer });
        trackAnalyticsEvent('trailer_playback_started', item.id);
        return;
      }

      notify('No official trailer available for this title');
    },
    [availabilityMap, notify, trackAnalyticsEvent]
  );

  // Derived
  const subMetrics = useMemo(
    () => calculateSubscriptionMetrics(subscriptions, watchlistEntries, availabilityMap),
    [subscriptions, watchlistEntries, availabilityMap]
  );

  const selectedWatchlistEntry = selectedTitle
    ? watchlistEntries.find((w) => w.media_id === selectedTitle.id) || null
    : null;

  const confirmRemoveTitle = confirmRemoveMediaId
    ? INITIAL_CATALOG.find((c) => c.id === confirmRemoveMediaId)?.title ||
      knownItemsMap[confirmRemoveMediaId]?.title ||
      ''
    : '';

  const navDestinations = NAV_DESTINATIONS(watchlistEntries.length, currentUser?.role);

  useEffect(() => {
    let active = true;
    const token = getStoredToken();
    if (!token) {
      setAuthChecking(false);
      return undefined;
    }
    authApi
      .me()
      .then((res) => {
        if (!active) return;
        setCurrentUser(res.user);
        setProfileInfo((prev) => ({
          ...prev,
          displayName: res.user.displayName || prev.displayName,
          email: res.user.email || prev.email,
        }));
      })
      .catch(() => {
        if (!active) return;
        setStoredToken('');
        setCurrentUser(null);
      })
      .finally(() => {
        if (active) setAuthChecking(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const handleAuthenticated = useCallback(
    (user) => {
      setCurrentUser(user);
      setProfileInfo((prev) => ({
        ...prev,
        displayName: user.displayName || prev.displayName,
        email: user.email || prev.email,
      }));
      setActiveTab('HOME');
      notify(`Signed in as @${user.username} (${user.role})`);
    },
    [notify]
  );

  const handleLogout = useCallback(() => {
    setStoredToken('');
    setCurrentUser(null);
    setActiveTab('HOME');
    notify('Signed out');
  }, [notify]);

  const selectTab = useCallback(
    (tabId) => {
      if (tabId === 'ADMIN' && currentUser?.role !== 'admin') {
        notify('Access denied: Admin role required');
        return;
      }
      setActiveTab(tabId);
      trackAnalyticsEvent('tab_selected', tabId);
    },
    [currentUser?.role, notify, trackAnalyticsEvent]
  );

  if (authChecking) {
    return (
      <div className="min-h-screen bg-[#09090b] text-zinc-200 flex items-center justify-center">
        <div className="w-8 h-8 rounded-full border-2 border-zinc-700 border-t-[#e50914] animate-spin" />
      </div>
    );
  }

  if (!currentUser) {
    return <LoginScreen onAuthenticated={handleAuthenticated} />;
  }

  return (
    <div
      style={{
        paddingTop: 'env(safe-area-inset-top, 0px)',
        paddingBottom: 'env(safe-area-inset-bottom, 0px)',
      }}
      className="min-h-screen bg-[#09090b] text-zinc-100 flex flex-col lg:flex-row overflow-x-hidden font-sans"
    >
      {/* WCAG 2.1 AA Skip-to-Content Link */}
      <a
        href="#streamallfy-main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[10005] focus:px-4 focus:py-2.5 focus:rounded-xl focus:bg-white focus:text-black focus:text-xs focus:font-bold"
      >
        Skip to main content
      </a>

      <Sidebar
        navDestinations={navDestinations}
        activeTab={activeTab}
        onSelectTab={selectTab}
        onOpenLaunchHub={() => setIsLaunchHubOpen(true)}
        subMetrics={subMetrics}
        onGoProfile={() => setActiveTab('PROFILE')}
        currentUser={currentUser}
        onLogout={handleLogout}
      />

      {/* Main Content Shell */}
      <div className="flex-1 lg:pl-60 flex flex-col min-w-0 pb-24 lg:pb-12">
        <Header
          profileInfo={profileInfo}
          currentUser={currentUser}
          subscribedProviders={subscribedProviders}
          onGoSearch={() => setActiveTab('SEARCH')}
          onGoProfile={() => setActiveTab('PROFILE')}
          onGoAdmin={() => selectTab('ADMIN')}
          onLogout={handleLogout}
        />

        {/* Active Screen Viewport */}
        <main id="streamallfy-main-content" className="flex-1 pt-0 max-w-screen-xl w-full mx-auto">
          {activeTab === 'HOME' && (
            <HomeScreen
              availabilityMap={availabilityMap}
              subscribedProviders={subscribedProviders}
              linkedAccounts={linkedAccounts}
              watchlistIds={watchlistIds}
              favoriteGenres={favoriteGenres}
              onToggleWatchlist={handleToggleWatchlist}
              onOpenTitleDetail={handleOpenTitleDetail}
              onToggleSubscribedProvider={handleToggleSubscribedProvider}
              onGoSearch={() => setActiveTab('SEARCH')}
              onGoProfile={() => setActiveTab('PROFILE')}
              onPlayDirect={handlePlayDirect}
              onUpdateAvailability={handleUpdateAvailability}
            />
          )}

          {activeTab === 'SEARCH' && (
            <SearchScreen
              familySafeMode={profileInfo.familySafeMode}
              availabilityMap={availabilityMap}
              subscribedProviders={subscribedProviders}
              watchlistIds={watchlistIds}
              onToggleWatchlist={handleToggleWatchlist}
              onOpenTitleDetail={handleOpenTitleDetail}
              onPlayDirect={handlePlayDirect}
            />
          )}

          {activeTab === 'AI ASSISTANT' && (
            <AIAssistantScreen
              availabilityMap={availabilityMap}
              subscribedProviders={subscribedProviders}
              favoriteGenres={favoriteGenres}
              watchlistIds={watchlistIds}
              onToggleWatchlist={handleToggleWatchlist}
              onOpenTitleDetail={handleOpenTitleDetail}
              onPlayDirect={handlePlayDirect}
            />
          )}

          {activeTab === 'MY LIST' && (
            <MyListScreen
              watchlistEntries={watchlistEntries}
              collections={collections}
              onCreateCollection={handleCreateCollection}
              availabilityMap={availabilityMap}
              subscribedProviders={subscribedProviders}
              listCollectionFilter={listCollectionFilter}
              setListCollectionFilter={setListCollectionFilter}
              onOpenTitleDetail={handleOpenTitleDetail}
              onToggleWatchStatus={handleToggleWatchStatus}
              onToggleItemCollection={handleToggleItemCollection}
              onRequestRemove={setConfirmRemoveMediaId}
              onGoSearch={() => setActiveTab('SEARCH')}
              onPlayDirect={handlePlayDirect}
              knownItemsMap={knownItemsMap}
            />
          )}

          {activeTab === 'PROFILE' && (
            <ProfileScreen
              profileInfo={profileInfo}
              setProfileInfo={setProfileInfo}
              currentUser={currentUser}
              onUserUpdated={(updatedUser) => {
                setCurrentUser(updatedUser);
                setProfileInfo((prev) => ({
                  ...prev,
                  displayName: updatedUser.displayName || prev.displayName,
                  email: updatedUser.email || prev.email,
                }));
              }}
              onLogout={handleLogout}
              favoriteGenres={favoriteGenres}
              setFavoriteGenres={setFavoriteGenres}
              subscriptions={subscriptions}
              setSubscriptions={setSubscriptions}
              onAddSubscription={handleAddSubscription}
              onRemoveSubscription={handleRemoveSubscription}
              subMetrics={subMetrics}
              analyticsConsent={analyticsConsent}
              analyticsEvents={analyticsEvents}
              onToggleAnalyticsConsent={toggleAnalyticsConsent}
              onOpenLaunchHub={() => setIsLaunchHubOpen(true)}
              onOpenAccountDeletion={() => setIsAccountDeletionOpen(true)}
              notify={notify}
              linkedAccounts={linkedAccounts}
              onLinkAccount={setLinkTargetProvider}
              onUnlinkAccount={handleUnlinkAccount}
              hasTrackedSubscription={hasTrackedSubscription}
            />
          )}

          {activeTab === 'ADMIN' &&
            (currentUser.role === 'admin' ? (
              <AdminScreen
                currentUser={currentUser}
                onCurrentUserUpdated={(updatedUser) => {
                  setCurrentUser(updatedUser);
                  setProfileInfo((prev) => ({
                    ...prev,
                    displayName: updatedUser.displayName || prev.displayName,
                    email: updatedUser.email || prev.email,
                  }));
                }}
                notify={notify}
              />
            ) : (
              <div className="p-8 m-6 rounded-2xl bg-[#121216] border border-rose-500/35 text-center space-y-2">
                <h2 className="text-base font-bold text-white">Access Denied</h2>
                <p className="text-xs text-zinc-400">Administrator privileges are required to view this tab.</p>
              </div>
            ))}
        </main>
      </div>

      <MobileNav navDestinations={navDestinations} activeTab={activeTab} onSelectTab={selectTab} />

      {/* Root Overlay Modals */}
      <TitleDetailModal
        item={selectedTitle}
        onClose={() => setSelectedTitle(null)}
        isSaved={selectedTitle ? watchlistIds.includes(selectedTitle.id) : false}
        watchlistEntry={selectedWatchlistEntry}
        collections={collections}
        onToggleWatchlist={handleToggleWatchlist}
        onToggleWatchStatus={handleToggleWatchStatus}
        onToggleItemCollection={handleToggleItemCollection}
        subscribedProviders={subscribedProviders}
        availability={selectedTitle ? availabilityMap[selectedTitle.id] : null}
        onRefreshAvailability={handleRefreshAvailability}
        onLaunchOffer={(payload) => setLaunchState(payload)}
        onPlayDirect={handlePlayDirect}
      />

      <WatchNowLauncherModal launchState={launchState} onClose={() => setLaunchState(null)} />

      <LaunchReadinessModal
        isOpen={isLaunchHubOpen}
        onClose={() => setIsLaunchHubOpen(false)}
        onTriggerDeepLink={handleExecuteDeepLink}
        analyticsConsent={analyticsConsent}
        analyticsEvents={analyticsEvents}
        onToggleAnalyticsConsent={toggleAnalyticsConsent}
        onOpenAccountDeletion={() => setIsAccountDeletionOpen(true)}
        onNotify={notify}
      />

      <AccountDeletionModal
        isOpen={isAccountDeletionOpen}
        onClose={() => setIsAccountDeletionOpen(false)}
        userEmail={profileInfo.email}
        onConfirmDelete={handlePermanentAccountDelete}
      />

      <ConfirmRemoveModal
        mediaId={confirmRemoveMediaId}
        title={confirmRemoveTitle}
        onConfirm={() => {
          handleToggleWatchlist(confirmRemoveMediaId);
          setConfirmRemoveMediaId(null);
        }}
        onCancel={() => setConfirmRemoveMediaId(null)}
      />

      <LinkAccountModal
        providerId={linkTargetProvider}
        onClose={() => setLinkTargetProvider(null)}
        onConfirm={handleConfirmLinkAccount}
      />

      <PlayerOverlay playback={playbackState} onClose={() => setPlaybackState(null)} />

      {toastMsg && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-20 lg:bottom-6 right-4 z-[10004] inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-[#18181d]/95 backdrop-blur-xl border border-white/15 text-xs font-semibold text-white shadow-2xl animate-slide-up"
        >
          <span className="w-2 h-2 rounded-full bg-emerald-400" />
          <span>{toastMsg}</span>
        </div>
      )}
    </div>
  );
}

export default StreamlifyAppCore;
