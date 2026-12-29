import { createContext, useState, useEffect, useCallback, type ReactNode } from 'react';
import type { User, GoogleAuthRequest, VerifyOtpRequest } from '../types';
import * as authApi from '../api/auth';
import client from '../api/client';

interface AuthContextType {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<User>;
  loginWithGoogle: (data: GoogleAuthRequest) => Promise<User>;
  loginWithOtp: (data: VerifyOtpRequest) => Promise<User>;
  refreshUser: () => Promise<User | null>;
  register: (data: {
    full_name: string;
    email: string;
    password: string;
    role: 'student' | 'faculty';
    register_number?: string;
    department_id?: string;
    graduation_year?: number;
  }) => Promise<User>;
  logout: () => void;
}

export const AuthContext = createContext<AuthContextType>({
  user: null,
  token: null,
  isAuthenticated: false,
  isLoading: true,
  login: async () => { throw new Error('Not implemented'); },
  loginWithGoogle: async () => { throw new Error('Not implemented'); },
  loginWithOtp: async () => { throw new Error('Not implemented'); },
  refreshUser: async () => null,
  register: async () => { throw new Error('Not implemented'); },
  logout: () => {},
});

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(() => {
    try {
      const stored = localStorage.getItem('user');
      return stored ? JSON.parse(stored) : null;
    } catch {
      return null;
    }
  });

  const [token, setToken] = useState<string | null>(() => localStorage.getItem('token'));
  // True only if there is a token that needs validation on startup
  const [isLoading, setIsLoading] = useState<boolean>(() => !!localStorage.getItem('token'));

  const logout = useCallback(() => {
    setUser(null);
    setToken(null);
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    delete client.defaults.headers.common['Authorization'];
  }, []);

  useEffect(() => {
    const init = async () => {
      const currentToken = localStorage.getItem('token');
      if (currentToken) {
        try {
          client.defaults.headers.common['Authorization'] = `Bearer ${currentToken}`;
          const me = await authApi.getMe();
          setUser(me);
          localStorage.setItem('user', JSON.stringify(me));
        } catch {
          // If token expired, clear
          logout();
        }
      }
      setIsLoading(false);
    };
    init();
  }, [logout]);

  const login = async (email: string, password: string) => {
    const res = await authApi.login({ email, password });
    localStorage.setItem('token', res.access_token);
    localStorage.setItem('user', JSON.stringify(res.user));
    client.defaults.headers.common['Authorization'] = `Bearer ${res.access_token}`;
    setToken(res.access_token);
    setUser(res.user);
    setIsLoading(false);
    return res.user;
  };

  const register = async (data: {
    full_name: string;
    email: string;
    password: string;
    role: 'student' | 'faculty';
    register_number?: string;
    department_id?: string;
    graduation_year?: number;
  }) => {
    const res = await authApi.register(data);
    localStorage.setItem('token', res.access_token);
    localStorage.setItem('user', JSON.stringify(res.user));
    client.defaults.headers.common['Authorization'] = `Bearer ${res.access_token}`;
    setToken(res.access_token);
    setUser(res.user);
    setIsLoading(false);
    return res.user;
  };

  const loginWithGoogle = async (data: GoogleAuthRequest) => {
    const res = await authApi.loginWithGoogleApi(data);
    localStorage.setItem('token', res.access_token);
    localStorage.setItem('user', JSON.stringify(res.user));
    client.defaults.headers.common['Authorization'] = `Bearer ${res.access_token}`;
    setToken(res.access_token);
    setUser(res.user);
    setIsLoading(false);
    return res.user;
  };

  const loginWithOtp = async (data: VerifyOtpRequest) => {
    const res = await authApi.verifyOtpApi(data);
    if (!res.token_response) {
      throw new Error(res.message || 'Verification failed');
    }
    const tokenResp = res.token_response;
    localStorage.setItem('token', tokenResp.access_token);
    localStorage.setItem('user', JSON.stringify(tokenResp.user));
    client.defaults.headers.common['Authorization'] = `Bearer ${tokenResp.access_token}`;
    setToken(tokenResp.access_token);
    setUser(tokenResp.user);
    setIsLoading(false);
    return tokenResp.user;
  };

  const refreshUser = async () => {
    try {
      const me = await authApi.getMe();
      setUser(me);
      localStorage.setItem('user', JSON.stringify(me));
      return me;
    } catch {
      return null;
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        isAuthenticated: !!user && !!token,
        isLoading,
        login,
        loginWithGoogle,
        loginWithOtp,
        refreshUser,
        register,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}
