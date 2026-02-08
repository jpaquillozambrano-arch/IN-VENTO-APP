'use client';

import { useState } from 'react';
import { PageHeader } from '@/components/page-header';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { useAuth } from '@/contexts/auth-context';
import { format, isSameDay } from 'date-fns';
import { es } from 'date-fns/locale';
import { Wallet, Smartphone, CreditCard, Banknote, CheckCircle, Calculator, ArrowUpCircle, CheckCircle2 } from 'lucide-react';
import { Separator } from '@/components/ui/separator';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';

export default function CashClosingPage() {
  const { contracts, cashClosings, addCashClosing, user } = useAuth();
  const [notes, setNotes] = useState('');
  
  const today = new Date();
  
  // Lógica de cálculo de ingresos del día
  const dailyTransactions = contracts.reduce((acc: any[], c) => {
    // 1. Verificar Adelantos de hoy (de cualquier contrato creado hoy)
    if (c.creationDate && isSameDay(new Date(c.creationDate), today)) {
      acc.push({
        id: c.id,
        client: c.client.name,
        type: 'adelanto',
        method: c.advancePaymentMethod || 'efectivo',
        amount: c.advanceAmount
      });
    }
    
    // 2. Verificar Saldos Finales de hoy (de contratos completados/cerrados hoy)
    if (c.status === 'completed' && c.closedDate && isSameDay(new Date(c.closedDate), today)) {
      acc.push({
        id: c.id,
        client: c.client.name,
        type: 'saldo_final',
        method: c.paymentMethod || 'efectivo',
        amount: c.totalAmount - c.advanceAmount
      });
    }
    
    return acc;
  }, []);

  const totals = dailyTransactions.reduce((acc, t) => {
    const method = t.method;
    acc[method] = (acc[method] || 0) + t.amount;
    acc.total += t.amount;
    return acc;
  }, { efectivo: 0, yape: 0, plin: 0, visa: 0, total: 0 });

  const hasClosedToday = cashClosings.some(cc => isSameDay(new Date(cc.date), today));

  const handleCashClosing = () => {
    addCashClosing({
      totals,
      notes
    });
    setNotes('');
  };

  return (
    <>
      <PageHeader 
        title="Cierre de Caja Diario" 
        description="Resumen de ingresos (adelantos y saldos finales) del día." 
      />

      <div className="grid gap-6 md:grid-cols-3">
        <div className="md:col-span-2 space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Ingresos Totales del Día</CardTitle>
              <CardDescription>{format(today, "EEEE d 'de' MMMM, yyyy", { locale: es })}</CardDescription>
            </CardHeader>
            <CardContent>
               <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
                  <div className="flex flex-col items-center p-4 bg-muted rounded-lg border">
                    <Banknote className="h-6 w-6 mb-2 text-green-600" />
                    <span className="text-xs text-muted-foreground">Efectivo</span>
                    <span className="font-bold">${totals.efectivo.toFixed(2)}</span>
                  </div>
                  <div className="flex flex-col items-center p-4 bg-muted rounded-lg border">
                    <Smartphone className="h-6 w-6 mb-2 text-purple-600" />
                    <span className="text-xs text-muted-foreground">Yape</span>
                    <span className="font-bold">${totals.yape.toFixed(2)}</span>
                  </div>
                  <div className="flex flex-col items-center p-4 bg-muted rounded-lg border">
                    <Smartphone className="h-6 w-6 mb-2 text-blue-600" />
                    <span className="text-xs text-muted-foreground">Plin</span>
                    <span className="font-bold">${totals.plin.toFixed(2)}</span>
                  </div>
                  <div className="flex flex-col items-center p-4 bg-muted rounded-lg border">
                    <CreditCard className="h-6 w-6 mb-2 text-orange-600" />
                    <span className="text-xs text-muted-foreground">Visa/Tarj.</span>
                    <span className="font-bold">${totals.visa.toFixed(2)}</span>
                  </div>
               </div>

               <Separator className="my-6" />

               <h3 className="font-bold mb-4">Detalle de Transacciones (Hoy)</h3>
               <Table>
                 <TableHeader>
                   <TableRow>
                     <TableHead>Contrato</TableHead>
                     <TableHead>Concepto</TableHead>
                     <TableHead>Método</TableHead>
                     <TableHead className="text-right">Monto</TableHead>
                   </TableRow>
                 </TableHeader>
                 <TableBody>
                   {dailyTransactions.length > 0 ? dailyTransactions.map((t, idx) => (
                     <TableRow key={`${t.id}-${idx}`}>
                        <TableCell>
                            <div className="font-medium">{t.client}</div>
                            <div className="text-[10px] font-mono text-muted-foreground">{t.id.slice(-6)}</div>
                        </TableCell>
                        <TableCell>
                            {t.type === 'adelanto' ? (
                                <Badge variant="outline" className="text-blue-600 border-blue-200 bg-blue-50">
                                    <ArrowUpCircle className="mr-1 h-3 w-3" /> Adelanto
                                </Badge>
                            ) : (
                                <Badge variant="outline" className="text-green-600 border-green-200 bg-green-50">
                                    <CheckCircle2 className="mr-1 h-3 w-3" /> Saldo Final
                                </Badge>
                            )}
                        </TableCell>
                        <TableCell className="capitalize text-xs">{t.method}</TableCell>
                        <TableCell className="text-right font-medium">${t.amount.toFixed(2)}</TableCell>
                     </TableRow>
                   )) : (
                     <TableRow><TableCell colSpan={4} className="h-24 text-center text-muted-foreground">No hay transacciones registradas hoy.</TableCell></TableRow>
                   )}
                 </TableBody>
               </Table>
            </CardContent>
          </Card>
        </div>

        <div className="space-y-6">
          <Card className={hasClosedToday ? "border-primary bg-primary/5" : "border-accent shadow-md"}>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                {hasClosedToday ? <CheckCircle className="text-primary" /> : <Calculator className="text-accent" />}
                Resumen de Cierre
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex justify-between text-2xl font-bold border-b pb-2">
                <span>TOTAL:</span>
                <span className="text-primary">${totals.total.toFixed(2)}</span>
              </div>
              
              {!hasClosedToday && (
                <>
                  <div className="space-y-2">
                    <Label>Notas del Turno</Label>
                    <Textarea 
                      placeholder="Observaciones sobre los cobros de hoy..." 
                      value={notes} 
                      onChange={(e) => setNotes(e.target.value)}
                    />
                  </div>
                  <Button className="w-full h-12 text-lg" onClick={handleCashClosing} disabled={dailyTransactions.length === 0}>
                    Cerrar Caja Hoy
                  </Button>
                </>
              )}

              {hasClosedToday && (
                <div className="p-4 bg-primary/10 rounded-md text-primary font-medium text-center border border-primary/20">
                  Caja Cerrada por {user?.name}
                </div>
              )}
            </CardContent>
          </Card>
          
          <Card>
            <CardHeader><CardTitle className="text-sm">Historial de Cierres</CardTitle></CardHeader>
            <CardContent className="p-0">
               <Table>
                 <TableBody>
                   {cashClosings.slice(0, 5).map(cc => (
                     <TableRow key={cc.id}>
                        <TableCell className="text-xs">{format(new Date(cc.date), 'dd/MM/yy')}</TableCell>
                        <TableCell className="text-right font-bold text-xs">${cc.totals.total.toFixed(2)}</TableCell>
                     </TableRow>
                   ))}
                 </TableBody>
               </Table>
            </CardContent>
          </Card>
        </div>
      </div>
    </>
  );
}
