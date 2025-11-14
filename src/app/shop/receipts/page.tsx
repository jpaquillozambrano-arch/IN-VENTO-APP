'use client';

import Link from 'next/link';
import { useState } from 'react';
import { PageHeader } from '@/components/page-header';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { mockContracts } from '@/lib/mock-data';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';
import { FileText, PlusCircle } from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogDescription } from '@/components/ui/dialog';
import { ReceiptForm } from '@/components/shop/receipt-form';

export default function ReceiptsPage() {
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const contractsToGenerateReceipt = mockContracts.filter(c => c.status === 'completed' || c.status === 'in_process');

  return (
    <>
      <PageHeader
        title="Boletas"
        description="Genera boletas de venta para los contratos completados o en curso."
      >
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
             <Button>
              <PlusCircle className="mr-2" />
              Generar Nueva Boleta
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-4xl">
            <DialogHeader>
              <DialogTitle>Crear Nueva Boleta</DialogTitle>
              <DialogDescription>
                Completa el formulario para generar una nueva boleta de venta.
              </DialogDescription>
            </DialogHeader>
            <div className="py-4">
               <ReceiptForm onFormSubmit={() => setIsDialogOpen(false)} />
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
              {contractsToGenerateReceipt.map((contract) => (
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
                       <FileText className="mr-2 h-4 w-4" />
                       Generar Boleta
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
               {contractsToGenerateReceipt.length === 0 && (
                <TableRow>
                    <TableCell colSpan={5} className="h-24 text-center">
                        No hay contratos disponibles para generar boleta.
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
