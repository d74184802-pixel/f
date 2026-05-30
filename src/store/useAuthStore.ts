"use client";

import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import Cookies from "js-cookie";
import { getSafeApiErrorMessage, isUnauthorizedError } from "@/src/lib/security/safeError";
import { getMeApi, logoutApi, verifyAdminPasscodeApi } from "@/src/api/auth.api";
import {
  sendLoginOtpApi,
  sendRegistrationOtpApi,
  verifyLoginOtpApi,
  verifyRegistrationOtpApi,
} from "@/src/api/otp.api";
import { clearAuthToken, getAuthToken, setAuthToken } from "@/src/lib/auth/session";
import { registerUnauthorizedHandler } from "@/src/lib/auth/unauthorized";
import { routes } from "@/src/config/routes";
import { applySocketAuth, connectSocket, disconnectSocket } from "@/src/services/socket";
import { useAddMoneyStore } from "@/src/store/useAddMoneyStore";
import { useAgentStore } from "@/src/store/useAgentStore";
import { useNotificationStore } from "@/src/store/useNotificationStore";
import { useTransferStore } from "@/src/store/useTransferStore";
import { useWalletStore } from "@/src/store/useWalletStore";
import type { LoginPayload, SignupPayload, User, UserRole } from "@/src/types/auth.types";

interface PersistedUser {
  id: string;
  name: string;
  role: UserRole;
  balance: number;
}

interface AuthState {
  user: User | null;
  token: string | null;
  role: UserRole | null;
  isAdminVerified: boolean;
  requiresAdmin2FA: boolean;
  isAuthenticated: boolean;
  isLoading: boolean;
  hasHydrated: boolean;
  error: string | null;
  login: (payload: LoginPayload) => Promise<void>;
  verifyLoginOtp: (phone: string, otp: string) => Promise<void>;
  sendRegistrationOtp: (phone: string) => Promise<void>;
  verifyAdmin2FA: (code: string) => Promise<void>;
  signup: (payload: SignupPayload & { otp: string }) => Promise<void>;
  logout: () => Promise<void>;
  forceLogout: () => Promise<void>;
  refreshUser: () => Promise<void>;
  setHasHydrated: (hasHydrated: boolean) => void;
  applyBalanceFromBackend: (balance: number) => void;
  updateUser: (user: Partial<User>) => void;
}

const COOKIE_TOKEN = "bigwin_token";
const COOKIE_ROLE = "bigwin_role";
const COOKIE_ADMIN_VERIFIED = "bigwin_admin_verified";

function applySessionCookies(token: string, role: UserRole, isAdminVerified: boolean): void {
  Cookies.set(COOKIE_TOKEN, token, { sameSite: "strict", secure: process.env.NODE_ENV === "production" });
  Cookies.set(COOKIE_ROLE, role, { sameSite: "strict", secure: process.env.NODE_ENV === "production" });
  if (isAdminVerified) {
    Cookies.set(COOKIE_ADMIN_VERIFIED, "true", { sameSite: "strict", secure: process.env.NODE_ENV === "production" });
  } else {
    Cookies.remove(COOKIE_ADMIN_VERIFIED);
  }
}

function clearSessionCookies(): void {
  Cookies.remove(COOKIE_TOKEN);
  Cookies.remove(COOKIE_ROLE);
  Cookies.remove(COOKIE_ADMIN_VERIFIED);
}

function clearClientSession(): void {
  clearAuthToken();
  clearSessionCookies();
  useAddMoneyStore.getState().reset();
  useAgentStore.getState().reset();
  useNotificationStore.getState().reset();
  useTransferStore.getState().reset();
  disconnectSocket();
}

function toPersistedUser(user: User): PersistedUser {
  return {
    id: user.id,
    name: user.name,
    role: user.role,
    balance: user.balance,
  };
}

function fromPersistedUser(partial: PersistedUser): User {
  return {
    id: partial.id,
    name: partial.name,
    role: partial.role,
    balance: partial.balance,
    email: "",
    phone: "",
    kycStatus: "verified",
  };
}

