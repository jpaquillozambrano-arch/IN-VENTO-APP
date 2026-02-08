'use client';

import { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { PageHeader } from '@/components/page-header';
import { Card, CardContent } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import type { Contract } from '@/lib/types';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/contexts/auth-context';
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle, 
  DialogDescription, 
  DialogFooter
} from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { useToast } from '@/hooks/use-toast';
import { CheckCircle2, FileText, Printer, Receipt, ArrowRight, ArrowLeft, Eye, Hammer, Wrench, ImageIcon, SeparatorHorizontal } from 'lucide-react';
import { InvoicePreview } from '@/components/shop/invoice-preview';
import { ReceiptPreview } from '@/components/shop/receipt-preview';
import { InventoLogo } from '@/components/icons';
import { Progress } from '@/components/ui/progress';
import { PlaceHolderImages } from '@/lib/placeholder-images';
import { Separator } from '@/components/ui/separator';

const placeholderImageMap = new Map(PlaceHolderImages.map(p => [p.id, p]));

const getStatusBadgeVariant = (status: Contract['status']): 'default' | 'secondary' => {
    switch (status) {
        case 'completed':
            return 'default';
        case 'in_process':
            return 'secondary';
        default:
            return 'secondary';
    }
};

const capitalize = (s: string) => {
    const str = s.replace('_', ' ');
    return str.charAt(0).toUpperCase() + str.slice(1);
}

