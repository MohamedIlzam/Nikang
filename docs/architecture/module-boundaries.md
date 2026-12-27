# Module Boundaries (Spring Modulith)

**Status:** **Implemented (Phase 1)** under `backend/src/main/java/lk/nikang` and enforced continuously by `ModularityTests` (ArchUnit / Spring Modulith 1.3.5).

## 1. Implemented Module Dependency Graph

```mermaid
flowchart TD
  Shared["shared\n(config, security, exceptions, pagination)"]
  Users["users\n(WSO2 OIDC profile projection, AuthController)"]
  Categories["categories\n(reference catalog)"]
  Locations["locations\n(Sri Lankan towns, PostGIS coordinates)"]
  Media["media\n(S3 presign, ImageSanitizer, staging→published)"]
  Listings["listings\n(items, PostGIS search, expiry, images)"]
  Wanted["wanted\n(wanted board, offers)"]
  Bookmarks["bookmarks\n(saved listing IDs)"]
  Reservations["reservations\n(requests, row-locked reservations)"]
  Messaging["messaging\n(conversations, messages, SSE hub)"]

  Users --> Shared
  Locations --> Shared
  Categories --> Shared
  Media --> Shared
  Listings --> Shared
  Listings --> Users
  Listings --> Locations
  Listings --> Media
  Wanted --> Shared
  Wanted --> Users
  Wanted --> Locations
  Bookmarks --> Shared
  Bookmarks --> Users
  Bookmarks --> Listings
  Reservations --> Shared
  Reservations --> Users
  Reservations --> Listings
  Messaging --> Shared
  Messaging --> Users
  Messaging --> Listings
  Messaging --> Wanted
  Messaging --> Locations
```

> **Planned / Future modules (not yet implemented):** `moderation` (community reports, automated zero-cost checks) and `notifications` (email/push/in-app notification center, scheduled expiry reminders).

## 2. Module Responsibilities & Cross-Module Facades

| Module | Package | Owns | Exposed Cross-Module Facade / API |
| --- | --- | --- | --- |
| `shared` | `lk.nikang.shared` | `SecurityConfig`, `CsrfCookieFilter`, `RequestIdFilter`, `GlobalExceptionHandler`, `PageResponse`, `AuthenticatedUser` | Shared infrastructure types & exceptions |
| `users` | `lk.nikang.users` | User profiles provisioned from WSO2 IS `sub`, `/api/v1/auth/config`, `/me`, `/logout` | `UserService` |
| `categories` | `lk.nikang.categories` | Reference category definitions | Public read API |
| `locations` | `lk.nikang.locations` | Sri Lankan town reference records & PostGIS points | `LocationService` (`findTownsByCodes`, town lookup) |
| `media` | `lk.nikang.media` | S3 presigning (`staging/`), `ImageSanitizer`, idempotent promotion to `published/`, orphan & staging cleanup | `MediaService`, `MediaObjectStore`, `PublishedMedia` |
| `listings` | `lk.nikang.listings` | Listing CRUD, `ListingLifecycle` FSM, `ListingSearchDao` (PostGIS radius/distance/expiry), image metadata & `countImageReferences` | `ListingService` (`existsById`, `findEntityById`, `findEntityForUpdate`, `findOwnedEntities`, `findEntitiesByIds`, `saveEntity`) |
| `wanted` | `lk.nikang.wanted` | Wanted posts & offers | `WantedService` (`findEntityById`, `findEntitiesByIds`) |
| `bookmarks` | `lk.nikang.bookmarks` | Saved listing IDs per user | REST controller |
| `reservations` | `lk.nikang.reservations` | `ItemRequestEntity`, `ReservationEntity`, single-active reservation lock, handover visibility | REST controller |
| `messaging` | `lk.nikang.messaging` | Canonical conversation uniqueness (`V3`), messages, `MessageCreatedEvent`, `SseEventHub` (`AFTER_COMMIT` + 25s heartbeat) | REST + SSE endpoints |

## 3. Enforcement Rules

- **No cross-module repository access:** Modules (`reservations`, `bookmarks`, `wanted`, `listings`, `messaging`) must call sibling module services/facades rather than injecting another module's Spring Data repository. Verified by `ModularityTests`.
- **No circular module dependencies:** Dependencies flow strictly toward `shared`, `users`, `locations`, `media`, `listings`, and `wanted`.
- **After-commit event dispatch:** `MessagingService` publishes `MessageCreatedEvent` via Spring's `ApplicationEventPublisher`; `SseEventHub` consumes it with `@TransactionalEventListener(phase = TransactionPhase.AFTER_COMMIT)` (without `fallbackExecution = true`), ensuring rolled-back transactions never emit SSE updates.
- **Keep facades narrow:** Add new cross-module methods only for concrete caller requirements; preserve transactional boundaries and pessimistic locking (`findEntityForUpdate`) in `ReservationService`.
