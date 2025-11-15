'use client';

import { usePathname } from 'next/navigation';
import { useAuth } from '@/contexts/auth-context';
import { Sheet, SheetContent, SheetTrigger } from './ui/sheet';
import { Button } from './ui/button';
import { Menu, Home, FileClock, FileText, Factory, LogOut, Users, FileJson, LayoutDashboard, Receipt, Package } from 'lucide-react';
import Link from 'next/link';
import { InventoLogo } from './icons';
import { cn } from '@/lib/utils';
import { Avatar, AvatarFallback, AvatarImage } from './ui/avatar';


interface NavItem {
  href: string;
  label: string;
  icon: React.ElementType;
}

const shopNavItems: NavItem[] = [
  { href: '/shop/quotations', label: 'Cotizaciones', icon: FileClock },
  { href: '/shop/contracts', label: 'Contratos', icon: FileText },
  { href: '/shop/orders', label: 'Pedidos', icon: Package },
  { href: '/shop/invoicing', label: 'Facturación', icon: FileJson },
  { href: '/shop/receipts', label: 'Boletas', icon: Receipt },
];

const adminExtraItems: NavItem[] = [
    { href: '/shop/users', label: 'Usuarios', icon: Users },
    { href: '/shop/dashboard', label: 'Auditoría', icon: LayoutDashboard },
]

const workshopNavItems: NavItem[] = [
  { href: '/workshop/dashboard', label: 'Panel de Control', icon: Home },
  { href: '/workshop/contracts', label: 'Contratos', icon: FileText },
  { href: '/workshop/orders', label: 'Pedidos', icon: Package },
];

const pageTitles: { [key: string]: string } = {
  '/shop/dashboard': 'Auditoría',
  '/shop/quotations': 'Cotizaciones',
  '/shop/quotations/new': 'Nueva Cotización',
  '/shop/contracts': 'Contratos',
  '/shop/orders': 'Pedidos',
  '/shop/invoicing': 'Facturación',
  '/shop/receipts': 'Boletas',
  '/shop/users': 'Usuarios',
  '/shop/users/new': 'Añadir Usuario',
  '/workshop/dashboard': 'Panel de Control',
  '/workshop/contracts': 'Contratos',
  '/workshop/orders': 'Pedidos',
};

export function Header() {
  const pathname = usePathname();
  const { user, logout } = useAuth();

  const getPageTitle = () => {
    if (pageTitles[pathname]) {
      return pageTitles[pathname];
    }
    if (pathname.startsWith('/workshop/contracts/')) {
      return 'Detalles del Contrato';
    }
    if (pathname.startsWith('/shop/users/')) {
        return 'Editar Usuario';
    }
    return 'InventoManager';
  }

  let navItems: NavItem[] = [];
  if (user) {
    if (user.role === 'admin') {
      navItems = [...shopNavItems, ...adminExtraItems];
    } else {
        if (user.designations.includes('tienda')) {
            navItems.push(...shopNavItems);
        }
        if (user.designations.includes('taller')) {
            if (!user.designations.includes('tienda')) {
                navItems = workshopNavItems;
            } else {
                const existingLabels = new Set(navItems.map(i => i.label));
                workshopNavItems.forEach(item => {
                    if (!existingLabels.has(item.label)) {
                        navItems.push(item);
                    }
                });
            }
        }
    }
  }


  return (
    <header className="flex h-16 items-center justify-between border-b bg-card px-4 md:px-6 md:justify-end">
        <div className="md:hidden">
            <Sheet>
                <SheetTrigger asChild>
                    <Button variant="outline" size="icon">
                        <Menu className="h-6 w-6" />
                        <span className="sr-only">Alternar menú de navegación</span>
                    </Button>
                </SheetTrigger>
                <SheetContent side="left" className="flex flex-col">
                    <nav className="grid gap-4 text-lg font-medium">
                        <Link href="#" className="flex items-center gap-2 text-lg font-semibold mb-4">
                            <InventoLogo className="h-8 w-auto text-primary" />
                            <span className="sr-only">InventoManager</span>
                        </Link>
                        {navItems.map((item) => (
                            <Link
                                key={item.label}
                                href={item.href}
                                className={cn(
                                'flex items-center gap-4 rounded-xl px-3 py-2 text-muted-foreground hover:text-foreground',
                                pathname.startsWith(item.href) && 'text-foreground bg-muted'
                                )}
                            >
                                <item.icon className="h-5 w-5" />
                                {item.label}
                            </Link>
                        ))}
                    </nav>
                    <div className="mt-auto">
                        <div className="flex items-center gap-4 border-t pt-4">
                             <Avatar>
                                <AvatarImage src={`https://i.pravatar.cc/150?u=${user?.email}`} />
                                <AvatarFallback>{user?.name.charAt(0)}</AvatarFallback>
                            </Avatar>
                            <div className="flex-1 truncate">
                                <p className="font-semibold">{user?.name}</p>
                                <p className="text-sm text-muted-foreground truncate">{user?.email}</p>
                            </div>
                             <Button variant="ghost" size="icon" onClick={logout}>
                                <LogOut className="h-5 w-5 text-muted-foreground" />
                            </Button>
                        </div>
                    </div>
                </SheetContent>
            </Sheet>
        </div>
      <h1 className="text-xl font-semibold md:hidden">{getPageTitle()}</h1>
      <div className="hidden md:flex items-center">
        {/* User menu can go here for desktop */}
      </div>
    </header>
  );
}
