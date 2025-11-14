'use client';

import { useState } from 'react';
import { PageHeader } from '@/components/page-header';
import { useAuth } from '@/contexts/auth-context';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Table, TableHeader, TableRow, TableHead, TableBody, TableCell } from '@/components/ui/table';
import type { StockOrder, StockOrderStatus } from '@/lib/types';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { ArrowRight } from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';

const getStatusBadgeVariant = (status: StockOrder['status']): 'default' | 'secondary' | 'destructive' | 'outline' => {
    switch (status) {
        case 'received':
            return 'default';
        case 'shipped':
            return 'default';
        case 'pending':
        case 'in_progress':
            return 'secondary';
        case 'accepted':
            return 'outline';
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
  const { user, stockOrders, users, updateStockOrderStatus } = useAuth();
  const [selectedOrder, setSelectedOrder] = useState<StockOrder | null>(null);

  const workshopOrders = user 
    ? stockOrders.filter(order => order.assignedWorkshopId === user.id)
    : [];
  
  const userMap = new Map(users.map(u => [u.id, u.name]));
  const totalItems = (order: StockOrder) => order.items.reduce((sum, item) => sum + item.quantity, 0);

  const handleStatusChange = (status: StockOrderStatus) => {
    if (selectedOrder) {
        updateStockOrderStatus(selectedOrder.id, status);
        setSelectedOrder(null);
    }
  }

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
                <TableHead>Nº Artículos</TableHead>
                <TableHead>Estado</TableHead>
                <TableHead className="text-right">Acciones</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {workshopOrders.length > 0 ? (
                workshopOrders.map(order => (
                  <TableRow key={order.id}>
                    <TableCell className="font-mono">{order.id}</TableCell>
                    <TableCell>{userMap.get(order.requestedBy) || 'Desconocido'}</TableCell>
                    <TableCell>{format(new Date(order.creationDate), 'd MMM, yyyy', { locale: es })}</TableCell>
                    <TableCell>{totalItems(order)}</TableCell>
                    <TableCell>
                      <Badge variant={getStatusBadgeVariant(order.status)}>
                        {capitalize(order.status)}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right">
                       <Button variant="outline" size="sm" onClick={() => setSelectedOrder(order)}>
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

      {/* Order Details Dialog */}
      <Dialog open={!!selectedOrder} onOpenChange={(isOpen) => !isOpen && setSelectedOrder(null)}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Detalles del Pedido</DialogTitle>
            <DialogDescription>
                Pedido <span className="font-mono">{selectedOrder?.id}</span> solicitado por {userMap.get(selectedOrder?.requestedBy || '')}.
            </DialogDescription>
          </DialogHeader>
          <div className="max-h-[60vh] overflow-y-auto my-4 pr-2">
            <Card>
                <CardHeader>
                    <CardTitle>Artículos Solicitados</CardTitle>
                </CardHeader>
                <CardContent>
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Artículo</TableHead>
                                <TableHead>Cantidad</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {selectedOrder?.items.map((item, index) => (
                                <TableRow key={index}>
                                    <TableCell>
                                        <p className="font-medium">{item.name}</p>
                                        {item.description && <p className="text-sm text-muted-foreground">{item.description}</p>}
                                    </TableCell>
                                    <TableCell>{item.quantity}</TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                </CardContent>
            </Card>
          </div>
          <DialogFooter className="sm:justify-between flex-col sm:flex-row gap-2">
            <div className="flex gap-2">
                {selectedOrder?.status === 'pending' && (
                    <Button variant="secondary" onClick={() => handleStatusChange('accepted')}>Aceptar Pedido</Button>
                )}
                {selectedOrder?.status === 'accepted' && (
                    <Button variant="secondary" onClick={() => handleStatusChange('in_process')}>Empezar Producción</Button>
                )}
                {['accepted', 'in_process'].includes(selectedOrder?.status || '') && (
                    <Button onClick={() => handleStatusChange('shipped')}>Marcar como Enviado</Button>
                )}
            </div>
            <Button variant="ghost" onClick={() => setSelectedOrder(null)}>Cerrar</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
