'use client';

import type { User, Quotation, Contract, Material, StockOrder, StockOrderItem, StockOrderStatus, CashClosing, PaymentMethod } from '@/lib/types';
import { mockUsers as initialUsers, mockContracts as initialContracts, mockQuotations as initialQuotations } from '@/lib/mock-data';
import React, { createContext, useContext, useState, ReactNode, useEffect } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { useToast } from '@/hooks/use-toast';

interface ContractFormData {
  clientName: string;
  clientEmail: string;
  clientPhone: string;
  projectDescription: string;
  materials: Material[];
  totalAmount: number;
  advanceAmount: number;
  advancePaymentMethod: PaymentMethod;
  deliveryDate: Date;
  projectLinks?: string;
  files?: string[];
}

interface QuotationFormData {
  clientName: string;
  clientEmail: string;
  clientPhone: string;
  projectDescription: string;
  materials: Material[];
  totalPrice: number;
  deliveryDate: Date;
}

interface AuthContextType {
  user: User | null;
  users: User[];
  contracts: Contract[];
  quotations: Quotation[];
  stockOrders: StockOrder[];
  cashClosings: CashClosing[];
  login: (email: string, password?: string) => void;
  logout: () => void;
  loading: boolean;
  addUser: (user: Omit<User, 'id'>) => void;
  updateUser: (user: User) => void;
  deleteUser: (userId: string) => void;
  addQuotation: (data: QuotationFormData) => void;
  addContract: (quotation: Quotation, advancePaymentMethod: PaymentMethod) => void;
  updateQuotation: (updatedQuotation: Quotation) => void;
  addDirectContract: (contractData: ContractFormData) => void;
  updateContract: (updatedContract: Contract) => void;
  addStockOrder: (items: StockOrderItem[]) => void;
  updateStockOrderStatus: (orderId: string, status: StockOrderStatus, notes?: string) => void;
  addCashClosing: (closing: Omit<CashClosing, 'id' | 'date' | 'closedBy'>) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [users, setUsers] = useState<User[]>([]);
  const [contracts, setContracts] = useState<Contract[]>([]);
  const [quotations, setQuotations] = useState<Quotation[]>([]);
  const [stockOrders, setStockOrders] = useState<StockOrder[]>([]);
  const [cashClosings, setCashClosings] = useState<CashClosing[]>([]);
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
      
      let storedUsersRaw = localStorage.getItem('invento-users');
      if (storedUsersRaw) {
        setUsers(JSON.parse(storedUsersRaw));
      } else {
        setUsers(initialUsers);
        localStorage.setItem('invento-users', JSON.stringify(initialUsers));
      }

      let storedContractsRaw = localStorage.getItem('invento-contracts');
      if (storedContractsRaw) {
        const contractsFromStorage = JSON.parse(storedContractsRaw).map((c: any) => ({
          ...c,
          creationDate: new Date(c.creationDate || Date.now()),
          deliveryDate: new Date(c.deliveryDate),
          closedDate: c.closedDate ? new Date(c.closedDate) : undefined,
        }));
        setContracts(contractsFromStorage);
      } else {
        const enhancedContracts = initialContracts.map(c => ({ ...c, creationDate: new Date(Date.now() - 1000 * 60 * 60 * 24 * 5) }));
        setContracts(enhancedContracts);
        localStorage.setItem('invento-contracts', JSON.stringify(enhancedContracts));
      }
      
      let storedQuotationsRaw = localStorage.getItem('invento-quotations');
      if (storedQuotationsRaw) {
        const quotationsFromStorage = JSON.parse(storedQuotationsRaw).map((q: any) => ({
          ...q,
          creationDate: new Date(q.creationDate),
          deliveryDate: new Date(q.deliveryDate),
        }));
        setQuotations(quotationsFromStorage);
      } else {
        setQuotations(initialQuotations);
        localStorage.setItem('invento-quotations', JSON.stringify(initialQuotations));
      }

