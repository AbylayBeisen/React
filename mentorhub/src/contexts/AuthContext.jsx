import { createContext, useContext, useEffect, useMemo, useState, useCallback } from "react";
import {
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signOut,
  updateProfile
} from "firebase/auth";
import { auth } from "../services/firebase";

const AuthContext = createContext(null);

function mapFirebaseUser(firebaseUser, fallbackName = "") {
  if (!firebaseUser) return null;
  return {
    uid: firebaseUser.uid,
    email: firebaseUser.email,
    displayName:
      firebaseUser.displayName ||
      fallbackName ||
      firebaseUser.email?.split("@")[0] ||
      "Member"
  };
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [authError, setAuthError] = useState(null);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (firebaseUser) => {
      setUser(mapFirebaseUser(firebaseUser));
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

      const credential = await createUserWithEmailAndPassword(auth, cleanEmail, password);
      if (cleanName) {
        await updateProfile(credential.user, { displayName: cleanName });
      }

      const nextUser = mapFirebaseUser(credential.user, cleanName);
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
      const credential = await signInWithEmailAndPassword(auth, cleanEmail, password);
      const nextUser = mapFirebaseUser(credential.user);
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
    setAuthLoading(true);
    try {
      await signOut(auth);
      setUser(null);
    } catch (error) {
      const message = error.message || "Failed to sign out";
      setAuthError(message);
      throw new Error(message);
    } finally {
      setAuthLoading(false);
    }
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