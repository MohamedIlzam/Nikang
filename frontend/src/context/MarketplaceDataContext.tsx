"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { useAuth } from "@/context/AuthContext";
import { getRuntimeConfig } from "@/config/env";
import { GUEST_PARTICIPANT_ID } from "@/data/mockData";
import { bookmarkService } from "@/services/bookmarkService";
import { listingService } from "@/services/listingService";
import {
  isConversationUnreadFor,
  messagingService,
} from "@/services/messagingService";
import { requestService } from "@/services/requestService";
import { wantedService } from "@/services/wantedService";
import type {
  ActivityMessage,
  ChatBubble,
  CreateListingInput,
  CreateOfferInput,
  CreateWantedInput,
  ItemRequestSubmission,
  ListingStatus,
  MarketplaceItem,
  OfferSubmission,
  WantedRequest,
} from "@/types/marketplace";

export interface MarketplaceReservation {
  readonly id: string;
  readonly listingId: string;
  readonly requestId: string;
  readonly requesterId: string;
  readonly giverId: string;
  readonly status: string;
  readonly createdAt: string;
  readonly updatedAt: string;
}

export interface MarketplaceDataContextValue {
  readonly items: readonly MarketplaceItem[];
  readonly myItems: readonly MarketplaceItem[];
  readonly wantedRequests: readonly WantedRequest[];
  readonly savedIds: readonly string[];
  readonly requestedItems: readonly ItemRequestSubmission[];
  readonly receivedRequests: readonly ItemRequestSubmission[];
  readonly reservations: readonly MarketplaceReservation[];
  readonly offers: readonly OfferSubmission[];
  readonly messages: readonly ActivityMessage[];
  readonly chatThreads: Readonly<Record<string, readonly ChatBubble[]>>;
  readonly isLoading: boolean;
  readonly error: string | null;
  readonly unreadMessageCount: number;
  readonly reloadData: () => Promise<void>;
  readonly toggleSave: (itemId: string) => Promise<void>;
  readonly isSaved: (itemId: string) => boolean;
  readonly addItem: (input: CreateListingInput) => Promise<MarketplaceItem>;
  readonly updateListingStatus: (
    listingId: string,
    status: ListingStatus
  ) => Promise<MarketplaceItem>;
  readonly removeListing: (listingId: string) => Promise<void>;
  readonly addWantedRequest: (
    input: CreateWantedInput
  ) => Promise<WantedRequest>;
  readonly requestItem: (itemId: string, note: string) => Promise<void>;
  readonly hasRequestedItem: (itemId: string) => boolean;
  readonly withdrawRequest: (requestId: string) => Promise<void>;
  readonly acceptRequest: (requestId: string) => Promise<void>;
  readonly declineRequest: (requestId: string) => Promise<void>;
  readonly cancelReservation: (reservationId: string) => Promise<void>;
  readonly confirmCollection: (reservationId: string) => Promise<void>;
  readonly submitOffer: (
    request: WantedRequest,
    input: CreateOfferInput
  ) => Promise<void>;
  readonly markMessageRead: (messageId: string) => Promise<void>;
  readonly replyToMessage: (messageId: string, text: string) => Promise<void>;
  readonly isMessageUnread: (message: ActivityMessage) => boolean;
}

const MarketplaceDataContext =
  createContext<MarketplaceDataContextValue | null>(null);

export interface MarketplaceDataProviderProps {
  readonly children: ReactNode;
}

