import { getRuntimeConfig } from "@/config/env";
import { TOWN_DISTRICTS } from "@/data/mockData";
import { ApiError, apiRequest, type PageResponse } from "@/lib/api/httpClient";
import {
  CONDITION_LABELS,
  transitionListingStatus,
} from "@/lib/domain/listingTransitions";
import {
  assertMockHealthy,
  loadMockStore,
  updateMockStore,
} from "@/mocks/mockStore";
import type {
  CreateListingInput,
  ListingStatus,
  MarketplaceItem,
  UserProfile,
} from "@/types/marketplace";

function normalizeApiListing(raw: MarketplaceItem): MarketplaceItem {
  return {
    ...raw,
    location: {
      ...raw.location,
      distanceKm: raw.location?.distanceKm ?? null,
    },
    privateHandover: raw.privateHandover ?? {
      pickupNotes: "",
      handoverSpot: "",
    },
  };
}

export interface ListingSearchParams {
  readonly q?: string;
  readonly category?: string;
  readonly condition?: string;
  readonly town?: string;
  readonly radiusKm?: number | null;
  readonly urgentOnly?: boolean;
  readonly sort?: string;
  readonly page?: number;
  readonly size?: number;
}

export const listingService = {
  async list(): Promise<readonly MarketplaceItem[]> {
    if (getRuntimeConfig().dataMode === "api") {
      const page = await apiRequest<PageResponse<MarketplaceItem>>("/listings");
      return page.items.map(normalizeApiListing);
    }
    assertMockHealthy();
    return loadMockStore().items;
  },

  async search(
    params: ListingSearchParams
  ): Promise<PageResponse<MarketplaceItem>> {
    if (getRuntimeConfig().dataMode !== "api") {
      throw new ApiError(
        "Server-side search is only used in api mode.",
        400,
        "MOCK_MODE"
      );
    }
    const qs = new URLSearchParams();
    if (params.q && params.q.trim()) qs.set("q", params.q.trim());
    if (params.category && params.category !== "all") {
      qs.set("category", params.category);
    }
    if (params.condition) qs.set("condition", params.condition);
    if (params.town && params.town !== "All") qs.set("town", params.town);
    if (params.radiusKm != null && params.radiusKm > 0) {
      qs.set("radiusKm", String(params.radiusKm));
    }
    if (params.urgentOnly) qs.set("urgentOnly", "true");
    if (params.sort) qs.set("sort", params.sort);
    qs.set("page", String(params.page ?? 0));
    qs.set("size", String(params.size ?? 20));

    const page = await apiRequest<PageResponse<MarketplaceItem>>(
      `/listings?${qs.toString()}`
    );
    return {
      ...page,
      items: page.items.map(normalizeApiListing),
    };
  },

  async getById(id: string): Promise<MarketplaceItem | null> {
    if (getRuntimeConfig().dataMode === "api") {
      try {
        const item = await apiRequest<MarketplaceItem>(
          `/listings/${encodeURIComponent(id)}`
        );
        return normalizeApiListing(item);
      } catch (error) {
        if (error instanceof ApiError && error.status === 404) {
          return null;
        }
        throw error;
      }
    }
    assertMockHealthy();
    return loadMockStore().items.find((item) => item.id === id) ?? null;
  },

  async listMine(): Promise<readonly MarketplaceItem[]> {
    if (getRuntimeConfig().dataMode === "api") {
      const items = await apiRequest<readonly MarketplaceItem[]>("/listings/mine");
      return items.map(normalizeApiListing);
    }
    assertMockHealthy();
    return loadMockStore().items.filter((item) => item.isMine);
  },

  async create(
    input: CreateListingInput,
    actor: UserProfile | null
  ): Promise<MarketplaceItem> {
    if (getRuntimeConfig().dataMode === "api") {
      const apiImages = input.images
        .filter(
          (img): img is Required<Pick<typeof img, "objectKey" | "contentType" | "sizeBytes">> & typeof img =>
            Boolean(img.objectKey && img.contentType && img.sizeBytes)
        )
        .map((img) => ({
          objectKey: img.objectKey,
          alt: img.alt?.trim() || input.title.trim(),
          contentType: img.contentType,
          sizeBytes: img.sizeBytes,
        }));

      const created = await apiRequest<MarketplaceItem>("/listings", {
        method: "POST",
        body: {
          title: input.title.trim(),
          description: input.description.trim(),
          category: input.category,
          condition: input.condition,
          town: input.town,
          isUrgent: input.isUrgent,
          deadlineAt: input.isUrgent ? input.deadlineAt : null,
          handoverSpot: input.handoverSpot.trim(),
          pickupNotes: input.pickupNotes.trim(),
          images: apiImages,
        },
      });
      return normalizeApiListing(created);
    }

    const nowIso = new Date().toISOString();
    const id = `user-item-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    const conditionText = CONDITION_LABELS[input.condition];

    const newItem: MarketplaceItem = {
      id,
      title: input.title.trim(),
      summary: `${conditionText} · Posted just now`,
      description: input.description.trim(),
      category: input.category,
      condition: input.condition,
      status: "AVAILABLE",
      isUrgent: input.isUrgent,
      deadlineAt: input.isUrgent ? input.deadlineAt : null,
      images: input.images.map((img, idx) => ({
        id: `${id}-img-${idx}`,
        url: img.url,
        alt: img.alt?.trim() || input.title.trim(),
        sortOrder: idx,
      })),
      location: {
        town: input.town,
        district: TOWN_DISTRICTS[input.town] ?? input.town,
        distanceKm: null,
      },
      privateHandover: {
        pickupNotes:
          input.pickupNotes.trim() ||
          "Message to confirm a convenient daytime pickup window.",
        handoverSpot:
          input.handoverSpot.trim() || `${input.town} public landmark`,
      },
      giver: {
        id: actor?.id ?? "guest-local",
        displayName: actor?.name ?? "You (Demo)",
        role: actor?.role ?? "Community member",
        isVerified: false,
      },
      createdAt: nowIso,
      updatedAt: nowIso,
      isMine: true,
    };

    updateMockStore((store) => ({
      ...store,
      items: [newItem, ...store.items],
    }));

    return newItem;
  },

  async updateStatus(
    listingId: string,
    nextStatus: ListingStatus
  ): Promise<MarketplaceItem> {
    if (getRuntimeConfig().dataMode === "api") {
      return apiRequest<MarketplaceItem>(
        `/listings/${encodeURIComponent(listingId)}/status`,
        {
          method: "PATCH",
          body: { status: nextStatus },
        }
      );
    }

    let updated: MarketplaceItem | null = null;
    updateMockStore((store) => {
      const nextItems = store.items.map((item) => {
        if (item.id !== listingId) return item;
        const validatedStatus = transitionListingStatus(item.status, nextStatus);
        updated = {
          ...item,
          status: validatedStatus,
          updatedAt: new Date().toISOString(),
        };
        return updated;
      });
      return { ...store, items: nextItems };
    });

    if (!updated) {
      throw new ApiError("Listing not found.", 404, "NOT_FOUND");
    }
    return updated;
  },

  async update(
    listingId: string,
    patch: {
      readonly title?: string;
      readonly description?: string;
      readonly handoverSpot?: string;
      readonly pickupNotes?: string;
    }
  ): Promise<MarketplaceItem> {
    if (getRuntimeConfig().dataMode === "api") {
      const updated = await apiRequest<MarketplaceItem>(
        `/listings/${encodeURIComponent(listingId)}`,
        {
          method: "PATCH",
          body: patch,
        }
      );
      return normalizeApiListing(updated);
    }
    throw new ApiError("Listing edit via API requires api mode.", 400, "MOCK_MODE");
  },

  async remove(listingId: string): Promise<void> {
    if (getRuntimeConfig().dataMode === "api") {
      await apiRequest<void>(`/listings/${encodeURIComponent(listingId)}`, {
        method: "DELETE",
      });
      return;
    }
    await this.updateStatus(listingId, "REMOVED");
  },
};
