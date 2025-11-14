'use client';

import Link from 'next/link';
import { useState } from 'react';
import { useAuth } from '@/contexts/auth-context';
import { PageHeader } from '@/components/page-header';
import { Card, CardContent } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import type { Contract } from '@/lib/types';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';
import { ArrowRight, Search } from 'lucide-react';
import { Input } from '@/components/ui/input';


const getStatusBadgeVariant = (status: Contract['status']): 'default' | 'secondary' | 'destructive' | 'outline' => {
    switch (status) {
        case 'completed':
            return 'default';
        case 'in_process':
            return 'secondary';
        case 'failed':
            return 'destructive';
        default:
            return 'outline';
    }
};

const capitalize = (s: string) => {
    if (!s) return '';
    const str = s.replace('_', ' ');
    return str.charAt(0).toUpperCase() + str.slice(1);
}

export default function WorkshopContractsPage() {
  const { user, contracts: allContracts } = useAuth();
  const [searchQuery, setSearchQuery] = useState('');
  
  const contracts = user 
    ? allContracts
        .filter(c => c.assignedWorkshopId === user.id)
        .map(c => ({...c, deliveryDate: new Date(c.deliveryDate)})) 
    : [];

  const sortedContracts = [...contracts].sort((a, b) => b.deliveryDate.getTime() - a.deliveryDate.getTime());

  const filteredContracts = sortedContracts.filter(contract => {
    const query = searchQuery.toLowerCase();
    const deliveryDate = format(new Date(contract.deliveryDate), 'd MMM, yyyy', { locale: es }).toLowerCase();
    
    return (
      contract.client.name.toLowerCase().includes(query) ||
      contract.id.toLowerCase().includes(query) ||
      contract.projectDescription.toLowerCase().includes(query) ||
      deliveryDate.includes(query)
    );
  });

  return (
    <>
      <PageHeader title="Historial de Contratos" description="Revisa y busca en todos tus contratos, tanto activos como completados." />
       <div className="mb-4">
        <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
            <Input
            type="search"
            placeholder="Buscar por cliente, ID, descripción o fecha..."
            className="pl-10 w-full"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            />
        </div>
      </div>
      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Contrato</TableHead>
                <TableHead>Cliente</TableHead>
                <TableHead>Estado</TableHead>
                <TableHead className="text-right">Fecha de Entrega</TableHead>
                <TableHead><span className="sr-only">Acciones</span></TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredContracts.length > 0 ? filteredContracts.map((contract) => (
                <TableRow key={contract.id}>
                  <TableCell>
                    <div className="font-medium max-w-xs truncate">{contract.projectDescription}</div>
                    <div className="text-sm text-muted-foreground font-mono">{contract.id}</div>
                  </TableCell>
                  <TableCell>
                    {contract.client.name}
                  </TableCell>
                   <TableCell>
                    <Badge variant={getStatusBadgeVariant(contract.status)}>{capitalize(contract.status)}</Badge>
                  </TableCell>
                  <TableCell className="text-right">{format(new Date(contract.deliveryDate), 'd MMM, yyyy', { locale: es })}</TableCell>
                  <TableCell className="text-right">
                    <Button asChild variant="outline" size="sm">
                      <Link href={`/workshop/contracts/${contract.id}`}>
                        Ver <ArrowRight className="ml-2 h-4 w-4" />
                      </Link>
                    </Button>
                  </TableCell>
                </TableRow>
              )) : (
                <TableRow>
                    <TableCell colSpan={5} className="h-24 text-center">
                        No se encontraron contratos que coincidan con tu búsqueda.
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
