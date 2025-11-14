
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
import { format, isSameDay, isBefore, startOfToday, isWithinInterval, addDays } from 'date-fns';
import { es } from 'date-fns/locale';
import { ArrowRight, Calendar as CalendarIcon, AlertTriangle, CheckCircle } from 'lucide-react';

const getPriorityClass = (date: Date): string => {
  const today = startOfToday();
  if (isSameDay(date, today)) return 'bg-destructive text-destructive-foreground';
  if (isBefore(date, today)) return 'bg-destructive/80 text-destructive-foreground';
  if (isWithinInterval(date, { start: today, end: addDays(today, 7) })) return 'bg-amber-500 text-amber-foreground';
  return 'bg-primary text-primary-foreground';
}

const getPriorityForList = (date: Date): 'destructive' | 'warning' | 'default' => {
  const today = start_of_today();
  if (isBefore(date, today)) return 'destructive';
  if (isSameDay(date, today)) return 'destructive';
  if (isWithinInterval(date, { start: today, end: addDays(today, 7) })) return 'warning';
  return 'default';
};

const PriorityBadge = ({ date }: { date: Date }) => {
    const today = start_of_today();
    if (isBefore(date, today)) {
        return <Badge variant="destructive" className="flex-shrink-0"><AlertTriangle className="mr-1" /> Vencido</Badge>;
    }
    if (isSameDay(date, today)) {
        return <Badge variant="destructive" className="flex-shrink-0"><AlertTriangle className="mr-1" /> Vence Hoy</Badge>;
    }
    if (isWithinInterval(date, { start: today, end: addDays(today, 7) })) {
        const remaining = formatDistanceStrict(date, today, { locale: es });
        return <Badge variant="secondary" className="border-amber-500/50 text-amber-600 flex-shrink-0"><CalendarIcon className="mr-1" /> Vence en {remaining}</Badge>;
    }
    return <Badge variant="outline" className="flex-shrink_0">Vence el {format(date, 'd MMM', { locale: es })}</Badge>
}

// These imports were added because they were missing for the component's functionality
import { start_of_today, formatDistanceStrict } from 'date-fns';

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
      <div className="grid gap-8 md:grid-cols-3">
        <Card className="md:col-span-2">
            <CardHeader>
                <CardTitle className="flex items-center gap-2"><CalendarIcon/> Calendario de Entregas</CardTitle>
                <CardDescription>Haz clic en una fecha para ver los contratos que vencen ese día.</CardDescription>
            </CardHeader>
            <CardContent className="flex justify-center">
               <Calendar
                mode="single"
                selected={selectedDate}
                onSelect={setSelectedDate}
                locale={es}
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
                             return (
                                <div className={cn("relative flex items-center justify-center h-full w-full")}>
                                   <span className={cn("absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 h-8 w-8 rounded-full", priorityClass, {"ring-2 ring-ring": isSameDay(props.date, selectedDate || new Date())})}></span>
                                   <span className="relative z-10">{props.date.getDate()}</span>
                                </div>
                             )
                        }
                        return <div className="h-full w-full flex items-center justify-center">{props.date.getDate()}</div>
                    }
                }}
               />
            </CardContent>
        </Card>
        <Card className="md:col-span-1">
            <CardHeader>
                <CardTitle>Contratos para el {selectedDate ? format(selectedDate, 'd MMM, yyyy', { locale: es }) : 'Día'}</CardTitle>
                <CardDescription>Proyectos que vencen en la fecha seleccionada.</CardDescription>
            </CardHeader>
            <CardContent>
                {contractsByDay.length > 0 ? (
                    <div className="space-y-4">
                        {contractsByDay.map(contract => (
                           <Link href={`/workshop/contracts/${contract.id}`} key={contract.id} className="block p-4 rounded-lg border hover:bg-muted/50 transition-colors">
                              <div className="flex justify-between items-center">
                                  <div>
                                      <p className="font-medium truncate">{contract.projectDescription}</p>
                                      <p className="text-sm text-muted-foreground">Cliente: {contract.client.name}</p>
                                  </div>
                                  <ArrowRight className="h-5 w-5 text-muted-foreground shrink-0"/>
                              </div>
                           </Link>
                        ))}
                    </div>
                ) : (
                    <div className="flex flex-col items-center justify-center text-center p-8 border-2 border-dashed rounded-lg h-full">
                        <CheckCircle className="h-10 w-10 text-muted-foreground mb-2"/>
                        <p className="font-semibold">No hay entregas</p>
                        <p className="text-sm text-muted-foreground">No hay contratos que venzan en este día.</p>
                    </div>
                )}
            </CardContent>
        </Card>
      </div>
    </>
  );
}
