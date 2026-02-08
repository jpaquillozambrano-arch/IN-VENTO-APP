'use client';

import { useState } from 'react';
import { PageHeader } from '@/components/page-header';
import { Card, CardContent } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';
import { Printer } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/contexts/auth-context';
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle, 
  DialogDescription 
} from '@/components/ui/dialog';
import { ReceiptPreview } from '@/components/shop/receipt-preview';

export default function ReceiptsPage() {
  const { contracts } = useAuth();
  const [selectedReceipt, setSelectedReceipt] = useState<any>(null);

  // Filter completed contracts that were closed with a Boleta
  const receiptContracts = contracts
    .filter(c => c.status === 'completed' && c.closingDocumentType === 'boleta')
    .sort((a, b) => b.id.localeCompare(a.id));

  return (
    <>
      <PageHeader
        title="Historial de Boletas"
        description="Aquí aparecen todos los contratos que concluyeron con la emisión de una Boleta de Venta."
      />
      
      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Nº Contrato</TableHead>
                <TableHead>Cliente</TableHead>
                <TableHead>D.N.I.</TableHead>
                <TableHead>Fecha de Emisión</TableHead>
                <TableHead className="text-right">Monto Total</TableHead>
                <TableHead className="text-right">Acciones</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {receiptContracts.length > 0 ? (
                receiptContracts.map((contract) => (
                  <TableRow key={contract.id}>
                    <TableCell className="font-mono text-xs">{contract.id}</TableCell>
                    <TableCell>
                      <div className="font-medium">{contract.closingDocumentData?.name || contract.client.name}</div>
                      <div className="text-xs text-muted-foreground">{contract.client.email}</div>
                    </TableCell>
                    <TableCell className="font-mono text-xs">{contract.closingDocumentData?.identifier || 'N/A'}</TableCell>
                    <TableCell>{format(new Date(contract.deliveryDate), 'd MMM, yyyy', { locale: es })}</TableCell>
                    <TableCell className="text-right font-medium">${contract.totalAmount.toFixed(2)}</TableCell>
                    <TableCell className="text-right">
                      <Button 
                        variant="outline" 
                        size="sm"
                        onClick={() => setSelectedReceipt(contract)}
                      >
                         <Printer className="mr-2 h-4 w-4" />
                         Ver / Imprimir
                      </Button>
                    </TableCell>
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan={6} className="h-24 text-center text-muted-foreground">
                    No se han generado boletas todavía.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <Dialog open={!!selectedReceipt} onOpenChange={(open) => !open && setSelectedReceipt(null)}>
        <DialogContent className="max-w-4xl">
          <DialogHeader>
            <DialogTitle>Detalle de Boleta</DialogTitle>
            <DialogDescription>
              Comprobante generado para el contrato {selectedReceipt?.id}.
            </DialogDescription>
          </DialogHeader>
          {selectedReceipt && (
            <div className="max-h-[70vh] overflow-y-auto border rounded-md">
              <ReceiptPreview data={{
                clientName: selectedReceipt.closingDocumentData?.name || selectedReceipt.client.name,
                clientDni: selectedReceipt.closingDocumentData?.identifier,
                clientAddress: selectedReceipt.closingDocumentData?.address || '',
                projectDescription: selectedReceipt.projectDescription,
                items: [{ 
                  description: "Servicio de Fabricación - Contrato " + selectedReceipt.id, 
                  amount: selectedReceipt.totalAmount 
                }]
              }} />
            </div>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}
