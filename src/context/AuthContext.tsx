import { createContext, useEffect, useRef, useState } from "react";
import type { ReactNode } from "react";
import { useNavigate } from "react-router";
import type { AuthResponse, User } from "../types/auth";
import * as authService from "../services/authService";
import { ApiError, SESSION_EXPIRED_EVENT, readToken, saveToken, clearToken } from "../services/api";

export type AuthContextValue = {
  user: User | null;
  loading: boolean;
  sessionExpired: boolean;
  login: (email: string, password: string, remember?: boolean) => Promise<User>;
  register: (fullName: string, email: string, password: string) => Promise<User>;
  logout: () => void;
};

export const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const sessionVersion = useRef(0);
  const [sessionExpired, setSessionExpired] = useState(false);
  const navigate = useNavigate();

  // The interceptor is outside React; this event synchronizes the Header and routes.
  useEffect(() => {
    function handleSessionExpired() {
      sessionVersion.current += 1;
      setUser(null);
      setLoading(false);
      setSessionExpired(true);
      const { pathname, search, hash } = window.location;
      if (!/^\/(login|register)\/?$/i.test(pathname)) {
        void navigate("/login", { replace: true, state: { from: pathname + search + hash } });
      }
    }
    window.addEventListener(SESSION_EXPIRED_EVENT, handleSessionExpired);
    return () => window.removeEventListener(SESSION_EXPIRED_EVENT, handleSessionExpired);
  }, [navigate]);

  useEffect(() => {
    const token = readToken();
    if (!token) {
      setLoading(false);
      return;
    }

    const controller = new AbortController();
    const version = sessionVersion.current;
    const isCurrent = () =>
      !controller.signal.aborted && version === sessionVersion.current;

    authService.getMe(controller.signal)
      .then((currentUser) => {
        if (isCurrent() && readToken() === token) {
          setUser(currentUser);
        }
      })
      .catch((error: unknown) => {
        if (!isCurrent()) return;
        // A temporary network/server failure is not proof that the token expired.
        if (error instanceof ApiError && error.status === 401 &&
            readToken() === token) {
          clearToken();
        }
        setUser(null);
      })
      .finally(() => {
        if (isCurrent()) setLoading(false);
      });

    return () => controller.abort();
  }, []);

  async function authenticate(request: () => Promise<AuthResponse>, remember = false): Promise<User> {
    const version = ++sessionVersion.current;
    try {
      const { token, user: currentUser } = await request();
      // Do not restore an old login after logout or a newer authentication request.
      if (version !== sessionVersion.current) {
        throw new Error("Yêu cầu xác thực đã được thay thế.");
      }
      saveToken(token, remember);
      setUser(currentUser);
      setSessionExpired(false);
      return currentUser;
    } finally {
      if (version === sessionVersion.current) setLoading(false);
    }
  }

  const value: AuthContextValue = {
    user,
    loading,
    sessionExpired,
    login: (email, password, remember) => authenticate(() => authService.login(email, password), remember),
    register: (fullName, email, password) =>
      authenticate(() => authService.register(fullName, email, password), true),
    logout: () => {
      sessionVersion.current += 1;
      clearToken();
      setSessionExpired(false);
      setUser(null);
      setLoading(false);
    },
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
