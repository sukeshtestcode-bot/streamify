import { LANGUAGE_LABELS } from '../constants/index.js';
import { US_PROVIDER_DIRECTORY, PROVIDER_BY_ID } from '../data/providerDirectory.js';
import { isApprovedProviderOutboundUrl } from '../security/providerUrl.js';

export function parseEntertainmentQueryIntent(prompt, subscribedProviders = [], priorContext = null) {
  const lower = String(prompt || '').trim().toLowerCase();
  const isFollowUp =
    priorContext &&
    (lower.startsWith('only ') ||
      lower.startsWith('what about ') ||
      lower.includes('under two hours') ||
      lower.includes('without paying extra'));

  const constraints = {
    genres: isFollowUp ? [...(priorContext.genres || [])] : [],
    provider_ids: isFollowUp ? [...(priorContext.provider_ids || [])] : [],
    use_my_subscriptions: isFollowUp ? Boolean(priorContext.use_my_subscriptions) : false,
    subscription_only: isFollowUp ? Boolean(priorContext.subscription_only) : false,
    language_code: isFollowUp ? priorContext.language_code : null,
    min_rating: isFollowUp ? priorContext.min_rating : null,
    max_runtime_minutes: isFollowUp ? priorContext.max_runtime_minutes : null,
    media_type: isFollowUp ? priorContext.media_type : null,
  };

  const genreMap = [
    { name: 'Thriller', keys: ['thriller', 'suspense', 'mystery'] },
    { name: 'Science Fiction', keys: ['science fiction', 'sci-fi', 'scifi', 'space'] },
    { name: 'Family', keys: ['family', 'kids', 'children'] },
    { name: 'Animation', keys: ['animation', 'animated'] },
    { name: 'Action', keys: ['action', 'adventure'] },
    { name: 'Comedy', keys: ['comedy', 'funny'] },
    { name: 'Drama', keys: ['drama'] },
    { name: 'Horror', keys: ['horror', 'scary'] },
    { name: 'Romance', keys: ['romance', 'romantic'] },
    { name: 'Documentary', keys: ['documentary'] },
  ];
  genreMap.forEach((gm) => {
    if (gm.keys.some((k) => lower.includes(k)) && !constraints.genres.includes(gm.name)) {
      constraints.genres.push(gm.name);
    }
  });

  US_PROVIDER_DIRECTORY.forEach((p) => {
    if (
      (lower.includes(p.name.toLowerCase()) || lower.includes(p.shortName.toLowerCase())) &&
      !constraints.provider_ids.includes(p.provider_id)
    ) {
      constraints.provider_ids.push(p.provider_id);
    }
  });

  if (lower.includes('my subscription') || lower.includes('my services') || lower.includes('included')) {
    constraints.use_my_subscriptions = true;
    constraints.subscription_only = true;
  }

  if (lower.includes('without paying extra') || lower.includes('no extra cost') || lower.includes('no rental')) {
    constraints.subscription_only = true;
    if (constraints.provider_ids.length === 0 && subscribedProviders.length > 0) {
      constraints.use_my_subscriptions = true;
    }
  }

  if (lower.includes('telugu')) constraints.language_code = 'te';
  else if (lower.includes('french')) constraints.language_code = 'fr';
  else if (lower.includes('hindi')) constraints.language_code = 'hi';
  else if (lower.includes('korean')) constraints.language_code = 'ko';
  else if (lower.includes('spanish')) constraints.language_code = 'es';
  else if (lower.includes('japanese')) constraints.language_code = 'ja';
  else if (lower.includes('english')) constraints.language_code = 'en';

  const ratingMatch = lower.match(/(?:above|over|>|>=)\s*(\d+(?:\.\d+)?)/);
  if (ratingMatch) {
    const val = Number(ratingMatch[1]);
    if (!Number.isNaN(val) && val > 0 && val <= 10) constraints.min_rating = val;
  }

  if (lower.includes('under two hours') || lower.includes('under 2 hours')) {
    constraints.max_runtime_minutes = 119;
  }

  if (/\b(movie|movies|film|films)\b/.test(lower)) constraints.media_type = 'movie';
  else if (/\b(tv|show|shows|series)\b/.test(lower)) constraints.media_type = 'series';

  return constraints;
}

