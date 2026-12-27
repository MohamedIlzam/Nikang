import { getRuntimeConfig } from "@/config/env";
import { TOWN_DISTRICTS } from "@/data/mockData";
import { apiRequest, type PageResponse } from "@/lib/api/httpClient";
import {
  assertMockHealthy,
  loadMockStore,
  updateMockStore,
} from "@/mocks/mockStore";
import type {
  CreateWantedInput,
  UserProfile,
  WantedRequest,
} from "@/types/marketplace";

export interface WantedListParams {
  readonly q?: string;
  readonly category?: string;
  readonly town?: string;
  readonly page?: number;
  readonly size?: number;
}

export const wantedService = {
  async list(params: WantedListParams = {}): Promise<readonly WantedRequest[]> {
    if (getRuntimeConfig().dataMode === "api") {
      const search = new URLSearchParams();
      if (params.q?.trim()) search.set("q", params.q.trim());
      if (params.category && params.category !== "all") {
        search.set("category", params.category);
      }
      if (params.town && params.town !== "All") {
        search.set("town", params.town);
      }
      if (params.page !== undefined) search.set("page", String(params.page));
      search.set("size", String(params.size ?? 50));
      const qs = search.toString();
      const page = await apiRequest<PageResponse<WantedRequest>>(
        `/wanted-requests${qs ? `?${qs}` : ""}`
      );
      return page.items;
    }
    assertMockHealthy();
    return loadMockStore().wantedRequests;
  },

  async create(
    input: CreateWantedInput,
    actor: UserProfile | null
  ): Promise<WantedRequest> {
    if (getRuntimeConfig().dataMode === "api") {
      return apiRequest<WantedRequest>("/wanted-requests", {
        method: "POST",
        body: input,
      });
    }

    const nowIso = new Date().toISOString();
    const newRequest: WantedRequest = {
      id: `user-wanted-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      title: input.title.trim(),
      category: input.category,
      description: input.description.trim(),
      town: input.town,
      district: TOWN_DISTRICTS[input.town] ?? input.town,
      radiusKm: input.radiusKm,
      requester: {
        id: actor?.id ?? "guest-local",
        displayName: actor?.name ?? "You (Demo)",
        role: actor?.role ?? "Community member",
        isVerified: false,
      },
      status: "OPEN",
      neededByAt: input.neededByAt ?? null,
      neededByLabel: input.neededByLabel.trim() || "Flexible timing",
      createdAt: nowIso,
      isMine: true,
    };

    updateMockStore((store) => ({
      ...store,
      wantedRequests: [newRequest, ...store.wantedRequests],
    }));

    return newRequest;
  },
};