      const storedStockOrdersRaw = localStorage.getItem('invento-stock-orders');
      if (storedStockOrdersRaw) {
        const ordersFromStorage = JSON.parse(storedStockOrdersRaw).map((o: any) => ({
          ...o,
          creationDate: new Date(o.creationDate),
          completionDate: o.completionDate ? new Date(o.completionDate) : undefined,
        }));
        setStockOrders(ordersFromStorage);
      }

      const storedCashClosingsRaw = localStorage.getItem('invento-cash-closings');
      if (storedCashClosingsRaw) {
        const closingsFromStorage = JSON.parse(storedCashClosingsRaw).map((cc: any) => ({
          ...cc,
          date: new Date(cc.date),
        }));
        setCashClosings(closingsFromStorage);
      }


    } catch (error) {
      console.error('Failed to parse from localStorage', error);
    }
    setLoading(false);
  }, []);

  const getDashboardRoute = (user: User | null): string => {
      if (!user) return '/';
      if (user.role === 'admin') return '/shop/dashboard';
      if (user.designations.includes('tienda')) return '/shop/contracts';
      if (user.designations.includes('taller')) return '/workshop/dashboard';
      return '/';
  }

  useEffect(() => {
    if (loading) return;
    const isAuthPage = pathname === '/';
    if (!user && !isAuthPage) {
        router.push('/');
    }
  }, [user, loading, pathname, router]);

  const login = (email: string, password?: string) => {
    const userToLogin = users.find(u => u.email.toLowerCase() === email.toLowerCase());
    if (userToLogin && userToLogin.password === password) {
      setUser(userToLogin);
      localStorage.setItem('invento-user', JSON.stringify(userToLogin));
      router.push(getDashboardRoute(userToLogin));
    } else {
        toast({ variant: 'destructive', title: 'Error', description: 'Credenciales inválidas.' });
    }
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem('invento-user');
    router.push('/');
  };

  const addUser = (newUser: Omit<User, 'id'>) => {
    const userWithId: User = { ...newUser, id: `user-${Date.now()}` };
    const updatedUsers = [...users, userWithId];
    setUsers(updatedUsers);
    localStorage.setItem('invento-users', JSON.stringify(updatedUsers));
  };

  const updateUser = (updatedUser: User) => {
    const updatedUsers = users.map(u => u.id === updatedUser.id ? updatedUser : u);
    setUsers(updatedUsers);
    localStorage.setItem('invento-users', JSON.stringify(updatedUsers));
  };

  const deleteUser = (userId: string) => {
    const updatedUsers = users.filter(u => u.id !== userId);
    setUsers(updatedUsers);
    localStorage.setItem('invento-users', JSON.stringify(updatedUsers));
  };

  const addQuotation = (data: QuotationFormData) => {
    const newQuotation: Quotation = {
      id: `quote-${Date.now()}`,
      client: { name: data.clientName, email: data.clientEmail, phone: data.clientPhone },
      projectDescription: data.projectDescription,
      materials: data.materials,
      totalPrice: data.totalPrice,
      status: 'pending',
      creationDate: new Date(),
      deliveryDate: new Date(data.deliveryDate),
      files: [],
    };
    const updatedQuotations = [newQuotation, ...quotations];
    setQuotations(updatedQuotations);
    localStorage.setItem('invento-quotations', JSON.stringify(updatedQuotations));
  };

  const addContract = (quotation: Quotation, advancePaymentMethod: PaymentMethod) => {
    const newContract: Contract = {
      id: `contract-${Date.now()}`,
      quotationId: quotation.id,
      client: quotation.client,
      projectDescription: quotation.projectDescription,
      materials: quotation.materials,
      totalAmount: quotation.totalPrice,
      advanceAmount: quotation.totalPrice / 2,
      creationDate: new Date(),
      deliveryDate: new Date(quotation.deliveryDate),
      status: 'in_process',
      shopLocation: 'Tienda Principal',
      assignedWorkshopId: 'user-workshop-1',
      files: quotation.files,
      progressPhotos: [],
      usedMaterials: [],
      procedures: [],
      progress: 0,
      advancePaymentMethod: advancePaymentMethod
    };
    const updatedContracts = [newContract, ...contracts];
    setContracts(updatedContracts);
    localStorage.setItem('invento-contracts', JSON.stringify(updatedContracts));
    updateQuotation({ ...quotation, status: 'approved' });
  };
  
  const updateQuotation = (updatedQuotation: Quotation) => {
    const updatedQuotations = quotations.map(q => q.id === updatedQuotation.id ? updatedQuotation : q);
    setQuotations(updatedQuotations);
    localStorage.setItem('invento-quotations', JSON.stringify(updatedQuotations));
  };

  const addDirectContract = (contractData: ContractFormData) => {
    const newContract: Contract = {
      id: `contract-direct-${Date.now()}`,
      quotationId: '', 
      client: { name: contractData.clientName, email: contractData.clientEmail, phone: contractData.clientPhone },
      projectDescription: contractData.projectDescription,
      materials: contractData.materials,
      totalAmount: contractData.totalAmount,
      advanceAmount: contractData.advanceAmount,
      creationDate: new Date(),
      deliveryDate: new Date(contractData.deliveryDate),
      status: 'in_process',
      shopLocation: 'Tienda Principal',
      assignedWorkshopId: 'user-workshop-1',
      files: [],
      progressPhotos: [],
      usedMaterials: [],
      procedures: [],
      projectLinks: contractData.projectLinks || '',
      progress: 0,
      advancePaymentMethod: contractData.advancePaymentMethod
    };
    const updatedContracts = [newContract, ...contracts];
    setContracts(updatedContracts);
    localStorage.setItem('invento-contracts', JSON.stringify(updatedContracts));
  };

  const updateContract = (updatedContract: Contract) => {
    const updatedContracts = contracts.map(c => c.id === updatedContract.id ? updatedContract : c);
    setContracts(updatedContracts);
    localStorage.setItem('invento-contracts', JSON.stringify(updatedContracts));
  }
  
  const addStockOrder = (items: StockOrderItem[]) => {
    if (!user) return;
    const newOrder: StockOrder = {
      id: `stock-order-${Date.now()}`,
      requestedBy: user.id,
      items,
      status: 'pending',
      creationDate: new Date(),
      assignedWorkshopId: 'user-workshop-1'
    };
    const updatedOrders = [newOrder, ...stockOrders];
    setStockOrders(updatedOrders);
    localStorage.setItem('invento-stock-orders', JSON.stringify(updatedOrders));
  }

  const updateStockOrderStatus = (orderId: string, status: StockOrderStatus, notes?: string) => {
    const updatedOrders = stockOrders.map(order => {
      if (order.id === orderId) {
        return { ...order, status, completionDate: status === 'received' ? new Date() : order.completionDate, shopNotes: notes };
      }
      return order;
    });
    setStockOrders(updatedOrders);
    localStorage.setItem('invento-stock-orders', JSON.stringify(updatedOrders));
  }

  const addCashClosing = (closing: Omit<CashClosing, 'id' | 'date' | 'closedBy'>) => {
    if (!user) return;
    const newClosing: CashClosing = {
      ...closing,
      id: `closing-${Date.now()}`,
      date: new Date(),
      closedBy: user.id
    };
    const updatedClosings = [newClosing, ...cashClosings];
    setCashClosings(updatedClosings);
    localStorage.setItem('invento-cash-closings', JSON.stringify(updatedClosings));
    toast({ title: 'Cierre Exitoso', description: 'El cierre de caja ha sido registrado.' });
  }

  const value = { user, users, contracts, quotations, stockOrders, cashClosings, login, logout, loading, addUser, updateUser, deleteUser, addQuotation, addContract, updateQuotation, addDirectContract, updateContract, addStockOrder, updateStockOrderStatus, addCashClosing };

  if (loading) return null;
  
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) throw new Error('useAuth must be used within an AuthProvider');
  return context;
}
