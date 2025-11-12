'use client'

import { PageHeader } from '@/components/page-header';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { mockContracts, mockQuotations } from '@/lib/mock-data';
import { FileClock, CircleDot, DollarSign } from 'lucide-react';
import type { Contract, Quotation } from '@/lib/types';
import { Badge } from '@/components/ui/badge';
import { format, startOfMonth, getMonth } from 'date-fns';
import { ChartContainer, ChartTooltip, ChartTooltipContent, ChartConfig } from '@/components/ui/chart';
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
const capitalize = (s: string) => s.charAt(0).toUpperCase() + s.slice(1).replace('_', ' ');

const monthlySalesData = mockContracts
  .filter(c => c.status === 'completed')
  .reduce((acc, contract) => {
    const month = getMonth(contract.deliveryDate);
    const monthName = format(startOfMonth(contract.deliveryDate), 'MMM');
    if (!acc[month]) {
      acc[month] = { name: monthName, sales: 0 };
    }
    acc[month].sales += contract.totalAmount;
    return acc;
  }, [] as { name: string, sales: number }[])
  .filter(Boolean)
  .sort((a,b) => new Date(a.name + ' 1, 2024').getTime() - new Date(b.name + ' 1, 2024').getTime());

const chartConfig = {
  sales: {
    label: 'Sales',
    color: 'hsl(var(--primary))',
  },
} satisfies ChartConfig;


export default function ShopDashboard() {
  const pendingQuotations = mockQuotations.filter(q => q.status === 'pending').length;
  const activeContracts = mockContracts.filter(c => c.status === 'in_process').length;
  const totalRevenue = mockContracts.filter(c => c.status === 'completed').reduce((sum, c) => sum + c.totalAmount, 0);

  return (
    <>
      <PageHeader title="Dashboard" description="An overview of your shop's activity." />
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        <StatCard title="Total Revenue" value={`$${totalRevenue.toLocaleString()}`} icon={DollarSign} description="From completed projects" />
        <StatCard title="Active Contracts" value={activeContracts} icon={CircleDot} description="Projects currently in workshop" />
        <StatCard title="Pending Quotations" value={pendingQuotations} icon={FileClock} description="Awaiting client approval"/>
      </div>

      <div className="grid gap-8 mt-8 md:grid-cols-2">
        <Card>
            <CardHeader>
                <CardTitle>Monthly Sales</CardTitle>
                <CardDescription>Revenue from completed projects per month.</CardDescription>
            </CardHeader>
            <CardContent>
                <ChartContainer config={chartConfig} className="h-[250px] w-full">
                    <BarChart accessibilityLayer data={monthlySalesData}>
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
                        <Bar dataKey="sales" fill="var(--color-sales)" radius={4} />
                    </BarChart>
                </ChartContainer>
            </CardContent>
        </Card>
        <Card>
            <CardHeader>
                <CardTitle>Recent Contracts</CardTitle>
                <CardDescription>Your most recently updated contracts.</CardDescription>
            </CardHeader>
            <CardContent className="p-0">
                <div className="divide-y divide-border">
                    {mockContracts.slice(0, 4).map(item => (
                        <div key={item.id} className="p-4 flex items-center justify-between hover:bg-muted/50">
                            <div>
                                <p className="font-medium">{item.projectDescription}</p>
                                <p className="text-sm text-muted-foreground">
                                    Due on {format(item.deliveryDate, 'MMM d, yyyy')}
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
