'use client';

import Link from 'next/link';
import { PageHeader } from '@/components/page-header';
import { Card, CardContent } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import type { Contract } from '@/lib/types';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/contexts/auth-context';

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
  const { contracts } = useAuth();
  
  // Filter only active contracts (in_process) and sort them by ID descending (newest first)
  const activeContracts = contracts
    .filter((contract) => contract.status === 'in_process')
    .sort((a, b) => b.id.localeCompare(a.id));

  return (
    <>
      <PageHeader 
        title="Contratos Activos" 
        description="Gestiona y rastrea los proyectos que se encuentran actualmente en fabricación."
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
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan={6} className="h-24 text-center text-muted-foreground">
                    No hay contratos activos en este momento.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </>
  );
}
