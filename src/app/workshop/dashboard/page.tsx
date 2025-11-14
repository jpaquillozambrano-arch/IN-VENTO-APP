'use client'

import { useState } from 'react';
import Link from 'next/link';
import { useAuth } from '@/contexts/auth-context';
import { PageHeader } from '@/components/page-header';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Calendar } from '@/components/ui/calendar';
import { getContractsForWorkshop } from '@/lib/mock-data';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';
import { format, isSameDay, startOfToday, differenceInCalendarDays, endOfDay } from 'date-fns';
import { es } from 'date-fns/locale';
import { AlertTriangle, ArrowRight, Calendar as CalendarIcon, CheckCircle } from 'lucide-react';
import type { Contract } from '@/lib/types';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';

const getPriorityForDay = (date: Date): { className: string, style: React.CSSProperties } => {
    const today = startOfToday();
    const daysUntilDue = differenceInCalendarDays(endOfDay(date), today);

    if (daysUntilDue < 0) {
        return { className: 'bg-destructive/80 text-destructive-foreground hover:bg-destructive/90', style: {}}; // Vencido
    }
    switch (daysUntilDue) {
        case 0:
            return { className: 'bg-destructive text-destructive-foreground hover:bg-destructive/90', style: {}}; // Hoy
        case 1:
            return { className: 'bg-amber-500 text-white hover:bg-amber-600', style: {}}; // Ámbar/Naranja Oscuro
        case 2:
            return { className: 'bg-orange-500 text-white hover:bg-orange-600', style: {}}; // Naranja
        case 3:
             return { className: 'bg-yellow-500 text-black hover:bg-yellow-600', style: {}}; // Amarillo
        default:
            return { className: 'bg-green-500 text-white hover:bg-green-600', style: {}}; // Verde
    }
};

const PriorityBadge = ({ date }: { date: Date }) => {
    const today = startOfToday();
    const isPast = differenceInCalendarDays(date, today) < 0;

    if (isPast) {
        return <Badge variant="destructive" className="whitespace-nowrap"><AlertTriangle className="mr-1 h-3 w-3" /> Vencido</Badge>;
    }
    
    if (isSameDay(date, today)) {
        return <Badge variant="destructive" className="whitespace-nowrap"><AlertTriangle className="mr-1 h-3 w-3" /> Vence Hoy</Badge>;
    }

    const diff = differenceInCalendarDays(date, today);

    if (diff <= 2) {
       return <Badge className="whitespace-nowrap bg-amber-500 hover:bg-amber-600">Vence en {diff} días</Badge>
    }

    if (diff <= 4) {
         return <Badge className="whitespace-nowrap bg-orange-500 hover:bg-orange-600">Vence en {diff} días</Badge>
    }
    
    return <Badge variant="secondary" className="whitespace-nowrap">Vence en {diff} días</Badge>
}

export default function WorkshopDashboard() {
  const { user } = useAuth();
  const [selectedDate, setSelectedDate] = useState<Date | undefined>(new Date());
  
  const contracts = user ? getContractsForWorkshop(user.id) : [];
  const activeContracts = contracts.filter(c => c.status === 'in_process');

  const contractsByDate = activeContracts.reduce((acc, contract) => {
    const dateKey = format(contract.deliveryDate, 'yyyy-MM-dd');
    if (!acc[dateKey]) {
      acc[dateKey] = [];
    }
    acc[dateKey].push(contract);
    return acc;
  }, {} as Record<string, Contract[]>);

  const selectedDayContracts = selectedDate ? contractsByDate[format(selectedDate, 'yyyy-MM-dd')] || [] : [];
  
  const deliveryDays = activeContracts.map(c => c.deliveryDate);

  const DayWithTooltip = ({ date, contractsForDay }: { date: Date; contractsForDay: Contract[] | undefined }) => {
    const hasContracts = contractsForDay && contractsForDay.length > 0;
    
    const dayContent = (
      <div className={cn(
        "w-full h-full flex items-center justify-center rounded-md",
        hasContracts && getPriorityForDay(date).className,
        isSameDay(date, selectedDate || new Date(0)) && "ring-2 ring-blue-500"
      )}>
        <p>{format(date, 'd')}</p>
        {hasContracts && (
          <span className="absolute bottom-1 right-1 h-4 w-4 flex items-center justify-center rounded-full bg-black/50 text-white text-[9px] font-bold">
              {contractsForDay.length}
          </span>
        )}
      </div>
    );

    if (hasContracts) {
      return (
        <TooltipProvider delayDuration={100}>
          <Tooltip>
            <TooltipTrigger asChild>{dayContent}</TooltipTrigger>
            <TooltipContent>
              <p className="font-bold mb-2">Entregas para el {format(date, 'd MMM', { locale: es })}:</p>
              <ul className="list-disc pl-4 space-y-1">
                {contractsForDay.map(c => <li key={c.id} className="text-xs truncate max-w-xs">{c.projectDescription}</li>)}
              </ul>
            </TooltipContent>
          </Tooltip>
        </TooltipProvider>
      );
    }

    return dayContent;
  };

  return (
    <>
      <PageHeader 
        title="Panel de Control del Taller" 
        description="Calendario de entregas y lista de proyectos activos." 
      />
      
      <div className="grid gap-6 md:grid-cols-3">
        <Card className="md:col-span-2">
            <CardHeader>
                <CardTitle className="flex items-center gap-2"><CalendarIcon /> Calendario de Entregas</CardTitle>
                <CardDescription>Pasa el cursor sobre un día para ver un resumen. Haz clic para ver los detalles a la derecha.</CardDescription>
            </CardHeader>
            <CardContent className="flex justify-center">
                 <Calendar
                    mode="single"
                    selected={selectedDate}
                    onSelect={setSelectedDate}
                    className="p-0 w-full"
                    locale={es}
                    modifiers={{ deliveryDay: deliveryDays }}
                    modifiersClassNames={{
                        selected: 'border-2 border-primary ring-0',
                    }}
                    classNames={{
                        day: cn("relative h-14 w-14 rounded-md transition-colors"),
                        day_selected: "bg-primary/20 text-primary-foreground hover:bg-primary/30",
                        day_today: "border border-primary text-primary",
                        day_outside: "text-muted-foreground opacity-50",
                        head_cell: "w-14",
                        cell: "w-14 h-14",
                        day_disabled: "text-muted-foreground opacity-50",
                        day_hidden: "invisible",
                    }}
                    components={{
                        DayContent: ({ date }) => (
                           <DayWithTooltip date={date} contractsForDay={contractsByDate[format(date, 'yyyy-MM-dd')]} />
                        )
                    }}
                 />
            </CardContent>
        </Card>
        
        <div className="md:col-span-1 space-y-4">
            <Card>
                <CardHeader>
                    <CardTitle>
                        Contratos para {selectedDate ? format(selectedDate, 'd MMMM', {locale: es}) : 'Hoy'}
                    </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                    {selectedDayContracts.length > 0 ? (
                        selectedDayContracts.map(contract => (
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
                        ))
                    ) : (
                        <div className="flex flex-col items-center justify-center text-center p-8 border-2 border-dashed rounded-lg bg-card h-full min-h-[150px]">
                            <CheckCircle className="h-10 w-10 text-muted-foreground mb-3"/>
                            <p className="font-semibold">No Hay Entregas</p>
                            <p className="text-sm text-muted-foreground">No hay proyectos para entregar en esta fecha.</p>
                        </div>
                    )}
                </CardContent>
            </Card>
        </div>
      </div>
    </>
  );
}
