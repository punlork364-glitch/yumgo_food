// src/context/AuthContext.tsx
import React, { createContext, useState, useEffect, ReactNode, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import { login as apiLogin, register as apiRegister, LoginResponse, RegisterResponse } from '../api/authService';
import { decodeJwt } from '../utils/jwt';

interface UserInfo {
  name?: string;
  email?: string;
  [key: string]: any;
}

interface AuthContextProps {
  token: string | null;
  user: UserInfo | null;
  login: (email: string, password: string) => Promise<void>;
  register: (data: { firstName: string; lastName: string; email: string; password: string }) => Promise<void>;
  logout: () => void;
}

export const AuthContext = createContext<AuthContextProps>({
  token: null,
  user: null,
  login: async () => {},
  register: async () => {},
  logout: () => {},
});

export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [token, setToken] = useState<string | null>(null);
  const [user, setUser] = useState<UserInfo | null>(null);
  const navigate = useNavigate();

  // Load token (and decode user) from localStorage on app start
  useEffect(() => {
    const stored = localStorage.getItem('authToken');
    if (stored) {
      setToken(stored);
      const decoded = decodeJwt(stored);
      setUser(decoded);
    }
  }, []);

  const handleAuthSuccess = (accessToken: string) => {
    localStorage.setItem('authToken', accessToken);
    setToken(accessToken);
    const decoded = decodeJwt(accessToken);
    setUser(decoded);
    navigate('/dashboard');
  };

  const login = async (email: string, password: string): Promise<void> => {
    try {
      const response: LoginResponse = await apiLogin(email, password);
      handleAuthSuccess(response.access_token);
    } catch (err) {
      console.error('Login failed', err);
      throw err;
    }
  };

  const register = async (data: { firstName: string; lastName: string; email: string; password: string }): Promise<void> => {
    try {
      const response: RegisterResponse = await apiRegister(data.firstName, data.lastName, data.email, data.password);
      handleAuthSuccess(response.access_token);
    } catch (err) {
      console.error('Register failed', err);
      throw err;
    }
  };

  const logout = () => {
    localStorage.removeItem('authToken');
    setToken(null);
    setUser(null);
    navigate('/login');
  };

  return (
    <AuthContext.Provider value={{ token, user, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

// Helper hook for components
export const useAuth = () => useContext(AuthContext);
