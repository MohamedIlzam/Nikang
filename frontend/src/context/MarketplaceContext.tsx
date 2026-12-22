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
import {
  COPY,
  INITIAL_ITEMS,
  INITIAL_MESSAGES,
  INITIAL_SAVED_IDS,
  INITIAL_WANTED_REQUESTS,
} from "@/data/mockData";
import type {
  ActivityMessage,
  CategoryId,
  DemoUser,
  ItemCondition,
  ItemRequestSubmission,
  LanguageCode,
  MarketplaceItem,
  OfferSubmission,
  RadiusOption,
  TranslatedCopy,
  WantedRequest,
} from "@/types/marketplace";

export interface NewItemInput {
  readonly title: string;
  readonly description: string;
  readonly category: Exclude<CategoryId, "all">;
  readonly condition: ItemCondition;
  readonly town: string;
  readonly isUrgent: boolean;
  readonly deadlineLabel?: string;
  readonly pickupNotes: string;
  readonly handoverSpot: string;
  readonly imageUrl: string;
}

export interface NewWantedInput {
  readonly title: string;
  readonly category: Exclude<CategoryId, "all">;
  readonly categoryLabel: string;
  readonly description: string;
  readonly town: string;
  readonly radiusKm: number;
  readonly neededBy: string;
}

export interface NewOfferInput {
  readonly itemSummary: string;
  readonly town: string;
  readonly availability: string;
}

interface MarketplaceContextValue {
  readonly items: readonly MarketplaceItem[];
  readonly wantedRequests: readonly WantedRequest[];
  readonly savedIds: readonly string[];
  readonly language: LanguageCode;
  readonly copy: TranslatedCopy;
  readonly theme: "light" | "dark";
  readonly selectedCity: string;
  readonly selectedRadius: RadiusOption;
  readonly requestedItems: readonly ItemRequestSubmission[];
  readonly offers: readonly OfferSubmission[];
  readonly messages: readonly ActivityMessage[];
  readonly currentUser: DemoUser | null;
  readonly signInOpen: boolean;
  readonly activeOfferRequest: WantedRequest | null;
  readonly toggleSave: (itemId: string) => void;
  readonly isSaved: (itemId: string) => boolean;
  readonly setLanguage: (lang: LanguageCode) => void;
  readonly toggleTheme: () => void;
  readonly setSelectedCity: (city: string) => void;
  readonly setSelectedRadius: (radius: RadiusOption) => void;
  readonly addItem: (input: NewItemInput) => MarketplaceItem;
  readonly addWantedRequest: (input: NewWantedInput) => WantedRequest;
  readonly requestItem: (itemId: string, note: string) => void;
  readonly hasRequestedItem: (itemId: string) => boolean;
  readonly submitOffer: (request: WantedRequest, input: NewOfferInput) => void;
  readonly signInDemo: (user: DemoUser) => void;
  readonly signOutDemo: () => void;
  readonly openSignIn: () => void;
  readonly closeSignIn: () => void;
  readonly openOfferModal: (request: WantedRequest) => void;
  readonly closeOfferModal: () => void;
}

const MarketplaceContext = createContext<MarketplaceContextValue | null>(null);

export interface MarketplaceProviderProps {
  readonly children: ReactNode;
}

