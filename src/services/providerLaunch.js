/**
 * Provider launch layer.
 *
 * Streaming services do not expose per-title deep-link IDs to third parties,
 * but every service supports a title-search deep link: opening the service
 * with the exact title pre-filled, one tap from playing.
 *
 * Mobile: Netflix registers the `nflx://` custom scheme; other providers'
 * https domains are universal/app links that open the installed native app.
 */

import { PROVIDER_BY_ID } from '../data/providerDirectory.js';

const SEARCH_URL_BUILDERS = {
  netflix: (t) => `https://www.netflix.com/search?q=${encodeURIComponent(t)}`,
  prime: (t) =>
    `https://www.amazon.com/s?k=${encodeURIComponent(t)}&i=instant-video`,
  max: (t) => `https://play.max.com/search?q=${encodeURIComponent(t)}`,
  disney: (t) => `https://www.disneyplus.com/search?q=${encodeURIComponent(t)}`,
  hulu: (t) => `https://www.hulu.com/search?q=${encodeURIComponent(t)}`,
  peacock: (t) => `https://www.peacocktv.com/search?q=${encodeURIComponent(t)}`,
  paramount: (t) => `https://www.paramountplus.com/search/?q=${encodeURIComponent(t)}`,
  apple: (t) => `https://tv.apple.com/search?term=${encodeURIComponent(t)}`,
};

// Custom app schemes (only where the provider registers one)
const APP_SCHEMES = {
  netflix: (t) => `nflx://search?q=${encodeURIComponent(t)}`,
};

/**
 * Build the launch URL for a title on a provider.
 * platform: 'web' | 'ios' | 'android'
 * Falls back to the provider's approved home page when no title is given.
 */
export function buildTitleLaunchUrl(providerId, title, platform = 'web') {
  const cleanTitle = (title || '').trim();
  const builder = SEARCH_URL_BUILDERS[providerId];
  const scheme = APP_SCHEMES[providerId];

  if (platform !== 'web' && scheme && cleanTitle) {
    return scheme(cleanTitle);
  }
  if (builder && cleanTitle) {
    return builder(cleanTitle);
  }
  const provider = PROVIDER_BY_ID[providerId];
  return provider?.approved_domains?.[0] ? `https://${provider.approved_domains[0]}/` : '';
}

/** True when the launch URL's host is on the provider's allowlist (search paths keep the same host). */
export function isLaunchUrlApproved(url) {
  try {
    const parsed = new URL(url);
    if (parsed.protocol !== 'https:') return false;
    // Find the provider whose approved domains include this host
    return Object.values(PROVIDER_BY_ID).some((p) =>
      [...p.approved_domains, 'www.themoviedb.org', 'themoviedb.org'].includes(parsed.hostname.toLowerCase())
    );
  } catch {
    return false;
  }
}
