"use client";

import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import { onAuthStateChanged, signOut, type User } from "firebase/auth";
import { auth } from "@/lib/firebase";
import api, { ApiError } from "@/lib/api";

export interface BackendUser {
  id: number;
  firebase_uid: string;
  name: string | null;
  email: string;
  photo_url: string | null;
  role: "user" | "admin";
}

interface AuthContextValue {
  user: User | null;
  backendUser: BackendUser | null;
  isAdmin: boolean;
  loading: boolean;
  logout: () => Promise<void>;
  /** Re-fetch the backend user row (e.g. right after an admin login attempt). */
  refreshBackendUser: () => Promise<BackendUser | null>;
}

const AuthContext = createContext<AuthContextValue>({
  user: null,
  backendUser: null,
  isAdmin: false,
  loading: true,
  logout: async () => {},
  refreshBackendUser: async () => null,
});

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [backendUser, setBackendUser] = useState<BackendUser | null>(null);
  const [loading, setLoading] = useState(true);

  const syncBackendUser = async (): Promise<BackendUser | null> => {
    try {
      // The backend independently verifies the Firebase ID token and looks
      // up `role` from the database — the client never asserts admin
      // status itself, it only reads back what the server decided.
      const { user: synced } = await api.post<{ user: BackendUser }>(
        "/auth/sync",
        undefined,
        { auth: true }
      );
      setBackendUser(synced);
      return synced;
    } catch (err) {
      if (err instanceof ApiError) {
        console.warn("[AuthProvider] backend sync failed:", err.message);
      }
      setBackendUser(null);
      return null;
    }
  };

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      setUser(firebaseUser);

      if (firebaseUser && firebaseUser.emailVerified) {
        await syncBackendUser();
      } else {
        setBackendUser(null);
      }

      setLoading(false);
    });
    return unsubscribe;
  }, []);

  const logout = async () => {
    await signOut(auth);
    setBackendUser(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        backendUser,
        isAdmin: backendUser?.role === "admin",
        loading,
        logout,
        refreshBackendUser: syncBackendUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
