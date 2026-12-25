import {
  getBackendOrigin,
  getRuntimeConfig,
  isDemoAuthAllowed,
} from "@/config/env";
import { DEMO_USERS } from "@/data/mockData";
import { ApiError, apiRequest } from "@/lib/api/httpClient";
import type { UserProfile } from "@/types/marketplace";

const DEMO_SESSION_KEY = "nikang_demo_session_v1";

function canUseStorage(): boolean {
  try {
    return typeof window !== "undefined" && typeof window.localStorage !== "undefined";
  } catch {
    return false;
  }
}

/**
 * Auth service boundary.
 * - In "mock" mode (non-production only), supports isolated demo profile switching.
 * - In "api" mode, delegates strictly to Spring Security / self-hosted WSO2 Identity Server session endpoints.
 */
export const authService = {
  getAvailableDemoUsers(): readonly UserProfile[] {
    return isDemoAuthAllowed() ? DEMO_USERS : [];
  },

  getOidcLoginUrl(): string {
    return `${getBackendOrigin()}/oauth2/authorization/wso2is`;
  },

  getSwitchAccountUrl(): string {
    return `${getBackendOrigin()}/oauth2/authorization/wso2is?prompt=login`;
  },

  async updateProfile(patch: {
    readonly name?: string;
    readonly town?: string;
    readonly role?: string;
  }): Promise<UserProfile> {
    if (getRuntimeConfig().dataMode === "api") {
      return apiRequest<UserProfile>("/users/me", {
        method: "PATCH",
        body: patch,
      });
    }
    throw new ApiError(
      "Profile editing via API is only available in api mode.",
      400,
      "MOCK_MODE"
    );
  },

  async getCurrentSession(): Promise<UserProfile | null> {
    if (getRuntimeConfig().dataMode === "api") {
      try {
        return await apiRequest<UserProfile>("/auth/me");
      } catch (error) {
        if (error instanceof ApiError && error.status === 401) {
          return null;
        }
        throw error;
      }
    }

    if (!isDemoAuthAllowed() || !canUseStorage()) {
      return null;
    }

    try {
      const raw = window.localStorage.getItem(DEMO_SESSION_KEY);
      if (!raw) return null;
      const parsed = JSON.parse(raw) as Partial<UserProfile>;
      if (
        typeof parsed.id === "string" &&
        typeof parsed.name === "string" &&
        typeof parsed.town === "string"
      ) {
        return {
          id: parsed.id,
          name: parsed.name,
          town: parsed.town,
          role: typeof parsed.role === "string" ? parsed.role : "Community member",
          // Verification badges are always server-controlled in production.
          isVerified: false,
          isDemo: true,
        };
      }
      return null;
    } catch {
      return null;
    }
  },

  async signInDemo(user: UserProfile): Promise<UserProfile> {
    if (getRuntimeConfig().dataMode === "api") {
      throw new ApiError(
        "Demo sign-in is disabled when connected to the production API.",
        403,
        "DEMO_AUTH_DISABLED"
      );
    }

    if (!isDemoAuthAllowed()) {
      throw new ApiError(
        "Demo sign-in is disabled in production builds.",
        403,
        "DEMO_AUTH_DISABLED"
      );
    }

    const demoProfile: UserProfile = {
      ...user,
      isVerified: false,
      isDemo: true,
    };

    if (canUseStorage()) {
      try {
        window.localStorage.setItem(DEMO_SESSION_KEY, JSON.stringify(demoProfile));
      } catch {
        // Ignore storage write failure.
      }
    }

    return demoProfile;
  },

  async signOut(): Promise<void> {
    if (getRuntimeConfig().dataMode === "api") {
      await apiRequest<void>("/auth/logout", { method: "POST" });
      return;
    }

    if (canUseStorage()) {
      try {
        window.localStorage.removeItem(DEMO_SESSION_KEY);
      } catch {
        // Ignore storage removal failure.
      }
    }
  },
};
