'use client';

import { useState } from 'react';
import { useForm, useFieldArray } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useRouter } from 'next/navigation';

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Calendar } from '@/components/ui/calendar';
import { CalendarIcon, Trash2 } from 'lucide-react';
import { cn } from '@/lib/utils';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';
import { useToast } from '@/hooks/use-toast';
import { Label } from '../ui/label';

const quotationFormSchema = z.object({
  clientName: z.string().min(1, 'El nombre del cliente es obligatorio'),
  clientEmail: z.string().email('Dirección de correo electrónico no válida'),
  clientPhone: z.string().min(1, 'El teléfono del cliente es obligatorio'),
  projectDescription: z.string().min(10, 'La descripción debe tener al menos 10 caracteres'),
  materials: z.array(z.object({
    item: z.string().min(1, 'El nombre del artículo es obligatorio'),
    cost: z.coerce.number().min(0, 'El costo debe ser positivo'),
  })).min(1, 'Se requiere al menos un material'),
  deliveryDate: z.date({ required_error: 'La fecha de entrega es obligatoria' }),
});

type QuotationFormValues = z.infer<typeof quotationFormSchema>;

export function QuotationForm() {
  const router = useRouter();
  const { toast } = useToast();
  const [isSubmitting, setIsSubmitting] = useState(false);

  const form = useForm<QuotationFormValues>({
    resolver: zodResolver(quotationFormSchema),
    defaultValues: {
      clientName: '',
      clientEmail: '',
      clientPhone: '',
      projectDescription: '',
      materials: [{ item: '', cost: 0 }],
    },
  });

  const { fields, append, remove } = useFieldArray({
    control: form.control,
    name: 'materials',
  });

  const onSubmit = (data: QuotationFormValues) => {
    setIsSubmitting(true);
    console.log(data); // En una aplicación real, esto sería una llamada a la API
    toast({
      title: 'Cotización Creada',
      description: `Se ha guardado una nueva cotización para ${data.clientName}.`,
    });
    // Simular llamada a la API
    setTimeout(() => {
      setIsSubmitting(false);
      router.push('/shop/quotations');
    }, 1000);
  };

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8 max-w-4xl mx-auto">
        <Card>
          <CardHeader>
            <CardTitle>Información del Cliente</CardTitle>
            <CardDescription>Introduce los detalles del cliente que solicita la cotización.</CardDescription>
          </CardHeader>
          <CardContent className="grid md:grid-cols-2 gap-4">
            <FormField control={form.control} name="clientName" render={({ field }) => (
              <FormItem>
                <FormLabel>Nombre del Cliente</FormLabel>
                <FormControl><Input placeholder="John Doe" {...field} /></FormControl>
                <FormMessage />
              </FormItem>
            )} />
            <FormField control={form.control} name="clientEmail" render={({ field }) => (
              <FormItem>
                <FormLabel>Email</FormLabel>
                <FormControl><Input type="email" placeholder="john.d@example.com" {...field} /></FormControl>
                <FormMessage />
              </FormItem>
            )} />
            <FormField control={form.control} name="clientPhone" render={({ field }) => (
              <FormItem className="md:col-span-2">
                <FormLabel>Teléfono</FormLabel>
                <FormControl><Input type="tel" placeholder="555-123-4567" {...field} /></FormControl>
                <FormMessage />
              </FormItem>
            )} />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Detalles del Proyecto</CardTitle>
            <CardDescription>Describe el proyecto y especifica los materiales y costos.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <FormField control={form.control} name="projectDescription" render={({ field }) => (
              <FormItem>
                <FormLabel>Descripción del Proyecto</FormLabel>
                <FormControl><Textarea placeholder="ej., Carcasa de teléfono impresa en 3D personalizada con logo..." {...field} rows={4} /></FormControl>
                <FormMessage />
              </FormItem>
            )} />
            
            <div>
              <h3 className="text-sm font-medium mb-2">Materiales y Costos</h3>
              <div className="space-y-2">
                {fields.map((field, index) => (
                  <div key={field.id} className="flex gap-2 items-start">
                    <FormField control={form.control} name={`materials.${index}.item`} render={({ field }) => (
                      <FormItem className="flex-1">
                        <FormControl><Input placeholder="ej., Filamento PLA" {...field} /></FormControl>
                        <FormMessage />
                      </FormItem>
                    )} />
                    <FormField control={form.control} name={`materials.${index}.cost`} render={({ field }) => (
                      <FormItem className="w-28">
                         <FormControl><Input type="number" placeholder="Costo" {...field} /></FormControl>
                         <FormMessage />
                      </FormItem>
                    )} />
                    <Button type="button" variant="destructive" size="icon" onClick={() => remove(index)}><Trash2 /></Button>
                  </div>
                ))}
              </div>
              <Button type="button" variant="outline" size="sm" className="mt-2" onClick={() => append({ item: '', cost: 0 })}>
                Añadir Material
              </Button>
            </div>

            <FormField control={form.control} name="deliveryDate" render={({ field }) => (
              <FormItem className="flex flex-col">
                <FormLabel>Fecha de Entrega Estimada</FormLabel>
                <Popover>
                  <PopoverTrigger asChild>
                    <FormControl>
                      <Button variant="outline" className={cn("pl-3 text-left font-normal", !field.value && "text-muted-foreground")}>
                        {field.value ? format(field.value, 'PPP', { locale: es }) : <span>Elige una fecha</span>}
                        <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                      </Button>
                    </FormControl>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0" align="start">
                    <Calendar mode="single" selected={field.value} onSelect={field.onChange} initialFocus locale={es} />
                  </PopoverContent>
                </Popover>
                <FormMessage />
              </FormItem>
            )} />

            <div className="space-y-2">
              <Label htmlFor="files">Archivos del Proyecto (Opcional)</Label>
              <Input id="files" type="file" multiple />
              <p className="text-xs text-muted-foreground">Sube imágenes, planos o modelos 3D relevantes.</p>
            </div>
          </CardContent>
        </Card>

        <div className="flex justify-end gap-2">
          <Button type="button" variant="outline" onClick={() => router.back()}>Cancelar</Button>
          <Button type="submit" disabled={isSubmitting}>
            {isSubmitting ? 'Guardando...' : 'Crear Cotización'}
          </Button>
        </div>
      </form>
    </Form>
  );
}
