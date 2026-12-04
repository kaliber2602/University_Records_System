import React, { createContext, useContext, useEffect, useState } from 'react';
import api from '../services/api';
import { User } from '../types';

interface AuthContextType {
  user: User | null;
  roles: string[];
  activeRole: string;
  setActiveRole: (role: string) => void;
  login: (token: string, user: User, roles: string[]) => void;
  logout: () => Promise<void>;
  isAuthenticated: boolean;
  isLoading: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [roles, setRoles] = useState<string[]>([]);
  const [activeRole, setActiveRole] = useState<string>('');
  const [isLoading, setIsLoading] = useState<boolean>(true);

  useEffect(() => {
    const initAuth = async () => {
      const token = localStorage.getItem('unitrack_token');
      const savedUser = localStorage.getItem('unitrack_user');
      const savedRole = localStorage.getItem('unitrack_active_role');

      if (token && savedUser) {
        try {
          const parsedUser: User = JSON.parse(savedUser);
          setUser(parsedUser);
          const userRoles = parsedUser.roles.map(r => r.name);
          setRoles(userRoles);
          setActiveRole(savedRole && userRoles.includes(savedRole) ? savedRole : userRoles[0] || '');
        } catch {
          localStorage.removeItem('unitrack_token');
          localStorage.removeItem('unitrack_user');
        }
      }
      setIsLoading(false);
    };

    initAuth();
  }, []);

  const login = (token: string, userData: User, userRoles: string[]) => {
    localStorage.setItem('unitrack_token', token);
    localStorage.setItem('unitrack_user', JSON.stringify(userData));
    setUser(userData);
    setRoles(userRoles);
    const initialRole = userRoles[0] || '';
    setActiveRole(initialRole);
    if (initialRole) {
      localStorage.setItem('unitrack_active_role', initialRole);
    } else {
      localStorage.removeItem('unitrack_active_role');
    }
  };

  const handleSetActiveRole = (role: string) => {
    if (roles.includes(role)) {
      setActiveRole(role);
      localStorage.setItem('unitrack_active_role', role);
    }
  };

  const logout = async () => {
    try {
      await api.post('/auth/logout');
    } catch {
      // Ignore network errors during logout
    } finally {
      localStorage.removeItem('unitrack_token');
      localStorage.removeItem('unitrack_user');
      localStorage.removeItem('unitrack_active_role');
      setUser(null);
      setRoles([]);
      setActiveRole('');
      window.location.href = '/login';
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        roles,
        activeRole,
        setActiveRole: handleSetActiveRole,
        login,
        logout,
        isAuthenticated: !!user,
        isLoading,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
