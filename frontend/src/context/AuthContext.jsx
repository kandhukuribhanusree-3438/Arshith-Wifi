import { createContext, useContext, useState, useEffect } from 'react';
import {
  getStoredAuthStatus,
  loginAdmin,
  logoutUser,
} from '../services/authService';

const AuthContext = createContext(null);

// Provides administrator authentication state and session actions.
export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const status = getStoredAuthStatus();
    setUser(status.user);
    setIsAuthenticated(status.isAuthenticated);
    setIsLoading(false);
  }, []);

  async function loginAsAdmin(credentials) {
    const result = await loginAdmin(credentials);
    setUser(result.user);
    setIsAuthenticated(true);
    return result;
  }

  async function logout() {
    await logoutUser();
    setUser(null);
    setIsAuthenticated(false);
  }

  const value = {
    user,
    isAuthenticated,
    isLoading,
    loginAsAdmin,
    logout,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider.');
  }
  return context;
}
