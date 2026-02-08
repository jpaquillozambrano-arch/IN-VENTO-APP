'use client';

import type { User, Quotation, Contract, Material, StockOrder, StockOrderItem, StockOrderStatus } from '@/lib/types';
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
  login: (email: string, password?: string) => void;
  logout: () => void;
  loading: boolean;
  addUser: (user: Omit<User, 'id'>) => void;
  updateUser: (user: User) => void;
  deleteUser: (userId: string) => void;
  addQuotation: (data: QuotationFormData) => void;
  addContract: (quotation: Quotation) => void;
  updateQuotation: (updatedQuotation: Quotation) => void;
  addDirectContract: (contractData: ContractFormData) => void;
  updateContract: (updatedContract: Contract) => void;
  addStockOrder: (items: StockOrderItem[]) => void;
  updateStockOrderStatus: (orderId: string, status: StockOrderStatus, notes?: string) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [users, setUsers] = useState<User[]>([]);
  const [contracts, setContracts] = useState<Contract[]>([]);
  const [quotations, setQuotations] = useState<Quotation[]>([]);
  const [stockOrders, setStockOrders] = useState<StockOrder[]>([]);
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
        const usersFromStorage: User[] = JSON.parse(storedUsersRaw);
        const usersWithGuaranteedPasswords = usersFromStorage.map(u => ({ ...u, password: u.password || 'password123' }));
        setUsers(usersWithGuaranteedPasswords);
      } else {
        setUsers(initialUsers);
        localStorage.setItem('invento-users', JSON.stringify(initialUsers));
      }

      let storedContractsRaw = localStorage.getItem('invento-contracts');
      if (storedContractsRaw) {
        const contractsFromStorage = JSON.parse(storedContractsRaw).map((c: Contract) => ({
          ...c,
          deliveryDate: new Date(c.deliveryDate),
          progress: c.progress ?? 0, 
        }));
        setContracts(contractsFromStorage);
      } else {
        const contractsWithProgress = initialContracts.map(c => ({...c, progress: c.progress ?? (c.status === 'completed' ? 100 : Math.floor(Math.random() * 80))}));
        setContracts(contractsWithProgress);
        localStorage.setItem('invento-contracts', JSON.stringify(contractsWithProgress));
      }
      
      let storedQuotationsRaw = localStorage.getItem('invento-quotations');
      if (storedQuotationsRaw) {
        const quotationsFromStorage = JSON.parse(storedQuotationsRaw).map((q: Quotation) => ({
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
        const ordersFromStorage = JSON.parse(storedStockOrdersRaw).map((o: StockOrder) => ({
          ...o,
          creationDate: new Date(o.creationDate),
          completionDate: o.completionDate ? new Date(o.completionDate) : undefined,
        }));
        setStockOrders(ordersFromStorage);
      } else {
        setStockOrders([]);
      }


    } catch (error) {
      console.error('Failed to parse from localStorage', error);
      setUsers(initialUsers);
      const contractsWithProgress = initialContracts.map(c => ({...c, progress: c.progress ?? (c.status === 'completed' ? 100 : Math.floor(Math.random() * 80))}));
      setContracts(contractsWithProgress);
      setQuotations(initialQuotations);
      setStockOrders([]);
      localStorage.setItem('invento-users', JSON.stringify(initialUsers));
      localStorage.setItem('invento-contracts', JSON.stringify(contractsWithProgress));
      localStorage.setItem('invento-quotations', JSON.stringify(initialQuotations));
      localStorage.removeItem('invento-user');
      localStorage.removeItem('invento-stock-orders');
    }
    setLoading(false);
  }, []);

  const getDashboardRoute = (user: User | null): string => {
      if (!user) return '/';
      if (user.role === 'admin') return '/shop/dashboard';
      if (user.designations.includes('tienda')) return '/shop/quotations';
      if (user.designations.includes('taller')) return '/workshop/dashboard';
      return '/';
  }

  useEffect(() => {
    if (loading) return;

    const isAuthPage = pathname === '/';
    
    if (!user && !isAuthPage) {
        router.push('/');
    } else if (user) {
        if (isAuthPage) {
            router.push(getDashboardRoute(user));
            return;
        }

        const canAccessShopDashboard = user.role === 'admin';
        if (pathname.startsWith('/shop/dashboard') && !canAccessShopDashboard) {
            router.push(getDashboardRoute(user));
        }

        const canAccessShop = user.designations.includes('tienda') || user.role === 'admin';
        const canAccessWorkshop = user.designations.includes('taller') || user.role === 'admin';

        if (pathname.startsWith('/shop/') && !pathname.startsWith('/shop/dashboard') && !canAccessShop) {
            router.push(getDashboardRoute(user));
        }
        if (pathname.startsWith('/workshop/') && !canAccessWorkshop) {
            router.push(getDashboardRoute(user));
        }
    }
  }, [user, loading, pathname, router]);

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

  const addUser = (newUser: Omit<User, 'id'> & { password?: string }) => {
    const userWithId: User = { 
        ...newUser, 
        id: `user-${Date.now()}`,
        password: newUser.password,
    };
    const updatedUsers = [...users, userWithId];
    setUsers(updatedUsers);
    localStorage.setItem('invento-users', JSON.stringify(updatedUsers));
  };

  const updateUser = (updatedUser: User) => {
    const updatedUsers = users.map(u => u.id === updatedUser.id ? updatedUser : u);
    setUsers(updatedUsers);
    localStorage.setItem('invento-users', JSON.stringify(updatedUsers));
    
    if (user && user.id === updatedUser.id) {
        setUser(updatedUser);
        localStorage.setItem('invento-user', JSON.stringify(updatedUser));
    }
  };

  const deleteUser = (userId: string) => {
    const updatedUsers = users.filter(u => u.id !== userId);
    setUsers(updatedUsers);
    localStorage.setItem('invento-users', JSON.stringify(updatedUsers));
  };

  const assignWorkshop = (): string => {
    const workshopUsers = users.filter(u => u.designations.includes('taller'));
    if (workshopUsers.length === 0) return 'unassigned';
    
    const contractsPerWorkshop = contracts.reduce((acc, contract) => {
      acc[contract.assignedWorkshopId] = (acc[contract.assignedWorkshopId] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);

    // Find the workshop user with the fewest contracts
    let leastBusyUser = workshopUsers[0];
    let minContracts = contractsPerWorkshop[leastBusyUser.id] || 0;

    for (let i = 1; i < workshopUsers.length; i++) {
      const currentUser = workshopUsers[i];
      const userContracts = contractsPerWorkshop[currentUser.id] || 0;
      if (userContracts < minContracts) {
        minContracts = userContracts;
        leastBusyUser = currentUser;
      }
    }
    
    return leastBusyUser.id;
  }

  const addQuotation = (data: QuotationFormData) => {
    const newQuotation: Quotation = {
      id: `quote-${Date.now()}`,
      client: {
        name: data.clientName,
        email: data.clientEmail,
        phone: data.clientPhone,
      },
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

  const addContract = (quotation: Quotation) => {
    const assignedWorkshopId = assignWorkshop();

    const newContract: Contract = {
      id: `contract-${Date.now()}`,
      quotationId: quotation.id,
      client: quotation.client,
      projectDescription: quotation.projectDescription,
      materials: quotation.materials,
      totalAmount: quotation.totalPrice,
      advanceAmount: quotation.totalPrice / 2,
      deliveryDate: new Date(quotation.deliveryDate),
      status: 'in_process',
      shopLocation: 'Tienda Principal',
      assignedWorkshopId: assignedWorkshopId,
      files: quotation.files,
      progressPhotos: [],
      usedMaterials: [],
      procedures: [],
      projectLinks: '',
      progress: 0,
    };
    const updatedContracts = [...contracts, newContract];
    setContracts(updatedContracts);
    localStorage.setItem('invento-contracts', JSON.stringify(updatedContracts));

    // Update quotation status
    updateQuotation({ ...quotation, status: 'approved' });
  };
  
  const updateQuotation = (updatedQuotation: Quotation) => {
    const updatedQuotations = quotations.map(q => q.id === updatedQuotation.id ? updatedQuotation : q);
    setQuotations(updatedQuotations);
    localStorage.setItem('invento-quotations', JSON.stringify(updatedQuotations));
  };

  const addDirectContract = (contractData: ContractFormData) => {
    const assignedWorkshopId = assignWorkshop();
    
    const totalAmount = contractData.totalAmount;

    const newContract: Contract = {
      id: `contract-direct-${Date.now()}`,
      quotationId: '', 
      client: {
        name: contractData.clientName,
        email: contractData.clientEmail,
        phone: contractData.clientPhone,
      },
      projectDescription: contractData.projectDescription,
      materials: contractData.materials,
      totalAmount: totalAmount,
      advanceAmount: contractData.advanceAmount,
      deliveryDate: new Date(contractData.deliveryDate),
      status: 'in_process',
      shopLocation: 'Tienda Principal',
      assignedWorkshopId: assignedWorkshopId,
      files: contractData.files || [],
      progressPhotos: [],
      usedMaterials: [],
      procedures: [],
      projectLinks: contractData.projectLinks || '',
      progress: 0,
    };
    const updatedContracts = [...contracts, newContract];
    setContracts(updatedContracts);
    localStorage.setItem('invento-contracts', JSON.stringify(updatedContracts));
  };

  const updateContract = (updatedContract: Contract) => {
    const updatedContracts = contracts.map(c => c.id === updatedContract.id ? updatedContract : c);
    setContracts(updatedContracts);
    localStorage.setItem('invento-contracts', JSON.stringify(updatedContracts));
  }
  
  const addStockOrder = (items: StockOrderItem[]) => {
    if (!user) {
      toast({
        variant: 'destructive',
        title: 'Error de Autenticación',
        description: 'Debes iniciar sesión para crear un pedido.',
      });
      return;
    }

    const assignedWorkshopId = assignWorkshop();

    const newOrder: StockOrder = {
      id: `stock-order-${Date.now()}`,
      requestedBy: user.id,
      items,
      status: 'pending',
      creationDate: new Date(),
      assignedWorkshopId: assignedWorkshopId
    };

    const updatedOrders = [...stockOrders, newOrder];
    setStockOrders(updatedOrders);
    localStorage.setItem('invento-stock-orders', JSON.stringify(updatedOrders));
  }

  const updateStockOrderStatus = (orderId: string, status: StockOrderStatus, notes?: string) => {
    const updatedOrders = stockOrders.map(order => {
      if (order.id === orderId) {
        const updatedOrder = { 
          ...order, 
          status, 
          completionDate: status === 'received' ? new Date() : order.completionDate,
        };
        if (status === 'received' && notes) {
          updatedOrder.shopNotes = notes;
        }
        return updatedOrder;
      }
      return order;
    });

    setStockOrders(updatedOrders);
    localStorage.setItem('invento-stock-orders', JSON.stringify(updatedOrders));
    toast({
        title: 'Estado del Pedido Actualizado',
        description: `El pedido ${orderId} ahora está ${status}.`,
    });
  }

  const value = { user, users, contracts, quotations, stockOrders, login, logout, loading, addUser, updateUser, deleteUser, addQuotation, addContract, updateQuotation, addDirectContract, updateContract, addStockOrder, updateStockOrderStatus };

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