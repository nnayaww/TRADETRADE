import React, { createContext, useContext, useState, useCallback, useEffect, ReactNode } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

const AUTH_STORAGE_KEY = '@tradepay_auth';

export type UserRole = 'buyer' | 'seller';

export interface User {
  id: string;
  email: string;
  role: UserRole;
}

interface AuthState {
  user: User | null;
  isLoading: boolean;
}

interface AuthContextValue extends AuthState {
  login: (email: string, password: string, role?: UserRole) => Promise<User>;
  signup: (email: string, password: string, role: UserRole) => Promise<User>;
  logout: () => Promise<void>;
  restoreSession: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<AuthState>({ user: null, isLoading: true });

  const persistAuth = useCallback(async (user: User | null) => {
    if (user) {
      await AsyncStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(user));
    } else {
      await AsyncStorage.removeItem(AUTH_STORAGE_KEY);
    }
  }, []);

  const restoreSession = useCallback(async () => {
    try {
      const raw = await AsyncStorage.getItem(AUTH_STORAGE_KEY);
      if (raw) {
        const user = JSON.parse(raw) as User;
        setState({ user, isLoading: false });
        return;
      }
    } catch (_) {
      // ignore
    }
    setState((s) => ({ ...s, isLoading: false }));
  }, []);

  useEffect(() => {
    restoreSession();
  }, [restoreSession]);

  const login = useCallback(
    async (email: string, _password: string, role?: UserRole): Promise<User> => {
      const resolvedRole: UserRole = role ?? (email.toLowerCase().includes('seller') ? 'seller' : 'buyer');
      const user: User = {
        id: `user_${Date.now()}`,
        email,
        role: resolvedRole,
      };
      await persistAuth(user);
      setState({ user, isLoading: false });
      return user;
    },
    [persistAuth]
  );

  const signup = useCallback(
    async (email: string, _password: string, role: UserRole): Promise<User> => {
      const user: User = {
        id: `user_${Date.now()}`,
        email,
        role,
      };
      await persistAuth(user);
      setState({ user, isLoading: false });
      return user;
    },
    [persistAuth]
  );

  const logout = useCallback(async () => {
    await persistAuth(null);
    setState({ user: null, isLoading: false });
  }, [persistAuth]);

  const value: AuthContextValue = {
    ...state,
    login,
    signup,
    logout,
    restoreSession,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
