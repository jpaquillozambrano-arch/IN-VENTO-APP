'use client';

import { PageHeader } from '@/components/page-header';
import { Button } from '@/components/ui/button';
import { PlusCircle } from 'lucide-react';

export default function ShopOrdersPage() {
  return (
    <>
      <PageHeader
        title="Pedidos de Stock"
        description="Crea y gestiona los pedidos de stock para el taller."
      >
        <Button>
          <PlusCircle className="mr-2" />
          Nuevo Pedido
        </Button>
      </PageHeader>
      <div className="flex flex-1 items-center justify-center rounded-lg border border-dashed shadow-sm">
        <div className="flex flex-col items-center gap-1 text-center">
          <h3 className="text-2xl font-bold tracking-tight">
            No tienes pedidos
          </h3>
          <p className="text-sm text-muted-foreground">
            Puedes empezar a crear pedidos de stock para el taller.
          </p>
          <Button className="mt-4">
            <PlusCircle className="mr-2" />
            Nuevo Pedido
          </Button>
        </div>
      </div>
    </>
  );
}
