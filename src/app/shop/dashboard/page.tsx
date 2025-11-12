'use client'

import { PageHeader } from '@/components/page-header';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { mockContracts, mockQuotations } from '@/lib/mock-data';
import { FileClock, CircleDot, DollarSign } from 'lucide-react';
import type { Contract, Quotation } from '@/lib/types';
import { Badge } from '@/components/ui/badge';
import { format, startOfMonth, getMonth, parse } from 'date-fns';
import { es } from 'date-fns/locale';
import { ChartContainer, ChartTooltip, ChartTooltipContent, ChartConfig, ChartLegend, ChartLegendContent } from '@/components/ui/chart';
import { Bar, BarChart, CartesianGrid, XAxis, YAxis } from 'recharts';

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
    acc[monthName] = { name: monthName, completed: 0, in_process: 0 };
  }

  if (contract.status === 'completed') {
    acc[monthName].completed += contract.totalAmount;
  } else if (contract.status === 'in_process') {
    acc[monthName].in_process += contract.totalAmount;
  }

  return acc;
}, {} as Record<string, { name: string; completed: number; in_process: number }>);

const chartData = Object.values(monthlyContractData).sort((a, b) => {
    const dateA = parse(a.name, 'MMM', new Date(), { locale: es });
    const dateB = parse(b.name, 'MMM', new Date(), { locale: es });
    return dateA.getTime() - dateB.getTime();
});

const chartConfig = {
  completed: {
    label: 'Completados',
    color: 'hsl(var(--primary))',
  },
  in_process: {
    label: 'En Proceso',
    color: 'hsl(var(--destructive))',
  },
} satisfies ChartConfig;


export default function ShopDashboard() {
  const pendingQuotations = mockQuotations.filter(q => q.status === 'pending').length;
  const activeContracts = mockContracts.filter(c => c.status === 'in_process').length;
  const totalRevenue = mockContracts.filter(c => c.status === 'completed').reduce((sum, c) => sum + c.totalAmount, 0);

  return (
    <>
      <PageHeader title="Panel de control" description="Un resumen de la actividad de tu tienda." />
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        <StatCard title="Ingresos Totales" value={`$${totalRevenue.toLocaleString()}`} icon={DollarSign} description="De proyectos completados" />
        <StatCard title="Contratos Activos" value={activeContracts} icon={CircleDot} description="Proyectos actualmente en taller" />
        <StatCard title="Cotizaciones Pendientes" value={pendingQuotations} icon={FileClock} description="Esperando aprobación del cliente"/>
      </div>

      <div className="grid gap-8 mt-8 md:grid-cols-2">
        <Card>
            <CardHeader>
                <CardTitle>Ingresos por Contratos</CardTitle>
                <CardDescription>Ingresos de contratos completados y en proceso por mes.</CardDescription>
            </CardHeader>
            <CardContent>
                <ChartContainer config={chartConfig} className="h-[250px] w-full">
                    <BarChart accessibilityLayer data={chartData} stackOffset="sign">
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
                        <Bar dataKey="completed" fill="var(--color-completed)" radius={[4, 4, 0, 0]} stackId="a" />
                        <Bar dataKey="in_process" fill="var(--color-in_process)" radius={[4, 4, 0, 0]} stackId="a" />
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
    </>
  );
}
