'use client';

import { useState, useEffect } from 'react';
import { useForm, useFieldArray } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useRouter } from 'next/navigation';

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Calendar } from '@/components/ui/calendar';
import { CalendarIcon, Trash2, DollarSign } from 'lucide-react';
import { cn } from '@/lib/utils';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';
import { useToast } from '@/hooks/use-toast';
import { Label } from '../ui/label';
import { useAuth } from '@/contexts/auth-context';

const quotationFormSchema = z.object({
  clientName: z.string().min(1, 'El nombre del cliente es obligatorio'),
  clientEmail: z.string().email('Dirección de correo electrónico no válida'),
  clientPhone: z.string().min(1, 'El teléfono del cliente es obligatorio'),
  projectDescription: z.string().min(10, 'La descripción debe tener al menos 10 caracteres'),
  materials: z.array(z.object({
    item: z.string().min(1, 'El nombre del artículo es obligatorio'),
    cost: z.coerce.number().min(0, 'El costo debe ser positivo'),
  })).min(1, 'Se requiere al menos un material'),
  totalPrice: z.coerce.number().min(0, 'El precio total debe ser positivo'),
  deliveryDate: z.date({ required_error: 'La fecha de entrega es obligatoria' }),
});

type QuotationFormValues = z.infer<typeof quotationFormSchema>;

export function QuotationForm() {
  const router = useRouter();
  const { toast } = useToast();
  const { addQuotation } = useAuth();
  const [isSubmitting, setIsSubmitting] = useState(false);

  const form = useForm<QuotationFormValues>({
    resolver: zodResolver(quotationFormSchema),
    defaultValues: {
      clientName: '',
      clientEmail: '',
      clientPhone: '',
      projectDescription: '',
      materials: [{ item: '', cost: 0 }],
      totalPrice: 0,
    },
  });

  const { fields, append, remove } = useFieldArray({
    control: form.control,
    name: 'materials',
  });

  const materials = form.watch('materials');

  // Auto-calculate total price when materials change
  useEffect(() => {
    const total = materials.reduce((acc, curr) => acc + (curr.cost || 0), 0);
    form.setValue('totalPrice', total);
  }, [materials, form]);

  const onSubmit = (data: QuotationFormValues) => {
    setIsSubmitting(true);
    
    addQuotation(data);

    toast({
      title: 'Cotización Creada',
      description: `Se ha guardado una nueva cotización para ${data.clientName} por un total de $${data.totalPrice}.`,
    });
    
    setTimeout(() => {
      setIsSubmitting(false);
      router.push('/shop/quotations');
    }, 1000);
  };

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8 max-w-4xl mx-auto pb-20">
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
            <CardTitle>Detalles del Proyecto y Costos</CardTitle>
            <CardDescription>Describe el proyecto y especifica los materiales. El encargado debe definir el precio final.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <FormField control={form.control} name="projectDescription" render={({ field }) => (
              <FormItem>
                <FormLabel>Descripción del Proyecto</FormLabel>
                <FormControl><Textarea placeholder="ej., Carcasa de teléfono impresa en 3D personalizada con logo..." {...field} rows={4} /></FormControl>
                <FormMessage />
              </FormItem>
            )} />
            
            <div>
              <h3 className="text-sm font-medium mb-3">Desglose de Materiales</h3>
              <div className="space-y-3">
                {fields.map((field, index) => (
                  <div key={field.id} className="flex gap-2 items-start animate-in fade-in slide-in-from-top-1 duration-200">
                    <FormField control={form.control} name={`materials.${index}.item`} render={({ field }) => (
                      <FormItem className="flex-1">
                        <FormControl><Input placeholder="ej., Filamento PLA" {...field} /></FormControl>
                        <FormMessage />
                      </FormItem>
                    )} />
                    <FormField control={form.control} name={`materials.${index}.cost`} render={({ field }) => (
                      <FormItem className="w-32">
                         <div className="relative">
                           <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground text-xs">$</span>
                           <FormControl><Input type="number" step="0.01" className="pl-6" placeholder="Costo" {...field} /></FormControl>
                         </div>
                         <FormMessage />
                      </FormItem>
                    )} />
                    <Button type="button" variant="ghost" size="icon" className="text-destructive hover:text-destructive hover:bg-destructive/10" onClick={() => remove(index)} disabled={fields.length === 1}>
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                ))}
              </div>
              <Button type="button" variant="outline" size="sm" className="mt-3" onClick={() => append({ item: '', cost: 0 })}>
                + Añadir Material
              </Button>
            </div>

            <div className="pt-4 border-t grid md:grid-cols-2 gap-6">
              <FormField control={form.control} name="totalPrice" render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-lg font-bold flex items-center gap-2">
                    <DollarSign className="h-5 w-5 text-primary" />
                    Precio Total de Cotización
                  </FormLabel>
                  <FormControl>
                    <Input 
                      type="number" 
                      step="0.01" 
                      className="text-xl font-bold h-12 border-primary/50 focus-visible:ring-primary" 
                      placeholder="0.00" 
                      {...field} 
                    />
                  </FormControl>
                  <FormDescription>
                    Este es el precio final que se le presentará al cliente.
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )} />

              <FormField control={form.control} name="deliveryDate" render={({ field }) => (
                <FormItem className="flex flex-col">
                  <FormLabel>Fecha de Entrega Estimada</FormLabel>
                  <Popover>
                    <PopoverTrigger asChild>
                      <FormControl>
                        <Button variant="outline" className={cn("pl-3 text-left font-normal h-12", !field.value && "text-muted-foreground")}>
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
            </div>

            <div className="space-y-2">
              <Label htmlFor="files">Archivos o Referencias (Opcional)</Label>
              <Input id="files" type="file" multiple className="cursor-pointer" />
              <p className="text-xs text-muted-foreground">Sube imágenes o planos que ayuden al taller a entender el proyecto.</p>
            </div>
          </CardContent>
        </Card>

        <div className="flex justify-end gap-3">
          <Button type="button" variant="ghost" onClick={() => router.back()}>Descartar</Button>
          <Button type="submit" size="lg" className="px-8" disabled={isSubmitting}>
            {isSubmitting ? 'Guardando...' : 'Guardar Cotización'}
          </Button>
        </div>
      </form>
    </Form>
  );
}