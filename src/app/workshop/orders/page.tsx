'use client';

import { PageHeader } from '@/components/page-header';

export default function WorkshopOrdersPage() {
  return (
    <>
      <PageHeader
        title="Pedidos de la Tienda"
        description="Gestiona los pedidos de stock solicitados por la tienda."
      />
      <div className="flex flex-1 items-center justify-center rounded-lg border border-dashed shadow-sm">
        <div className="flex flex-col items-center gap-1 text-center">
          <h3 className="text-2xl font-bold tracking-tight">
            No tienes pedidos asignados
          </h3>
          <p className="text-sm text-muted-foreground">
            Cuando la tienda cree un nuevo pedido de stock, aparecerá aquí.
          </p>
        </div>
      </div>
    </>
  );
}
