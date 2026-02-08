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
import { CalendarIcon, Trash2, Wallet } from 'lucide-react';
import { cn } from '@/lib/utils';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';
import { useToast } from '@/hooks/use-toast';
import { useAuth } from '@/contexts/auth-context';
import type { Contract, Material, PaymentMethod } from '@/lib/types';
import { useEffect } from 'react';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Label } from '@/components/ui/label';

const contractFormSchema = z.object({
  clientName: z.string().min(1, 'El nombre del cliente es obligatorio'),
  clientEmail: z.string().email('Dirección de correo electrónico no válida'),
  clientPhone: z.string().min(1, 'El teléfono del cliente es obligatorio'),
  projectDescription: z.string().min(10, 'La descripción debe tener al menos 10 caracteres'),
  materials: z.array(z.object({
    item: z.string().min(1, 'El nombre del artículo es obligatorio'),
    cost: z.coerce.number().min(0, 'El costo debe ser positivo'),
  })).min(1, 'Se requiere al menos un material'),
  totalAmount: z.coerce.number().min(0, 'El monto total no puede ser negativo'),
  advanceAmount: z.coerce.number().min(0, 'El monto del adelanto no puede ser negativo'),
  advancePaymentMethod: z.enum(['efectivo', 'yape', 'plin', 'visa'], { required_error: 'El método de pago es obligatorio' }),
  deliveryDate: z.date({ required_error: 'La fecha de entrega es obligatoria' }),
  deliveryTime: z.string().regex(/^([01]\d|2[0-3]):([0-5]\d)$/, "Formato de hora no válido (HH:mm)").optional(),
  projectLinks: z.string().optional(),
});

type ContractFormValues = z.infer<typeof contractFormSchema>;

export function ContractForm() {
  const router = useRouter();
  const { toast } = useToast();
  const { addDirectContract } = useAuth();
  const [isSubmitting, setIsSubmitting] = useState(false);

  const form = useForm<ContractFormValues>({
    resolver: zodResolver(contractFormSchema),
    defaultValues: {
      clientName: '',
      clientEmail: '',
      clientPhone: '',
      projectDescription: '',
      materials: [{ item: '', cost: 0 }],
      totalAmount: 0,
      advanceAmount: 0,
      advancePaymentMethod: 'efectivo',
      deliveryTime: '18:00',
      projectLinks: '',
    },
  });

  const { fields, append, remove } = useFieldArray({
    control: form.control,
    name: 'materials',
  });
  
  const materials = form.watch('materials');

  useEffect(() => {
    const totalCost = materials.reduce((acc, material) => acc + (material.cost || 0), 0);
    form.setValue('totalAmount', totalCost);
  }, [materials, form]);


  const onSubmit = (data: ContractFormValues) => {
    setIsSubmitting(true);
    
    let finalDeliveryDate = new Date(data.deliveryDate);
    if (data.deliveryTime) {
      const [hours, minutes] = data.deliveryTime.split(':');
      finalDeliveryDate.setHours(parseInt(hours, 10));
      finalDeliveryDate.setMinutes(parseInt(minutes, 10));
    }

    addDirectContract({ ...data, deliveryDate: finalDeliveryDate });

    toast({
      title: 'Contrato Creado',
      description: `Se ha creado un nuevo contrato directo para ${data.clientName}.`,
    });
    setTimeout(() => {
      setIsSubmitting(false);
      router.push('/shop/contracts');
    }, 1000);
  };

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
        <Card>
          <CardHeader>
            <CardTitle>Información del Contrato</CardTitle>
            <CardDescription>Introduce los detalles del cliente y del proyecto.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="grid md:grid-cols-2 gap-4">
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
            </div>

            <FormField control={form.control} name="projectDescription" render={({ field }) => (
              <FormItem>
                <FormLabel>Descripción del Proyecto</FormLabel>
                <FormControl><Textarea placeholder="Describe el trabajo a realizar..." {...field} rows={4} /></FormControl>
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

            <div className="bg-muted/30 p-4 rounded-lg space-y-4">
                <h3 className="text-sm font-bold flex items-center gap-2">Resumen Financiero y Adelanto</h3>
                <div className="grid md:grid-cols-2 gap-6">
                    <FormField control={form.control} name="totalAmount" render={({ field }) => (
                        <FormItem>
                        <FormLabel>Monto Total del Proyecto</FormLabel>
                        <FormControl><Input type="number" step="0.01" placeholder="500.00" {...field} /></FormControl>
                        <FormMessage />
                        </FormItem>
                    )} />
                    <FormField control={form.control} name="advanceAmount" render={({ field }) => (
                        <FormItem>
                        <FormLabel>Monto de Adelanto Recibido</FormLabel>
                        <FormControl><Input type="number" step="0.01" placeholder="250.00" {...field} /></FormControl>
                        <FormMessage />
                        </FormItem>
                    )} />
                </div>
                
                <FormField control={form.control} name="advancePaymentMethod" render={({ field }) => (
                    <FormItem className="space-y-3">
                        <FormLabel>Método de Pago del Adelanto</FormLabel>
                        <FormControl>
                            <RadioGroup
                                onValueChange={field.onChange}
                                defaultValue={field.value}
                                className="flex flex-wrap gap-4"
                            >
                                {['efectivo', 'yape', 'plin', 'visa'].map((method) => (
                                    <FormItem key={method} className="flex items-center space-x-2 space-y-0">
                                        <FormControl>
                                            <RadioGroupItem value={method} />
                                        </FormControl>
                                        <FormLabel className="font-normal capitalize flex items-center gap-2 cursor-pointer">
                                            <Wallet className="h-3 w-3" /> {method}
                                        </FormLabel>
                                    </FormItem>
                                ))}
                            </RadioGroup>
                        </FormControl>
                        <FormMessage />
                    </FormItem>
                )} />
            </div>

            <div className="grid md:grid-cols-2 gap-4 items-end">
                 <FormField control={form.control} name="deliveryDate" render={({ field }) => (
                      <FormItem className="flex flex-col">
                        <FormLabel>Fecha de Entrega</FormLabel>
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
                <FormField control={form.control} name="deliveryTime" render={({ field }) => (
                    <FormItem>
                        <FormLabel>Hora de Entrega</FormLabel>
                        <FormControl><Input type="time" {...field} /></FormControl>
                        <FormMessage />
                    </FormItem>
                )} />
            </div>

            <div className="space-y-4">
              <div className="space-y-2">
                <FormLabel htmlFor="files">Archivos del Proyecto (Opcional)</FormLabel>
                <Input id="files" type="file" multiple />
                <p className="text-xs text-muted-foreground">Sube imágenes, planos o modelos 3D relevantes.</p>
              </div>
               <FormField control={form.control} name="projectLinks" render={({ field }) => (
                  <FormItem>
                    <FormLabel>Enlaces de Referencia (Opcional)</FormLabel>
                    <FormControl><Textarea placeholder="Pega aquí los enlaces a referencias, uno por línea..." {...field} rows={3} /></FormControl>
                    <FormMessage />
                  </FormItem>
                )} />
            </div>
          </CardContent>
        </Card>

        <div className="flex justify-end gap-2">
          <Button type="button" variant="outline" onClick={() => router.back()}>Cancelar</Button>
          <Button type="submit" disabled={isSubmitting}>
            {isSubmitting ? 'Guardando...' : 'Realizar Contrato'}
          </Button>
        </div>
      </form>
    </Form>
  );
}
