# Frontend Architecture

**Status:** Implemented (Phase 0)

## 1. Directory Structure

```text
frontend/src/
  app/                          # Next.js App Router pages, layout, icons, manifest
    page.tsx                    # Browse marketplace
    items/[id]/page.tsx         # Listing detail, gallery, status controls, request form
    give-away/page.tsx          # Multi-photo free listing form
    wanted/page.tsx             # Community Wanted Board & creation form
    activity/page.tsx           # Saved, Requests & Offers, My Giveaways
    messages/page.tsx           # Full messaging inbox & thread view
    guidelines/page.tsx         # Collection Safety & Community Rules
  components/
    shared/                     # ModalDialog, ListingCardSkeleton, ErrorBanner
    ui/                         # Motion & Magic UI primitives (no domain coupling)
    Navbar.tsx                  # Desktop glass pill nav + search button + mobile header
    MobileBottomNav.tsx         # Animated curved SVG bottom nav + separate (+) CTA
    DesktopMessagingWidget.tsx  # Floating desktop bottom-right messaging panel
    HeroSearchHub.tsx           # Full-bleed crossfading hero + search & town bar
    CategoryStrip.tsx           # Localized category pill filter bar
    ItemCard.tsx                # Borderless gallery, featured, compact, urgent cards
    WantedCard.tsx              # Row & card Wanted Request views
    MarketplaceHomeView.tsx     # Home composition (hero, categories, urgent, recent, wanted)
    SignInModal.tsx             # Isolated demo profile switcher (disabled in prod)
    OfferItemModal.tsx          # Offer item modal for Wanted Requests
    Footer.tsx
  features/
    messaging/components/       # Shared MessageFilterBar, MessageThreadList, ChatThreadPanel
  context/
    PreferencesContext.tsx      # Theme, language, translated copy (nikang_preferences_v1)
    AuthContext.tsx             # Session state, demo auth gate, SignIn modal state
    SearchUiContext.tsx         # Selected city/radius, query, hero observer, offer modal
    MarketplaceDataContext.tsx  # Async service-backed marketplace data & mutations
    MarketplaceContext.tsx      # Thin composer + backward-compatible facade
  hooks/
    useMarketplaceFilters.ts    # Delegates to pure filter domain functions
    useSearchSuggestions.ts     # Search popover open/outside-click behavior
  services/                     # Typed async backend-ready boundaries (mock | api)
    authService.ts
    listingService.ts
    wantedService.ts
    bookmarkService.ts
    requestService.ts
    messagingService.ts
  mocks/
    mockStore.ts                # Versioned localStorage store (nikang_mock_store_v1)
  lib/
    api/httpClient.ts           # Fetch wrapper with timeout, credentials, ApiError
    domain/listingTransitions.ts# Status/reservation FSM & badge derivation
    domain/marketplaceFilter.ts # Town/radius Haversine mock filter & sorting
    validation/schemas.ts       # Centralized form, file, and message validators
    date.ts                     # Asia/Colombo date & deadline helpers
  i18n/translations.ts          # EN/SI/TA copy & category label lookup
  config/env.ts                 # Validated NEXT_PUBLIC_* runtime config
  types/marketplace.ts          # Domain models & Create* input DTOs
  __tests__/                    # 5 Vitest regression suites
```

## 2. State Classification & Context Split

```mermaid
flowchart TD
  App["AppShell / RootLayout"] --> Prefs["PreferencesProvider\n(Persisted: theme, language, copy)"]
  Prefs --> Search["SearchUiProvider\n(UI State: city, radius, query, offer modal)"]
  Search --> Bridge["AuthWithCitySync"]
  Bridge --> Auth["AuthProvider\n(Session: currentUser, signInOpen, demo gate)"]
  Auth --> Data["MarketplaceDataProvider\n(Server-Owned: items, wanted, saved, requests, offers, messages)"]
  Data --> Services["src/services/*\n(mockStore | apiRequest)"]
```

| Slice | Classification | Current Persistence | Future Production Owner |
| --- | --- | --- | --- |
| `theme`, `language` | Persisted user preference | `localStorage` (`nikang_preferences_v1`) | `localStorage` / user profile preference |
| `selectedCity`, `selectedRadius`, `searchQuery` | Shared UI / URL-ready state | React state | URL search params + client UI state |
| `currentUser` | Authentication state | `nikang_demo_session_v1` (non-prod only) | HTTP-only session cookie (BFF / self-hosted WSO2 Identity Server) |
| `items`, `wantedRequests`, `savedIds`, `requestedItems`, `offers`, `messages`, `chatThreads` | Server-owned state | `nikang_mock_store_v1` (`schemaVersion: 1`) | Spring Boot REST API + TanStack Query + SSE |
| Form drafts, `isSubmitting`, modal field errors | Local component state | Component memory | Component memory |

## 3. Service Migration Strategy

Every service checks `getRuntimeConfig().dataMode`:
- `"mock"` (default): Reads/writes `mockStore` synchronously behind an `async` interface.
- `"api"`: Calls `apiRequest<T>()` against `NEXT_PUBLIC_API_BASE_URL` with `credentials: "include"` and `AbortController` timeout.

Switching a feature from mock data to Spring Boot requires **no changes to visual components** beyond adding optional TanStack Query caching in Phase 1.
