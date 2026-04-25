import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { useAuth as useClerkAuth, useClerk, useUser } from "@clerk/react";
import { getCurrentUser, syncClerkSession } from "../services/authService";

const AuthContext = createContext();

const AUTH_KEY = "blogstack_auth";
const SIGNUP_ROLE_KEY = "blogstack_signup_role";

export const AuthProvider = ({ children }) => {
  const { isLoaded, isSignedIn, getToken } = useClerkAuth();
  const { signOut } = useClerk();
  const { user: clerkUser } = useUser();

  const [token, setToken] = useState(() => {
    const raw = localStorage.getItem(AUTH_KEY);
    if (!raw) return "";
    try {
      return JSON.parse(raw).token || "";
    } catch {
      return "";
    }
  });
  const [user, setUser] = useState(() => {
    const raw = localStorage.getItem(AUTH_KEY);
    if (!raw) return null;
    try {
      return JSON.parse(raw).user || null;
    } catch {
      return null;
    }
  });
  const [loading, setLoading] = useState(true);
  const [syncError, setSyncError] = useState("");

  const persistAuth = useCallback((nextToken, nextUser) => {
    localStorage.setItem(
      AUTH_KEY,
      JSON.stringify({
        token: nextToken,
        user: nextUser,
      })
    );
    setToken(nextToken);
    setUser(nextUser);
  }, []);

  const clearLocalAuth = useCallback(() => {
    localStorage.removeItem(AUTH_KEY);
    setToken("");
    setUser(null);
  }, []);

  const syncFromClerk = useCallback(async () => {
    try {
      setLoading(true);
      setSyncError("");

      const clerkToken = await getToken();
      if (!clerkToken) {
        throw new Error("Unable to retrieve Clerk token");
      }

      const selectedRole = localStorage.getItem(SIGNUP_ROLE_KEY) || undefined;
      const response = await syncClerkSession({
        clerkToken,
        role: selectedRole,
        name: clerkUser?.fullName,
        email: clerkUser?.primaryEmailAddress?.emailAddress,
      });

      if (selectedRole) {
        localStorage.removeItem(SIGNUP_ROLE_KEY);
      }

      persistAuth(response.token, response.user);
    } catch (error) {
      setSyncError(error.response?.data?.message || error.message || "Authentication sync failed");
      clearLocalAuth();
    } finally {
      setLoading(false);
    }
  }, [clearLocalAuth, clerkUser?.fullName, clerkUser?.primaryEmailAddress?.emailAddress, getToken, persistAuth]);

  const refreshMe = useCallback(async () => {
    if (!token) return;

    try {
      setLoading(true);
      const response = await getCurrentUser();
      persistAuth(token, response.user);
    } catch (error) {
      setSyncError(error.response?.data?.message || "Session refresh failed");
      clearLocalAuth();
    } finally {
      setLoading(false);
    }
  }, [clearLocalAuth, persistAuth, token]);

  useEffect(() => {
    if (!isLoaded) {
      return;
    }

    if (!isSignedIn) {
      clearLocalAuth();
      setLoading(false);
      return;
    }

    syncFromClerk();
  }, [isLoaded, isSignedIn, clerkUser?.id, syncFromClerk, clearLocalAuth]);

  useEffect(() => {
    if (token && !user && isSignedIn) {
      refreshMe();
    }
  }, [token, user, refreshMe, isSignedIn]);

  const logout = useCallback(async () => {
    clearLocalAuth();
    await signOut({ redirectUrl: "/login" });
  }, [clearLocalAuth, signOut]);

  const value = useMemo(
    () => ({
      token,
      user,
      isAuthenticated: Boolean(isSignedIn && token && user),
      loading,
      syncError,
      login: async () => {
        throw new Error("Use Clerk sign-in page");
      },
      register: async () => {
        throw new Error("Use Clerk sign-up page");
      },
      logout,
      refreshMe,
      setUser,
    }),
    [token, user, isSignedIn, loading, syncError, logout, refreshMe]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within AuthProvider");
  }
  return context;
};
