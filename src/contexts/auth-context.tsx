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
  const { toast } = useToast();

  useEffect(() => {
    try {
      const storedUser = localStorage.getItem('invento-user');
      if (storedUser) {
        setUser(JSON.parse(storedUser));
      }
      const storedUsers = localStorage.getItem('invento-users');
      if (storedUsers) {
        const parsedUsers = JSON.parse(storedUsers);
        // Ensure the initial admin user always exists if storage is empty or tampered with
        if (!parsedUsers.some((u: User) => u.role === 'admin')) {
          const mergedUsers = [...parsedUsers, ...initialUsers.filter(iu => !parsedUsers.some((pu: User) => pu.id === iu.id))];
          localStorage.setItem('invento-users', JSON.stringify(mergedUsers));
          setUsers(mergedUsers);
        } else {
          setUsers(parsedUsers);
        }
      } else {
        localStorage.setItem('invento-users', JSON.stringify(initialUsers));
        setUsers(initialUsers);
      }
    } catch (error) {
      console.error('Failed to parse from localStorage', error);
      localStorage.removeItem('invento-user');
      localStorage.removeItem('invento-users');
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

  const login = (email: string, password?: string) => {
    // Find the user by email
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

  const addUser = (newUser: Omit<User, 'id'>) => {
    const userWithId = { ...newUser, id: `user-${Date.now()}` };
    const updatedUsers = [...users, userWithId];
    updateUserInStorage(updatedUsers);
  };

  const updateUser = (updatedUser: User) => {
    const updatedUsers = users.map(u => u.id === updatedUser.id ? updatedUser : u);
    updateUserInStorage(updatedUsers);
    // If the logged-in user is the one being updated, update their session too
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
