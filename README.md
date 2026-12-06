# Streamallfy — One App. Every Stream.

A US streaming discovery, watchlist, and subscription-management web app built with React + Vite + Tailwind CSS. Zero external UI dependencies (inline SVG icon set, verified poster artwork & official trailers).

## Project Structure

```
streamlify/
├── index.html
├── package.json
├── vite.config.js
├── tailwind.config.js
├── postcss.config.js
├── .env.example              # Public-only frontend env template
└── src/
    ├── main.jsx              # React root
    ├── App.jsx               # Error boundary + app core composition
    ├── StreamlifyAppCore.jsx  # Global state, handlers, layout composition
    ├── constants/            # Genres, languages, currencies, nav, TTL
    ├── data/
    │   ├── catalog.js        # 15-title starter catalog (demo + TMDB-verified)
    │   ├── providerDirectory.js  # 8 US streaming providers + allowlisted domains
    │   └── usAvailability.js     # 5-state US availability index
    ├── security/
    │   ├── deepLink.js       # streamlify:// scheme + universal link parser, auth redirect allowlist
    │   ├── providerUrl.js    # HTTPS + approved-domain outbound URL gate
    │   └── secretGuard.js    # Blocks sk-..., sb_secret_, service_role JWTs
    ├── services/
    │   ├── aiAssistant.js    # Grounded discovery assistant (intent parser + ranker)
    │   └── subscriptionMetrics.js  # Monthly/annual/savings calculators
    ├── blueprints/           # Capacitor config, .env.production, delete-account Edge Function
    ├── hooks/                # useDebouncedValue, useEscapeKey
    ├── utils/format.js       # Currency/price formatting
    ├── components/
    │   ├── common/           # SvgIcon, Logo, PosterArtwork, ProviderBadge, AvailabilityPill
    │   ├── cards/            # ContentCard
    │   ├── error/            # StreamlifyErrorBoundary
    │   ├── layout/           # Sidebar, Header, MobileNav
    │   └── modals/           # TitleDetail, WatchNowLauncher, AccountDeletion,
    │                         # LaunchReadiness hub, ConfirmRemove
    └── screens/
        ├── HomeScreen.jsx
        ├── SearchScreen.jsx
        ├── AIAssistantScreen.jsx
        ├── MyListScreen.jsx
        └── ProfileScreen.jsx
```

## Getting Started

Node 18+ required.

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # production bundle in dist/
npm run preview  # serve the production build
```

## Features

- 5-tab responsive UI (Home, Search, AI Assistant, My List, Profile) with 44×44px touch targets and safe-area insets
- Debounced universal search with genre/year/language/rating/sort/my-subs filters and pagination
- 5-state US availability: subscription / rent / buy / not available / unknown
- Unified watchlist with custom collections and watched-state tracking (persisted to localStorage)
- User-entered subscription manager with monthly, annual, and potential-savings calculators
- Grounded AI discovery assistant that never fabricates provider links
- Consent-gated analytics (opt-in, zero events when off)
- Compliant in-app account deletion with optional JSON export
- Launch Readiness Hub: deep-link tester, workflow audit, Capacitor 8 vs React Native guide, store-compliance checklist

## Security Model

- Only public/publishable keys in frontend env (`VITE_` prefix); service-role and OpenAI secrets are blocked by `inspectFrontendSecretSecurity`
- All outbound provider links must be HTTPS on an allowlisted domain
- Deep links validated against trusted hosts (`app.streamlify.tv`, `localhost`, `streamlify://` scheme)
