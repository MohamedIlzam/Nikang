# State Transitions

Authoritative state machines derived from the actual backend enums and enforcement code (`ListingLifecycle.java`, `ListingEntity.java`, `ReservationService.java`, `WantedStatus.java`, `OfferStatus.java`, `MediaService.java`).

> **Note:** Earlier Phase 0 notes in `docs/architecture/business-rules.md` predated Phase 1 backend implementation. Where details differ (for example `COLLECTED` being terminal and `AVAILABLE → COLLECTED` being permitted), this document reflects the **implemented** backend rules.

## 1. Listing Lifecycle (`ListingStatus`) — **Implemented**

Source: `backend/src/main/java/lk/nikang/listings/ListingLifecycle.java`

```mermaid
stateDiagram-v2
  [*] --> DRAFT
  DRAFT --> AVAILABLE
  DRAFT --> REMOVED
  AVAILABLE --> RESERVED
  AVAILABLE --> COLLECTED
  AVAILABLE --> EXPIRED
  AVAILABLE --> REMOVED
  RESERVED --> AVAILABLE
  RESERVED --> COLLECTED
  RESERVED --> EXPIRED
  RESERVED --> REMOVED
  EXPIRED --> AVAILABLE
  EXPIRED --> REMOVED
  COLLECTED --> [*]
  REMOVED --> [*]
```

| From | Allowed `To` States | Notes |
| --- | --- | --- |
| `DRAFT` | `AVAILABLE`, `REMOVED` | Cannot jump directly to `RESERVED` or `COLLECTED` |
| `AVAILABLE` | `RESERVED`, `COLLECTED`, `EXPIRED`, `REMOVED` | `AVAILABLE → COLLECTED` allows owner direct completion without a platform reservation |
| `RESERVED` | `AVAILABLE`, `COLLECTED`, `EXPIRED`, `REMOVED` | `RESERVED → AVAILABLE` occurs when an active reservation is cancelled |
| `EXPIRED` | `AVAILABLE`, `REMOVED` | Owner may relist with a valid state/deadline or remove |
| `COLLECTED` | *(none — terminal)* | Implemented as terminal in `ListingLifecycle.java` |
| `REMOVED` | *(none — terminal)* | Soft-removed; excluded from marketplace search |

**Effective expiration:** Even if the stored column is still `AVAILABLE`, when `ListingEntity.isExpired(Instant.now())` is true, `ListingSearchDao` excludes the listing from `AVAILABLE` queries, `ListingService` reports effective status `EXPIRED`, and `ReservationService` rejects requests/acceptances with `409 LISTING_EXPIRED`. Physical condition (`LIKE_NEW`, `GOOD`, `FAIR`, `REPAIRABLE`) and urgency deadline are orthogonal to `ListingStatus`.

## 2. Item Request Lifecycle (`ItemRequestStatus`) — **Implemented**

Source: `backend/src/main/java/lk/nikang/reservations/ItemRequestStatus.java`, `ReservationService.java`

```mermaid
stateDiagram-v2
  [*] --> PENDING
  PENDING --> ACCEPTED: Owner accepts & reserves
  PENDING --> DECLINED: Owner declines
  PENDING --> CANCELLED: Requester withdraws
  ACCEPTED --> CANCELLED: Reservation cancelled
  DECLINED --> [*]
  CANCELLED --> [*]
```

| Status | Active? | Trigger |
| --- | --- | --- |
| `PENDING` | **Yes** | `submitRequest` (blocked if requester already has `PENDING` or `ACCEPTED` on the listing) |
| `ACCEPTED` | **Yes** | `acceptRequest` (atomically creates `CONFIRMED` reservation & transitions listing → `RESERVED`) |
| `DECLINED` | No | `declineRequest` (owner only; requester may submit a new request afterward) |
| `CANCELLED` | No | `withdrawRequest` (requester only while `PENDING`) or `cancelReservation` (linked request cancelled) |

## 3. Reservation Lifecycle (`ReservationStatus`) — **Implemented** (`PENDING`/`EXPIRED` enum states **Planned**)

Source: `backend/src/main/java/lk/nikang/reservations/ReservationStatus.java`, `ReservationService.java`

```mermaid
stateDiagram-v2
  [*] --> CONFIRMED: acceptRequest
  CONFIRMED --> COLLECTED: confirmCollection (giver only)
  CONFIRMED --> CANCELLED: cancelReservation (giver or requester)
  COLLECTED --> [*]
  CANCELLED --> [*]
```

| From | To | Actor | Side Effects |
| --- | --- | --- | --- |
| *(none)* | `CONFIRMED` | Listing owner | Locks listing (`FOR UPDATE`), request `PENDING → ACCEPTED`, listing `AVAILABLE → RESERVED`, grants `privateHandover` visibility to winner |
| `CONFIRMED` | `COLLECTED` | Listing owner | Locks listing (`FOR UPDATE`), listing `RESERVED → COLLECTED` |
| `CONFIRMED` | `CANCELLED` | Giver or requester | Locks listing (`FOR UPDATE`), linked request → `CANCELLED`, listing `RESERVED → AVAILABLE`, revokes `privateHandover` visibility |
| `PENDING` / `EXPIRED` | — | *(Planned / Future)* | Enum values exist; scheduled reservation expiry job is deferred to Phase 2 |

## 4. Wanted & Offer Lifecycles (`WantedStatus`, `OfferStatus`) — **Implemented Enums**

Sources: `backend/src/main/java/lk/nikang/wanted/WantedStatus.java`, `OfferStatus.java`

| Enum | States | Status |
| --- | --- | --- |
| `WantedStatus` | `OPEN`, `FULFILLED`, `EXPIRED`, `REMOVED` | `OPEN` creation & browse **Implemented**; scheduled `EXPIRED` transition **Planned / Future** |
| `OfferStatus` | `PENDING`, `ACCEPTED`, `DECLINED`, `CANCELLED` | `PENDING` offer submission **Implemented**; full offer acceptance/decline workflow **Planned / Future** |

## 5. Media Object Lifecycle — **Implemented**

Source: `backend/src/main/java/lk/nikang/media/MediaService.java`, `ImageSanitizer.java`, `ListingService.java`

```mermaid
stateDiagram-v2
  [*] --> STAGING: POST /api/v1/media/presign + PUT
  STAGING --> PUBLISHED: ImageSanitizer pass + copy to published/
  STAGING --> DELETED: Validation/decode fail or cleanupAbandonedStaging
  PUBLISHED --> PUBLISHED: Referenced by listing (validated=true, HTTP 200)
  PUBLISHED --> DELETED: Replace/remove after commit when countImageReferences == 0
  DELETED --> [*]
```

- `staging/{userId}/{uuid}.{ext}`: Private bucket prefix (anonymous `GET` returns HTTP `403`).
- `published/{userId}/{uuid}.{ext}`: Public-read prefix (`mc anonymous set download`) served only after `ImageSanitizer` succeeds and metadata/EXIF is stripped.