export function MarketplaceDataProvider({
  children,
}: MarketplaceDataProviderProps) {
  const { currentUser } = useAuth();
  const actorId = currentUser?.id ?? GUEST_PARTICIPANT_ID;

  const [items, setItems] = useState<readonly MarketplaceItem[]>([]);
  const [myItems, setMyItems] = useState<readonly MarketplaceItem[]>([]);
  const [wantedRequests, setWantedRequests] = useState<readonly WantedRequest[]>(
    []
  );
  const [savedIds, setSavedIds] = useState<readonly string[]>([]);
  const [requestedItems, setRequestedItems] = useState<
    readonly ItemRequestSubmission[]
  >([]);
  const [receivedRequests, setReceivedRequests] = useState<
    readonly ItemRequestSubmission[]
  >([]);
  const [reservations, setReservations] = useState<
    readonly MarketplaceReservation[]
  >([]);
  const [offers, setOffers] = useState<readonly OfferSubmission[]>([]);
  const [messages, setMessages] = useState<readonly ActivityMessage[]>([]);
  const [chatThreads, setChatThreads] = useState<
    Readonly<Record<string, readonly ChatBubble[]>>
  >({});
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const loadAll = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const isApiUnauthenticated =
        getRuntimeConfig().dataMode === "api" && currentUser === null;

      if (isApiUnauthenticated) {
        const [loadedItems, loadedWanted] = await Promise.all([
          listingService.list(),
          wantedService.list(),
        ]);
        setItems(loadedItems);
        setMyItems([]);
        setWantedRequests(loadedWanted);
        setSavedIds([]);
        setRequestedItems([]);
        setReceivedRequests([]);
        setReservations([]);
        setOffers([]);
        setMessages([]);
        setChatThreads({});
        return;
      }

      const [
        loadedItems,
        loadedMine,
        loadedWanted,
        loadedSaved,
        loadedRequests,
        loadedReceived,
        loadedReservations,
        loadedOffers,
        loadedConversations,
      ] = await Promise.all([
        listingService.list(),
        listingService.listMine(),
        wantedService.list(),
        bookmarkService.list(),
        requestService.listRequests(),
        requestService.listReceivedRequests(),
        requestService.listReservations(),
        requestService.listOffers(),
        messagingService.listConversations(),
      ]);

      setItems(loadedItems);
      setMyItems(loadedMine);
      setWantedRequests(loadedWanted);
      setSavedIds(loadedSaved);
      setRequestedItems(loadedRequests);
      setReceivedRequests(loadedReceived);
      setReservations(loadedReservations);
      setOffers(loadedOffers);
      setMessages(loadedConversations.messages);
      setChatThreads(loadedConversations.chatThreads);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to load marketplace data. Please try again."
      );
    } finally {
      setIsLoading(false);
    }
  }, [currentUser]);

  useEffect(() => {
    void loadAll();
  }, [loadAll]);

  useEffect(() => {
    if (getRuntimeConfig().dataMode !== "api" || !currentUser) {
      return;
    }
    return messagingService.subscribeToEvents(() => {
      void messagingService
        .listConversations()
        .then((inbox) => {
          setMessages(inbox.messages);
          setChatThreads(inbox.chatThreads);
        })
        .catch(() => {
          // Keep current state until next event or manual reload.
        });
    });
  }, [currentUser]);

  const toggleSave = useCallback(async (itemId: string) => {
    setError(null);
    try {
      const nextSaved = await bookmarkService.toggle(itemId);
      setSavedIds(nextSaved);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Could not update saved items."
      );
      throw err;
    }
  }, []);

  const isSaved = useCallback(
    (itemId: string) => savedIds.includes(itemId),
    [savedIds]
  );

  const addItem = useCallback(
    async (input: CreateListingInput): Promise<MarketplaceItem> => {
      setError(null);
      const created = await listingService.create(input, currentUser);
      setItems((prev) => [created, ...prev]);
      setMyItems((prev) => [created, ...prev]);
      return created;
    },
    [currentUser]
  );

  const updateListingStatus = useCallback(
    async (
      listingId: string,
      status: ListingStatus
    ): Promise<MarketplaceItem> => {
      setError(null);
      const updated = await listingService.updateStatus(listingId, status);
      setItems((prev) =>
        prev.map((item) => (item.id === listingId ? updated : item))
      );
      setMyItems((prev) =>
        prev.map((item) => (item.id === listingId ? updated : item))
      );
      return updated;
    },
    []
  );

  const removeListing = useCallback(
    async (listingId: string) => {
      setError(null);
      await listingService.remove(listingId);
      setItems((prev) => prev.filter((item) => item.id !== listingId));
      setMyItems((prev) => prev.filter((item) => item.id !== listingId));
    },
    []
  );

  const addWantedRequest = useCallback(
    async (input: CreateWantedInput): Promise<WantedRequest> => {
      setError(null);
      const created = await wantedService.create(input, currentUser);
      setWantedRequests((prev) => [created, ...prev]);
      return created;
    },
    [currentUser]
  );

  const requestItem = useCallback(
    async (itemId: string, note: string) => {
      setError(null);
      const result = await requestService.submitItemRequest(
        itemId,
        note,
        currentUser
      );
      setRequestedItems((prev) => {
        if (prev.some((entry) => entry.id === result.submission.id)) {
          return prev;
        }
        return [result.submission, ...prev];
      });
      if (result.message && result.bubble) {
        const msg = result.message;
        const bubble = result.bubble;
        setMessages((prev) => [msg, ...prev]);
        setChatThreads((prev) => ({
          ...prev,
          [msg.id]: [bubble],
        }));
      } else if (getRuntimeConfig().dataMode === "api") {
        void messagingService.listConversations().then((inbox) => {
          setMessages(inbox.messages);
          setChatThreads(inbox.chatThreads);
        }).catch(() => undefined);
      }
    },
    [currentUser]
  );

  const withdrawRequest = useCallback(
    async (requestId: string) => {
      await requestService.withdrawRequest(requestId);
      await loadAll();
    },
    [loadAll]
  );

  const acceptRequest = useCallback(
    async (requestId: string) => {
      await requestService.acceptRequest(requestId);
      await loadAll();
    },
    [loadAll]
  );

  const declineRequest = useCallback(
    async (requestId: string) => {
      await requestService.declineRequest(requestId);
      await loadAll();
    },
    [loadAll]
  );

  const cancelReservation = useCallback(
    async (reservationId: string) => {
      await requestService.cancelReservation(reservationId);
      await loadAll();
    },
    [loadAll]
  );

  const confirmCollection = useCallback(
    async (reservationId: string) => {
      await requestService.confirmCollection(reservationId);
      await loadAll();
    },
    [loadAll]
  );

  const hasRequestedItem = useCallback(
    (itemId: string) =>
      requestedItems.some(
        (entry) =>
          entry.itemId === itemId &&
          (entry.status === "PENDING" || entry.status === "ACCEPTED")
      ),
    [requestedItems]
  );

  const submitOffer = useCallback(
    async (request: WantedRequest, input: CreateOfferInput) => {
      setError(null);
      const result = await requestService.submitOffer(
        request,
        input,
        currentUser
      );
      setOffers((prev) => [result.offer, ...prev]);
      if (result.message && result.bubble) {
        const msg = result.message;
        const bubble = result.bubble;
        setMessages((prev) => [msg, ...prev]);
        setChatThreads((prev) => ({
          ...prev,
          [msg.id]: [bubble],
        }));
      } else if (getRuntimeConfig().dataMode === "api") {
        void messagingService.listConversations().then((inbox) => {
          setMessages(inbox.messages);
          setChatThreads(inbox.chatThreads);
        }).catch(() => undefined);
      }
    },
    [currentUser]
  );

  const markMessageRead = useCallback(
    async (messageId: string) => {
      try {
        await messagingService.markRead(messageId, currentUser);
        setMessages((prev) =>
          prev.map((msg) =>
            msg.id === messageId && msg.unreadByParticipantIds.includes(actorId)
              ? {
                  ...msg,
                  unreadByParticipantIds: msg.unreadByParticipantIds.filter(
                    (id) => id !== actorId
                  ),
                }
              : msg
          )
        );
        setChatThreads((prev) => ({
          ...prev,
          [messageId]: (prev[messageId] ?? []).map((bubble) =>
            bubble.readByParticipantIds.includes(actorId)
              ? bubble
              : {
                  ...bubble,
                  readByParticipantIds: [
                    ...bubble.readByParticipantIds,
                    actorId,
                  ],
                }
          ),
        }));
      } catch (err) {
        setError(
          err instanceof Error ? err.message : "Could not mark message as read."
        );
      }
    },
    [currentUser, actorId]
  );

  const replyToMessage = useCallback(
    async (messageId: string, text: string) => {
      const trimmed = text.trim();
      if (!trimmed) return;
      const bubble = await messagingService.sendReply(
        messageId,
        trimmed,
        currentUser
      );
      setChatThreads((prev) => ({
        ...prev,
        [messageId]: [...(prev[messageId] ?? []), bubble],
      }));
      setMessages((prev) =>
        prev.map((msg) => {
          if (msg.id !== messageId) return msg;
          return {
            ...msg,
            lastMessage: trimmed,
            lastMessageAt: bubble.createdAt,
            unreadByParticipantIds: msg.participantIds.filter(
              (id) => id !== actorId
            ),
          };
        })
      );
    },
    [currentUser, actorId]
  );

  const isMessageUnread = useCallback(
    (message: ActivityMessage) => isConversationUnreadFor(message, actorId),
    [actorId]
  );

  const unreadMessageCount = useMemo(
    () => messages.filter((msg) => isConversationUnreadFor(msg, actorId)).length,
    [messages, actorId]
  );

  const value = useMemo<MarketplaceDataContextValue>(
    () => ({
      items,
      myItems,
      wantedRequests,
      savedIds,
      requestedItems,
      receivedRequests,
      reservations,
      offers,
      messages,
      chatThreads,
      isLoading,
      error,
      unreadMessageCount,
      reloadData: loadAll,
      toggleSave,
      isSaved,
      addItem,
      updateListingStatus,
      removeListing,
      addWantedRequest,
      requestItem,
      hasRequestedItem,
      withdrawRequest,
      acceptRequest,
      declineRequest,
      cancelReservation,
      confirmCollection,
      submitOffer,
      markMessageRead,
      replyToMessage,
      isMessageUnread,
    }),
    [
      items,
      myItems,
      wantedRequests,
      savedIds,
      requestedItems,
      receivedRequests,
      reservations,
      offers,
      messages,
      chatThreads,
      isLoading,
      error,
      unreadMessageCount,
      loadAll,
      toggleSave,
      isSaved,
      addItem,
      updateListingStatus,
      removeListing,
      addWantedRequest,
      requestItem,
      hasRequestedItem,
      withdrawRequest,
      acceptRequest,
      declineRequest,
      cancelReservation,
      confirmCollection,
      submitOffer,
      markMessageRead,
      replyToMessage,
      isMessageUnread,
    ]
  );

  return (
    <MarketplaceDataContext.Provider value={value}>
      {children}
    </MarketplaceDataContext.Provider>
  );
}

export function useMarketplaceData(): MarketplaceDataContextValue {
  const ctx = useContext(MarketplaceDataContext);
  if (!ctx) {
    throw new Error(
      "useMarketplaceData must be used within MarketplaceDataProvider"
    );
  }
  return ctx;
}
