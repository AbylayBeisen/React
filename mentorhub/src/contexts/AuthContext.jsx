import { createContext, useContext, useEffect, useMemo, useState, useCallback } from "react";
import {
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signOut,
  updateProfile
} from "firebase/auth";
import { auth, hasFirebaseConfig } from "../services/firebase";
import { readStorage, writeStorage, removeStorage } from "../services/storageService";

const AuthContext = createContext(null);
const FALLBACK_AUTH_KEY = "fallback_auth_user";

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [authError, setAuthError] = useState(null);

  useEffect(() => {
    if (!hasFirebaseConfig || !auth) {
      const savedUser = readStorage(FALLBACK_AUTH_KEY, null);
      setUser(savedUser);
      setAuthLoading(false);
      return undefined;
    }

    const unsubscribe = onAuthStateChanged(auth, (firebaseUser) => {
      if (firebaseUser) {
        setUser({
          uid: firebaseUser.uid,
          email: firebaseUser.email,
          displayName: firebaseUser.displayName || firebaseUser.email?.split("@")[0] || "Member"
        });
      } else {
        setUser(null);
      }
      setAuthLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const signup = useCallback(async ({ email, password, displayName }) => {
    setAuthError(null);
    setAuthLoading(true);
    try {
      const cleanEmail = String(email || "").trim().toLowerCase();
      const cleanName = String(displayName || "").trim() || cleanEmail.split("@")[0];

      if (!hasFirebaseConfig || !auth) {
        const localUser = {
          uid: `local-${cleanEmail}`,
          email: cleanEmail,
          displayName: cleanName
        };
        writeStorage(FALLBACK_AUTH_KEY, localUser);
        setUser(localUser);
        return localUser;
      }

      const credential = await createUserWithEmailAndPassword(auth, cleanEmail, password);
      if (cleanName) {
        await updateProfile(credential.user, { displayName: cleanName });
      }
      const nextUser = {
        uid: credential.user.uid,
        email: credential.user.email,
        displayName: cleanName
      };
      setUser(nextUser);
      return nextUser;
    } catch (error) {
      const message = error.message || "Failed to create account";
      setAuthError(message);
      throw new Error(message);
    } finally {
      setAuthLoading(false);
    }
  }, []);

  const login = useCallback(async ({ email, password }) => {
    setAuthError(null);
    setAuthLoading(true);
    try {
      const cleanEmail = String(email || "").trim().toLowerCase();

      if (!hasFirebaseConfig || !auth) {
        const localUser = {
          uid: `local-${cleanEmail}`,
          email: cleanEmail,
          displayName: cleanEmail.split("@")[0]
        };
        writeStorage(FALLBACK_AUTH_KEY, localUser);
        setUser(localUser);
        return localUser;
      }

      const credential = await signInWithEmailAndPassword(auth, cleanEmail, password);
      const nextUser = {
        uid: credential.user.uid,
        email: credential.user.email,
        displayName: credential.user.displayName || cleanEmail.split("@")[0]
      };
      setUser(nextUser);
      return nextUser;
    } catch (error) {
      const message = error.message || "Failed to sign in";
      setAuthError(message);
      throw new Error(message);
    } finally {
      setAuthLoading(false);
    }
  }, []);

  const logout = useCallback(async () => {
    setAuthError(null);
    if (!hasFirebaseConfig || !auth) {
      removeStorage(FALLBACK_AUTH_KEY);
      setUser(null);
      return;
    }
    await signOut(auth);
    setUser(null);
  }, []);

  const clearAuthError = useCallback(() => {
    setAuthError(null);
  }, []);

  const value = useMemo(
    () => ({
      user,
      isAuthenticated: Boolean(user),
      authLoading,
      authError,
      signup,
      login,
      logout,
      clearAuthError
    }),
    [user, authLoading, authError, signup, login, logout, clearAuthError]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth must be used inside AuthProvider");
  }
  return ctx;
}