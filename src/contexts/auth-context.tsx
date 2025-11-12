'use client';

import type { User, UserRole, UserDesignation } from '@/lib/types';
import { mockUsers } from '@/lib/mock-data';
import React, { createContext, useContext, useState, ReactNode, useEffect } from 'react';
import { useRouter, usePathname } from 'next/navigation';

interface AuthContextType {
  user: User | null;
  login: (role: UserRole) => void;
  logout: () => void;
  loading: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    // In a real app, you'd verify a token here.
    // For this demo, we check localStorage.
    try {
      const storedUser = localStorage.getItem('invento-user');
      if (storedUser) {
        setUser(JSON.parse(storedUser));
      }
    } catch (error) {
      console.error('Failed to parse user from localStorage', error);
      localStorage.removeItem('invento-user');
    }
    setLoading(false);
  }, []);

  const getDashboardRoute = (user: User | null): string => {
      if (!user) return '/';
      if (user.role === 'admin') return '/shop/dashboard';
      if (user.designations.includes('tienda')) return '/shop/dashboard';
      if (user.designations.includes('taller')) return '/workshop/dashboard';
      return '/';
  }

  useEffect(() => {
    if (loading) return;

    const isAuthPage = pathname === '/';
    const isShopRoute = pathname.startsWith('/shop');
    const isWorkshopRoute = pathname.startsWith('/workshop');

    if (!user && !isAuthPage) {
      router.push('/');
    } else if (user) {
      if (isAuthPage) {
        router.push(getDashboardRoute(user));
        return;
      }
      
      const canAccessShop = user.role === 'admin' || user.designations.includes('tienda');
      const canAccessWorkshop = user.role === 'admin' || user.designations.includes('taller');
      const canAccessAdmin = user.role === 'admin';

      if (isShopRoute && !canAccessShop) {
        router.push(getDashboardRoute(user));
      }
      if (isWorkshopRoute && !canAccessWorkshop) {
        router.push(getDashboardRoute(user));
      }
      // Specifically protect the users page
      if (pathname.startsWith('/shop/users') && !canAccessAdmin) {
        router.push(getDashboardRoute(user));
      }
    }
  }, [user, loading, pathname, router]);


  const login = (role: UserRole) => {
    const userToLogin = mockUsers.find(u => u.role === role);
    if (userToLogin) {
      setUser(userToLogin);
      localStorage.setItem('invento-user', JSON.stringify(userToLogin));
      router.push(getDashboardRoute(userToLogin));
    }
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem('invento-user');
    router.push('/');
  };

  const value = { user, login, logout, loading };

  if (loading) {
    return <div className="flex h-screen w-full items-center justify-center bg-background"><p>Cargando...</p></div>;
  }
  
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
