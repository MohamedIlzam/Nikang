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
import { getRuntimeConfig, isDemoAuthAllowed } from "@/config/env";
import { authService } from "@/services/authService";
import type { UserProfile } from "@/types/marketplace";

export interface AuthContextValue {
  readonly currentUser: UserProfile | null;
  readonly demoUsers: readonly UserProfile[];
  readonly isDemoAuthEnabled: boolean;
  readonly isApiMode: boolean;
  readonly oidcLoginUrl: string;
  readonly switchAccountUrl: string;
  readonly signInOpen: boolean;
  readonly authError: string | null;
  readonly openSignIn: () => void;
  readonly closeSignIn: () => void;
  readonly clearAuthError: () => void;
  readonly signInDemo: (user: UserProfile) => Promise<void>;
  readonly signOutDemo: () => Promise<void>;
  readonly switchAccount: () => Promise<void>;
  readonly updateProfile: (patch: {
    readonly name?: string;
    readonly town?: string;
    readonly role?: string;
  }) => Promise<UserProfile>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export interface AuthProviderProps {
  readonly children: ReactNode;
  readonly onSignedIn?: (user: UserProfile) => void;
}

export function AuthProvider({ children, onSignedIn }: AuthProviderProps) {
  const [currentUser, setCurrentUser] = useState<UserProfile | null>(null);
  const [signInOpen, setSignInOpen] = useState<boolean>(false);
  const [authError, setAuthError] = useState<string | null>(null);

  const isApiMode = getRuntimeConfig().dataMode === "api";
  const isDemoAuthEnabled = isDemoAuthAllowed();
  const oidcLoginUrl = useMemo(() => authService.getOidcLoginUrl(), []);
  const switchAccountUrl = useMemo(() => authService.getSwitchAccountUrl(), []);
  const demoUsers = useMemo(() => authService.getAvailableDemoUsers(), []);

  useEffect(() => {
    let active = true;
    authService
      .getCurrentSession()
      .then((session) => {
        if (active && session) {
          setCurrentUser(session);
        }
      })
      .catch(() => {
        // Silently keep signed-out state if initial session check fails.
      });
    return () => {
      active = false;
    };
  }, []);

  const openSignIn = useCallback(() => {
    setAuthError(null);
    setSignInOpen(true);
  }, []);

  const closeSignIn = useCallback(() => {
    setAuthError(null);
    setSignInOpen(false);
  }, []);

  const clearAuthError = useCallback(() => {
    setAuthError(null);
  }, []);

  const signInDemo = useCallback(
    async (user: UserProfile) => {
      setAuthError(null);
      try {
        const session = await authService.signInDemo(user);
        setCurrentUser(session);
        onSignedIn?.(session);
        setSignInOpen(false);
      } catch (error) {
        const message =
          error instanceof Error ? error.message : "Unable to sign in.";
        setAuthError(message);
        throw error;
      }
    },
    [onSignedIn]
  );

  const signOutDemo = useCallback(async () => {
    setAuthError(null);
    try {
      await authService.signOut();
      setCurrentUser(null);
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Unable to sign out.";
      setAuthError(message);
      throw error;
    }
  }, []);

  const switchAccount = useCallback(async () => {
    setAuthError(null);
    await authService.signOut();
    setCurrentUser(null);
    if (typeof window !== "undefined") {
      window.location.assign(switchAccountUrl);
    }
  }, [switchAccountUrl]);

  const updateProfile = useCallback(
    async (patch: {
      readonly name?: string;
      readonly town?: string;
      readonly role?: string;
    }) => {
      setAuthError(null);
      const updated = await authService.updateProfile(patch);
      setCurrentUser(updated);
      return updated;
    },
    []
  );

  const value = useMemo<AuthContextValue>(
    () => ({
      currentUser,
      demoUsers,
      isDemoAuthEnabled,
      isApiMode,
      oidcLoginUrl,
      switchAccountUrl,
      signInOpen,
      authError,
      openSignIn,
      closeSignIn,
      clearAuthError,
      signInDemo,
      signOutDemo,
      switchAccount,
      updateProfile,
    }),
    [
      currentUser,
      demoUsers,
      isDemoAuthEnabled,
      isApiMode,
      oidcLoginUrl,
      switchAccountUrl,
      signInOpen,
      authError,
      openSignIn,
      closeSignIn,
      clearAuthError,
      signInDemo,
      signOutDemo,
      switchAccount,
      updateProfile,
    ]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth must be used within AuthProvider");
  }
  return ctx;
}
