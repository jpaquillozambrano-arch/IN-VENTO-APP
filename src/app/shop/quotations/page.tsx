'use client';

import Link from 'next/link';
import { PageHeader } from '@/components/page-header';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { MoreHorizontal } from 'lucide-react';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import type { Quotation } from '@/lib/types';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';
import { useAuth } from '@/contexts/auth-context';
import { useRouter } from 'next/navigation';
import { useToast } from '@/hooks/use-toast';

const getStatusBadgeVariant = (status: Quotation['status']): 'default' | 'secondary' | 'destructive' | 'outline' => {
    switch (status) {
        case 'approved':
            return 'default';
        case 'pending':
            return 'secondary';
        case 'rejected':
            return 'destructive';
        default:
            return 'outline';
    }
};

const capitalize = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

export default function QuotationsPage() {
  const { quotations, addContract } = useAuth();
  const router = useRouter();
  const { toast } = useToast();

  const handleCreateContract = (quotation: Quotation) => {
    addContract(quotation);
    toast({
      title: 'Contrato Creado',
      description: `Se ha generado un nuevo contrato desde la cotización ${quotation.id}.`,
    });
    router.push('/shop/contracts');
  };
  
  const pendingQuotations = quotations.filter(q => q.status === 'pending');

  return (
    <>
      <PageHeader title="Cotizaciones" description="Gestiona las cotizaciones de tus proyectos.">
        <Button asChild>
          <Link href="/shop/quotations/new">Nueva Cotización</Link>
        </Button>
      </PageHeader>
      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Cliente</TableHead>
                <TableHead className="hidden md:table-cell">Proyecto</TableHead>
                <TableHead>Estado</TableHead>
                <TableHead className="hidden md:table-cell">Creado</TableHead>
                <TableHead className="text-right">Precio</TableHead>
                <TableHead>
                  <span className="sr-only">Acciones</span>
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {pendingQuotations.map((quote) => (
                <TableRow key={quote.id}>
                  <TableCell>
                    <div className="font-medium">{quote.client.name}</div>
                    <div className="text-sm text-muted-foreground">{quote.client.email}</div>
                  </TableCell>
                  <TableCell className="hidden md:table-cell max-w-sm truncate">{quote.projectDescription}</TableCell>
                  <TableCell>
                    <Badge variant={getStatusBadgeVariant(quote.status)}>{capitalize(quote.status)}</Badge>
                  </TableCell>
                  <TableCell className="hidden md:table-cell">{format(quote.creationDate, 'd MMM, yyyy', { locale: es })}</TableCell>
                  <TableCell className="text-right font-medium">${quote.totalPrice.toFixed(2)}</TableCell>
                  <TableCell>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="icon">
                          <MoreHorizontal className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem>Ver Detalles</DropdownMenuItem>
                        <DropdownMenuItem onClick={() => handleCreateContract(quote)}>
                          Realizar Contrato
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </TableCell>
                </TableRow>
              ))}
              {pendingQuotations.length === 0 && (
                <TableRow>
                  <TableCell colSpan={6} className="h-24 text-center">
                    No hay cotizaciones pendientes.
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