export function MarketplaceProvider({ children }: MarketplaceProviderProps) {
  const [items, setItems] = useState<readonly MarketplaceItem[]>(INITIAL_ITEMS);
  const [wantedRequests, setWantedRequests] = useState<readonly WantedRequest[]>(
    INITIAL_WANTED_REQUESTS
  );
  const [savedIds, setSavedIds] = useState<readonly string[]>(INITIAL_SAVED_IDS);
  const [language, setLanguage] = useState<LanguageCode>("en");
  const [theme, setTheme] = useState<"light" | "dark">("light");
  const [selectedCity, setSelectedCity] = useState<string>("Kandy");
  const [selectedRadius, setSelectedRadius] = useState<RadiusOption>("15");
  const [requestedItems, setRequestedItems] = useState<
    readonly ItemRequestSubmission[]
  >([]);
  const [offers, setOffers] = useState<readonly OfferSubmission[]>([]);
  const [messages, setMessages] =
    useState<readonly ActivityMessage[]>(INITIAL_MESSAGES);
  const [currentUser, setCurrentUser] = useState<DemoUser | null>(null);
  const [signInOpen, setSignInOpen] = useState<boolean>(false);
  const [activeOfferRequest, setActiveOfferRequest] =
    useState<WantedRequest | null>(null);

  useEffect(() => {
    const root = document.documentElement;
    if (theme === "dark") {
      root.classList.add("dark");
    } else {
      root.classList.remove("dark");
    }
  }, [theme]);

  const toggleTheme = useCallback(() => {
    setTheme((prev) => (prev === "light" ? "dark" : "light"));
  }, []);

  const toggleSave = useCallback((itemId: string) => {
    setSavedIds((prev) =>
      prev.includes(itemId)
        ? prev.filter((id) => id !== itemId)
        : [...prev, itemId]
    );
  }, []);

  const isSaved = useCallback(
    (itemId: string) => savedIds.includes(itemId),
    [savedIds]
  );

  const addItem = useCallback(
    (input: NewItemInput): MarketplaceItem => {
      const status =
        input.isUrgent
          ? "urgent"
          : input.condition === "Repairable"
            ? "repairable"
            : "available";
      const badgeLabel = input.isUrgent
        ? input.deadlineLabel?.trim() || "Collect Soon"
        : input.condition === "Repairable"
          ? "Repairable"
          : "Free · Available";

      const newItem: MarketplaceItem = {
        id: `user-item-${Date.now()}`,
        title: input.title.trim(),
        summary: `${input.condition} · Posted just now`,
        description: input.description.trim(),
        category: input.category,
        condition: input.condition,
        status,
        badgeLabel,
        imageUrl: input.imageUrl,
        town: input.town,
        district: input.town,
        distanceKm: 0.5,
        postedLabel: "Posted just now",
        postedMinutesAgo: 0,
        isUrgent: input.isUrgent,
        deadlineLabel: input.isUrgent
          ? input.deadlineLabel?.trim() || "Collect Soon"
          : undefined,
        deadlineHours: input.isUrgent ? 24 : undefined,
        giverName: currentUser?.name ?? "You (Demo)",
        giverRole: currentUser?.role ?? "Community member",
        pickupNotes:
          input.pickupNotes.trim() ||
          "Message to confirm a convenient daytime pickup window.",
        handoverSpot:
          input.handoverSpot.trim() || `${input.town} public landmark`,
        isMine: true,
      };

      setItems((prev) => [newItem, ...prev]);
      return newItem;
    },
    [currentUser]
  );

  const addWantedRequest = useCallback(
    (input: NewWantedInput): WantedRequest => {
      const newRequest: WantedRequest = {
        id: `user-wanted-${Date.now()}`,
        title: input.title.trim(),
        category: input.category,
        categoryLabel: input.categoryLabel,
        description: input.description.trim(),
        town: input.town,
        radiusKm: input.radiusKm,
        requesterName: currentUser?.name ?? "You (Demo)",
        neededBy: input.neededBy.trim() || "Flexible timing",
        postedLabel: "Posted just now",
        isMine: true,
      };

      setWantedRequests((prev) => [newRequest, ...prev]);
      return newRequest;
    },
    [currentUser]
  );

  const requestItem = useCallback(
    (itemId: string, note: string) => {
      const target = items.find((item) => item.id === itemId);
      setRequestedItems((prev) => {
        if (prev.some((entry) => entry.itemId === itemId)) return prev;
        return [
          { itemId, note: note.trim(), createdAtLabel: "Just now" },
          ...prev,
        ];
      });
      if (target) {
        setMessages((prev) => [
          {
            id: `msg-req-${Date.now()}`,
            counterpartName: target.giverName,
            itemTitle: target.title,
            town: target.town,
            lastMessage:
              note.trim() ||
              "Hi! I would love to collect this free item if it is still available.",
            timeLabel: "Just now",
            unread: false,
            type: "request",
          },
          ...prev,
        ]);
      }
    },
    [items]
  );

  const hasRequestedItem = useCallback(
    (itemId: string) => requestedItems.some((entry) => entry.itemId === itemId),
    [requestedItems]
  );

  const submitOffer = useCallback(
    (request: WantedRequest, input: NewOfferInput) => {
      const newOffer: OfferSubmission = {
        id: `offer-${Date.now()}`,
        requestId: request.id,
        requestTitle: request.title,
        itemSummary: input.itemSummary.trim(),
        town: input.town,
        availability: input.availability.trim(),
        createdAtLabel: "Just now",
      };
      setOffers((prev) => [newOffer, ...prev]);
      setMessages((prev) => [
        {
          id: `msg-offer-${Date.now()}`,
          counterpartName: request.requesterName,
          itemTitle: request.title,
          town: input.town,
          lastMessage: `Offered: ${input.itemSummary.trim()} (${input.availability.trim()})`,
          timeLabel: "Just now",
          unread: false,
          type: "offer",
        },
        ...prev,
      ]);
    },
    []
  );

  const signInDemo = useCallback((user: DemoUser) => {
    setCurrentUser(user);
    setSelectedCity(user.town);
    setSignInOpen(false);
  }, []);

  const signOutDemo = useCallback(() => {
    setCurrentUser(null);
  }, []);

  const openSignIn = useCallback(() => setSignInOpen(true), []);
  const closeSignIn = useCallback(() => setSignInOpen(false), []);

  const openOfferModal = useCallback((request: WantedRequest) => {
    setActiveOfferRequest(request);
  }, []);

  const closeOfferModal = useCallback(() => {
    setActiveOfferRequest(null);
  }, []);

  const value = useMemo<MarketplaceContextValue>(
    () => ({
      items,
      wantedRequests,
      savedIds,
      language,
      copy: COPY[language],
      theme,
      selectedCity,
      selectedRadius,
      requestedItems,
      offers,
      messages,
      currentUser,
      signInOpen,
      activeOfferRequest,
      toggleSave,
      isSaved,
      setLanguage,
      toggleTheme,
      setSelectedCity,
      setSelectedRadius,
      addItem,
      addWantedRequest,
      requestItem,
      hasRequestedItem,
      submitOffer,
      signInDemo,
      signOutDemo,
      openSignIn,
      closeSignIn,
      openOfferModal,
      closeOfferModal,
    }),
    [
      items,
      wantedRequests,
      savedIds,
      language,
      theme,
      selectedCity,
      selectedRadius,
      requestedItems,
      offers,
      messages,
      currentUser,
      signInOpen,
      activeOfferRequest,
      toggleSave,
      isSaved,
      toggleTheme,
      addItem,
      addWantedRequest,
      requestItem,
      hasRequestedItem,
      submitOffer,
      signInDemo,
      signOutDemo,
      openSignIn,
      closeSignIn,
      openOfferModal,
      closeOfferModal,
    ]
  );

  return (
    <MarketplaceContext.Provider value={value}>
      {children}
    </MarketplaceContext.Provider>
  );
}

export function useMarketplace(): MarketplaceContextValue {
  const ctx = useContext(MarketplaceContext);
  if (!ctx) {
    throw new Error("useMarketplace must be used within MarketplaceProvider");
  }
  return ctx;
}
