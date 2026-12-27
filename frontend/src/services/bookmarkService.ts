import { getRuntimeConfig } from "@/config/env";
import { apiRequest } from "@/lib/api/httpClient";
import {
  assertMockHealthy,
  loadMockStore,
  updateMockStore,
} from "@/mocks/mockStore";

export const bookmarkService = {
  async list(): Promise<readonly string[]> {
    if (getRuntimeConfig().dataMode === "api") {
      return apiRequest<readonly string[]>("/bookmarks");
    }
    assertMockHealthy();
    return loadMockStore().savedIds;
  },

  async toggle(itemId: string): Promise<readonly string[]> {
    if (getRuntimeConfig().dataMode === "api") {
      return apiRequest<readonly string[]>(
        `/bookmarks/${encodeURIComponent(itemId)}/toggle`,
        { method: "POST" }
      );
    }

    let nextSaved: readonly string[] = [];
    updateMockStore((store) => {
      nextSaved = store.savedIds.includes(itemId)
        ? store.savedIds.filter((id) => id !== itemId)
        : [...store.savedIds, itemId];
      return {
        ...store,
        savedIds: nextSaved,
      };
    });
    return nextSaved;
  },
};
