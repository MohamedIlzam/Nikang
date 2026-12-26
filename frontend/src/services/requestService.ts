import { getRuntimeConfig } from "@/config/env";
import { GUEST_PARTICIPANT_ID } from "@/data/mockData";
import { ApiError, apiRequest } from "@/lib/api/httpClient";
import { canRequestListing } from "@/lib/domain/listingTransitions";
import {
  assertMockHealthy,
  loadMockStore,
  updateMockStore,
} from "@/mocks/mockStore";
import type {
  ActivityMessage,
  ChatBubble,
  CreateOfferInput,
  ItemRequestSubmission,
  OfferSubmission,
  UserProfile,
  WantedRequest,
} from "@/types/marketplace";

export interface RequestSubmissionResult {
  readonly submission: ItemRequestSubmission;
  readonly message: ActivityMessage | null;
  readonly bubble: ChatBubble | null;
}

export interface OfferSubmissionResult {
  readonly offer: OfferSubmission;
  readonly message: ActivityMessage | null;
  readonly bubble: ChatBubble | null;
}

export const requestService = {
  async listRequests(): Promise<readonly ItemRequestSubmission[]> {
    if (getRuntimeConfig().dataMode === "api") {
      return apiRequest<readonly ItemRequestSubmission[]>("/requests/mine");
    }
    assertMockHealthy();
    return loadMockStore().requestedItems;
  },

  async listReceivedRequests(): Promise<readonly ItemRequestSubmission[]> {
    if (getRuntimeConfig().dataMode === "api") {
      return apiRequest<readonly ItemRequestSubmission[]>("/requests/received");
    }
    return [];
  },

  async listReservations(): Promise<
    readonly {
      readonly id: string;
      readonly listingId: string;
      readonly requestId: string;
      readonly requesterId: string;
      readonly giverId: string;
      readonly status: string;
      readonly createdAt: string;
      readonly updatedAt: string;
    }[]
  > {
    if (getRuntimeConfig().dataMode === "api") {
      return apiRequest("/reservations/mine");
    }
    return [];
  },

  async withdrawRequest(requestId: string): Promise<ItemRequestSubmission> {
    return apiRequest<ItemRequestSubmission>(
      `/requests/${encodeURIComponent(requestId)}/withdraw`,
      { method: "POST" }
    );
  },

  async listOffers(): Promise<readonly OfferSubmission[]> {
    if (getRuntimeConfig().dataMode === "api") {
      return apiRequest<readonly OfferSubmission[]>("/offers/mine");
    }
    assertMockHealthy();
    return loadMockStore().offers;
  },

  async submitItemRequest(
    itemId: string,
    note: string,
    actor: UserProfile | null
  ): Promise<RequestSubmissionResult> {
    if (getRuntimeConfig().dataMode === "api") {
      const submission = await apiRequest<ItemRequestSubmission>(
        `/listings/${encodeURIComponent(itemId)}/requests`,
        {
          method: "POST",
          body: { note: note.trim() },
        }
      );
      let message: ActivityMessage | null = null;
      try {
        message = await apiRequest<ActivityMessage>("/conversations", {
          method: "POST",
          body: {
            listingId: itemId,
            initialMessage:
              note.trim() ||
              "Hi! I would love to collect this free item if it is still available.",
          },
        });
      } catch (err) {
        // Request is already committed server-side; surface failure for visibility instead of swallowing silently.
        console.warn(
          "Item request created, but opening the initial conversation failed.",
          err instanceof Error ? err.message : err
        );
      }
      return { submission, message, bubble: null };
    }

    const actorId = actor?.id ?? GUEST_PARTICIPANT_ID;
    const nowIso = new Date().toISOString();
    let result: RequestSubmissionResult | null = null;

    updateMockStore((store) => {
      const target = store.items.find((item) => item.id === itemId);
      if (!target) {
        throw new ApiError("Listing not found.", 404, "LISTING_NOT_FOUND");
      }
      if (!canRequestListing(target)) {
        throw new ApiError(
          "This listing is no longer available for requests.",
          409,
          "LISTING_UNAVAILABLE"
        );
      }

      const existing = store.requestedItems.find(
        (entry) =>
          entry.itemId === itemId &&
          (entry.status === "PENDING" || entry.status === "ACCEPTED")
      );
      if (existing) {
        result = { submission: existing, message: null, bubble: null };
        return store;
      }

      const submission: ItemRequestSubmission = {
        id: `req-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        itemId,
        requesterId: actorId,
        note: note.trim(),
        status: "PENDING",
        createdAt: nowIso,
        updatedAt: nowIso,
      };

      const msgId = `msg-req-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`;
      const text =
        note.trim() ||
        "Hi! I would love to collect this free item if it is still available.";

      const message: ActivityMessage = {
        id: msgId,
        listingId: target.id,
        wantedRequestId: null,
        counterpartName: target.giver.displayName,
        itemTitle: target.title,
        town: target.location.town,
        lastMessage: text,
        lastMessageAt: nowIso,
        participantIds: [target.giver.id, actorId],
        unreadByParticipantIds: [target.giver.id],
        type: "request",
      };

      const bubble: ChatBubble = {
        id: `${msgId}-b1`,
        conversationId: msgId,
        senderId: actorId,
        sender: "me",
        text,
        createdAt: nowIso,
        readByParticipantIds: [actorId],
      };

      result = { submission, message, bubble };

      return {
        ...store,
        requestedItems: [submission, ...store.requestedItems],
        messages: [message, ...store.messages],
        chatThreads: {
          ...store.chatThreads,
          [msgId]: [bubble],
        },
      };
    });

    if (!result) {
      throw new ApiError("Could not submit request.", 500, "REQUEST_FAILED");
    }
    return result;
  },

  async submitOffer(
    request: WantedRequest,
    input: CreateOfferInput,
    actor: UserProfile | null
  ): Promise<OfferSubmissionResult> {
    if (getRuntimeConfig().dataMode === "api") {
      const offer = await apiRequest<OfferSubmission>(
        `/wanted-requests/${encodeURIComponent(request.id)}/offers`,
        {
          method: "POST",
          body: input,
        }
      );
      let message: ActivityMessage | null = null;
      try {
        message = await apiRequest<ActivityMessage>("/conversations", {
          method: "POST",
          body: {
            wantedRequestId: request.id,
            initialMessage: `Offered: ${input.itemSummary.trim()} (${input.availability.trim()})`,
          },
        });
      } catch {
        // Offer succeeded even if opening conversation fails.
      }
      return { offer, message, bubble: null };
    }

    const actorId = actor?.id ?? GUEST_PARTICIPANT_ID;
    const nowIso = new Date().toISOString();

    const offer: OfferSubmission = {
      id: `offer-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      requestId: request.id,
      requestTitle: request.title,
      itemSummary: input.itemSummary.trim(),
      town: input.town,
      availability: input.availability.trim(),
      status: "PENDING",
      createdAt: nowIso,
    };

    const msgId = `msg-offer-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`;
    const text = `Offered: ${offer.itemSummary} (${offer.availability})`;

    const message: ActivityMessage = {
      id: msgId,
      listingId: null,
      wantedRequestId: request.id,
      counterpartName: request.requester.displayName,
      itemTitle: request.title,
      town: input.town,
      lastMessage: text,
      lastMessageAt: nowIso,
      participantIds: [request.requester.id, actorId],
      unreadByParticipantIds: [request.requester.id],
      type: "offer",
    };

    const bubble: ChatBubble = {
      id: `${msgId}-b1`,
      conversationId: msgId,
      senderId: actorId,
      sender: "me",
      text,
      createdAt: nowIso,
      readByParticipantIds: [actorId],
    };

    updateMockStore((store) => ({
      ...store,
      offers: [offer, ...store.offers],
      messages: [message, ...store.messages],
      chatThreads: {
        ...store.chatThreads,
        [msgId]: [bubble],
      },
    }));

    return { offer, message, bubble };
  },

  async acceptRequest(requestId: string): Promise<void> {
    if (getRuntimeConfig().dataMode === "api") {
      await apiRequest<unknown>(
        `/requests/${encodeURIComponent(requestId)}/accept`,
        { method: "POST" }
      );
    }
  },

  async declineRequest(requestId: string): Promise<void> {
    if (getRuntimeConfig().dataMode === "api") {
      await apiRequest<unknown>(
        `/requests/${encodeURIComponent(requestId)}/decline`,
        { method: "POST" }
      );
    }
  },

  async cancelReservation(reservationId: string): Promise<void> {
    if (getRuntimeConfig().dataMode === "api") {
      await apiRequest<unknown>(
        `/reservations/${encodeURIComponent(reservationId)}/cancel`,
        { method: "POST" }
      );
    }
  },

  async confirmCollection(reservationId: string): Promise<void> {
    if (getRuntimeConfig().dataMode === "api") {
      await apiRequest<unknown>(
        `/reservations/${encodeURIComponent(reservationId)}/confirm-collection`,
        { method: "POST" }
      );
    }
  },
};
