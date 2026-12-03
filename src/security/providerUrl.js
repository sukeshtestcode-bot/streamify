import { PROVIDER_BY_ID } from '../data/providerDirectory.js';

export function isApprovedProviderOutboundUrl(urlString, providerId) {
  if (!urlString || typeof urlString !== 'string') return false;
  try {
    const parsed = new URL(urlString);
    if (parsed.protocol !== 'https:') return false;
    const provider = PROVIDER_BY_ID[providerId];
    const allowedDomains = provider
      ? [...provider.approved_domains, 'www.themoviedb.org', 'themoviedb.org']
      : ['www.themoviedb.org', 'themoviedb.org'];
    return allowedDomains.includes(parsed.hostname.toLowerCase());
  } catch {
    return false;
  }
}
