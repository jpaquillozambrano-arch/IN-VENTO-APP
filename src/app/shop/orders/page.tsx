'use client';

import { useState } from 'react';
import { useAuth } from '@/contexts/auth-context';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';

import { PageHeader } from '@/components/page-header';
import { Button } from '@/components/ui/button';
import { PlusCircle } from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogTrigger } from '@/components/ui/dialog';
import { StockOrderForm } from '@/components/shop/stock-order-form';
import { Card, CardContent } from '@/components/ui/card';
import { Table, TableHeader, TableRow, TableHead, TableBody, TableCell } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import type { StockOrder } from '@/lib/types';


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

export default function ShopOrdersPage() {
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const { stockOrders, users } = useAuth();
  
  const userMap = new Map(users.map(u => [u.id, u.name]));

  return (
    <>
      <PageHeader
        title="Pedidos de Stock"
        description="Crea y gestiona los pedidos de stock para el taller."
      >
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button>
              <PlusCircle className="mr-2" />
              Nuevo Pedido
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>Crear Nuevo Pedido de Stock</DialogTitle>
              <DialogDescription>
                Añade los artículos que necesitas pedir al taller.
              </DialogDescription>
            </DialogHeader>
            <div className="py-4">
              <StockOrderForm onFormSubmit={() => setIsDialogOpen(false)} />
            </div>
          </DialogContent>
        </Dialog>
      </PageHeader>
      
      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>ID Pedido</TableHead>
                <TableHead>Creado por</TableHead>
                <TableHead>Fecha</TableHead>
                <TableHead>Artículos</TableHead>
                <TableHead>Estado</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {stockOrders.length > 0 ? (
                stockOrders.map(order => (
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
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan={5} className="h-24 text-center">
                    No has creado ningún pedido todavía.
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
