# Business Rules & State Machines

**Status:** Core FSMs and validation limits **Implemented (Phase 0)** in `frontend/src/lib/domain/listingTransitions.ts` and `frontend/src/lib/validation/schemas.ts`. Server-side authoritative enforcement is **Proposed (Phase 1+)**.

## 1. Listing Lifecycle State Machine

```mermaid
stateDiagram-v2
  [*] --> DRAFT
  DRAFT --> AVAILABLE
  DRAFT --> REMOVED
  AVAILABLE --> RESERVED
  AVAILABLE --> EXPIRED
  AVAILABLE --> REMOVED
  RESERVED --> AVAILABLE
  RESERVED --> COLLECTED
  RESERVED --> EXPIRED
  RESERVED --> REMOVED
  EXPIRED --> AVAILABLE
  EXPIRED --> REMOVED
  COLLECTED --> REMOVED
  REMOVED --> [*]
```

- **Physical condition** (`LIKE_NEW`, `GOOD`, `FAIR`, `REPAIRABLE`) is orthogonal to lifecycle status.
- **Urgency** (`isUrgent: boolean`, `deadlineAt: string | null`) is orthogonal to lifecycle status and condition.
- If an `AVAILABLE` listing's `deadlineAt` has passed, its effective status becomes `EXPIRED` and new requests are blocked.

## 2. Reservation Lifecycle State Machine

```mermaid
stateDiagram-v2
  [*] --> PENDING
  PENDING --> CONFIRMED
  PENDING --> CANCELLED
  PENDING --> EXPIRED
  CONFIRMED --> COLLECTED
  CONFIRMED --> CANCELLED
  CONFIRMED --> EXPIRED
  COLLECTED --> [*]
  CANCELLED --> [*]
  EXPIRED --> [*]
```

## 3. Domain Rules & Backend Enforcement Checklist

| Rule | Frontend (Phase 0) | Backend Must Enforce (Phase 1+) |
| --- | --- | --- |
| Strictly zero money (no selling/deposits/bidding/barter) | Copy & guidelines | Reject disallowed payment fields & moderate flagged text |
| Title length `3..90` chars, trimmed | `validateListingInput`, `validateWantedInput` | Jakarta Validation `@Size` + non-blank |
| Description length `10..1200` chars | `validateListingInput`, `validateWantedInput` | Jakarta Validation `@Size` + non-blank |
| Pickup notes `<= 400`, handover spot `<= 140`, request note `<= 400`, message `<= 1000` | `schemas.ts` | Jakarta Validation + DB column constraints |
| Images: `1..5`, `JPEG`/`PNG`/`WebP`, `<= 5 MB` each | `validateImageFile` | Presigned upload policy + magic-byte check + AV scan |
| Urgent deadline must be in the future | `validateListingInput` | Server UTC clock check |
| Town must be in supported Sri Lankan towns (never `"All"`) | `schemas.ts` | Reference table / geocode lookup |
| Cannot request own listing or non-`AVAILABLE` listing | `canRequestListing`, `requestService` | Transactional DB check with row lock |
| No duplicate active request by same user on same listing | `requestService` | Partial unique index `(listing_id, requester_id)` |
| Single active reservation per listing | Proposed (`Reservation` model ready) | Partial unique index on `reservations(listing_id)` |
| Verification badge (`isVerified`) | Read-only in UI; demo profiles always `false` | Server-computed only; never accepted in client payload |
| Private handover details hidden until authorized | Gated visually on `/items/[id]` | Omit `privateHandover` in public DTOs server-side |
