// src/contexts/AuthContext.tsx
import React, { createContext, useReducer, useCallback, useEffect,  } from 'react';
import { authReducer, initialAuthState, } from '../reducers/authReducer';
import api from '../services/api';
import type { AuthState, User } from '../reducers/authReducer';
import type { ReactNode } from 'react';

interface AuthContextType {
  state: AuthState;
  user: User | null;
  isAuthenticated: boolean;
  loading: boolean;
  error: string | null;
  requires2FA: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (userData: any) => Promise<void>;
  logout: () => Promise<void>;
  verify2FA: (email: string, password: string, token: string) => Promise<void>;
  getCurrentUser: () => Promise<void>;
  clearError: () => void;
}

export const AuthContext = createContext<AuthContextType | undefined>(undefined);

interface AuthProviderProps {
  children: ReactNode;
}

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
  const [state, dispatch] = useReducer(authReducer, initialAuthState);

  // Get current user on mount
  useEffect(() => {
    const token = localStorage.getItem('accessToken');
    if (token && !state.user) {
      getCurrentUser();
    }
  }, []);

  const clearError = useCallback(() => {
    dispatch({ type: 'CLEAR_ERROR' });
  }, []);

  const login = useCallback(async (email: string, password: string) => {
    dispatch({ type: 'AUTH_START' });

    try {
      const response = await api.post('/auth/login', { email, password });
      const data = response.data.data;

      if (data.requiresTwoFactor) {
        dispatch({
          type: 'REQUIRE_2FA',
          payload: { email, password },
        });
      } else {
        dispatch({
          type: 'AUTH_SUCCESS',
          payload: {
            user: data.user,
            accessToken: data.accessToken,
            refreshToken: data.refreshToken,
          },
        });
      }
    } catch (err: any) {
      dispatch({
        type: 'AUTH_ERROR',
        payload: err.response?.data?.message || 'Login failed',
      });
      throw err;
    }
  }, []);

  const register = useCallback(async (userData: any) => {
    dispatch({ type: 'AUTH_START' });

    try {
      const response = await api.post('/auth/register', userData);
      const data = response.data.data;

      dispatch({
        type: 'AUTH_SUCCESS',
        payload: {
          user: data.user,
          accessToken: data.accessToken,
          refreshToken: data.refreshToken,
        },
      });
    } catch (err: any) {
      dispatch({
        type: 'AUTH_ERROR',
        payload: err.response?.data?.message || 'Registration failed',
      });
      throw err;
    }
  }, []);

  const verify2FA = useCallback(async (email: string, password: string, token: string) => {
    dispatch({ type: 'AUTH_START' });

    try {
      const response = await api.post('/auth/verify-2fa', {
        email,
        password,
        token,
      });
      const data = response.data.data;

      dispatch({
        type: 'AUTH_SUCCESS',
        payload: {
          user: data.user,
          accessToken: data.accessToken,
          refreshToken: data.refreshToken,
        },
      });
    } catch (err: any) {
      dispatch({
        type: 'AUTH_ERROR',
        payload: err.response?.data?.message || '2FA verification failed',
      });
      throw err;
    }
  }, []);

  const logout = useCallback(async () => {
    try {
      const refreshToken = localStorage.getItem('refreshToken');
      if (refreshToken) {
        await api.post('/auth/logout', { refreshToken });
      }
    } catch (err) {
      console.error('Logout error:', err);
    } finally {
      dispatch({ type: 'LOGOUT' });
    }
  }, []);

  const getCurrentUser = useCallback(async () => {
    try {
      const response = await api.get('/auth/me');
      dispatch({
        type: 'SET_USER',
        payload: response.data.data.user,
      });
    } catch (err) {
      console.error('Get current user error:', err);
      dispatch({ type: 'LOGOUT' });
    }
  }, []);

  const value: AuthContextType = {
    state,
    user: state.user,
    isAuthenticated: state.isAuthenticated,
    loading: state.loading,
    error: state.error,
    requires2FA: state.requires2FA,
    login,
    register,
    logout,
    verify2FA,
    getCurrentUser,
    clearError,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};