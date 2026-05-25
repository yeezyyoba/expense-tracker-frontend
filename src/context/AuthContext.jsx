import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { getMe, login, register } from "../api/authApi";
import { AUTH_TOKEN_KEY, AUTH_USER_KEY } from "../api/client";

const AuthContext = createContext(null);

const readStoredUser = () => {
  try {
    const raw = localStorage.getItem(AUTH_USER_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
};

export const AuthProvider = ({ children }) => {
  const [token, setToken] = useState(() => localStorage.getItem(AUTH_TOKEN_KEY));
  const [user, setUser] = useState(readStoredUser);
  const [initializing, setInitializing] = useState(true);

  const persistAuth = (nextToken, nextUser) => {
    localStorage.setItem(AUTH_TOKEN_KEY, nextToken);
    localStorage.setItem(AUTH_USER_KEY, JSON.stringify(nextUser));
    setToken(nextToken);
    setUser(nextUser);
  };

  const clearAuth = () => {
    localStorage.removeItem(AUTH_TOKEN_KEY);
    localStorage.removeItem(AUTH_USER_KEY);
    setToken(null);
    setUser(null);
  };

  const loginWithCredentials = async (payload) => {
    const data = await login(payload);
    persistAuth(data.token, data.user);
    return data;
  };

  const registerWithCredentials = async (payload) => {
    const data = await register(payload);
    persistAuth(data.token, data.user);
    return data;
  };

  useEffect(() => {
    let isMounted = true;

    const hydrate = async () => {
      if (!token) {
        if (isMounted) {
          setInitializing(false);
        }
        return;
      }

      try {
        const data = await getMe();
        if (isMounted && data?.user) {
          setUser(data.user);
          localStorage.setItem(AUTH_USER_KEY, JSON.stringify(data.user));
        }
      } catch (error) {
        if (error?.status === 401) {
          clearAuth();
        }
      } finally {
        if (isMounted) {
          setInitializing(false);
        }
      }
    };

    hydrate();

    return () => {
      isMounted = false;
    };
  }, [token]);

  const value = useMemo(
    () => ({
      token,
      user,
      initializing,
      isAuthenticated: Boolean(token),
      login: loginWithCredentials,
      register: registerWithCredentials,
      logout: clearAuth
    }),
    [initializing, token, user]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used inside AuthProvider");
  }
  return context;
};
