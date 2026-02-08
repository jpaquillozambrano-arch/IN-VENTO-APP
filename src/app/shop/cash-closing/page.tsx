'use client';

import { useState } from 'react';
import { PageHeader } from '@/components/page-header';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { useAuth } from '@/contexts/auth-context';
import { format, isSameDay } from 'date-fns';
import { es } from 'date-fns/locale';
import { Wallet, Smartphone, CreditCard, Banknote, Landmark, CheckCircle, Calculator } from 'lucide-react';
import { Separator } from '@/components/ui/separator';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';

export default function CashClosingPage() {
  const { contracts, cashClosings, addCashClosing, user } = useAuth();
  const [notes, setNotes] = useState('');
  
  const today = new Date();
  
  // Contratos cerrados hoy
  const todayContracts = contracts.filter(c => 
    c.status === 'completed' && 
    c.closedDate && 
    isSameDay(new Date(c.closedDate), today)
  );

  const totals = todayContracts.reduce((acc, c) => {
    const amount = c.totalAmount - c.advanceAmount; // Solo el saldo pagado hoy
    const method = c.paymentMethod || 'efectivo';
    acc[method] = (acc[method] || 0) + amount;
    acc.total += amount;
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
        title="Cierre de Caja" 
        description="Resumen de ingresos diarios y cierre oficial de operaciones." 
      />

      <div className="grid gap-6 md:grid-cols-3">
        <div className="md:col-span-2 space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Ingresos del Día</CardTitle>
              <CardDescription>{format(today, "EEEE d 'de' MMMM, yyyy", { locale: es })}</CardDescription>
            </CardHeader>
            <CardContent>
               <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
                  <div className="flex flex-col items-center p-4 bg-muted rounded-lg">
                    <Banknote className="h-6 w-6 mb-2 text-green-600" />
                    <span className="text-xs text-muted-foreground">Efectivo</span>
                    <span className="font-bold">${totals.efectivo.toFixed(2)}</span>
                  </div>
                  <div className="flex flex-col items-center p-4 bg-muted rounded-lg">
                    <Smartphone className="h-6 w-6 mb-2 text-purple-600" />
                    <span className="text-xs text-muted-foreground">Yape</span>
                    <span className="font-bold">${totals.yape.toFixed(2)}</span>
                  </div>
                  <div className="flex flex-col items-center p-4 bg-muted rounded-lg">
                    <Smartphone className="h-6 w-6 mb-2 text-blue-600" />
                    <span className="text-xs text-muted-foreground">Plin</span>
                    <span className="font-bold">${totals.plin.toFixed(2)}</span>
                  </div>
                  <div className="flex flex-col items-center p-4 bg-muted rounded-lg">
                    <CreditCard className="h-6 w-6 mb-2 text-orange-600" />
                    <span className="text-xs text-muted-foreground">Visa/Mastercard</span>
                    <span className="font-bold">${totals.visa.toFixed(2)}</span>
                  </div>
               </div>

               <Separator className="my-6" />

               <h3 className="font-bold mb-4">Detalle de Cobros</h3>
               <Table>
                 <TableHeader>
                   <TableRow>
                     <TableHead>Contrato</TableHead>
                     <TableHead>Cliente</TableHead>
                     <TableHead>Método</TableHead>
                     <TableHead className="text-right">Monto (Saldo)</TableHead>
                   </TableRow>
                 </TableHeader>
                 <TableBody>
                   {todayContracts.length > 0 ? todayContracts.map(c => (
                     <TableRow key={c.id}>
                        <TableCell className="font-mono text-xs">{c.id.slice(-6)}</TableCell>
                        <TableCell>{c.client.name}</TableCell>
                        <TableCell className="capitalize">{c.paymentMethod}</TableCell>
                        <TableCell className="text-right font-medium">${(c.totalAmount - c.advanceAmount).toFixed(2)}</TableCell>
                     </TableRow>
                   )) : (
                     <TableRow><TableCell colSpan={4} className="h-24 text-center text-muted-foreground">No se han registrado cobros hoy.</TableCell></TableRow>
                   )}
                 </TableBody>
               </Table>
            </CardContent>
          </Card>
        </div>

        <div className="space-y-6">
          <Card className={hasClosedToday ? "border-primary bg-primary/5" : ""}>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                {hasClosedToday ? <CheckCircle className="text-primary" /> : <Calculator />}
                Resumen de Cierre
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex justify-between text-lg font-bold">
                <span>TOTAL CAJA:</span>
                <span className="text-primary">${totals.total.toFixed(2)}</span>
              </div>
              
              {!hasClosedToday && (
                <>
                  <div className="space-y-2">
                    <Label>Notas de Cierre</Label>
                    <Textarea 
                      placeholder="Observaciones del día..." 
                      value={notes} 
                      onChange={(e) => setNotes(e.target.value)}
                    />
                  </div>
                  <Button className="w-full" onClick={handleCashClosing} disabled={todayContracts.length === 0}>
                    Realizar Cierre Diario
                  </Button>
                </>
              )}

              {hasClosedToday && (
                <div className="p-4 bg-primary/10 rounded-md text-primary font-medium text-center">
                  Caja Cerrada por {user?.name}
                </div>
              )}
            </CardContent>
          </Card>
          
          <Card>
            <CardHeader><CardTitle className="text-sm">Últimos Cierres</CardTitle></CardHeader>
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
