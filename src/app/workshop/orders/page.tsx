'use client';

import { PageHeader } from '@/components/page-header';
import { useAuth } from '@/contexts/auth-context';
import { Card, CardContent } from '@/components/ui/card';
import { Table, TableHeader, TableRow, TableHead, TableBody, TableCell } from '@/components/ui/table';
import type { StockOrder } from '@/lib/types';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { ArrowRight } from 'lucide-react';
import Link from 'next/link';

const getStatusBadgeVariant = (status: StockOrder['status']): 'default' | 'secondary' | 'destructive' | 'outline' => {
    switch (status) {
        case 'received':
            return 'default';
        case 'pending':
        case 'in_progress':
        case 'shipped':
        case 'accepted':
            return 'secondary';
        case 'cancelled':
            return 'destructive';
        default:
            return 'outline';
    }
};

const capitalize = (s: string) => {
    if (!s) return '';
    const str = s.replace(/_/g, ' ');
    return str.charAt(0).toUpperCase() + str.slice(1);
}

export default function WorkshopOrdersPage() {
  const { user, stockOrders, users } = useAuth();

  const workshopOrders = user 
    ? stockOrders.filter(order => order.assignedWorkshopId === user.id)
    : [];
  
  const userMap = new Map(users.map(u => [u.id, u.name]));

  return (
    <>
      <PageHeader
        title="Pedidos de la Tienda"
        description="Gestiona los pedidos de stock solicitados por la tienda."
      />
      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>ID Pedido</TableHead>
                <TableHead>Solicitado por</TableHead>
                <TableHead>Fecha</TableHead>
                <TableHead>Artículos</TableHead>
                <TableHead>Estado</TableHead>
                <TableHead><span className="sr-only">Acciones</span></TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {workshopOrders.length > 0 ? (
                workshopOrders.map(order => (
                  <TableRow key={order.id}>
                    <TableCell className="font-mono">{order.id}</TableCell>
                    <TableCell>{userMap.get(order.requestedBy) || 'Desconocido'}</TableCell>
                    <TableCell>{format(new Date(order.creationDate), 'd MMM, yyyy', { locale: es })}</TableCell>
                    <TableCell>{order.items.length}</TableCell>
                    <TableCell>
                      <Badge variant={getStatusBadgeVariant(order.status)}>
                        {capitalize(order.status)}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right">
                       <Button variant="outline" size="sm" disabled>
                            Gestionar Pedido <ArrowRight className="ml-2 h-4 w-4" />
                       </Button>
                    </TableCell>
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan={6} className="h-24 text-center">
                    No tienes pedidos asignados.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </>
  );
}
