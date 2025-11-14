'use client'

import { useAuth } from '@/contexts/auth-context';
import { PageHeader } from '@/components/page-header';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { getContractsForWorkshop } from '@/lib/mock-data';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { formatDistanceToNowStrict } from 'date-fns';
import { es } from 'date-fns/locale';
import { ArrowRight } from 'lucide-react';

export default function WorkshopDashboard() {
  const { user } = useAuth();
  
  const contracts = user ? getContractsForWorkshop(user.id) : [];

  const activeContracts = contracts
    .filter(c => c.status === 'in_process')
    .sort((a, b) => a.deliveryDate.getTime() - b.deliveryDate.getTime());

  const getTimeRemaining = (date: Date) => {
    const remaining = formatDistanceToNowStrict(date, { addSuffix: true, locale: es });
    return remaining.includes('hace') ? 'Vencido' : remaining;
  }

  return (
    <>
      <PageHeader title="Panel de Control del Taller" description="Aquí están los proyectos activos asignados a tu taller." />
      {activeContracts.length > 0 ? (
        <div className="grid gap-6">
          {activeContracts.map((contract) => (
            <Card key={contract.id} className="hover:shadow-md transition-shadow">
              <CardHeader>
                <div className="flex justify-between items-start">
                  <div>
                    <CardTitle className="font-headline text-lg">{contract.projectDescription}</CardTitle>
                    <CardDescription>Para: {contract.client.name}</CardDescription>
                  </div>
                   <Badge variant="outline" className="shrink-0">
                     Vence {getTimeRemaining(contract.deliveryDate)}
                   </Badge>
                </div>
              </CardHeader>
              <CardContent className="flex justify-between items-center">
                <div>
                    <p className="text-sm text-muted-foreground">ID de Contrato: <span className="font-mono">{contract.id}</span></p>
                    <p className="text-sm text-muted-foreground">Tienda: {contract.shopLocation}</p>
                </div>
                <Button asChild variant="outline">
                  <Link href={`/workshop/contracts/${contract.id}`}>
                    Ver Detalles <ArrowRight className="ml-2" />
                  </Link>
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <Card className="flex flex-col items-center justify-center p-12 text-center border-dashed">
            <CardTitle>No Hay Contratos Activos</CardTitle>
            <CardDescription className="mt-2">No hay proyectos asignados a ti en este momento.</CardDescription>
        </Card>
      )}
    </>
  );
}
