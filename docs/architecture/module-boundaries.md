# Module Boundaries (Spring Modulith)

**Status:** Proposed backend architecture mirroring Phase 0 frontend domains.

## 1. Module Dependency Graph

```mermaid
flowchart TD
  Identity["identity\n(profiles, verification)"]
  Listings["listings\n(items, images, expiry)"]
  Wanted["wanted\n(wanted board, offers)"]
  Requests["requests\n(item requests, reservations)"]
  Bookmarks["bookmarks\n(saved items)"]
  Messaging["messaging\n(conversations, messages, SSE)"]
  Moderation["moderation\n(reports, zero-cost policy)"]

  Listings --> Identity
  Wanted --> Identity
  Requests --> Listings
  Requests --> Identity
  Bookmarks --> Listings
  Messaging --> Identity
  Messaging --> Listings
  Messaging --> Wanted
  Moderation --> Listings
  Moderation --> Wanted
  Moderation --> Messaging
```

## 2. Module Responsibilities

| Module | Owns | Publishes Domain Events |
| --- | --- | --- |
| `identity` | User profile projection from self-hosted WSO2 Identity Server `sub`, verification flags, town preferences | `UserProfileUpdated` |
| `listings` | Free item CRUD, multi-image metadata, condition/urgency, lifecycle FSM, deadline expiry job | `ListingPublished`, `ListingReserved`, `ListingCollected`, `ListingExpired` |
| `wanted` | Wanted requests CRUD, offer submissions, fulfillment state | `WantedCreated`, `OfferSubmitted` |
| `requests` | Item requests, duplicate guard, single-active reservation lock, handover confirmation | `ItemRequested`, `ReservationConfirmed`, `ReservationCancelled` |
| `bookmarks` | User saved listing IDs | — |
| `messaging` | Participant-scoped threads, messages, per-participant read cursors, SSE fan-out | `MessageSent` |
| `moderation` | Community guideline flags, zero-cost checks, admin removal workflow | `ContentFlagged`, `ContentRemoved` |

## 3. Rules

- Cross-module reads use exposed module API interfaces or domain events — never direct repository access across module boundaries.
- Eventual consistency for messaging threads triggered by `ItemRequested` / `OfferSubmitted` uses Spring Modulith's transactional outbox (`@ApplicationModuleListener`).
