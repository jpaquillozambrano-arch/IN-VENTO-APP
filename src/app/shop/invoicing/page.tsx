'use client';

import { useState } from 'react';
import { PageHeader } from '@/components/page-header';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { mockContracts } from '@/lib/mock-data';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';
import { FileJson, PlusCircle } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogDescription,
} from '@/components/ui/dialog';
import { InvoiceForm } from '@/components/shop/invoice-form';

export default function InvoicingPage() {
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const contractsToInvoice = mockContracts.filter(c => c.status === 'completed' || c.status === 'in_process');

  return (
    <>
      <PageHeader
        title="Facturación"
        description="Genera facturas y boletas para los contratos completados o en curso."
      >
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button>
              <PlusCircle className="mr-2" />
              Realizar Nueva Factura
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-4xl">
            <DialogHeader>
              <DialogTitle>Crear Nueva Factura</DialogTitle>
              <DialogDescription>
                Completa el formulario para generar una nueva factura independiente.
              </DialogDescription>
            </DialogHeader>
            <div className="py-4">
               <InvoiceForm onFormSubmit={() => setIsDialogOpen(false)} />
            </div>
          </DialogContent>
        </Dialog>
      </PageHeader>
      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Contrato</TableHead>
                <TableHead>Cliente</TableHead>
                <TableHead>Fecha de Entrega</TableHead>
                <TableHead className="text-right">Monto</TableHead>
                <TableHead>
                  <span className="sr-only">Acciones</span>
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {contractsToInvoice.map((contract) => (
                <TableRow key={contract.id}>
                  <TableCell>
                    <div className="font-mono">{contract.id}</div>
                    <div className="text-sm text-muted-foreground truncate max-w-xs">{contract.projectDescription}</div>
                  </TableCell>
                  <TableCell>
                    <div className="font-medium">{contract.client.name}</div>
                    <div className="text-sm text-muted-foreground">{contract.client.email}</div>
                  </TableCell>
                  <TableCell>{format(contract.deliveryDate, 'd MMM, yyyy', { locale: es })}</TableCell>
                  <TableCell className="text-right font-medium">${contract.totalAmount.toFixed(2)}</TableCell>
                  <TableCell className="text-right">
                    <Button variant="outline" size="sm">
                       <FileJson className="mr-2 h-4 w-4" />
                       Generar Factura
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
               {contractsToInvoice.length === 0 && (
                <TableRow>
                    <TableCell colSpan={5} className="h-24 text-center">
                        No hay contratos disponibles para facturar.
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
