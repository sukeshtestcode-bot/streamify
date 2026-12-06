import { useState, useMemo, useRef, useEffect, useCallback } from 'react';
import { GENRE_LIST } from '../constants/index.js';
import { INITIAL_CATALOG } from '../data/catalog.js';
import { US_PROVIDER_DIRECTORY, PROVIDER_BY_ID } from '../data/providerDirectory.js';
import { useTmdbTrending } from '../hooks/useTmdbCatalog.js';
import { isTmdbEnabled, backdropUrl, posterUrl } from '../services/dataSources.js';
import SvgIcon from '../components/common/SvgIcon.jsx';
import PosterArtwork from '../components/common/PosterArtwork.jsx';
import ContentCard from '../components/cards/ContentCard.jsx';
import ServiceCatalogBrowser from '../components/catalog/ServiceCatalogBrowser.jsx';

/** Horizontal scroll row with smooth desktop prev/next buttons */
function ContentRow({
  title,
  subtitle,
  items,
  availabilityMap,
  subscribedProviders,
  watchlistIds,
  onToggleWatchlist,
  onOpenTitleDetail,
  onPlayDirect,
}) {
  const scrollRef = useRef(null);

  if (!items?.length) return null;

  const scrollByAmount = (direction) => {
    const el = scrollRef.current;
    if (!el) return;
    const distance = Math.max(260, Math.round(el.clientWidth * 0.75));
    el.scrollBy({ left: direction * distance, behavior: 'smooth' });
  };

  return (
    <section className="group/row relative space-y-3">
      <div className="flex items-end justify-between px-4 sm:px-6">
        <div>
          <h2 className="text-base sm:text-lg font-bold text-white tracking-tight">{title}</h2>
          {subtitle && <p className="text-xs text-zinc-500 mt-0.5">{subtitle}</p>}
        </div>
        <div className="hidden md:flex items-center gap-1.5 opacity-0 group-hover/row:opacity-100 transition-opacity">
          <button
            type="button"
            onClick={() => scrollByAmount(-1)}
            aria-label={`Scroll ${title} left`}
            className="w-8 h-8 rounded-full bg-white/[0.06] hover:bg-white/15 border border-white/10 flex items-center justify-center text-zinc-200 cursor-pointer transition-colors"
          >
            <SvgIcon name="chevronLeft" className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => scrollByAmount(1)}
            aria-label={`Scroll ${title} right`}
            className="w-8 h-8 rounded-full bg-white/[0.06] hover:bg-white/15 border border-white/10 flex items-center justify-center text-zinc-200 cursor-pointer transition-colors"
          >
            <SvgIcon name="chevronRight" className="w-4 h-4" />
          </button>
        </div>
      </div>

      <div
        ref={scrollRef}
        className="flex gap-3 overflow-x-auto px-4 sm:px-6 pb-2 no-scrollbar scroll-smooth"
      >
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
    </section>
  );
}

