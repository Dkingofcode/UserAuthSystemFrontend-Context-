import React, { createContext, useReducer, useEffect } from 'react';
import authReducer from '../reducers/authReducer';
import * as authService from '../services/auth.service';

const AuthContext = createContext();

const initialState = {
  user: null,
  accessToken: localStorage.getItem('accessToken'),
  refreshToken: localStorage.getItem('refreshToken'),
  isAuthenticated: false,
  loading: true,
  error: null,
};

export const AuthProvider = ({ children }) => {
  const [state, dispatch] = useReducer(authReducer, initialState);

  // Initialize auth state
  useEffect(() => {
    const initAuth = async () => {
      const token = localStorage.getItem('accessToken');
      if (token) {
        try {
          const user = await authService.getCurrentUser();
          dispatch({ type: 'AUTH_SUCCESS', payload: { user } });
        } catch (error) {
          dispatch({ type: 'AUTH_ERROR' });
          localStorage.removeItem('accessToken');
          localStorage.removeItem('refreshToken');
        }
      }
      dispatch({ type: 'AUTH_READY' });
    };
    initAuth();
  }, []);

  const login = async (credentials) => {
    dispatch({ type: 'AUTH_REQUEST' });
    try {
      const data = await authService.login(credentials);
      if (data.requires2FA) {
        dispatch({ type: 'REQUIRE_2FA', payload: data });
      } else {
        localStorage.setItem('accessToken', data.accessToken);
        localStorage.setItem('refreshToken', data.refreshToken);
        dispatch({ type: 'AUTH_SUCCESS', payload: data });
      }
    } catch (error) {
      dispatch({ type: 'AUTH_ERROR', payload: error.message });
      throw error;
    }
  };

  const logout = () => {
    localStorage.removeItem('accessToken');
    localStorage.removeItem('refreshToken');
    dispatch({ type: 'LOGOUT' });
  };

  return (
    <AuthContext.Provider value={{ ...state, login, logout, dispatch }}>
      {children}
    </AuthContext.Provider>
  );
};

export default AuthContext;