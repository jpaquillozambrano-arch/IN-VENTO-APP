'use client'

import Link from 'next/link';
import { useAuth } from '@/contexts/auth-context';
import { PageHeader } from '@/components/page-header';
import { getContractsForWorkshop } from '@/lib/mock-data';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';
import { formatDistanceToNowStrict, isBefore, isSameDay, startOfToday } from 'date-fns';
import { es } from 'date-fns/locale';
import { ArrowRight, AlertTriangle, CheckCircle } from 'lucide-react';

const PriorityBadge = ({ date }: { date: Date }) => {
    const today = startOfToday();
    const isPast = isBefore(date, today) && !isSameDay(date, today);

    if (isPast) {
        return <Badge variant="destructive" className="whitespace-nowrap"><AlertTriangle className="mr-1 h-3 w-3" /> Vencido</Badge>;
    }

    const remaining = formatDistanceToNowStrict(date, { locale: es, addSuffix: true });
    
    if (isSameDay(date, today)) {
        return <Badge variant="destructive" className="whitespace-nowrap"><AlertTriangle className="mr-1 h-3 w-3" /> Vence Hoy</Badge>;
    }
    
    return <Badge variant="outline" className="whitespace-nowrap">Vence {remaining}</Badge>
}

export default function WorkshopDashboard() {
  const { user } = useAuth();
  
  const contracts = user ? getContractsForWorkshop(user.id) : [];

  const activeContracts = contracts
    .filter(c => c.status === 'in_process')
    .sort((a, b) => a.deliveryDate.getTime() - b.deliveryDate.getTime());

  return (
    <>
      <PageHeader title="Panel de Control del Taller" description="Aquí están los proyectos activos asignados a tu taller, ordenados por prioridad." />
      
      <div className="space-y-4">
        {activeContracts.length > 0 ? (
            activeContracts.map(contract => (
               <Link href={`/workshop/contracts/${contract.id}`} key={contract.id} className="block p-4 rounded-lg border bg-card hover:bg-muted/50 transition-colors shadow-sm">
                  <div className="flex justify-between items-start gap-4">
                      <div className="flex-1">
                          <p className="font-semibold">{contract.projectDescription}</p>
                          <p className="text-sm text-muted-foreground">Cliente: {contract.client.name} | Contrato: <span className="font-mono">{contract.id}</span></p>
                          <div className="mt-2">
                             <PriorityBadge date={contract.deliveryDate} />
                          </div>
                      </div>
                      <ArrowRight className="h-5 w-5 text-muted-foreground shrink-0 mt-1"/>
                  </div>
               </Link>
            ))
        ) : (
            <div className="flex flex-col items-center justify-center text-center p-8 border-2 border-dashed rounded-lg bg-card h-full min-h-[250px]">
                <CheckCircle className="h-12 w-12 text-muted-foreground mb-3"/>
                <p className="font-semibold text-lg">No Hay Contratos Activos</p>
                <p className="text-sm text-muted-foreground">No hay proyectos asignados a ti en este momento.</p>
            </div>
        )}
      </div>
    </>
  );
}