function resolveAdminAuthFlags(
  user: User,
  session?: { requiresAdminPasscode?: boolean; adminVerified?: boolean },
  options?: { requiresAdmin2FA?: boolean; isAdminVerified?: boolean },
): { requiresAdmin2FA: boolean; isAdminVerified: boolean } {
  if (user.role !== "admin") {
    return { requiresAdmin2FA: false, isAdminVerified: false };
  }

  const isAdminVerified = options?.isAdminVerified ?? session?.adminVerified === true;
  const requiresAdmin2FA =
    options?.requiresAdmin2FA ?? (session?.requiresAdminPasscode === true || !isAdminVerified);

  return { requiresAdmin2FA, isAdminVerified };
}

function applyAuthenticatedSession(
  set: (partial: Partial<AuthState> | ((state: AuthState) => Partial<AuthState>)) => void,
  session: { token: string; user: User; requiresAdminPasscode?: boolean; adminVerified?: boolean },
  options?: { requiresAdmin2FA?: boolean; isAdminVerified?: boolean },
): void {
  setAuthToken(session.token);
  const { requiresAdmin2FA, isAdminVerified } = resolveAdminAuthFlags(session.user, session, options);

  applySessionCookies(session.token, session.user.role, isAdminVerified);

  set({
    user: session.user,
    token: session.token,
    role: session.user.role,
    requiresAdmin2FA,
    isAdminVerified,
    isAuthenticated: true,
    isLoading: false,
    error: null,
  });

  useWalletStore.getState().applyBalanceFromBackend(session.user.balance);
  connectSocket();
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      user: null,
      token: null,
      role: null,
      isAdminVerified: false,
      requiresAdmin2FA: false,
      isAuthenticated: false,
      isLoading: false,
      hasHydrated: false,
      error: null,
      login: async (payload) => {
        set({ isLoading: true, error: null });
        try {
          await sendLoginOtpApi(payload.phone);
          set({ isLoading: false, error: null });
        } catch (error) {
          const message = getSafeApiErrorMessage(error);
          set({ isLoading: false, error: message });
          throw new Error(message);
        }
      },
      verifyLoginOtp: async (phone, otp) => {
        set({ isLoading: true, error: null });
        try {
          const session = await verifyLoginOtpApi(phone, otp);
          applyAuthenticatedSession(set, session, {
            requiresAdmin2FA: session.requiresAdminPasscode === true,
            isAdminVerified: session.adminVerified === true,
          });
          void useTransferStore.getState().fetchAccess();
        } catch (error) {
          const message = getSafeApiErrorMessage(error);
          set({ isLoading: false, error: message });
          throw new Error(message);
        }
      },
      sendRegistrationOtp: async (phone) => {
        set({ isLoading: true, error: null });
        try {
          await sendRegistrationOtpApi(phone);
          set({ isLoading: false, error: null });
        } catch (error) {
          const message = getSafeApiErrorMessage(error);
          set({ isLoading: false, error: message });
          throw new Error(message);
        }
      },
      verifyAdmin2FA: async (code) => {
        const state = get();
        if (state.role !== "admin" || !state.token) {
          return;
        }

        set({ isLoading: true, error: null });
        try {
          const session = await verifyAdminPasscodeApi(code.trim());
          setAuthToken(session.token);
          applySessionCookies(session.token, session.user.role, true);

          set({
            user: session.user,
            token: session.token,
            isAdminVerified: true,
            requiresAdmin2FA: false,
            isLoading: false,
            error: null,
          });

          useWalletStore.getState().applyBalanceFromBackend(session.user.balance);
          applySocketAuth();
          disconnectSocket();
          connectSocket();
        } catch (error) {
          const message = getSafeApiErrorMessage(error);
          set({ isLoading: false, error: message });
          throw new Error(message);
        }
      },
      signup: async (payload) => {
        set({ isLoading: true, error: null });
        try {
          const session = await verifyRegistrationOtpApi(payload);
          applyAuthenticatedSession(set, session, {
            requiresAdmin2FA: false,
            isAdminVerified: false,
          });
          void useTransferStore.getState().fetchAccess();
        } catch (error) {
          const message = getSafeApiErrorMessage(error);
          set({ isLoading: false, error: message });
          throw new Error(message);
        }
      },
      logout: async () => {
        set({ isLoading: true, error: null });
        const { token } = get();

        if (token) {
          try {
            await logoutApi();
          } catch {
            // Always clear local session.
          }
        }

        await get().forceLogout();
      },
      forceLogout: async () => {
        clearClientSession();
        set({
          user: null,
          token: null,
          role: null,
          isAdminVerified: false,
          requiresAdmin2FA: false,
          isAuthenticated: false,
          isLoading: false,
          error: null,
        });
        useWalletStore.getState().reset();
        useAddMoneyStore.getState().reset();
        useAgentStore.getState().reset();
        void useAuthStore.persist.clearStorage();

        if (typeof window !== "undefined") {
          window.location.assign(routes.login);
        }
      },
      refreshUser: async () => {
        const { isAuthenticated, token } = get();
        if (!isAuthenticated || !token) {
          return;
        }

        try {
          const me = await getMeApi();
          const { requiresAdmin2FA, isAdminVerified } = resolveAdminAuthFlags(me.user, {
            requiresAdminPasscode: me.requiresAdminPasscode,
            adminVerified: me.adminVerified,
          });

          set({
            user: me.user,
            role: me.user.role,
            requiresAdmin2FA,
            isAdminVerified,
          });
          get().applyBalanceFromBackend(me.user.balance);
          applySessionCookies(token, me.user.role, isAdminVerified);
        } catch (error) {
          if (isUnauthorizedError(error)) {
            await get().forceLogout();
          }
        }
      },
      setHasHydrated: (hasHydrated) => {
        set({ hasHydrated });
      },
      applyBalanceFromBackend: (balance) => {
        set((state) => ({
          user: state.user ? { ...state.user, balance } : null,
        }));
        useWalletStore.getState().applyBalanceFromBackend(balance);
      },
      updateUser: (user) => {
        set((state) => ({
          user: state.user ? { ...state.user, ...user } : null,
        }));
      },
    }),
    {
      name: "bigwin-auth",
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        token: state.token,
        user: state.user ? toPersistedUser(state.user) : null,
        role: state.role,
        isAuthenticated: state.isAuthenticated,
      }),
      merge: (persisted, current) => {
        const saved = persisted as {
          token?: string | null;
          user?: PersistedUser | null;
          role?: UserRole | null;
          isAuthenticated?: boolean;
        };

        const storageToken = typeof window !== "undefined" ? getAuthToken() : saved.token ?? null;
        const token = saved.token && storageToken ? saved.token : null;
        const isAuthenticated = Boolean(saved.isAuthenticated && token);

        const adminVerified = Cookies.get(COOKIE_ADMIN_VERIFIED) === "true";
        const cookieRole = (Cookies.get(COOKIE_ROLE) as UserRole | undefined) ?? saved.role ?? null;

        return {
          ...current,
          token,
          user: isAuthenticated && saved.user ? fromPersistedUser(saved.user) : null,
          role: isAuthenticated ? cookieRole : null,
          isAuthenticated,
          isAdminVerified: isAuthenticated && cookieRole === "admin" ? adminVerified : false,
          requiresAdmin2FA: isAuthenticated && cookieRole === "admin" && !adminVerified,
        };
      },
      onRehydrateStorage: () => (state) => {
        state?.setHasHydrated(true);
        if (state?.isAuthenticated && state.token) {
          connectSocket();
          void state.refreshUser();
        }
      },
    },
  ),
);

registerUnauthorizedHandler(() => useAuthStore.getState().forceLogout());
