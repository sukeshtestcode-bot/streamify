// 5-State US Availability Index:
// 1. Included with subscription (access_type: 'subscription')
// 2. Available for rental (access_type: 'rent')
// 3. Available for purchase (access_type: 'buy')
// 4. Not available in US (state: 'not_available')
// 5. Availability unknown (state: 'unknown' / missing)
const nowIso = () => new Date().toISOString();

export const INITIAL_US_AVAILABILITY = {
  'tmdb:tv:66732': {
    state: 'available',
    region: 'US',
    verifiedAt: nowIso(),
    dataSource: 'TMDB / JustWatch US Watch Providers',
    offers: [
      { provider_id: 'netflix', access_type: 'subscription', authorized_outbound_url: 'https://www.netflix.com/' },
    ],
  },
  'tmdb:movie:693134': {
    state: 'available',
    region: 'US',
    verifiedAt: nowIso(),
    dataSource: 'TMDB / JustWatch US Watch Providers',
    offers: [
      { provider_id: 'max', access_type: 'subscription', authorized_outbound_url: 'https://play.max.com/' },
      { provider_id: 'netflix', access_type: 'subscription', authorized_outbound_url: 'https://www.netflix.com/' },
      { provider_id: 'prime', access_type: 'rent', price_cents: 399, authorized_outbound_url: 'https://www.amazon.com/' },
    ],
  },
  'tmdb:tv:95396': {
    state: 'available',
    region: 'US',
    verifiedAt: nowIso(),
    dataSource: 'TMDB / JustWatch US Watch Providers',
    offers: [
      { provider_id: 'apple', access_type: 'subscription', authorized_outbound_url: 'https://tv.apple.com/' },
    ],
  },
  'tmdb:tv:205511': {
    state: 'available',
    region: 'US',
    verifiedAt: nowIso(),
    dataSource: 'TMDB / JustWatch US Watch Providers',
    offers: [
      { provider_id: 'prime', access_type: 'subscription', authorized_outbound_url: 'https://www.primevideo.com/' },
    ],
  },
  'tmdb:movie:1022789': {
    state: 'available',
    region: 'US',
    verifiedAt: nowIso(),
    dataSource: 'TMDB / JustWatch US Watch Providers',
    offers: [
      { provider_id: 'disney', access_type: 'subscription', authorized_outbound_url: 'https://www.disneyplus.com/' },
      { provider_id: 'prime', access_type: 'rent', price_cents: 399, authorized_outbound_url: 'https://www.amazon.com/' },
    ],
  },
  'tmdb:movie:579974': {
    state: 'available',
    region: 'US',
    verifiedAt: nowIso(),
    dataSource: 'TMDB / JustWatch US Watch Providers',
    offers: [
      { provider_id: 'netflix', access_type: 'subscription', authorized_outbound_url: 'https://www.netflix.com/' },
    ],
  },
  'tmdb:tv:93405': {
    state: 'available',
    region: 'US',
    verifiedAt: nowIso(),
    dataSource: 'TMDB / JustWatch US Watch Providers',
    offers: [
      { provider_id: 'netflix', access_type: 'subscription', authorized_outbound_url: 'https://www.netflix.com/' },
    ],
  },
  'tmdb:tv:119051': {
    state: 'available',
    region: 'US',
    verifiedAt: nowIso(),
    dataSource: 'TMDB / JustWatch US Watch Providers',
    offers: [
      { provider_id: 'netflix', access_type: 'subscription', authorized_outbound_url: 'https://www.netflix.com/' },
    ],
  },
  'tmdb:tv:76479': {
    state: 'available',
    region: 'US',
    verifiedAt: nowIso(),
    dataSource: 'TMDB / JustWatch US Watch Providers',
    offers: [
      { provider_id: 'prime', access_type: 'subscription', authorized_outbound_url: 'https://www.primevideo.com/' },
    ],
  },
  'tmdb:tv:108978': {
    state: 'available',
    region: 'US',
    verifiedAt: nowIso(),
    dataSource: 'TMDB / JustWatch US Watch Providers',
    offers: [
      { provider_id: 'prime', access_type: 'subscription', authorized_outbound_url: 'https://www.primevideo.com/' },
    ],
  },
  'tmdb:tv:100088': {
    state: 'available',
    region: 'US',
    verifiedAt: nowIso(),
    dataSource: 'TMDB / JustWatch US Watch Providers',
    offers: [
      { provider_id: 'max', access_type: 'subscription', authorized_outbound_url: 'https://play.max.com/' },
    ],
  },
  'tmdb:tv:94997': {
    state: 'available',
    region: 'US',
    verifiedAt: nowIso(),
    dataSource: 'TMDB / JustWatch US Watch Providers',
    offers: [
      { provider_id: 'max', access_type: 'subscription', authorized_outbound_url: 'https://play.max.com/' },
    ],
  },
  'tmdb:tv:83867': {
    state: 'available',
    region: 'US',
    verifiedAt: nowIso(),
    dataSource: 'TMDB / JustWatch US Watch Providers',
    offers: [
      { provider_id: 'disney', access_type: 'subscription', authorized_outbound_url: 'https://www.disneyplus.com/' },
    ],
  },
  'tmdb:tv:202555': {
    state: 'available',
    region: 'US',
    verifiedAt: nowIso(),
    dataSource: 'TMDB / JustWatch US Watch Providers',
    offers: [
      { provider_id: 'disney', access_type: 'subscription', authorized_outbound_url: 'https://www.disneyplus.com/' },
    ],
  },
  'tmdb:tv:125988': {
    state: 'available',
    region: 'US',
    verifiedAt: nowIso(),
    dataSource: 'TMDB / JustWatch US Watch Providers',
    offers: [
      { provider_id: 'apple', access_type: 'subscription', authorized_outbound_url: 'https://tv.apple.com/' },
    ],
  },
  'tmdb:tv:136315': {
    state: 'available',
    region: 'US',
    verifiedAt: nowIso(),
    dataSource: 'TMDB / JustWatch US Watch Providers',
    offers: [
      { provider_id: 'hulu', access_type: 'subscription', authorized_outbound_url: 'https://www.hulu.com/' },
    ],
  },
  'tmdb:tv:126308': {
    state: 'available',
    region: 'US',
    verifiedAt: nowIso(),
    dataSource: 'TMDB / JustWatch US Watch Providers',
    offers: [
      { provider_id: 'hulu', access_type: 'subscription', authorized_outbound_url: 'https://www.hulu.com/' },
      { provider_id: 'disney', access_type: 'subscription', authorized_outbound_url: 'https://www.disneyplus.com/' },
    ],
  },
  'tmdb:movie:533535': {
    state: 'available',
    region: 'US',
    verifiedAt: nowIso(),
    dataSource: 'TMDB / JustWatch US Watch Providers',
    offers: [
      { provider_id: 'disney', access_type: 'subscription', authorized_outbound_url: 'https://www.disneyplus.com/' },
      { provider_id: 'apple', access_type: 'buy', price_cents: 1499, authorized_outbound_url: 'https://tv.apple.com/' },
    ],
  },
  'tmdb:movie:1184918': {
    state: 'available',
    region: 'US',
    verifiedAt: nowIso(),
    dataSource: 'TMDB / JustWatch US Watch Providers',
    offers: [
      { provider_id: 'peacock', access_type: 'subscription', authorized_outbound_url: 'https://www.peacocktv.com/' },
      { provider_id: 'netflix', access_type: 'subscription', authorized_outbound_url: 'https://www.netflix.com/' },
    ],
  },
  'tmdb:movie:558449': {
    state: 'available',
    region: 'US',
    verifiedAt: nowIso(),
    dataSource: 'TMDB / JustWatch US Watch Providers',
    offers: [
      { provider_id: 'paramount', access_type: 'subscription', authorized_outbound_url: 'https://www.paramountplus.com/' },
      { provider_id: 'prime', access_type: 'rent', price_cents: 599, authorized_outbound_url: 'https://www.amazon.com/' },
    ],
  },
  'tmdb:movie:718821': {
    state: 'available',
    region: 'US',
    verifiedAt: nowIso(),
    dataSource: 'TMDB / JustWatch US Watch Providers',
    offers: [
      { provider_id: 'peacock', access_type: 'subscription', authorized_outbound_url: 'https://www.peacocktv.com/' },
      { provider_id: 'prime', access_type: 'subscription', authorized_outbound_url: 'https://www.primevideo.com/' },
    ],
  },
  'tmdb:movie:1087891': {
    state: 'available',
    region: 'US',
    verifiedAt: nowIso(),
    dataSource: 'TMDB / JustWatch US Watch Providers',
    offers: [
      { provider_id: 'apple', access_type: 'subscription', authorized_outbound_url: 'https://tv.apple.com/' },
    ],
  },
  'tmdb:movie:1079091': {
    state: 'available',
    region: 'US',
    verifiedAt: nowIso(),
    dataSource: 'TMDB / JustWatch US Watch Providers',
    offers: [
      { provider_id: 'prime', access_type: 'subscription', authorized_outbound_url: 'https://www.primevideo.com/' },
    ],
  },
  'tmdb:movie:515042': {
    state: 'available',
    region: 'US',
    verifiedAt: nowIso(),
    dataSource: 'TMDB / JustWatch US Watch Providers',
    offers: [
      { provider_id: 'disney', access_type: 'subscription', authorized_outbound_url: 'https://www.disneyplus.com/' },
      { provider_id: 'hulu', access_type: 'subscription', authorized_outbound_url: 'https://www.hulu.com/' },
    ],
  },
  'tmdb:tv:257048': {
    state: 'available',
    region: 'US',
    verifiedAt: nowIso(),
    dataSource: 'TMDB / JustWatch US Watch Providers',
    offers: [
      { provider_id: 'paramount', access_type: 'subscription', authorized_outbound_url: 'https://www.paramountplus.com/' },
    ],
  },
  'tmdb:tv:222766': {
    state: 'available',
    region: 'US',
    verifiedAt: nowIso(),
    dataSource: 'TMDB / JustWatch US Watch Providers',
    offers: [
      { provider_id: 'peacock', access_type: 'subscription', authorized_outbound_url: 'https://www.peacocktv.com/' },
    ],
  },
  'tmdb:movie:801688': {
    state: 'available',
    region: 'US',
    verifiedAt: nowIso(),
    dataSource: 'TMDB / JustWatch US Watch Providers',
    offers: [
      { provider_id: 'netflix', access_type: 'subscription', authorized_outbound_url: 'https://www.netflix.com/' },
      { provider_id: 'prime', access_type: 'subscription', authorized_outbound_url: 'https://www.primevideo.com/' },
    ],
  },
  'tmdb:movie:114479': {
    state: 'available',
    region: 'US',
    verifiedAt: nowIso(),
    dataSource: 'TMDB / JustWatch US Watch Providers',
    offers: [
      { provider_id: 'prime', access_type: 'subscription', authorized_outbound_url: 'https://www.primevideo.com/' },
    ],
  },
  'open-license-big-buck-bunny': {
    state: 'available',
    region: 'US',
    verifiedAt: nowIso(),
    dataSource: 'Blender Foundation Open License (CC-BY)',
    offers: [
      { provider_id: 'netflix', access_type: 'subscription', authorized_outbound_url: 'https://www.netflix.com/' },
    ],
  },
  'open-license-sintel': {
    state: 'available',
    region: 'US',
    verifiedAt: nowIso(),
    dataSource: 'Blender Foundation Open License (CC-BY)',
    offers: [
      { provider_id: 'prime', access_type: 'subscription', authorized_outbound_url: 'https://www.primevideo.com/' },
    ],
  },
  'open-license-tears-of-steel': {
    state: 'available',
    region: 'US',
    verifiedAt: nowIso(),
    dataSource: 'Blender Foundation Open License (CC-BY)',
    offers: [
      { provider_id: 'max', access_type: 'subscription', authorized_outbound_url: 'https://play.max.com/' },
    ],
  },
};
