'use client';

import { useState } from 'react';
import { useAuth } from '@/contexts/auth-context';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';

import { PageHeader } from '@/components/page-header';
import { Button } from '@/components/ui/button';
import { CheckCircle, Package, PlusCircle, Truck } from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogTrigger, DialogFooter } from '@/components/ui/dialog';
import { StockOrderForm } from '@/components/shop/stock-order-form';
import { Card, CardContent } from '@/components/ui/card';
import { Table, TableHeader, TableRow, TableHead, TableBody, TableCell } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import type { StockOrder } from '@/lib/types';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';


const getStatusBadgeVariant = (status: StockOrder['status']): 'default' | 'secondary' | 'destructive' | 'outline' => {
    switch (status) {
        case 'received':
            return 'default';
        case 'shipped':
            return 'default';
        case 'pending':
        case 'in_progress':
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
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [isReceiptConfirmationOpen, setIsReceiptConfirmationOpen] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState<StockOrder | null>(null);
  const [receiptNotes, setReceiptNotes] = useState('');
  const { stockOrders, users, updateStockOrderStatus } = useAuth();
  
  const userMap = new Map(users.map(u => [u.id, u.name]));
  const totalItems = (order: StockOrder) => order.items.reduce((sum, item) => sum + item.quantity, 0);
  
  const handleConfirmReceipt = () => {
    if (selectedOrder) {
      updateStockOrderStatus(selectedOrder.id, 'received', receiptNotes);
    }
    setIsReceiptConfirmationOpen(false);
    setSelectedOrder(null);
    setReceiptNotes('');
  }

  return (
    <>
      <PageHeader
        title="Pedidos de Stock"
        description="Crea y gestiona los pedidos de stock para el taller."
      >
        <Dialog open={isFormOpen} onOpenChange={setIsFormOpen}>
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
              <StockOrderForm onFormSubmit={() => setIsFormOpen(false)} />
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
                <TableHead>Nº Artículos</TableHead>
                <TableHead>Estado</TableHead>
                <TableHead className="text-right">Acciones</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {stockOrders.length > 0 ? (
                stockOrders.map(order => (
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
                       {order.status === 'shipped' && (
                         <Button variant="default" size="sm" onClick={() => { setSelectedOrder(order); setIsReceiptConfirmationOpen(true); }}>
                           <CheckCircle className="mr-2"/>
                           Marcar como Recibido
                         </Button>
                       )}
                    </TableCell>
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan={6} className="h-24 text-center">
                    No has creado ningún pedido todavía.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Confirmation Dialog for Receiving Order */}
      <Dialog open={isReceiptConfirmationOpen} onOpenChange={setIsReceiptConfirmationOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Confirmar Recepción</DialogTitle>
            <DialogDescription>
              ¿Estás seguro de que has recibido todos los artículos del pedido <span className="font-bold font-mono">{selectedOrder?.id}</span>? Esta acción marcará el pedido como completado.
            </DialogDescription>
          </DialogHeader>
          <div className="py-4 space-y-2">
            <Label htmlFor="receipt-notes">Notas de Recepción (Opcional)</Label>
            <Textarea
              id="receipt-notes"
              placeholder="Ej: Faltaron 2 unidades del artículo X, una caja llegó dañada..."
              value={receiptNotes}
              onChange={(e) => setReceiptNotes(e.target.value)}
            />
             <p className="text-sm text-muted-foreground">
              Añade aquí cualquier discrepancia o comentario sobre la entrega.
            </p>
          </div>
          <DialogFooter>
            <Button variant="ghost" onClick={() => { setIsReceiptConfirmationOpen(false); setReceiptNotes(''); }}>Cancelar</Button>
            <Button onClick={handleConfirmReceipt}>Sí, confirmar recepción</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
