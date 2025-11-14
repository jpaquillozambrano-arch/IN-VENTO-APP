
'use client'

import { useState } from 'react';
import Link from 'next/link';
import { useAuth } from '@/contexts/auth-context';
import { PageHeader } from '@/components/page-header';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { getContractsForWorkshop } from '@/lib/mock-data';
import type { Contract } from '@/lib/types';
import { Calendar } from '@/components/ui/calendar';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';
import { format, isSameDay, isBefore, startOfToday, isWithinInterval, addDays, formatDistanceToNowStrict } from 'date-fns';
import { es } from 'date-fns/locale';
import { ArrowRight, Calendar as CalendarIcon, AlertTriangle, CheckCircle } from 'lucide-react';

const getPriorityClass = (date: Date): string => {
  const today = startOfToday();
  const diff = addDays(date, 1).getTime() - today.getTime();
  const daysRemaining = Math.ceil(diff / (1000 * 60 * 60 * 24));
  
  if (daysRemaining <= 1) return 'bg-red-500 text-white'; // Red for 1 day or less
  if (daysRemaining === 2) return 'bg-amber-500 text-white'; // Amber for 2 days
  if (daysRemaining === 3) return 'bg-orange-500 text-white'; // Orange for 3 days
  if (daysRemaining === 4) return 'bg-yellow-500 text-black'; // Yellow for 4 days
  return 'bg-green-500 text-white'; // Green for 5+ days
}

const PriorityBadge = ({ date }: { date: Date }) => {
    const today = startOfToday();
    const isPast = isBefore(date, today) && !isSameDay(date, today);

    if (isPast) {
        return <Badge variant="destructive"><AlertTriangle className="mr-1" /> Vencido</Badge>;
    }

    const remaining = formatDistanceToNowStrict(date, { locale: es, addSuffix: true });
    
    if (isSameDay(date, today)) {
        return <Badge variant="destructive"><AlertTriangle className="mr-1" /> Vence Hoy</Badge>;
    }
    
    return <Badge variant="outline">Vence {remaining}</Badge>
}

export default function WorkshopDashboard() {
  const { user } = useAuth();
  const [selectedDate, setSelectedDate] = useState<Date | undefined>(new Date());
  
  const contracts = user ? getContractsForWorkshop(user.id) : [];

  const activeContracts = contracts
    .filter(c => c.status === 'in_process')
    .sort((a, b) => a.deliveryDate.getTime() - b.deliveryDate.getTime());
  
  const contractsByDay = activeContracts.filter(contract => 
    selectedDate && isSameDay(contract.deliveryDate, selectedDate)
  );

  const deliveryDates = activeContracts.map(c => c.deliveryDate);

  return (
    <>
      <PageHeader title="Panel de Control del Taller" description="Un calendario con las próximas fechas de entrega." />
      <div className="grid gap-8 grid-cols-1">
        <Card className="col-span-1 lg:col-span-2">
            <CardHeader>
                <CardTitle className="flex items-center gap-2"><CalendarIcon/> Calendario de Entregas</CardTitle>
                <CardDescription>Haz clic en una fecha para ver los contratos que vencen ese día. Los colores indican la prioridad.</CardDescription>
            </CardHeader>
            <CardContent className="flex justify-center">
               <Calendar
                mode="single"
                selected={selectedDate}
                onSelect={setSelectedDate}
                locale={es}
                className="w-full"
                modifiers={{
                    deliveryDay: deliveryDates,
                }}
                modifiersClassNames={{
                    deliveryDay: 'relative',
                }}
                components={{
                    DayContent: (props) => {
                        const isDeliveryDay = deliveryDates.some(d => isSameDay(props.date, d));
                        if (isDeliveryDay) {
                             const priorityClass = getPriorityClass(props.date);
                             const isSelected = selectedDate && isSameDay(props.date, selectedDate);
                             return (
                                <div className={cn("relative flex items-center justify-center h-full w-full")}>
                                   <span className={cn(
                                       "absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 h-9 w-9 rounded-full", 
                                       priorityClass,
                                       {"ring-2 ring-ring ring-offset-2": isSelected}
                                    )}></span>
                                   <span className={cn("relative z-10 font-bold", priorityClass.includes('text-white') ? 'text-white' : 'text-black')}>{props.date.getDate()}</span>
                                </div>
                             )
                        }
                        return <div className="h-9 w-9 flex items-center justify-center">{props.date.getDate()}</div>
                    }
                }}
               />
            </CardContent>
        </Card>
        
        <div>
            <h2 className="text-xl font-bold mb-4">Contratos para el {selectedDate ? format(selectedDate, 'd MMM, yyyy', { locale: es }) : 'Día'}</h2>
            {contractsByDay.length > 0 ? (
                <div className="space-y-3">
                    {contractsByDay.map(contract => (
                       <Link href={`/workshop/contracts/${contract.id}`} key={contract.id} className="block p-4 rounded-lg border bg-card hover:bg-muted/50 transition-colors shadow-sm">
                          <div className="flex justify-between items-start gap-4">
                              <div className="flex-1">
                                  <p className="font-semibold">{contract.projectDescription}</p>
                                  <p className="text-sm text-muted-foreground">Cliente: {contract.client.name}</p>
                                  <div className="mt-2">
                                     <PriorityBadge date={contract.deliveryDate} />
                                  </div>
                              </div>
                              <ArrowRight className="h-5 w-5 text-muted-foreground shrink-0 mt-1"/>
                          </div>
                       </Link>
                    ))}
                </div>
            ) : (
                <div className="flex flex-col items-center justify-center text-center p-8 border-2 border-dashed rounded-lg bg-card h-full min-h-[150px]">
                    <CheckCircle className="h-10 w-10 text-muted-foreground mb-2"/>
                    <p className="font-semibold">No hay entregas</p>
                    <p className="text-sm text-muted-foreground">No hay contratos que venzan en este día.</p>
                </div>
            )}
        </div>
      </div>
    </>
  );
}
