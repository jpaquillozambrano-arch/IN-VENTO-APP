'use client';

import type { User, UserRole, UserDesignation } from '@/lib/types';
import { mockUsers as initialUsers } from '@/lib/mock-data';
import React, { createContext, useContext, useState, ReactNode, useEffect } from 'react';
import { useRouter, usePathname } from 'next/navigation';

interface AuthContextType {
  user: User | null;
  users: User[];
  login: (role: UserRole) => void;
  logout: () => void;
  loading: boolean;
  addUser: (user: Omit<User, 'id'>) => void;
  updateUser: (user: User) => void;
  deleteUser: (userId: string) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [users, setUsers] = useState<User[]>(initialUsers);
  const [loading, setLoading] = useState(true);
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    try {
      const storedUser = localStorage.getItem('invento-user');
      if (storedUser) {
        setUser(JSON.parse(storedUser));
      }
      const storedUsers = localStorage.getItem('invento-users');
      if (storedUsers) {
        setUsers(JSON.parse(storedUsers));
      } else {
        localStorage.setItem('invento-users', JSON.stringify(initialUsers));
        setUsers(initialUsers);
      }
    } catch (error) {
      console.error('Failed to parse from localStorage', error);
      localStorage.removeItem('invento-user');
      localStorage.removeItem('invento-users');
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
      const canAccessAdminUsers = user.role === 'admin';

      if (isShopRoute && !canAccessShop) {
        router.push(getDashboardRoute(user));
      }
      if (isWorkshopRoute && !canAccessWorkshop) {
        router.push(getDashboardRoute(user));
      }
      if (pathname.startsWith('/shop/users') && !canAccessAdminUsers) {
        router.push(getDashboardRoute(user));
      }
    }
  }, [user, loading, pathname, router]);

  const updateUserInStorage = (updatedUsers: User[]) => {
    setUsers(updatedUsers);
    localStorage.setItem('invento-users', JSON.stringify(updatedUsers));
  }

  const login = (role: UserRole) => {
    const mockUsers = users;
    // Let's find a user that matches the selected role for login simulation
    let userToLogin = mockUsers.find(u => u.role === role);

    // If no user for that role, try to find one with the designation if role is not admin
    if (!userToLogin && role === 'shop') {
        userToLogin = mockUsers.find(u => u.designations.includes('tienda'));
    }
    if (!userToLogin && role === 'workshop') {
        userToLogin = mockUsers.find(u => u.designations.includes('taller'));
    }

    // As a last resort, if we are trying to log in as a non-admin but can't find one,
    // let's not default to admin, as that would be a security issue.
    // However, for the initial setup, we ensure there is an admin.
    if (!userToLogin && role === 'admin') {
      userToLogin = users.find(u => u.role === 'admin');
    }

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

  const addUser = (newUser: Omit<User, 'id'>) => {
    const userWithId = { ...newUser, id: `user-${Date.now()}` };
    const updatedUsers = [...users, userWithId];
    updateUserInStorage(updatedUsers);
  };

  const updateUser = (updatedUser: User) => {
    const updatedUsers = users.map(u => u.id === updatedUser.id ? updatedUser : u);
    updateUserInStorage(updatedUsers);
  };

  const deleteUser = (userId: string) => {
    const updatedUsers = users.filter(u => u.id !== userId);
    updateUserInStorage(updatedUsers);
  };


  const value = { user, users, login, logout, loading, addUser, updateUser, deleteUser };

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
