import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import type { User } from '@/types';
import { apiRequest } from '@/lib/api';
import { useToast } from './ToastContext';

interface AuthContextValue {
  user: User | null;
  loading: boolean;
  wishlistIds: string[];
  refreshUser: () => Promise<void>;
  login: (email: string, password: string) => Promise<User>;
  register: (payload: {
    name: string;
    email: string;
    password: string;
    phone?: string;
    city?: string;
  }) => Promise<User>;
  logout: () => Promise<void>;
  toggleWishlist: (carId: string) => Promise<boolean>;
  isWishlisted: (carId: string) => boolean;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [wishlistIds, setWishlistIds] = useState<string[]>([]);
  const { showToast } = useToast();

  const loadWishlist = useCallback(async () => {
    try {
      const data = await apiRequest<{ ids: string[] }>('/api/wishlist');
      setWishlistIds(data.ids || []);
    } catch {
      setWishlistIds([]);
    }
  }, []);

  const refreshUser = useCallback(async () => {
    try {
      const data = await apiRequest<{ user: User | null }>('/api/auth/me');
      setUser(data.user);
      if (data.user) {
        await loadWishlist();
      } else {
        setWishlistIds([]);
      }
    } catch {
      setUser(null);
      setWishlistIds([]);
    } finally {
      setLoading(false);
    }
  }, [loadWishlist]);

  useEffect(() => {
    refreshUser();
  }, [refreshUser]);

  const login = async (email: string, password: string) => {
    const data = await apiRequest<{ user: User }>('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });
    setUser(data.user);
    await loadWishlist();
    return data.user;
  };

  const register = async (payload: {
    name: string;
    email: string;
    password: string;
    phone?: string;
    city?: string;
  }) => {
    const data = await apiRequest<{ user: User }>('/api/auth/register', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
    setUser(data.user);
    setWishlistIds([]);
    return data.user;
  };

  const logout = async () => {
    await apiRequest('/api/auth/logout', { method: 'POST' });
    setUser(null);
    setWishlistIds([]);
    showToast('Signed out of AutoHub.', 'info');
  };

  const toggleWishlist = async (carId: string): Promise<boolean> => {
    if (!user) {
      showToast('Please sign in to save cars to your wishlist.', 'info');
      return false;
    }
    const res = await apiRequest<{ wishlisted: boolean; ids: string[] }>(`/api/wishlist/${carId}`, {
      method: 'POST',
    });
    setWishlistIds(res.ids);
    showToast(
      res.wishlisted ? 'Saved to your wishlist.' : 'Removed from your wishlist.',
      res.wishlisted ? 'success' : 'info'
    );
    return res.wishlisted;
  };

  const isWishlisted = useCallback((carId: string) => wishlistIds.includes(carId), [wishlistIds]);

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        wishlistIds,
        refreshUser,
        login,
        register,
        logout,
        toggleWishlist,
        isWishlisted,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}

export function useRequireAuthRedirect() {
  const { user, loading } = useAuth();
  const navigate = useNavigate();
  useEffect(() => {
    if (!loading && !user) {
      navigate('/auth', { replace: true });
    }
  }, [user, loading, navigate]);
  return { user, loading };
}

