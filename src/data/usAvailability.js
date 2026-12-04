// 5-State US Availability Index:
// 1. Included with subscription (access_type: 'subscription')
// 2. Available for rental (access_type: 'rent')
// 3. Available for purchase (access_type: 'buy')
// 4. Not available in US (state: 'not_available')
// 5. Availability unknown (state: 'unknown' / missing)
export const INITIAL_US_AVAILABILITY = {
  'demo-orbital-horizon': {
    state: 'available',
    region: 'US',
    verifiedAt: new Date().toISOString(),
    dataSource: 'Streamlify Verified Catalog Index (US)',
    offers: [
      { provider_id: 'netflix', access_type: 'subscription', authorized_outbound_url: 'https://www.netflix.com/' },
    ],
  },
  'demo-glass-harbor': {
    state: 'available',
    region: 'US',
    verifiedAt: new Date().toISOString(),
    dataSource: 'Streamlify Verified Catalog Index (US)',
    offers: [
      { provider_id: 'netflix', access_type: 'subscription', authorized_outbound_url: 'https://www.netflix.com/' },
      { provider_id: 'prime', access_type: 'subscription', authorized_outbound_url: 'https://www.primevideo.com/' },
    ],
  },
  'demo-starlight-lanterns': {
    state: 'available',
    region: 'US',
    verifiedAt: new Date().toISOString(),
    dataSource: 'Streamlify Verified Catalog Index (US)',
    offers: [
      { provider_id: 'disney', access_type: 'subscription', authorized_outbound_url: 'https://www.disneyplus.com/' },
    ],
  },
  'demo-quantum-drift': {
    state: 'available',
    region: 'US',
    verifiedAt: new Date().toISOString(),
    dataSource: 'Streamlify Verified Catalog Index (US)',
    offers: [
      { provider_id: 'prime', access_type: 'subscription', authorized_outbound_url: 'https://www.primevideo.com/' },
    ],
  },
  'demo-neon-pulse': {
    state: 'available',
    region: 'US',
    verifiedAt: new Date().toISOString(),
    dataSource: 'Streamlify Verified Catalog Index (US)',
    offers: [
      { provider_id: 'netflix', access_type: 'subscription', authorized_outbound_url: 'https://www.netflix.com/' },
    ],
  },
  'demo-silent-ledger': {
    state: 'available',
    region: 'US',
    verifiedAt: new Date().toISOString(),
    dataSource: 'Streamlify Verified Catalog Index (US)',
    offers: [
      { provider_id: 'netflix', access_type: 'subscription', authorized_outbound_url: 'https://www.netflix.com/' },
      { provider_id: 'prime', access_type: 'rent', price_cents: 399, authorized_outbound_url: 'https://www.amazon.com/' },
    ],
  },
  'demo-harbor-pups': {
    state: 'available',
    region: 'US',
    verifiedAt: new Date().toISOString(),
    dataSource: 'Streamlify Verified Catalog Index (US)',
    offers: [
      { provider_id: 'prime', access_type: 'subscription', authorized_outbound_url: 'https://www.primevideo.com/' },
      { provider_id: 'disney', access_type: 'subscription', authorized_outbound_url: 'https://www.disneyplus.com/' },
    ],
  },
  'tmdb:movie:579974': {
    state: 'available',
    region: 'US',
    verifiedAt: new Date().toISOString(),
    dataSource: 'TMDB / JustWatch US Watch Providers',
    offers: [
      { provider_id: 'netflix', access_type: 'subscription', authorized_outbound_url: 'https://www.netflix.com/' },
    ],
  },
  'tmdb:movie:801688': {
    state: 'available',
    region: 'US',
    verifiedAt: new Date().toISOString(),
    dataSource: 'TMDB / JustWatch US Watch Providers',
    offers: [
      { provider_id: 'netflix', access_type: 'subscription', authorized_outbound_url: 'https://www.netflix.com/' },
      { provider_id: 'prime', access_type: 'subscription', authorized_outbound_url: 'https://www.primevideo.com/' },
    ],
  },
  'tmdb:movie:114479': {
    state: 'available',
    region: 'US',
    verifiedAt: new Date().toISOString(),
    dataSource: 'TMDB / JustWatch US Watch Providers',
    offers: [
      { provider_id: 'prime', access_type: 'subscription', authorized_outbound_url: 'https://www.primevideo.com/' },
    ],
  },
  'demo-cipher-protocol': {
    state: 'available',
    region: 'US',
    verifiedAt: new Date().toISOString(),
    dataSource: 'Streamlify Verified Catalog Index (US)',
    offers: [
      { provider_id: 'prime', access_type: 'rent', price_cents: 599, authorized_outbound_url: 'https://www.amazon.com/' },
      { provider_id: 'apple', access_type: 'buy', price_cents: 1499, authorized_outbound_url: 'https://tv.apple.com/' },
    ],
  },
  'demo-velvet-circuit': {
    state: 'not_available',
    region: 'US',
    verifiedAt: new Date().toISOString(),
    dataSource: 'Streamlify Verified Catalog Index (US)',
    offers: [],
  },
  'demo-abyssal-echo': {
    state: 'available',
    region: 'US',
    verifiedAt: new Date(Date.now() - 30 * 60 * 60 * 1000).toISOString(),
    dataSource: 'Streamlify Verified Catalog Index (US)',
    offers: [
      { provider_id: 'max', access_type: 'subscription', authorized_outbound_url: 'https://play.max.com/' },
    ],
  },
};
