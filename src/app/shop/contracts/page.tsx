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
  
  return (
    <>
      <PageHeader title="Contratos" description="Rastrea todos tus contratos en curso y completados.">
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
              {contracts.map((contract) => (
                <TableRow key={contract.id}>
                  <TableCell className="font-mono">{contract.id}</TableCell>
                  <TableCell>
                    <div className="font-medium">{contract.client.name}</div>
                    <div className="text-sm text-muted-foreground">{contract.client.email}</div>
                  </TableCell>
                  <TableCell className="hidden md:table-cell max-w-sm truncate">{contract.projectDescription}</TableCell>
                  <TableCell>
                    <Badge variant={getStatusBadgeVariant(contract.status)}>{capitalize(contract.status)}</Badge>
                  </TableCell>
                  <TableCell className="hidden md:table-cell text-right">{format(new Date(contract.deliveryDate), 'd MMM, yyyy HH:mm', { locale: es })}</TableCell>
                  <TableCell className="text-right font-medium">${contract.totalAmount.toFixed(2)}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </>
  );
}
