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
import { InvoicePreview } from './invoice-preview';

const invoiceFormSchema = z.object({
  clientName: z.string().min(1, 'El nombre del cliente es obligatorio'),
  clientEmail: z.string().email('Dirección de correo electrónico no válida'),
  clientRuc: z.string().optional(),
  projectDescription: z.string().min(1, 'La descripción es obligatoria'),
  items: z.array(z.object({
    description: z.string().min(1, 'La descripción del ítem es obligatoria'),
    amount: z.coerce.number().min(0, 'El monto debe ser positivo'),
  })).min(1, 'Se requiere al menos un ítem'),
});

export type InvoiceFormValues = z.infer<typeof invoiceFormSchema>;

type InvoiceFormProps = {
  onFormSubmit: () => void;
};


export function InvoiceForm({ onFormSubmit }: InvoiceFormProps) {
  const { toast } = useToast();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isPreviewOpen, setIsPreviewOpen] = useState(false);
  const [previewData, setPreviewData] = useState<InvoiceFormValues | null>(null);

  const form = useForm<InvoiceFormValues>({
    resolver: zodResolver(invoiceFormSchema),
    defaultValues: {
      clientName: '',
      clientEmail: '',
      clientRuc: '',
      projectDescription: '',
      items: [{ description: '', amount: 0 }],
    },
  });

  const { fields, append, remove } = useFieldArray({
    control: form.control,
    name: 'items',
  });

  const onSubmit = (data: InvoiceFormValues) => {
    setIsSubmitting(true);
    console.log("Nueva Factura:", data);
    toast({
      title: 'Factura Creada',
      description: `Se ha generado una nueva factura para ${data.clientName}.`,
    });
    
    setTimeout(() => {
      setIsSubmitting(false);
      onFormSubmit();
      form.reset();
    }, 1000);
  };
  
  const handlePreview = () => {
    const data = form.getValues();
    const result = invoiceFormSchema.safeParse(data);
    if (!result.success) {
        // Highlight errors in the form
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
                <FormLabel>Nombre del Cliente</FormLabel>
                <FormControl><Input placeholder="John Doe" {...field} /></FormControl>
                <FormMessage />
              </FormItem>
            )} />
            <FormField control={form.control} name="clientEmail" render={({ field }) => (
              <FormItem>
                <FormLabel>Email del Cliente</FormLabel>
                <FormControl><Input type="email" placeholder="john.d@example.com" {...field} /></FormControl>
                <FormMessage />
              </FormItem>
            )} />
             <FormField control={form.control} name="clientRuc" render={({ field }) => (
              <FormItem>
                <FormLabel>RUC</FormLabel>
                <FormControl><Input placeholder="20123456789" {...field} /></FormControl>
                <FormMessage />
              </FormItem>
            )} />
          </div>

          <FormField control={form.control} name="projectDescription" render={({ field }) => (
            <FormItem>
              <FormLabel>Descripción General</FormLabel>
              <FormControl><Textarea placeholder="Descripción del servicio o producto facturado..." {...field} rows={3} /></FormControl>
              <FormMessage />
            </FormItem>
          )} />
          
          <div>
            <h3 className="text-sm font-medium mb-2">Ítems de la Factura</h3>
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
              {isSubmitting ? 'Guardando...' : 'Crear Factura'}
            </Button>
          </div>
        </form>
      </Form>

       <Dialog open={isPreviewOpen} onOpenChange={setIsPreviewOpen}>
        <DialogContent className="max-w-3xl h-[90vh] flex flex-col">
          <DialogHeader>
            <DialogTitle>Previsualización de Factura</DialogTitle>
            <DialogDescription>
              Así es como se verá la factura. Puedes imprimirla desde aquí.
            </DialogDescription>
          </DialogHeader>
          <div className="flex-1 overflow-y-auto">
            {previewData && <InvoicePreview data={previewData} />}
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
