'use client';

import type { User, UserRole, UserDesignation } from '@/lib/types';
import { mockUsers as initialUsers } from '@/lib/mock-data';
import React, { createContext, useContext, useState, ReactNode, useEffect } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { useToast } from '@/hooks/use-toast';

interface AuthContextType {
  user: User | null;
  users: User[];
  login: (email: string, password?: string) => void;
  logout: () => void;
  loading: boolean;
  addUser: (user: Omit<User, 'id' | 'password'> & { password?: string }) => void;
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
  const { toast } = useToast();

  useEffect(() => {
    try {
      const storedUser = localStorage.getItem('invento-user');
      if (storedUser) {
        setUser(JSON.parse(storedUser));
      }
      
      let storedUsers: User[] = [];
      const storedUsersRaw = localStorage.getItem('invento-users');

      if (storedUsersRaw) {
        storedUsers = JSON.parse(storedUsersRaw);
      }

      // Ensure data integrity, especially after code changes.
      // If the admin user from storage doesn't have a password, reset the users list.
      const adminFromStorage = storedUsers.find(u => u.email === 'admin@invento.com');
      if (storedUsers.length === 0 || !adminFromStorage || !adminFromStorage.password) {
        localStorage.setItem('invento-users', JSON.stringify(initialUsers));
        setUsers(initialUsers);
      } else {
        setUsers(storedUsers);
      }

    } catch (error) {
      console.error('Failed to parse from localStorage', error);
      // Clear corrupted storage and reset to initial state
      localStorage.removeItem('invento-user');
      localStorage.setItem('invento-users', JSON.stringify(initialUsers));
      setUsers(initialUsers);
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
      const canAccessWorkshop = user.designations.includes('taller');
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

  const login = (email: string, password?: string) => {
    const userToLogin = users.find(u => u.email.toLowerCase() === email.toLowerCase());

    if (userToLogin && userToLogin.password === password) {
      setUser(userToLogin);
      localStorage.setItem('invento-user', JSON.stringify(userToLogin));
      router.push(getDashboardRoute(userToLogin));
    } else {
        toast({
            variant: 'destructive',
            title: 'Error de inicio de sesión',
            description: 'El correo electrónico o la contraseña son incorrectos.',
        });
    }
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem('invento-user');
    router.push('/');
  };

  const addUser = (newUser: Omit<User, 'id' | 'password'> & { password?: string }) => {
    const userWithId: User = { 
        ...newUser, 
        id: `user-${Date.now()}`,
        password: newUser.password || 'password123'
    };
    const updatedUsers = [...users, userWithId];
    updateUserInStorage(updatedUsers);
  };

  const updateUser = (updatedUser: User) => {
    const updatedUsers = users.map(u => u.id === updatedUser.id ? updatedUser : u);
    updateUserInStorage(updatedUsers);
    if (user && user.id === updatedUser.id) {
        setUser(updatedUser);
        localStorage.setItem('invento-user', JSON.stringify(updatedUser));
    }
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