export function runGroundedCatalogAssistant({
  prompt,
  catalog,
  availabilityMap,
  subscribedProviders,
  favoriteGenres,
  priorContext,
}) {
  const constraints = parseEntertainmentQueryIntent(prompt, subscribedProviders, priorContext);

  const scored = (catalog || [])
    .map((item) => {
      const avail = availabilityMap?.[item.id] || { state: 'unknown', offers: [] };
      const allOffers = Array.isArray(avail.offers) ? avail.offers : [];
      const subOffers = allOffers.filter((o) => o.access_type === 'subscription');

      if (constraints.media_type && item.type !== constraints.media_type) return null;
      if (constraints.genres.length > 0 && !constraints.genres.some((g) => (item.genres || []).includes(g))) return null;
      if (constraints.language_code && item.originalLanguage !== constraints.language_code) return null;
      if (typeof constraints.min_rating === 'number' && (item.rating || 0) <= constraints.min_rating) return null;
      if (
        typeof constraints.max_runtime_minutes === 'number' &&
        (typeof item.runtimeMinutes !== 'number' || item.runtimeMinutes > constraints.max_runtime_minutes)
      ) {
        return null;
      }

      if (constraints.provider_ids.length > 0) {
        const pool = constraints.subscription_only ? subOffers : allOffers;
        if (!pool.some((o) => constraints.provider_ids.includes(o.provider_id))) return null;
      }

      if (constraints.use_my_subscriptions) {
        if (!subscribedProviders || subscribedProviders.length === 0) return null;
        if (!subOffers.some((o) => subscribedProviders.includes(o.provider_id))) return null;
      }

      if (constraints.subscription_only && subOffers.length === 0) return null;

      let score = Number(item.rating || 0) * 10 + Number(item.popularity || 0) * 0.2;
      const myMatches = subOffers.filter((o) => subscribedProviders.includes(o.provider_id));
      if (myMatches.length > 0) score += 25;
      if ((item.genres || []).some((g) => favoriteGenres.includes(g))) score += 8;

      const displayOffers = (constraints.subscription_only ? subOffers : allOffers).filter((o) =>
        isApprovedProviderOutboundUrl(o.authorized_outbound_url, o.provider_id)
      );

      const reasons = [
        `Verified ${item.type === 'series' ? 'TV series' : 'movie'} (${item.releaseYear})`,
        `rated ${item.rating.toFixed(1)}/10`,
      ];
      if (item.type === 'movie' && item.runtimeMinutes) reasons.push(`${item.runtimeMinutes}m runtime`);
      if (item.originalLanguage !== 'en') {
        reasons.push(`${LANGUAGE_LABELS[item.originalLanguage] || item.originalLanguage} audio`);
      }
      if (myMatches.length > 0) {
        reasons.push(
          `included with your ${myMatches
            .map((o) => PROVIDER_BY_ID[o.provider_id]?.name || o.provider_id)
            .join(', ')} subscription`
        );
      } else if (subOffers.length > 0) {
        reasons.push(
          `included on ${subOffers.map((o) => PROVIDER_BY_ID[o.provider_id]?.name || o.provider_id).join(', ')}`
        );
      } else if (allOffers.length > 0) {
        reasons.push('available via digital rent/buy');
      } else {
        reasons.push('US availability unverified');
      }

      return {
        content_id: item.id,
        score,
        explanation: `${reasons.join(' · ')}.`,
        verified_offers: displayOffers,
        item,
      };
    })
    .filter(Boolean)
    .sort((a, b) => b.score - a.score)
    .slice(0, 4);

  return {
    assistant_summary:
      scored.length === 0
        ? 'No verified titles in the authorized catalog matched all of your criteria. Try broadening a filter or updating your active streaming services.'
        : `Found ${scored.length} verified ${
            scored.length === 1 ? 'title' : 'titles'
          } grounded strictly in the authorized Streamallfy catalog and US availability index.`,
    parsed_constraints: constraints,
    recommendations: scored,
  };
}
