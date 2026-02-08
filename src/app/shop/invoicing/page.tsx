'use client';

import { useState } from 'react';
import { PageHeader } from '@/components/page-header';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';
import { FileText, Printer, Search } from 'lucide-react';
import { useAuth } from '@/contexts/auth-context';
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle, 
  DialogDescription 
} from '@/components/ui/dialog';
import { InvoicePreview } from '@/components/shop/invoice-preview';

export default function InvoicingPage() {
  const { contracts } = useAuth();
  const [selectedInvoice, setSelectedInvoice] = useState<any>(null);

  // Filter completed contracts that were closed with a Factura
  const invoicedContracts = contracts
    .filter(c => c.status === 'completed' && c.closingDocumentType === 'factura')
    .sort((a, b) => b.id.localeCompare(a.id));

  return (
    <>
      <PageHeader
        title="Historial de Facturas"
        description="Aquí aparecen todos los contratos que concluyeron con la emisión de una Factura."
      />
      
      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Nº Contrato</TableHead>
                <TableHead>Cliente / Razón Social</TableHead>
                <TableHead>R.U.C.</TableHead>
                <TableHead>Fecha de Emisión</TableHead>
                <TableHead className="text-right">Monto Total</TableHead>
                <TableHead className="text-right">Acciones</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {invoicedContracts.length > 0 ? (
                invoicedContracts.map((contract) => (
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
                        onClick={() => setSelectedInvoice(contract)}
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
                    No se han generado facturas todavía.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <Dialog open={!!selectedInvoice} onOpenChange={(open) => !open && setSelectedInvoice(null)}>
        <DialogContent className="max-w-4xl">
          <DialogHeader>
            <DialogTitle>Detalle de Factura</DialogTitle>
            <DialogDescription>
              Comprobante generado para el contrato {selectedInvoice?.id}.
            </DialogDescription>
          </DialogHeader>
          {selectedInvoice && (
            <div className="max-h-[70vh] overflow-y-auto border rounded-md">
              <InvoicePreview data={{
                clientName: selectedInvoice.closingDocumentData?.name || selectedInvoice.client.name,
                clientEmail: selectedInvoice.client.email,
                clientRuc: selectedInvoice.closingDocumentData?.identifier,
                projectDescription: selectedInvoice.projectDescription,
                items: [{ 
                  description: "Servicio de Fabricación - Contrato " + selectedInvoice.id, 
                  amount: selectedInvoice.totalAmount 
                }]
              }} />
            </div>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}
