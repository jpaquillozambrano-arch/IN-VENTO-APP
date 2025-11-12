'use client'

import { useState } from 'react';
import { PageHeader } from '@/components/page-header';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { mockContracts, mockQuotations } from '@/lib/mock-data';
import { FileClock, CircleDot, DollarSign, List, X, User } from 'lucide-react';
import type { Contract, Quotation, Client } from '@/lib/types';
import { Badge } from '@/components/ui/badge';
import { format, parse, getMonth } from 'date-fns';
import { es } from 'date-fns/locale';
import { ChartContainer, ChartTooltip, ChartTooltipContent, ChartConfig, ChartLegend, ChartLegendContent } from '@/components/ui/chart';
import { Bar, BarChart, CartesianGrid, XAxis, YAxis } from 'recharts';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import Link from 'next/link';

const StatCard = ({ title, value, icon: Icon, description }: { title: string, value: string | number, icon: React.ElementType, description?: string }) => (
    <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">{title}</CardTitle>
            <Icon className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
            <div className="text-2xl font-bold">{value}</div>
            {description && <p className="text-xs text-muted-foreground">{description}</p>}
        </CardContent>
    </Card>
);

const getStatusBadgeVariant = (status: Quotation['status'] | Contract['status']): 'default' | 'secondary' | 'destructive' | 'outline' => {
    switch (status) {
        case 'approved':
        case 'completed':
            return 'default';
        case 'pending':
        case 'in_process':
            return 'secondary';
        case 'rejected':
        case 'failed':
            return 'destructive';
        default:
            return 'outline';
    }
}
const capitalize = (s: string) => {
    const str = s.replace('_', ' ');
    return str.charAt(0).toUpperCase() + str.slice(1);
}

// Data preparation for the chart
const monthlyContractData = mockContracts.reduce((acc, contract) => {
  const monthName = format(contract.deliveryDate, 'MMM', { locale: es });
  
  if (!acc[monthName]) {
    acc[monthName] = { name: monthName, completed: 0, failed: 0, total: 0 };
  }

  if (contract.status === 'completed') {
    acc[monthName].completed += contract.totalAmount;
  } else if (contract.status === 'failed') {
    acc[monthName].failed += contract.totalAmount;
  }
  // Total is the sum of completed and failed for the purpose of this chart
  acc[monthName].total = acc[monthName].completed + acc[monthName].failed;


  return acc;
}, {} as Record<string, { name: string; completed: number; failed: number; total: number }>);

const chartData = Object.values(monthlyContractData).sort((a, b) => {
    const dateA = parse(a.name, 'MMM', new Date(), { locale: es });
    const dateB = parse(b.name, 'MMM', new Date(), { locale: es });
    return dateA.getTime() - dateB.getTime();
});

const chartConfig = {
  total: {
    label: 'Ventas Totales',
    color: 'hsl(36 100% 64%)', // Accent Orange
  },
  completed: {
    label: 'Entregados',
    color: 'hsl(142.1 76.2% 36.3%)', // Green
  },
  failed: {
    label: 'Fallidos',
    color: 'hsl(0 84.2% 60.2%)', // Red (destructive)
  },
} satisfies ChartConfig;