export default function ContractsPage() {
  const { contracts, updateContract } = useAuth();
  const { toast } = useToast();
  
  // States for viewing details
  const [viewingContract, setViewingContract] = useState<Contract | null>(null);

  // States for the closing process
  const [selectedContract, setSelectedContract] = useState<Contract | null>(null);
  const [docType, setDocType] = useState<'factura' | 'boleta' | 'ticket'>('ticket');
  const [step, setStep] = useState<'summary' | 'details' | 'preview'>('summary');
  const [isClosing, setIsClosing] = useState(false);

  // States for client data in the document
  const [clientDocData, setClientDocData] = useState({
    name: '',
    identifier: '', // RUC or DNI
    address: '',
    email: ''
  });

  // Filter only active contracts (in_process) and sort them by ID descending (newest first)
  const activeContracts = contracts
    .filter((contract) => contract.status === 'in_process')
    .sort((a, b) => b.id.localeCompare(a.id));

  const resetClosingState = () => {
    setSelectedContract(null);
    setStep('summary');
    setDocType('ticket');
    setClientDocData({ name: '', identifier: '', address: '', email: '' });
  };

  const handleNextStep = () => {
    if (step === 'summary') {
      if (docType === 'ticket') {
        setStep('preview');
      } else {
        setClientDocData({
          name: selectedContract?.client.name || '',
          email: selectedContract?.client.email || '',
          identifier: '',
          address: ''
        });
        setStep('details');
      }
    } else if (step === 'details') {
      setStep('preview');
    }
  };

  const handleCloseContract = () => {
    if (!selectedContract) return;
    
    setIsClosing(true);
    
    // Trigger Print
    setTimeout(() => {
        window.print();
        
        const updatedContract: Contract = {
            ...selectedContract,
            status: 'completed',
            progress: 100,
            closingDocumentType: docType,
            closingDocumentData: docType === 'ticket' ? null : clientDocData
        };

        updateContract(updatedContract);
        
        toast({
            title: 'Contrato Finalizado',
            description: `El contrato ${selectedContract.id} ha sido entregado y el comprobante ha sido enviado a la cola de impresión.`,
        });

        setIsClosing(false);
        resetClosingState();
    }, 500);
  };

  const progressPhotos = viewingContract?.progressPhotos?.map(id => placeholderImageMap.get(id)).filter(Boolean) || [];

  return (
    <>
      <PageHeader 
        title="Contratos Activos" 
        description="Gestiona y rastrea los proyectos que se encuentran actualmente en fabricación o pendientes de entrega."
      >
        <Button asChild>
          <Link href="/shop/contracts/new">Nuevo Contrato</Link>
        </Button>
      </PageHeader>
      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>ID de Contrato</TableHead>
                <TableHead>Cliente</TableHead>
                <TableHead className="hidden md:table-cell">Proyecto</TableHead>
                <TableHead>Estado</TableHead>
                <TableHead className="hidden md:table-cell text-right">Fecha de Entrega</TableHead>
                <TableHead className="text-right">Monto</TableHead>
                <TableHead className="text-right">Acciones</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {activeContracts.length > 0 ? (
                activeContracts.map((contract) => (
                  <TableRow key={contract.id}>
                    <TableCell className="font-mono text-xs">{contract.id}</TableCell>
                    <TableCell>
                      <div className="font-medium">{contract.client.name}</div>
                      <div className="text-xs text-muted-foreground">{contract.client.email}</div>
                    </TableCell>
                    <TableCell className="hidden md:table-cell max-w-sm truncate">{contract.projectDescription}</TableCell>
                    <TableCell>
                      <Badge variant={getStatusBadgeVariant(contract.status)}>{capitalize(contract.status)}</Badge>
                    </TableCell>
                    <TableCell className="hidden md:table-cell text-right text-sm">
                      {format(new Date(contract.deliveryDate), 'd MMM, yyyy HH:mm', { locale: es })}
                    </TableCell>
                    <TableCell className="text-right font-medium">${contract.totalAmount.toFixed(2)}</TableCell>
                    <TableCell className="text-right">
                        <div className="flex justify-end gap-2">
                            <Button 
                              variant="ghost" 
                              size="sm"
                              onClick={() => setViewingContract(contract)}
                            >
                              <Eye className="mr-2 h-4 w-4" />
                              Ver
                            </Button>
                            <Button 
                              variant="outline" 
                              size="sm" 
                              className="hover:bg-primary hover:text-primary-foreground"
                              onClick={() => setSelectedContract(contract)}
                            >
                              <CheckCircle2 className="mr-2 h-4 w-4" />
                              Cerrar
                            </Button>
                        </div>
                    </TableCell>
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan={7} className="h-24 text-center text-muted-foreground">
                    No hay contratos activos en este momento.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Printable Thermal Receipt (Visible only during print) */}
      {selectedContract && (
        <div id="thermal-receipt" className="hidden print:block">
            <div className="text-center mb-4 border-b border-black pb-2">
                <div className="flex justify-center mb-1">
                    <InventoLogo className="h-10 w-auto" />
                </div>
                <h1 className="text-lg font-bold">IN_VENTO</h1>
                <p className="text-xs">RUC: 20123456789</p>
                <p className="text-xs">Av. Principal 123, Miraflores</p>
                <p className="text-xs">Lima, Perú</p>
            </div>
            
            <div className="mb-4 text-xs border-b border-black pb-2">
                <p className="font-bold uppercase mb-1">{capitalize(docType)} Electrónica</p>
                <p>Nº: {docType.charAt(0).toUpperCase()}001-{selectedContract.id.slice(-6)}</p>
                <p>Fecha: {format(new Date(), 'dd/MM/yyyy HH:mm')}</p>
            </div>

            <div className="mb-4 text-xs border-b border-black pb-2">
                <p className="font-bold">CLIENTE:</p>
                <p>{clientDocData.name || selectedContract.client.name}</p>
                {clientDocData.identifier && (
                    <p>{docType === 'factura' ? 'RUC:' : 'DNI:'} {clientDocData.identifier}</p>
                )}
                {clientDocData.address && <p>{clientDocData.address}</p>}
            </div>

            <table className="w-full text-xs mb-4">
                <thead>
                    <tr className="border-b border-black">
                        <th className="text-left pb-1">Desc.</th>
                        <th className="text-right pb-1">Total</th>
                    </tr>
                </thead>
                <tbody>
                    <tr>
                        <td className="pt-1">Servicio de Fabricación</td>
                        <td className="pt-1 text-right">S/ {selectedContract.totalAmount.toFixed(2)}</td>
                    </tr>
                    <tr className="text-[9pt] italic">
                        <td colSpan={2}>{selectedContract.projectDescription}</td>
                    </tr>
                </tbody>
            </table>

            <div className="text-xs border-t border-black pt-2 space-y-1">
                <div className="flex justify-between">
                    <span>Monto Total:</span>
                    <span>S/ {selectedContract.totalAmount.toFixed(2)}</span>
                </div>
                <div className="flex justify-between">
                    <span>Adelanto:</span>
                    <span>- S/ {selectedContract.advanceAmount.toFixed(2)}</span>
                </div>
                <div className="flex justify-between font-bold text-sm border-t border-dashed border-black pt-1">
                    <span>SALDO PAGADO:</span>
                    <span>S/ {(selectedContract.totalAmount - selectedContract.advanceAmount).toFixed(2)}</span>
                </div>
            </div>

            <div className="mt-6 text-center text-[8pt] italic">
                <p>¡Gracias por confiar en IN_VENTO!</p>
                <p>Representación impresa de {capitalize(docType)} Electrónica.</p>
            </div>
        </div>
      )}

      {/* Diálogo de Detalles del Contrato */}
      <Dialog open={!!viewingContract} onOpenChange={(open) => !open && setViewingContract(null)}>
        <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Detalles del Contrato</DialogTitle>
            <DialogDescription>Información completa del proyecto y el cliente.</DialogDescription>
          </DialogHeader>
          {viewingContract && (
            <div className="space-y-6 py-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <Label className="text-muted-foreground">ID del Contrato</Label>
                  <p className="font-mono text-sm">{viewingContract.id}</p>
                </div>
                <div className="space-y-1">
                  <Label className="text-muted-foreground">Estado</Label>
                  <div>
                    <Badge variant={getStatusBadgeVariant(viewingContract.status)}>{capitalize(viewingContract.status)}</Badge>
                  </div>
                </div>
              </div>

              <div className="space-y-2">
                <Label className="text-muted-foreground">Cliente</Label>
                <p className="font-semibold text-lg">{viewingContract.client.name}</p>
                <p className="text-sm text-muted-foreground">{viewingContract.client.email} | {viewingContract.client.phone}</p>
              </div>

              <div className="space-y-2">
                <Label className="text-muted-foreground">Descripción del Proyecto</Label>
                <div className="p-3 bg-muted rounded-md text-sm">
                  {viewingContract.projectDescription}
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <Label className="text-muted-foreground font-bold">Resumen Financiero</Label>
                  <div className="space-y-1 text-sm bg-muted/30 p-3 rounded-lg border">
                    <div className="flex justify-between">
                      <span>Total:</span>
                      <span className="font-semibold">${viewingContract.totalAmount.toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between text-green-600">
                      <span>Adelanto:</span>
                      <span>-${viewingContract.advanceAmount.toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between border-t pt-1 font-bold text-primary text-base">
                      <span>Saldo Pendiente:</span>
                      <span>${(viewingContract.totalAmount - viewingContract.advanceAmount).toFixed(2)}</span>
                    </div>
                  </div>
                </div>
                <div className="space-y-2">
                  <Label className="text-muted-foreground font-bold">Progreso en Taller</Label>
                  <div className="flex items-center gap-3">
                    <Progress value={viewingContract.progress} className="h-2 flex-1" />
                    <span className="text-sm font-bold">{viewingContract.progress}%</span>
                  </div>
                  <p className="text-xs text-muted-foreground italic">
                    {viewingContract.progress < 100 ? 'El proyecto aún está en proceso de fabricación.' : 'El proyecto está listo para ser entregado.'}
                  </p>
                </div>
              </div>

              <Separator />

              {/* INFORME DEL TALLER */}
              <div className="space-y-6">
                 <h3 className="font-bold flex items-center gap-2 text-primary">
                   <Hammer className="h-5 w-5" /> Informe de Fabricación
                 </h3>
                 
                 <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-3">
                      <Label className="flex items-center gap-2"><Wrench className="h-4 w-4" /> Materiales Usados</Label>
                      {viewingContract.usedMaterials && viewingContract.usedMaterials.length > 0 ? (
                        <ul className="text-sm list-disc list-inside space-y-1 bg-muted/50 p-3 rounded-md">
                          {viewingContract.usedMaterials.map((material, i) => (
                            <li key={i}>{material}</li>
                          ))}
                        </ul>
                      ) : (
                        <p className="text-sm text-muted-foreground italic">No se han registrado materiales aún.</p>
                      )}
                    </div>

                    <div className="space-y-3">
                      <Label className="flex items-center gap-2"><CheckCircle2 className="h-4 w-4" /> Procedimientos</Label>
                      {viewingContract.procedures && viewingContract.procedures.length > 0 ? (
                        <ul className="text-sm list-disc list-inside space-y-1 bg-muted/50 p-3 rounded-md">
                          {viewingContract.procedures.map((proc, i) => (
                            <li key={i}>{proc}</li>
                          ))}
                        </ul>
                      ) : (
                        <p className="text-sm text-muted-foreground italic">No se han registrado procedimientos aún.</p>
                      )}
                    </div>
                 </div>

                 <div className="space-y-3">
                    <Label className="flex items-center gap-2"><ImageIcon className="h-4 w-4" /> Evidencias de Progreso</Label>
                    {progressPhotos.length > 0 ? (
                      <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                        {progressPhotos.map((photo) => photo && (
                          <div key={photo.id} className="rounded-lg overflow-hidden border group relative">
                              <Image
                                src={photo.imageUrl}
                                alt={photo.description}
                                width={600}
                                height={400}
                                data-ai-hint={photo.imageHint}
                                className="aspect-video object-cover transition-transform group-hover:scale-105"
                              />
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div className="h-24 flex items-center justify-center border-2 border-dashed rounded-lg bg-muted/20">
                        <p className="text-sm text-muted-foreground italic">No hay fotos de progreso disponibles.</p>
                      </div>
                    )}
                 </div>
              </div>
            </div>
          )}
          <DialogFooter className="sticky bottom-0 bg-background pt-4 border-t">
            <Button variant="outline" onClick={() => setViewingContract(null)}>Cerrar</Button>
            {viewingContract && (
                <Button onClick={() => { setViewingContract(null); setSelectedContract(viewingContract); }}>
                    Pasar a Cierre y Entrega
                </Button>
            )}
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Diálogo de Cierre de Contrato */}
      <Dialog open={!!selectedContract} onOpenChange={(open) => !open && resetClosingState()}>
        <DialogContent className={step === 'preview' ? "max-w-4xl" : "max-w-md"}>
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <CheckCircle2 className="text-primary h-6 w-6" />
              {step === 'summary' && 'Finalizar y Entregar Proyecto'}
              {step === 'details' && `Datos para la ${capitalize(docType)}`}
              {step === 'preview' && 'Previsualización del Comprobante'}
            </DialogTitle>
            <DialogDescription>
              {step === 'summary' && 'Confirma la entrega del producto y el cobro del saldo restante.'}
              {step === 'details' && 'Completa la información del cliente para generar el documento legal.'}
              {step === 'preview' && 'Revisa el documento antes de finalizar el contrato.'}
            </DialogDescription>
          </DialogHeader>

          {selectedContract && (
            <div className="space-y-6 py-4">
              {/* STEP 1: SUMMARY & DOC TYPE */}
              {step === 'summary' && (
                <>
                  <div className="bg-muted p-4 rounded-lg space-y-2">
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">Total del Proyecto:</span>
                      <span className="font-semibold">${selectedContract.totalAmount.toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">Adelanto pagado:</span>
                      <span className="text-green-600">-${selectedContract.advanceAmount.toFixed(2)}</span>
                    </div>
                    <div className="border-t pt-2 flex justify-between text-base font-bold">
                      <span>Saldo a Pagar:</span>
                      <span className="text-primary">${(selectedContract.totalAmount - selectedContract.advanceAmount).toFixed(2)}</span>
                    </div>
                  </div>

                  <div className="space-y-3">
                    <Label>Tipo de Comprobante a Generar</Label>
                    <RadioGroup value={docType} onValueChange={(v: any) => setDocType(v)} className="grid grid-cols-3 gap-2">
                      <div>
                        <RadioGroupItem value="factura" id="factura" className="peer sr-only" />
                        <Label
                          htmlFor="factura"
                          className="flex flex-col items-center justify-between rounded-md border-2 border-muted bg-popover p-4 hover:bg-accent hover:text-accent-foreground peer-data-[state=checked]:border-primary [&:has([data-state=checked])]:border-primary text-xs text-center"
                        >
                          <FileText className="mb-2 h-6 w-6" />
                          Factura
                        </Label>
                      </div>
                      <div>
                        <RadioGroupItem value="boleta" id="boleta" className="peer sr-only" />
                        <Label
                          htmlFor="boleta"
                          className="flex flex-col items-center justify-between rounded-md border-2 border-muted bg-popover p-4 hover:bg-accent hover:text-accent-foreground peer-data-[state=checked]:border-primary [&:has([data-state=checked])]:border-primary text-xs text-center"
                        >
                          <Receipt className="mb-2 h-6 w-6" />
                          Boleta
                        </Label>
                      </div>
                      <div>
                        <RadioGroupItem value="ticket" id="ticket" className="peer sr-only" />
                        <Label
                          htmlFor="ticket"
                          className="flex flex-col items-center justify-between rounded-md border-2 border-muted bg-popover p-4 hover:bg-accent hover:text-accent-foreground peer-data-[state=checked]:border-primary [&:has([data-state=checked])]:border-primary text-xs text-center"
                        >
                          <Printer className="mb-2 h-6 w-6" />
                          Ticket
                        </Label>
                      </div>
                    </RadioGroup>
                  </div>
                </>
              )}

              {/* STEP 2: DETAILS FORM */}
              {step === 'details' && (
                <div className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="client-name">Nombre / Razón Social</Label>
                    <input 
                      id="client-name" 
                      className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                      value={clientDocData.name} 
                      onChange={(e) => setClientDocData({...clientDocData, name: e.target.value})}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="identifier">{docType === 'factura' ? 'R.U.C.' : 'D.N.I.'}</Label>
                    <input 
                      id="identifier" 
                      className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                      placeholder={docType === 'factura' ? '20XXXXXXXXX' : 'XXXXXXXX'}
                      value={clientDocData.identifier} 
                      onChange={(e) => setClientDocData({...clientDocData, identifier: e.target.value})}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="address">Dirección</Label>
                    <input 
                      id="address" 
                      className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                      placeholder="Av. Ejemplo 123..."
                      value={clientDocData.address} 
                      onChange={(e) => setClientDocData({...clientDocData, address: e.target.value})}
                    />
                  </div>
                </div>
              )}

              {/* STEP 3: PREVIEW */}
              {step === 'preview' && (
                <div className="max-h-[60vh] overflow-y-auto border rounded-md p-4">
                   {docType === 'factura' && (
                     <InvoicePreview data={{
                        clientName: clientDocData.name,
                        clientEmail: clientDocData.email,
                        clientRuc: clientDocData.identifier,
                        projectDescription: selectedContract.projectDescription,
                        items: [{ description: "Saldo de Contrato " + selectedContract.id, amount: selectedContract.totalAmount - selectedContract.advanceAmount }]
                     }} />
                   )}
                   {docType === 'boleta' && (
                     <ReceiptPreview data={{
                        clientName: clientDocData.name,
                        clientDni: clientDocData.identifier,
                        clientAddress: clientDocData.address,
                        projectDescription: selectedContract.projectDescription,
                        items: [{ description: "Saldo de Contrato " + selectedContract.id, amount: selectedContract.totalAmount - selectedContract.advanceAmount }]
                     }} />
                   )}
                   {docType === 'ticket' && (
                     <div className="p-8 text-center space-y-4">
                        <Printer className="mx-auto h-12 w-12 text-muted-foreground" />
                        <h3 className="font-bold text-lg">Ticket de Entrega</h3>
                        <div className="text-left bg-muted p-4 rounded-md font-mono text-sm">
                           <p>ID: {selectedContract.id}</p>
                           <p>Cliente: {selectedContract.client.name}</p>
                           <p>Total: ${selectedContract.totalAmount.toFixed(2)}</p>
                           <p>Saldo Pagado: ${(selectedContract.totalAmount - selectedContract.advanceAmount).toFixed(2)}</p>
                           <p className="mt-2 border-t pt-2 text-center font-bold">PAGADO COMPLETAMENTE</p>
                        </div>
                     </div>
                   )}
                </div>
              )}
            </div>
          )}

          <DialogFooter className="flex justify-between sm:justify-between w-full">
            <div>
              {step !== 'summary' && (
                <Button variant="ghost" onClick={() => setStep(step === 'preview' && docType === 'ticket' ? 'summary' : step === 'preview' ? 'details' : 'summary')}>
                  <ArrowLeft className="mr-2 h-4 w-4" /> Atrás
                </Button>
              )}
            </div>
            <div className="flex gap-2">
              <Button variant="ghost" onClick={resetClosingState} disabled={isClosing}>
                Cancelar
              </Button>
              {step !== 'preview' ? (
                <Button onClick={handleNextStep}>
                  Continuar <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
              ) : (
                <Button onClick={handleCloseContract} disabled={isClosing}>
                  <Printer className="mr-2 h-4 w-4" />
                  {isClosing ? 'Procesando...' : 'Confirmar, Imprimir y Cerrar'}
                </Button>
              )}
            </div>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