export default function HomeScreen({
  availabilityMap,
  subscribedProviders,
  linkedAccounts,
  watchlistIds,
  favoriteGenres,
  onToggleWatchlist,
  onOpenTitleDetail,
  onToggleSubscribedProvider,
  onGoSearch,
  onGoProfile,
  onPlayDirect,
  onUpdateAvailability,
}) {
  const [heroIndex, setHeroIndex] = useState(0);
  const [heroPaused, setHeroPaused] = useState(false);
  const [selectedGenre, setSelectedGenre] = useState('Science Fiction');
  const heroTrackRef = useRef(null);

  const { items: tmdbTrending } = useTmdbTrending('all');
  const tmdbOn = isTmdbEnabled();
  const trendingItems =
    tmdbOn && tmdbTrending.length > 0
      ? tmdbTrending.slice(0, 20)
      : INITIAL_CATALOG.filter((c) => c.trending);

  const featuredTitles = useMemo(() => INITIAL_CATALOG.filter((c) => c.featured), []);
  const heroCount = Math.max(1, featuredTitles.length);

  const goToHeroSlide = useCallback(
    (index) => {
      const safeIdx = ((index % heroCount) + heroCount) % heroCount;
      setHeroIndex(safeIdx);
      const track = heroTrackRef.current;
      if (track) {
        track.scrollTo({
          left: safeIdx * track.clientWidth,
          behavior: 'smooth',
        });
      }
    },
    [heroCount]
  );

  // Auto-advance horizontally every 5 seconds unless hovered
  useEffect(() => {
    if (heroPaused || heroCount <= 1) return undefined;
    const id = setInterval(() => {
      setHeroIndex((prev) => {
        const next = (prev + 1) % heroCount;
        const track = heroTrackRef.current;
        if (track) {
          track.scrollTo({
            left: next * track.clientWidth,
            behavior: 'smooth',
          });
        }
        return next;
      });
    }, 5000);
    return () => clearInterval(id);
  }, [heroPaused, heroCount]);

  // Sync active indicator when user swipes/scrolls horizontally
  const handleHeroScroll = () => {
    const track = heroTrackRef.current;
    if (!track || !track.clientWidth) return;
    const idx = Math.round(track.scrollLeft / track.clientWidth);
    if (idx !== heroIndex && idx >= 0 && idx < heroCount) {
      setHeroIndex(idx);
    }
  };

  const popularOnMyServices = useMemo(
    () =>
      INITIAL_CATALOG.filter((item) => {
        const offers = availabilityMap[item.id]?.offers || [];
        return offers.some(
          (o) => o.access_type === 'subscription' && subscribedProviders.includes(o.provider_id)
        );
      }),
    [availabilityMap, subscribedProviders]
  );

  const recommendedForYou = useMemo(
    () =>
      INITIAL_CATALOG.filter((item) =>
        item.genres.some((g) => favoriteGenres.includes(g))
      ).slice(0, 15),
    [favoriteGenres]
  );

  const newReleases = useMemo(
    () => INITIAL_CATALOG.filter((c) => c.newRelease).slice(0, 15),
    []
  );

  const openLicenseItems = useMemo(
    () => INITIAL_CATALOG.filter((c) => Boolean(c.openLicenseStream)),
    []
  );

  const genreItems = useMemo(
    () => INITIAL_CATALOG.filter((item) => item.genres.includes(selectedGenre)),
    [selectedGenre]
  );

  return (
    <div className="space-y-10 pb-8">
      {/* ── Featured Picks (Horizontal Auto-Scrolling Carousel with Poster + Backdrop) ── */}
      <section
        className="px-4 sm:px-6 pt-4 sm:pt-6"
        onMouseEnter={() => setHeroPaused(true)}
        onMouseLeave={() => setHeroPaused(false)}
      >
        <div className="relative group/hero rounded-2xl overflow-hidden ring-1 ring-white/[0.08] shadow-2xl shadow-black/70 bg-[#121216]">
          <div
            ref={heroTrackRef}
            onScroll={handleHeroScroll}
            className="flex overflow-x-auto snap-x snap-mandatory no-scrollbar scroll-smooth"
          >
            {featuredTitles.map((hero) => {
              const heroBg = hero.backdropPath
                ? backdropUrl(hero.backdropPath, 'w1280')
                : hero.posterPath
                ? posterUrl(hero.posterPath, 'w780')
                : null;
              const heroOffers = availabilityMap[hero.id]?.offers || [];
              const heroSubOffer = heroOffers.find(
                (o) => o.access_type === 'subscription' && subscribedProviders.includes(o.provider_id)
              );
              const heroSubProvider = heroSubOffer ? PROVIDER_BY_ID[heroSubOffer.provider_id] : null;
              const heroPlayable = Boolean(hero.openLicenseStream || hero.trailerKey || hero.tmdbId);

              return (
                <div
                  key={hero.id}
                  className="relative flex-none w-full overflow-hidden snap-center min-h-[360px] sm:min-h-[420px] lg:min-h-[450px] flex items-end sm:items-center"
                >
                  {/* Atmospheric blurred backdrop from poster/backdrop */}
                  {heroBg ? (
                    <img
                      src={heroBg}
                      alt=""
                      aria-hidden="true"
                      referrerPolicy="no-referrer"
                      className="absolute inset-0 w-full h-full object-cover object-center scale-110 blur-xl opacity-45"
                    />
                  ) : (
                    <div
                      className="absolute inset-0"
                      style={{
                        background: `radial-gradient(circle at 75% 25%, ${hero.art?.c3 || '#e50914'}40 0%, transparent 55%), linear-gradient(135deg, ${hero.art?.c1 || '#121216'} 0%, #09090b 100%)`,
                      }}
                    />
                  )}

                  {/* Scrims */}
                  <div className="absolute inset-0 bg-gradient-to-t from-[#09090b] via-[#09090b]/60 to-[#09090b]/30" />
                  <div className="absolute inset-0 bg-gradient-to-r from-[#09090b]/95 via-[#09090b]/70 to-transparent" />

                  {/* Foreground content with visible Poster */}
                  <div className="relative z-10 w-full p-5 sm:p-8 lg:px-12 pb-12 sm:pb-12 flex flex-col sm:flex-row items-start sm:items-center gap-5 sm:gap-8">
                    {/* Framed Poster Card */}
                    <div
                      onClick={() => onOpenTitleDetail(hero)}
                      className="w-28 sm:w-44 md:w-52 aspect-[2/3] rounded-xl overflow-hidden flex-shrink-0 ring-1 ring-white/20 shadow-2xl shadow-black/80 cursor-pointer transition-transform duration-300 hover:scale-[1.03]"
                    >
                      <PosterArtwork item={hero} showBadge={false} className="w-full h-full" />
                    </div>

                    {/* Metadata & Actions */}
                    <div className="flex-1 min-w-0 max-w-xl space-y-3">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-black/55 backdrop-blur-md border border-white/10 text-[11px] font-semibold text-zinc-200">
                          <span className="w-1.5 h-1.5 rounded-full bg-[#e50914]" />
                          Featured Pick
                        </span>
                        {heroSubProvider && (
                          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-500/15 backdrop-blur-md border border-emerald-400/30 text-[11px] font-semibold text-emerald-300">
                            <span
                              className="w-1.5 h-1.5 rounded-full"
                              style={{ backgroundColor: heroSubProvider.accent }}
                            />
                            Included on {heroSubProvider.shortName}
                          </span>
                        )}
                      </div>

                      <h1 className="text-2xl sm:text-4xl lg:text-5xl font-extrabold text-white tracking-tight leading-[1.08]">
                        {hero.title}
                      </h1>

                      <div className="flex flex-wrap items-center gap-2 text-xs text-zinc-300">
                        <span className="font-semibold text-white">{hero.releaseYear}</span>
                        {hero.durationLabel && (
                          <>
                            <span className="text-zinc-600">•</span>
                            <span>{hero.durationLabel}</span>
                          </>
                        )}
                        {hero.contentRating && (
                          <span className="px-1.5 py-0.5 rounded bg-white/10 border border-white/15 text-[10px] font-semibold text-zinc-200">
                            {hero.contentRating}
                          </span>
                        )}
                        {hero.rating > 0 && (
                          <span className="inline-flex items-center gap-1 text-amber-300 font-semibold">
                            <SvgIcon name="star" className="w-3.5 h-3.5 text-amber-400" filled />
                            {hero.rating.toFixed(1)}
                          </span>
                        )}
                      </div>

                      <p className="text-xs sm:text-sm text-zinc-300 leading-relaxed line-clamp-2 sm:line-clamp-3">
                        {hero.synopsis}
                      </p>

                      <div className="flex flex-wrap items-center gap-2.5 pt-1">
                        {heroPlayable ? (
                          <button
                            type="button"
                            onClick={() => onPlayDirect && onPlayDirect(hero)}
                            className="min-h-[44px] inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-white text-black text-sm font-bold hover:bg-zinc-200 transition-colors cursor-pointer shadow-lg shadow-white/10"
                          >
                            <SvgIcon name="play" className="w-4 h-4" filled />
                            {hero.openLicenseStream ? 'Watch Now' : 'Play Trailer'}
                          </button>
                        ) : null}

                        <button
                          type="button"
                          onClick={() => onOpenTitleDetail(hero)}
                          className="min-h-[44px] inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 backdrop-blur-md border border-white/15 text-white text-sm font-semibold transition-colors cursor-pointer"
                        >
                          <SvgIcon name="alert" className="w-4 h-4" />
                          Where to Watch
                        </button>

                        <button
                          type="button"
                          onClick={() => onToggleWatchlist(hero.id, hero)}
                          className={`min-h-[44px] min-w-[44px] rounded-xl border backdrop-blur-md flex items-center justify-center transition-colors cursor-pointer ${
                            watchlistIds.includes(hero.id)
                              ? 'bg-emerald-500/20 border-emerald-400/50 text-emerald-300'
                              : 'bg-white/10 border-white/15 text-white hover:bg-white/20'
                          }`}
                          aria-label={watchlistIds.includes(hero.id) ? 'Remove from My List' : 'Add to My List'}
                        >
                          <SvgIcon
                            name={watchlistIds.includes(hero.id) ? 'check' : 'plus'}
                            className="w-4 h-4"
                          />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Horizontal prev / next arrows */}
          {heroCount > 1 && (
            <>
              <button
                type="button"
                onClick={() => goToHeroSlide(heroIndex - 1)}
                aria-label="Previous featured title"
                className="hidden sm:flex absolute left-3 top-1/2 -translate-y-1/2 z-20 w-9 h-9 rounded-full bg-black/55 hover:bg-black/80 border border-white/15 items-center justify-center text-white opacity-0 group-hover/hero:opacity-100 transition-opacity cursor-pointer"
              >
                <SvgIcon name="chevronLeft" className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => goToHeroSlide(heroIndex + 1)}
                aria-label="Next featured title"
                className="hidden sm:flex absolute right-3 top-1/2 -translate-y-1/2 z-20 w-9 h-9 rounded-full bg-black/55 hover:bg-black/80 border border-white/15 items-center justify-center text-white opacity-0 group-hover/hero:opacity-100 transition-opacity cursor-pointer"
              >
                <SvgIcon name="chevronRight" className="w-4 h-4" />
              </button>

              {/* Horizontal indicator bar centered at bottom */}
              <div className="absolute bottom-3.5 left-1/2 -translate-x-1/2 z-20 flex flex-row items-center gap-2">
                {featuredTitles.map((t, i) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => goToHeroSlide(i)}
                    className={`h-1.5 rounded-full transition-all cursor-pointer ${
                      i === heroIndex % heroCount
                        ? 'w-7 bg-white'
                        : 'w-2.5 bg-white/35 hover:bg-white/65'
                    }`}
                    aria-label={`Show featured title ${t.title}`}
                  />
                ))}
              </div>
            </>
          )}
        </div>
      </section>

      {/* ── Browse by Service (Moved to Top) ── */}
      <section className="px-4 sm:px-6 space-y-4">
        <div className="flex items-center justify-between gap-2">
          <div>
            <h2 className="text-base sm:text-lg font-bold text-white tracking-tight">Browse by Service</h2>
            <p className="text-xs text-zinc-500 mt-0.5">
              Switch between your streaming apps to explore movies, series, and trailers
            </p>
          </div>
          <button
            type="button"
            onClick={onGoSearch}
            className="text-xs font-semibold text-zinc-400 hover:text-white transition-colors cursor-pointer"
          >
            Full Search →
          </button>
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

      {/* ── Content rows ── */}
      <ContentRow
        title="Trending Now"
        subtitle="Most talked-about films and series right now"
        items={trendingItems}
        availabilityMap={availabilityMap}
        subscribedProviders={subscribedProviders}
        watchlistIds={watchlistIds}
        onToggleWatchlist={onToggleWatchlist}
        onOpenTitleDetail={onOpenTitleDetail}
        onPlayDirect={onPlayDirect}
      />

      {popularOnMyServices.length > 0 && (
        <ContentRow
          title="Included With Your Services"
          subtitle="Ready to stream at no extra cost"
          items={popularOnMyServices}
          availabilityMap={availabilityMap}
          subscribedProviders={subscribedProviders}
          watchlistIds={watchlistIds}
          onToggleWatchlist={onToggleWatchlist}
          onOpenTitleDetail={onOpenTitleDetail}
          onPlayDirect={onPlayDirect}
        />
      )}

      {recommendedForYou.length > 0 && (
        <ContentRow
          title="Picked For You"
          subtitle={`Based on ${favoriteGenres.slice(0, 3).join(', ')}`}
          items={recommendedForYou}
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

      {openLicenseItems.length > 0 && (
        <ContentRow
          title="Watch Free In-App"
          subtitle="Open-license Creative Commons cinema — plays directly inside Streamallfy"
          items={openLicenseItems}
          availabilityMap={availabilityMap}
          subscribedProviders={subscribedProviders}
          watchlistIds={watchlistIds}
          onToggleWatchlist={onToggleWatchlist}
          onOpenTitleDetail={onOpenTitleDetail}
          onPlayDirect={onPlayDirect}
        />
      )}

      {/* ── Browse by Genre ── */}
      <section className="px-4 sm:px-6 space-y-4">
        <h2 className="text-base sm:text-lg font-bold text-white tracking-tight">Browse by Genre</h2>
        <div className="flex flex-wrap gap-2">
          {GENRE_LIST.map((genre) => (
            <button
              key={genre}
              type="button"
              onClick={() => setSelectedGenre(genre)}
              className={`min-h-[38px] px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer border ${
                selectedGenre === genre
                  ? 'bg-white text-black border-white shadow-sm'
                  : 'bg-[#121216] text-zinc-300 border-white/[0.07] hover:bg-[#18181d] hover:text-white'
              }`}
            >
              {genre}
            </button>
          ))}
        </div>
        {genreItems.length > 0 ? (
          <div className="flex gap-3 overflow-x-auto pb-2 no-scrollbar">
            {genreItems.map((item) => (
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
        ) : (
          <div className="p-6 rounded-2xl bg-[#121216] border border-white/[0.07] text-xs text-zinc-400">
            No titles in {selectedGenre} yet.
          </div>
        )}
      </section>

      {/* ── Services directory ── */}
      <section className="px-4 sm:px-6 space-y-3">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-base sm:text-lg font-bold text-white tracking-tight">Your Services</h2>
            <p className="text-xs text-zinc-500 mt-0.5">
              Toggle active subscriptions to tailor availability across the app
            </p>
          </div>
          <button
            type="button"
            onClick={onGoProfile}
            className="text-xs font-semibold text-zinc-400 hover:text-white transition-colors cursor-pointer"
          >
            Manage Plans →
          </button>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
          {US_PROVIDER_DIRECTORY.map((p) => {
            const active = subscribedProviders.includes(p.provider_id);
            return (
              <button
                key={p.provider_id}
                type="button"
                onClick={() => onToggleSubscribedProvider(p.provider_id)}
                className={`min-h-[48px] flex items-center gap-2.5 px-3.5 py-3 rounded-xl text-left transition-all cursor-pointer border ${
                  active
                    ? 'bg-[#18181d] border-white/20 text-white shadow-sm'
                    : 'bg-[#121216] border-white/[0.06] text-zinc-500 hover:bg-[#18181d] hover:text-zinc-300'
                }`}
              >
                <span
                  className="w-2.5 h-2.5 rounded-full flex-shrink-0"
                  style={{ backgroundColor: active ? p.accent : '#52525b' }}
                />
                <span className="text-xs sm:text-sm font-medium truncate">{p.shortName}</span>
                {active && <span className="ml-auto text-emerald-400 text-xs font-bold">✓</span>}
              </button>
            );
          })}
        </div>
      </section>
    </div>
  );
}
