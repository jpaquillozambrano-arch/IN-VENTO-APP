'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  FileClock,
  FileText,
  Home,
  LogOut,
  Factory,
  Users,
  FileJson,
  LayoutDashboard,
  Receipt,
  Package,
} from 'lucide-react';

import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { InventoLogo } from '@/components/icons';
import { useAuth } from '@/contexts/auth-context';
import { Avatar, AvatarFallback, AvatarImage } from './ui/avatar';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from './ui/tooltip';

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

export function MainSidebar() {
  const { user, logout } = useAuth();
  const pathname = usePathname();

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
                // User has both, add workshop items if they are not already present by label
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
    <aside className="hidden md:flex md:flex-col md:w-64 bg-card border-r">
      <div className="flex-1 flex flex-col pt-5 pb-4 overflow-y-auto">
        <div className="flex items-center flex-shrink-0 px-4 gap-3">
          <InventoLogo className="h-8 w-auto text-primary" />
          <span className="text-xl font-headline font-semibold">InventoManager</span>
        </div>
        <nav className="mt-5 flex-1 px-2 space-y-1">
          {navItems.map((item) => (
            <Link
              key={item.label}
              href={item.href}
              className={cn(
                'group flex items-center px-3 py-2 text-sm font-medium rounded-md',
                pathname.startsWith(item.href)
                  ? 'bg-primary text-primary-foreground'
                  : 'text-foreground hover:bg-muted'
              )}
            >
              <item.icon className="mr-3 flex-shrink-0 h-5 w-5" />
              {item.label}
            </Link>
          ))}
        </nav>
      </div>
      <div className="flex-shrink-0 flex border-t p-4">
        <div className="flex-shrink-0 w-full group block">
          <div className="flex items-center">
            <Avatar>
                <AvatarImage src={`https://i.pravatar.cc/150?u=${user?.email}`} />
                <AvatarFallback>{user?.name.charAt(0)}</AvatarFallback>
            </Avatar>
            <div className="ml-3 flex-1">
              <p className="text-sm font-medium text-foreground truncate">{user?.name}</p>
              <p className="text-xs font-medium text-muted-foreground group-hover:text-foreground">
                {user?.email}
              </p>
            </div>
            <TooltipProvider>
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button variant="ghost" size="icon" onClick={logout} className="ml-2">
                    <LogOut className="h-5 w-5 text-muted-foreground" />
                  </Button>
                </TooltipTrigger>
                <TooltipContent>
                  <p>Cerrar Sesión</p>
                </TooltipContent>
              </Tooltip>
            </TooltipProvider>
          </div>
        </div>
      </div>
    </aside>
  );
}
