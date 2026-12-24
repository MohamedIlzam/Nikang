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

export const wantedService = {
  async list(): Promise<readonly WantedRequest[]> {
    if (getRuntimeConfig().dataMode === "api") {
      const page = await apiRequest<PageResponse<WantedRequest>>("/wanted-requests");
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