export default function ShopDashboard() {
  const pendingQuotations = mockQuotations.filter(q => q.status === 'pending');
  const activeContracts = mockContracts.filter(c => c.status === 'in_process');
  const totalRevenue = mockContracts.filter(c => c.status === 'completed').reduce((sum, c) => sum + c.totalAmount, 0);

  const [isContractsDialogOpen, setIsContractsDialogOpen] = useState(false);
  const [contractsDialogData, setContractsDialogData] = useState<{ title: string, contracts: Contract[] }>({ title: '', contracts: [] });
  
  const [isClientDialogOpen, setIsClientDialogOpen] = useState(false);
  const [selectedClient, setSelectedClient] = useState<Client | null>(null);

  const [isListDialogOpen, setIsListDialogOpen] = useState(false);
  const [listDialogData, setListDialogData] = useState<{ title: string; items: (Quotation | Contract)[], type: 'quotation' | 'contract' } | null>(null);


  const handleBarClick = (data: any, type: 'completed' | 'failed' | 'total') => {
    const monthIndex = parse(data.name, 'MMM', new Date(), { locale: es }).getMonth();
    
    let title = '';
    let filteredContracts: Contract[] = [];

    const contractsInMonth = mockContracts.filter(c => getMonth(c.deliveryDate) === monthIndex);

    switch(type) {
      case 'completed':
        title = `Contratos Entregados en ${data.name}`;
        filteredContracts = contractsInMonth.filter(c => c.status === 'completed');
        break;
      case 'failed':
        title = `Contratos Fallidos en ${data.name}`;
        filteredContracts = contractsInMonth.filter(c => c.status === 'failed');
        break;
      case 'total':
        title = `Todas las Ventas en ${data.name}`;
        filteredContracts = contractsInMonth.filter(c => c.status === 'completed' || c.status === 'failed');
        break;
    }
    
    setContractsDialogData({ title, contracts: filteredContracts });
    setIsContractsDialogOpen(true);
  };

  const handleClientClick = (client: Client) => {
    setSelectedClient(client);
    setIsClientDialogOpen(true);
  }

  const handleStatCardClick = (type: 'pendingQuotations' | 'activeContracts') => {
    if (type === 'pendingQuotations') {
      setListDialogData({
        title: 'Cotizaciones Pendientes',
        items: pendingQuotations,
        type: 'quotation'
      });
    } else if (type === 'activeContracts') {
      setListDialogData({
        title: 'Contratos Activos',
        items: activeContracts,
        type: 'contract'
      });
    }
    setIsListDialogOpen(true);
  };

  return (
    <>
      <PageHeader title="Panel de control" description="Un resumen de la actividad de tu tienda." />
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        <StatCard title="Ingresos Totales" value={`$${totalRevenue.toLocaleString()}`} icon={DollarSign} description="De proyectos completados" />
        <div onClick={() => handleStatCardClick('activeContracts')} className="cursor-pointer">
          <StatCard title="Contratos Activos" value={activeContracts.length} icon={CircleDot} description="Proyectos actualmente en taller" />
        </div>
        <div onClick={() => handleStatCardClick('pendingQuotations')} className="cursor-pointer">
          <StatCard title="Cotizaciones Pendientes" value={pendingQuotations.length} icon={FileClock} description="Esperando aprobación del cliente"/>
        </div>
      </div>

      <div className="grid gap-8 mt-8 md:grid-cols-2">
        <Card>
            <CardHeader>
                <CardTitle>Rendimiento de Contratos</CardTitle>
                <CardDescription>Ventas totales, contratos entregados y fallidos por mes. Haz clic en las barras para ver detalles.</CardDescription>
            </CardHeader>
            <CardContent>
                <ChartContainer config={chartConfig} className="h-[250px] w-full">
                    <BarChart accessibilityLayer data={chartData}>
                        <CartesianGrid vertical={false} />
                        <XAxis
                            dataKey="name"
                            tickLine={false}
                            tickMargin={10}
                            axisLine={false}
                        />
                        <YAxis
                          tickFormatter={(value) => `$${value / 1000}k`}
                        />
                        <ChartTooltip content={<ChartTooltipContent />} />
                        <ChartLegend content={<ChartLegendContent />} />
                        <Bar dataKey="total" fill="var(--color-total)" radius={[4, 4, 0, 0]} onClick={(data) => handleBarClick(data, 'total')} cursor="pointer" />
                        <Bar dataKey="completed" fill="var(--color-completed)" radius={[4, 4, 0, 0]} onClick={(data) => handleBarClick(data, 'completed')} cursor="pointer" />
                        <Bar dataKey="failed" fill="var(--color-failed)" radius={[4, 4, 0, 0]} onClick={(data) => handleBarClick(data, 'failed')} cursor="pointer" />
                    </BarChart>
                </ChartContainer>
            </CardContent>
        </Card>
        <Card>
            <CardHeader>
                <CardTitle>Contratos Recientes</CardTitle>
                <CardDescription>Tus contratos actualizados más recientemente.</CardDescription>
            </CardHeader>
            <CardContent className="p-0">
                <div className="divide-y divide-border">
                    {[...mockContracts].sort((a,b) => b.deliveryDate.getTime() - a.deliveryDate.getTime()).slice(0, 4).map(item => (
                        <div key={item.id} className="p-4 flex items-center justify-between hover:bg-muted/50">
                            <div>
                                <p className="font-medium">{item.projectDescription}</p>
                                <p className="text-sm text-muted-foreground">
                                    Vence el {format(item.deliveryDate, 'd MMM, yyyy', { locale: es })}
                                </p>
                            </div>
                            <Badge variant={getStatusBadgeVariant(item.status)}>{capitalize(item.status)}</Badge>
                        </div>
                    ))}
                </div>
            </CardContent>
        </Card>
      </div>

      {/* Dialog for Chart Bars */}
      <Dialog open={isContractsDialogOpen} onOpenChange={setIsContractsDialogOpen}>
        <DialogContent className="max-w-3xl">
          <DialogHeader>
            <DialogTitle>{contractsDialogData.title}</DialogTitle>
            <DialogDescription>
              Una lista de todos los contratos para la categoría y mes seleccionados.
            </DialogDescription>
          </DialogHeader>
          <div className="max-h-[60vh] overflow-y-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Cliente</TableHead>
                  <TableHead>Proyecto</TableHead>
                  <TableHead>Estado</TableHead>
                  <TableHead className="text-right">Monto</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {contractsDialogData.contracts.length > 0 ? (
                  contractsDialogData.contracts.map((contract) => (
                    <TableRow key={contract.id}>
                      <TableCell>
                         <Button variant="link" className="p-0 h-auto" onClick={() => handleClientClick(contract.client)}>
                           {contract.client.name}
                         </Button>
                      </TableCell>
                      <TableCell>{contract.projectDescription}</TableCell>
                      <TableCell>
                        <Badge variant={getStatusBadgeVariant(contract.status)}>
                          {capitalize(contract.status)}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right">${contract.totalAmount.toFixed(2)}</TableCell>
                    </TableRow>
                  ))
                ) : (
                  <TableRow>
                    <TableCell colSpan={4} className="text-center">
                      No hay contratos que mostrar.
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsContractsDialogOpen(false)}>
              Cerrar
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      
      {/* Dialog for Client Details */}
      <Dialog open={isClientDialogOpen} onOpenChange={setIsClientDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2"><User /> Ficha del Cliente</DialogTitle>
          </DialogHeader>
          {selectedClient && (
            <div className="space-y-4 py-4">
              <div className="space-y-1">
                <h3 className="font-semibold">Nombre</h3>
                <p className="text-muted-foreground">{selectedClient.name}</p>
              </div>
              <div className="space-y-1">
                <h3 className="font-semibold">Email</h3>
                <p className="text-muted-foreground">{selectedClient.email}</p>
              </div>
              <div className="space-y-1">
                <h3 className="font-semibold">Teléfono</h3>
                <p className="text-muted-foreground">{selectedClient.phone}</p>
              </div>
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsClientDialogOpen(false)}>
              Cerrar
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Dialog for Stat Cards */}
      <Dialog open={isListDialogOpen} onOpenChange={setIsListDialogOpen}>
        <DialogContent className="max-w-3xl">
          <DialogHeader>
            <DialogTitle>{listDialogData?.title}</DialogTitle>
            <DialogDescription>
              Una lista de todos los elementos para la categoría seleccionada.
            </DialogDescription>
          </DialogHeader>
          <div className="max-h-[60vh] overflow-y-auto">
            <Table>
                {listDialogData?.type === 'quotation' && (
                    <>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Cliente</TableHead>
                                <TableHead>Proyecto</TableHead>
                                <TableHead>Estado</TableHead>
                                <TableHead className="text-right">Precio</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {(listDialogData.items as Quotation[]).map((item) => (
                                <TableRow key={item.id}>
                                    <TableCell>
                                        <Button variant="link" className="p-0 h-auto" onClick={() => handleClientClick(item.client)}>
                                            {item.client.name}
                                        </Button>
                                    </TableCell>
                                    <TableCell>{item.projectDescription}</TableCell>
                                    <TableCell><Badge variant={getStatusBadgeVariant(item.status)}>{capitalize(item.status)}</Badge></TableCell>
                                    <TableCell className="text-right">${item.totalPrice.toFixed(2)}</TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </>
                )}
                {listDialogData?.type === 'contract' && (
                    <>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Cliente</TableHead>
                                <TableHead>Proyecto</TableHead>
                                <TableHead>Estado</TableHead>
                                <TableHead className="text-right">Monto</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {(listDialogData.items as Contract[]).map((item) => (
                                <TableRow key={item.id}>
                                    <TableCell>
                                        <Button variant="link" className="p-0 h-auto" onClick={() => handleClientClick(item.client)}>
                                            {item.client.name}
                                        </Button>
                                    </TableCell>
                                    <TableCell>{item.projectDescription}</TableCell>
                                    <TableCell><Badge variant={getStatusBadgeVariant(item.status)}>{capitalize(item.status)}</Badge></TableCell>
                                    <TableCell className="text-right">${item.totalAmount.toFixed(2)}</TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </>
                )}
                 {(!listDialogData?.items || listDialogData.items.length === 0) && (
                    <TableBody>
                        <TableRow>
                            <TableCell colSpan={4} className="text-center">
                            No hay elementos que mostrar.
                            </TableCell>
                        </TableRow>
                    </TableBody>
                 )}
            </Table>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsListDialogOpen(false)}>
              Cerrar
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
