'use client';

import { useState } from 'react';
import { useForm, useFieldArray } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useAuth } from '@/contexts/auth-context';
import { useToast } from '@/hooks/use-toast';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Trash2 } from 'lucide-react';
import { cn } from '@/lib/utils';

const stockOrderFormSchema = z.object({
  items: z.array(z.object({
    name: z.string().min(1, 'El nombre del artículo es obligatorio'),
    quantity: z.coerce.number().min(1, 'La cantidad debe ser al menos 1'),
    description: z.string().optional(),
  })).min(1, 'Se requiere al menos un artículo'),
});

export type StockOrderFormValues = z.infer<typeof stockOrderFormSchema>;

type StockOrderFormProps = {
  onFormSubmit: () => void;
};

export function StockOrderForm({ onFormSubmit }: StockOrderFormProps) {
  const { addStockOrder } = useAuth();
  const { toast } = useToast();
  const [isSubmitting, setIsSubmitting] = useState(false);

  const form = useForm<StockOrderFormValues>({
    resolver: zodResolver(stockOrderFormSchema),
    defaultValues: {
      items: [{ name: '', quantity: 1, description: '' }],
    },
  });

  const { fields, append, remove } = useFieldArray({
    control: form.control,
    name: 'items',
  });

  const onSubmit = (data: StockOrderFormValues) => {
    setIsSubmitting(true);
    addStockOrder(data.items);
    toast({
      title: 'Pedido Creado',
      description: 'El pedido de stock ha sido enviado al taller.',
    });
    setTimeout(() => {
      setIsSubmitting(false);
      onFormSubmit();
      form.reset();
    }, 500);
  };

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
        <div>
          <h3 className="text-lg font-medium mb-4">Artículos del Pedido</h3>
          <div className="space-y-4">
            {fields.map((field, index) => (
              <div key={field.id} className="grid grid-cols-1 gap-4 p-4 border rounded-lg relative">
                 <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  className={cn("absolute top-2 right-2", fields.length <= 1 && "hidden")}
                  onClick={() => remove(index)}
                >
                  <Trash2 className="h-4 w-4 text-destructive" />
                </Button>
                <FormField
                  control={form.control}
                  name={`items.${index}.name`}
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Nombre del Artículo</FormLabel>
                      <FormControl>
                        <Input placeholder="Ej: Filamento PLA 1kg" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <div className="grid grid-cols-3 gap-4">
                    <FormField
                    control={form.control}
                    name={`items.${index}.quantity`}
                    render={({ field }) => (
                        <FormItem className="col-span-1">
                        <FormLabel>Cantidad</FormLabel>
                        <FormControl>
                            <Input type="number" placeholder="1" {...field} />
                        </FormControl>
                        <FormMessage />
                        </FormItem>
                    )}
                    />
                    <FormField
                    control={form.control}
                    name={`items.${index}.description`}
                    render={({ field }) => (
                        <FormItem className="col-span-2">
                        <FormLabel>Descripción (Opcional)</FormLabel>
                        <FormControl>
                            <Input placeholder="Ej: Color negro, marca específica" {...field} />
                        </FormControl>
                        <FormMessage />
                        </FormItem>
                    )}
                    />
                </div>
              </div>
            ))}
          </div>
          <Button type="button" variant="outline" size="sm" className="mt-4" onClick={() => append({ name: '', quantity: 1, description: '' })}>
            Añadir otro artículo
          </Button>
        </div>

        <div className="flex justify-end gap-2 pt-4 border-t">
          <Button type="button" variant="ghost" onClick={onFormSubmit}>Cancelar</Button>
          <Button type="submit" disabled={isSubmitting}>
            {isSubmitting ? 'Enviando Pedido...' : 'Realizar Pedido'}
          </Button>
        </div>
      </form>
    </Form>
  );
}
