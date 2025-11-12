import { PageHeader } from '@/components/page-header';
import { Card, CardContent } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { mockContracts } from '@/lib/mock-data';
import type { Contract } from '@/lib/types';
import { format } from 'date-fns';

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
const capitalize = (s: string) => s.charAt(0).toUpperCase() + s.slice(1).replace('_', ' ');

export default function ContractsPage() {
  return (
    <>
      <PageHeader title="Contracts" description="Track all your ongoing and completed contracts." />
      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Contract ID</TableHead>
                <TableHead>Client</TableHead>
                <TableHead className="hidden md:table-cell">Project</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="hidden md:table-cell text-right">Delivery Date</TableHead>
                <TableHead className="text-right">Amount</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {mockContracts.map((contract) => (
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
                  <TableCell className="hidden md:table-cell text-right">{format(contract.deliveryDate, 'MMM d, yyyy')}</TableCell>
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
