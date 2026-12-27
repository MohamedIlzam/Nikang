# API Contracts (Frontend ↔ Proposed Spring Boot Backend)

**Base URL (env):** `NEXT_PUBLIC_API_BASE_URL` (example: `http://localhost:8080/api/v1`)  
**Status:** Service adapters in `frontend/src/services/*` are **Implemented (Phase 0)**. Backend REST endpoints in `backend/` are **Proposed (Phase 1+)**.

## 1. Error Envelope

All non-2xx responses should return JSON matching `ApiError` in `frontend/src/lib/api/httpClient.ts`:

```json
{
  "code": "LISTING_UNAVAILABLE",
  "message": "This listing is no longer available for requests.",
  "details": { "field": "status" }
}
```

## 2. Endpoint Mapping

| Frontend Service Method | Method & Path | Auth | Notes |
| --- | --- | --- | --- |
| `authService.getCurrentSession()` | `GET /auth/me` | Optional (401 = guest) | Returns `UserProfile` with server-controlled `isVerified` |
| `authService.signOut()` | `POST /auth/logout` | Required | Clears HTTP-only session cookie |
| `listingService.list()` | `GET /listings` | Public | Supports `?q=&category=&town=&radiusKm=&sort=&urgentOnly=` |
| `listingService.getById(id)` | `GET /listings/{id}` | Public | Omits `privateHandover` unless owner or accepted requester |
| `listingService.create(input)` | `POST /listings` | Required | Ignores any client-supplied ID or verification flag |
| `listingService.updateStatus(id, status)` | `PATCH /listings/{id}/status` | Owner | Enforces listing lifecycle FSM |
| `wantedService.list()` | `GET /wanted-requests` | Public | Supports `?category=&town=&radiusKm=&q=` |
| `wantedService.create(input)` | `POST /wanted-requests` | Required | Accepts `category` ID only (no translated label) |
| `bookmarkService.list()` | `GET /bookmarks` | Required | Returns `string[]` of listing IDs |
| `bookmarkService.toggle(itemId)` | `POST /bookmarks/{itemId}/toggle` | Required | Idempotent toggle returning updated IDs |
| `requestService.listRequests()` | `GET /requests/mine` | Required | Returns `ItemRequestSubmission[]` |
| `requestService.listOffers()` | `GET /offers/mine` | Required | Returns `OfferSubmission[]` |
| `requestService.submitItemRequest(id, note)` | `POST /listings/{id}/requests` | Required | Creates request + conversation atomically |
| `requestService.submitOffer(req, input)` | `POST /wanted-requests/{id}/offers` | Required | Creates offer + conversation atomically |
| `messagingService.listConversations()` | `GET /conversations` | Required | Returns `{ messages, chatThreads }` scoped to participant |
| `messagingService.markRead(id)` | `POST /conversations/{id}/read` | Participant | Updates `conversation_participants.last_read_at` |
| `messagingService.sendReply(id, text)` | `POST /conversations/{id}/messages` | Participant | Returns `ChatBubble`, emits SSE event |

## 3. Proposed Future Endpoints (Phase 2)

- `POST /uploads/presign` — Returns presigned S3-compatible object-storage PUT URL for listing images.
- `POST /reservations/{id}/confirm`, `POST /reservations/{id}/collect`, `POST /reservations/{id}/cancel`
- `GET /events` — Server-Sent Events stream for live message & reservation updates.
- `POST /reports` — Report commercial spam or unsafe handover behavior.
