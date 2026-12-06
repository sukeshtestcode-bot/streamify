export const AVAILABILITY_TTL_MS = 24 * 60 * 60 * 1000;

export const GENRE_LIST = [
  'Action',
  'Comedy',
  'Drama',
  'Thriller',
  'Science Fiction',
  'Horror',
  'Romance',
  'Documentary',
  'Family',
  'Animation',
];

export const LANGUAGE_LABELS = {
  en: 'English',
  te: 'Telugu',
  hi: 'Hindi',
  ko: 'Korean',
  es: 'Spanish',
  fr: 'French',
  ja: 'Japanese',
};

export const SUPPORTED_CURRENCIES = [
  { code: 'USD', symbol: '$' },
  { code: 'CAD', symbol: 'CA$' },
  { code: 'EUR', symbol: '€' },
  { code: 'GBP', symbol: '£' },
];

export const NAV_DESTINATIONS = (watchlistCount, role = 'member') => {
  const items = [
    { id: 'HOME', label: 'Home', icon: 'home' },
    { id: 'SEARCH', label: 'Search', icon: 'search' },
    { id: 'AI ASSISTANT', label: 'AI Assistant', icon: 'sparkles' },
    { id: 'MY LIST', label: 'My List', icon: 'bookmark', badge: watchlistCount },
    { id: 'PROFILE', label: 'Profile', icon: 'user' },
  ];
  if (role === 'admin') {
    items.push({ id: 'ADMIN', label: 'Admin', icon: 'shield' });
  }
  return items;
};

export const PAGE_SIZE = 8;
