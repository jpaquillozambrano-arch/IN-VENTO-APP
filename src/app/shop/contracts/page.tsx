'use client';

import { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { PageHeader } from '@/components/page-header';
import { Card, CardContent } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import type { Contract, PaymentMethod } from '@/lib/types';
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
import { CheckCircle2, FileText, Printer, Receipt, ArrowRight, Eye, Wallet, PlusCircle, Hammer, Wrench, ImageIcon } from 'lucide-react';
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
        default:
            return 'secondary';
    }
};

const capitalize = (s: string) => {
    if (!s) return '';
    const str = s.replace('_', ' ');
    return str.charAt(0).toUpperCase() + str.slice(1);
}

export default function ContractsPage() {
  const { contracts, updateContract } = useAuth();
  const { toast } = useToast();
  
  const [viewingContract, setViewingContract] = useState<Contract | null>(null);
  const [selectedContract, setSelectedContract] = useState<Contract | null>(null);
  const [docType, setDocType] = useState<'factura' | 'boleta' | 'ticket'>('ticket');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('efectivo');
  const [step, setStep] = useState<'summary' | 'details' | 'preview'>('summary');
  const [isClosing, setIsClosing] = useState(false);

  const [clientDocData, setClientDocData] = useState({
    name: '',
    identifier: '',
    address: '',
    email: ''
  });

  const activeContracts = contracts
    .filter((contract) => contract.status === 'in_process')
    .sort((a, b) => b.id.localeCompare(a.id));

  const resetClosingState = () => {
    setSelectedContract(null);
    setStep('summary');
    setDocType('ticket');
    setPaymentMethod('efectivo');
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
    
    setTimeout(() => {
        window.print();
        
        const updatedContract: Contract = {
            ...selectedContract,
            status: 'completed',
            progress: 100,
            closingDocumentType: docType,
            closingDocumentData: docType === 'ticket' ? null : clientDocData,
            paymentMethod: paymentMethod,
            closedDate: new Date()
        };

        updateContract(updatedContract);
        toast({ title: 'Contrato Finalizado', description: 'El contrato ha sido entregado y cobrado.' });
        setIsClosing(false);
        resetClosingState();
    }, 500);
  };

  return (
    <>
      <PageHeader title="Contratos Activos" description="Gestiona los proyectos que están actualmente en fabricación.">
        <Button asChild>
          <Link href="/shop/contracts/new">
            <PlusCircle className="mr-2 h-4 w-4" />
            Nuevo Contrato
          </Link>
        </Button>
      </PageHeader>
      
      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>ID</TableHead>
                <TableHead>Cliente</TableHead>
                <TableHead className="hidden md:table-cell">Proyecto</TableHead>
                <TableHead>Estado</TableHead>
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
                    </TableCell>
                    <TableCell className="hidden md:table-cell max-w-sm truncate">{contract.projectDescription}</TableCell>
                    <TableCell>
                      <Badge variant={getStatusBadgeVariant(contract.status)}>{capitalize(contract.status)}</Badge>
                    </TableCell>
                    <TableCell className="text-right font-medium">${contract.totalAmount.toFixed(2)}</TableCell>
                    <TableCell className="text-right">
                        <div className="flex justify-end gap-2">
                            <Button variant="ghost" size="sm" onClick={() => setViewingContract(contract)}>
                              <Eye className="h-4 w-4" />
                            </Button>
                            <Button variant="outline" size="sm" onClick={() => setSelectedContract(contract)}>
                              <CheckCircle2 className="h-4 w-4" />
                            </Button>
                        </div>
                    </TableCell>
                  </TableRow>
                ))
              ) : (
                <TableRow><TableCell colSpan={6} className="h-24 text-center">No hay contratos activos.</TableCell></TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Impresión de Ticket Térmico */}
      {selectedContract && (
        <div id="thermal-receipt" className="hidden print:block">
            <div className="text-center mb-4 border-b border-black pb-2">
                <InventoLogo className="h-10 w-auto mx-auto mb-1" />
                <h1 className="text-lg font-bold">IN_VENTO</h1>
                <p className="text-xs">RUC: 20123456789</p>
                <p className="text-xs">Lima, Perú</p>
            </div>
            <div className="mb-4 text-xs border-b border-black pb-2">
                <p className="font-bold uppercase">{capitalize(docType)} Electrónica</p>
                <p>Nº: {docType.charAt(0).toUpperCase()}001-{selectedContract.id.slice(-6)}</p>
                <p>Fecha: {format(new Date(), 'dd/MM/yyyy HH:mm')}</p>
                <p>Pago: {capitalize(paymentMethod)}</p>
            </div>
            <div className="mb-4 text-xs border-b border-black pb-2">
                <p className="font-bold">CLIENTE: {clientDocData.name || selectedContract.client.name}</p>
                {clientDocData.identifier && <p>ID: {clientDocData.identifier}</p>}
            </div>
            <table className="w-full text-xs mb-4">
                <thead><tr className="border-b border-black"><th className="text-left">Servicio</th><th className="text-right">Total</th></tr></thead>
                <tbody><tr><td>Fabricación {selectedContract.id.slice(-4)}</td><td className="text-right">S/ {selectedContract.totalAmount.toFixed(2)}</td></tr></tbody>
            </table>
            <div className="text-xs border-t border-black pt-2 space-y-1">
                <div className="flex justify-between"><span>Total:</span><span>S/ {selectedContract.totalAmount.toFixed(2)}</span></div>
                <div className="flex justify-between"><span>Adelanto:</span><span>- S/ {selectedContract.advanceAmount.toFixed(2)}</span></div>
                <div className="flex justify-between font-bold text-sm border-t border-dashed border-black pt-1"><span>SALDO PAGADO:</span><span>S/ {(selectedContract.totalAmount - selectedContract.advanceAmount).toFixed(2)}</span></div>
            </div>
        </div>
      )}

      {/* Diálogo de Detalles */}
      <Dialog open={!!viewingContract} onOpenChange={(open) => !open && setViewingContract(null)}>
        <DialogContent className="max-w-3xl">
          <DialogHeader><DialogTitle>Detalles del Contrato</DialogTitle></DialogHeader>
          {viewingContract && (
            <div className="space-y-6">
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div><Label className="text-muted-foreground">Cliente</Label><p className="font-bold">{viewingContract.client.name}</p></div>
                <div><Label className="text-muted-foreground">Estado</Label><Badge variant="secondary">{capitalize(viewingContract.status)}</Badge></div>
              </div>
              <div><Label className="text-muted-foreground">Proyecto</Label><p className="p-3 bg-muted rounded-md">{viewingContract.projectDescription}</p></div>
              <div className="grid grid-cols-2 gap-4">
                 <div className="bg-muted/30 p-3 rounded-lg border text-sm">
                    <div className="flex justify-between"><span>Total:</span><span className="font-bold">${viewingContract.totalAmount.toFixed(2)}</span></div>
                    <div className="flex justify-between"><span>Adelanto:</span><span className="text-green-600">-${viewingContract.advanceAmount.toFixed(2)}</span></div>
                    <div className="flex justify-between border-t mt-1 pt-1 font-bold text-primary"><span>Pendiente:</span><span>${(viewingContract.totalAmount - viewingContract.advanceAmount).toFixed(2)}</span></div>
                 </div>
                 <div><Label className="text-muted-foreground">Progreso del Taller</Label><div className="flex items-center gap-2"><Progress value={viewingContract.progress} className="h-2 flex-1"/><span className="text-xs font-bold">{viewingContract.progress}%</span></div></div>
              </div>
              
              <Separator />

              <div>
                <h3 className="font-bold mb-3">Informe de Fabricación</h3>
                <div className="grid gap-4">
                   <div>
                      <Label className="text-muted-foreground flex items-center gap-2"><Hammer className="h-4 w-4" /> Materiales Usados</Label>
                      <div className="mt-1 p-2 bg-muted/50 rounded text-sm">
                        {viewingContract.usedMaterials.length > 0 ? (
                           <ul className="list-disc list-inside">
                              {viewingContract.usedMaterials.map((m, i) => <li key={i}>{m}</li>)}
                           </ul>
                        ) : <p className="text-muted-foreground italic">Sin materiales registrados.</p>}
                      </div>
                   </div>
                   <div>
                      <Label className="text-muted-foreground flex items-center gap-2"><Wrench className="h-4 w-4" /> Procedimientos realizados</Label>
                      <div className="mt-1 p-2 bg-muted/50 rounded text-sm">
                        {viewingContract.procedures.length > 0 ? (
                           <ul className="list-disc list-inside">
                              {viewingContract.procedures.map((p, i) => <li key={i}>{p}</li>)}
                           </ul>
                        ) : <p className="text-muted-foreground italic">Sin procedimientos registrados.</p>}
                      </div>
                   </div>
                   <div>
                      <Label className="text-muted-foreground flex items-center gap-2 mb-2"><ImageIcon className="h-4 w-4" /> Fotos de Progreso</Label>
                      <div className="grid grid-cols-3 gap-2">
                        {viewingContract.progressPhotos.length > 0 ? viewingContract.progressPhotos.map((photoId, i) => {
                          const photo = placeholderImageMap.get(photoId);
                          return photo ? (
                            <Image 
                              key={i} 
                              src={photo.imageUrl} 
                              alt={photo.description} 
                              width={200} 
                              height={150} 
                              className="rounded object-cover aspect-video border" 
                            />
                          ) : null;
                        }) : <p className="col-span-3 text-sm text-muted-foreground italic">No se han subido fotos de progreso.</p>}
                      </div>
                   </div>
                </div>
              </div>
            </div>
          )}
          <DialogFooter><Button onClick={() => setViewingContract(null)}>Cerrar</Button></DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Diálogo de Cierre */}
      <Dialog open={!!selectedContract} onOpenChange={(open) => !open && resetClosingState()}>
        <DialogContent className={step === 'preview' ? "max-w-4xl" : "max-w-md"}>
          <DialogHeader>
            <DialogTitle>{step === 'summary' ? 'Cierre de Contrato' : 'Datos del Cliente'}</DialogTitle>
          </DialogHeader>

          {selectedContract && (
            <div className="space-y-6">
              {step === 'summary' && (
                <>
                  <div className="bg-muted p-4 rounded-lg">
                    <p className="text-sm text-muted-foreground text-center mb-2">Saldo a Cobrar</p>
                    <p className="text-3xl font-bold text-center text-primary">${(selectedContract.totalAmount - selectedContract.advanceAmount).toFixed(2)}</p>
                  </div>

                  <div className="space-y-3">
                    <Label>Método de Pago</Label>
                    <RadioGroup value={paymentMethod} onValueChange={(v: any) => setPaymentMethod(v)} className="grid grid-cols-2 gap-2">
                        {['efectivo', 'yape', 'plin', 'visa'].map(m => (
                            <div key={m}>
                                <RadioGroupItem value={m} id={m} className="peer sr-only" />
                                <Label htmlFor={m} className="flex items-center justify-center rounded-md border-2 border-muted bg-popover p-3 hover:bg-accent peer-data-[state=checked]:border-primary peer-data-[state=checked]:text-primary capitalize text-xs">
                                    <Wallet className="mr-2 h-4 w-4" /> {m}
                                </Label>
                            </div>
                        ))}
                    </RadioGroup>
                  </div>

                  <div className="space-y-3">
                    <Label>Tipo de Comprobante a Generar</Label>
                    <RadioGroup value={docType} onValueChange={(v: any) => setDocType(v)} className="grid grid-cols-3 gap-2">
                        {['factura', 'boleta', 'ticket'].map(d => (
                             <div key={d}>
                                <RadioGroupItem value={d} id={d} className="peer sr-only" />
                                <Label htmlFor={d} className="flex flex-col items-center p-3 rounded-md border-2 border-muted hover:bg-accent peer-data-[state=checked]:border-primary text-xs">
                                    {d === 'factura' ? <FileText className="h-5 w-5 mb-1"/> : d === 'boleta' ? <Receipt className="h-5 w-5 mb-1"/> : <Printer className="h-5 w-5 mb-1"/>}
                                    {capitalize(d)}
                                </Label>
                            </div>
                        ))}
                    </RadioGroup>
                  </div>
                </>
              )}

              {step === 'details' && (
                <div className="space-y-4">
                  <div className="space-y-2">
                    <Label>{docType === 'factura' ? 'Razón Social' : 'Nombre Completo'}</Label>
                    <input className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm" value={clientDocData.name} onChange={(e) => setClientDocData({...clientDocData, name: e.target.value})} />
                  </div>
                  <div className="space-y-2">
                    <Label>{docType === 'factura' ? 'R.U.C.' : 'D.N.I.'}</Label>
                    <input className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm" value={clientDocData.identifier} onChange={(e) => setClientDocData({...clientDocData, identifier: e.target.value})} />
                  </div>
                  <div className="space-y-2">
                    <Label>Dirección</Label>
                    <input className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm" value={clientDocData.address} onChange={(e) => setClientDocData({...clientDocData, address: e.target.value})} />
                  </div>
                </div>
              )}

              {step === 'preview' && (
                <div className="max-h-[60vh] overflow-y-auto border rounded-md p-4">
                   {docType === 'factura' && <InvoicePreview data={{ clientName: clientDocData.name, clientEmail: clientDocData.email, clientRuc: clientDocData.identifier, projectDescription: selectedContract.projectDescription, items: [{ description: "Saldo final proyecto " + selectedContract.id.slice(-6), amount: selectedContract.totalAmount - selectedContract.advanceAmount }] }} />}
                   {docType === 'boleta' && <ReceiptPreview data={{ clientName: clientDocData.name, clientDni: clientDocData.identifier, clientAddress: clientDocData.address, projectDescription: selectedContract.projectDescription, items: [{ description: "Saldo final proyecto " + selectedContract.id.slice(-6), amount: selectedContract.totalAmount - selectedContract.advanceAmount }] }} />}
                   {docType === 'ticket' && <div className="p-8 text-center"><Printer className="mx-auto h-12 w-12 text-muted-foreground mb-4"/><h3 className="font-bold text-lg">TICKET DE ENTREGA</h3><p className="text-sm font-mono mt-2">ID: {selectedContract.id}<br/>Saldo Pagado: ${(selectedContract.totalAmount - selectedContract.advanceAmount).toFixed(2)}</p></div>}
                </div>
              )}
            </div>
          )}

          <DialogFooter className="flex justify-between sm:justify-between w-full">
            <Button variant="ghost" onClick={() => step === 'summary' ? resetClosingState() : setStep('summary')}>Atrás</Button>
            <div className="flex gap-2">
              {step !== 'preview' ? (
                <Button onClick={handleNextStep}>Continuar <ArrowRight className="ml-2 h-4 w-4" /></Button>
              ) : (
                <Button onClick={handleCloseContract} disabled={isClosing}>
                  <Printer className="mr-2 h-4 w-4" />
                  {isClosing ? 'Procesando...' : 'Confirmar e Imprimir'}
                </Button>
              )}
            </div>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
