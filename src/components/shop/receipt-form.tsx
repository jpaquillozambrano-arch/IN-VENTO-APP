'use client';

import { useState } from 'react';
import { useForm, useFieldArray } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';

import { Button } from '@/components/ui/button';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Eye, Trash2 } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '../ui/dialog';
import { ReceiptPreview } from './receipt-preview';

const receiptFormSchema = z.object({
  clientName: z.string().min(1, 'El nombre del cliente es obligatorio'),
  clientAddress: z.string().optional(),
  clientDni: z.string().optional(),
  projectDescription: z.string().min(1, 'La descripción es obligatoria'),
  items: z.array(z.object({
    description: z.string().min(1, 'La descripción del ítem es obligatoria'),
    amount: z.coerce.number().min(0, 'El monto debe ser positivo'),
  })).min(1, 'Se requiere al menos un ítem'),
});

export type ReceiptFormValues = z.infer<typeof receiptFormSchema>;

type ReceiptFormProps = {
  onFormSubmit: () => void;
};


export function ReceiptForm({ onFormSubmit }: ReceiptFormProps) {
  const { toast } = useToast();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isPreviewOpen, setIsPreviewOpen] = useState(false);
  const [previewData, setPreviewData] = useState<ReceiptFormValues | null>(null);

  const form = useForm<ReceiptFormValues>({
    resolver: zodResolver(receiptFormSchema),
    defaultValues: {
      clientName: 'Varios',
      clientAddress: '',
      clientDni: '',
      projectDescription: '',
      items: [{ description: '', amount: 0 }],
    },
  });

  const { fields, append, remove } = useFieldArray({
    control: form.control,
    name: 'items',
  });

  const onSubmit = (data: ReceiptFormValues) => {
    setIsSubmitting(true);
    console.log("Nueva Boleta:", data);
    toast({
      title: 'Boleta Creada',
      description: `Se ha generado una nueva boleta para ${data.clientName}.`,
    });
    
    setTimeout(() => {
      setIsSubmitting(false);
      onFormSubmit();
      form.reset();
    }, 1000);
  };
  
  const handlePreview = () => {
    const data = form.getValues();
    const result = receiptFormSchema.safeParse(data);
    if (!result.success) {
        form.trigger();
        toast({
            variant: "destructive",
            title: "Formulario Incompleto",
            description: "Por favor, corrige los errores antes de previsualizar."
        });
        return;
    }
    setPreviewData(result.data);
    setIsPreviewOpen(true);
  };

  return (
    <>
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <FormField control={form.control} name="clientName" render={({ field }) => (
              <FormItem>
                <FormLabel>SR. (es)</FormLabel>
                <FormControl><Input placeholder="John Doe" {...field} /></FormControl>
                <FormMessage />
              </FormItem>
            )} />
            <FormField control={form.control} name="clientDni" render={({ field }) => (
              <FormItem>
                <FormLabel>D.N.I.</FormLabel>
                <FormControl><Input placeholder="87654321" {...field} /></FormControl>
                <FormMessage />
              </FormItem>
            )} />
            <FormField control={form.control} name="clientAddress" render={({ field }) => (
              <FormItem>
                <FormLabel>Dirección</FormLabel>
                <FormControl><Input placeholder="Av. Principal 123, Lima" {...field} /></FormControl>
                <FormMessage />
              </FormItem>
            )} />
          </div>

          <FormField control={form.control} name="projectDescription" render={({ field }) => (
            <FormItem>
              <FormLabel>Descripción General</FormLabel>
              <FormControl><Textarea placeholder="Descripción del producto o servicio vendido..." {...field} rows={3} /></FormControl>
              <FormMessage />
            </FormItem>
          )} />
          
          <div>
            <h3 className="text-sm font-medium mb-2">Ítems de la Boleta</h3>
            <div className="space-y-2">
              {fields.map((field, index) => (
                <div key={field.id} className="flex gap-2 items-start">
                  <FormField control={form.control} name={`items.${index}.description`} render={({ field }) => (
                    <FormItem className="flex-1">
                      <FormControl><Input placeholder="Descripción del ítem" {...field} /></FormControl>
                      <FormMessage />
                    </FormItem>
                  )} />
                  <FormField control={form.control} name={`items.${index}.amount`} render={({ field }) => (
                    <FormItem className="w-32">
                       <FormControl><Input type="number" placeholder="Monto" {...field} /></FormControl>
                       <FormMessage />
                    </FormItem>
                  )} />
                  <Button type="button" variant="destructive" size="icon" onClick={() => remove(index)}><Trash2 /></Button>
                </div>
              ))}
            </div>
            <Button type="button" variant="outline" size="sm" className="mt-2" onClick={() => append({ description: '', amount: 0 })}>
              Añadir Ítem
            </Button>
          </div>

          <div className="flex justify-end gap-2 pt-4">
            <Button type="button" variant="outline" onClick={onFormSubmit}>Cancelar</Button>
            <Button type="button" variant="secondary" onClick={handlePreview}>
              <Eye className="mr-2"/>
              Previsualizar
            </Button>
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting ? 'Guardando...' : 'Crear Boleta'}
            </Button>
          </div>
        </form>
      </Form>

       <Dialog open={isPreviewOpen} onOpenChange={setIsPreviewOpen}>
        <DialogContent className="max-w-3xl h-[90vh] flex flex-col">
          <DialogHeader>
            <DialogTitle>Previsualización de Boleta</DialogTitle>
            <DialogDescription>
              Así es como se verá la boleta. Puedes imprimirla desde aquí.
            </DialogDescription>
          </DialogHeader>
          <div className="flex-1 overflow-y-auto">
            {previewData && <ReceiptPreview data={previewData} />}
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
