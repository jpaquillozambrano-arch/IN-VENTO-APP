'use client';

import { useState } from 'react';
import { useForm, useFieldArray } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useRouter } from 'next/navigation';
import { suggestMaterialPricing } from '@/ai/flows/suggest-material-pricing';

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Calendar } from '@/components/ui/calendar';
import { CalendarIcon, Sparkles, Trash2 } from 'lucide-react';
import { cn } from '@/lib/utils';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';
import { useToast } from '@/hooks/use-toast';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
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
  const [materialListForAI, setMaterialListForAI] = useState('');
  const [isPricingLoading, setIsPricingLoading] = useState(false);
  const [pricingSuggestion, setPricingSuggestion] = useState<string | null>(null);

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
    console.log(data); // In real app, this would be an API call
    toast({
      title: 'Cotización Creada',
      description: `Se ha guardado una nueva cotización para ${data.clientName}.`,
    });
    // Simulate API call
    setTimeout(() => {
      setIsSubmitting(false);
      router.push('/shop/quotations');
    }, 1000);
  };
  
  const handleSuggestPricing = async () => {
    if (!materialListForAI) {
      toast({
        variant: 'destructive',
        title: 'Error',
        description: 'Por favor, introduce una lista de materiales para obtener una sugerencia.',
      });
      return;
    }
    setIsPricingLoading(true);
    setPricingSuggestion(null);
    try {
      const result = await suggestMaterialPricing({ materialList: materialListForAI });
      setPricingSuggestion(result.suggestedPricing);
    } catch (error) {
      console.error(error);
      toast({
        variant: 'destructive',
        title: 'Error de IA',
        description: 'No se pudo generar una sugerencia de precios.',
      });
    } finally {
      setIsPricingLoading(false);
    }
  };

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-8">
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
                  <h3 className="text-sm font-medium mb-2">Materiales</h3>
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
                  <Label htmlFor="files">Archivos del Proyecto</Label>
                  <Input id="files" type="file" multiple />
                  <p className="text-xs text-muted-foreground">Sube imágenes, planos o modelos 3D relevantes.</p>
                </div>
              </CardContent>
            </Card>
          </div>

          <div className="lg:col-span-1 space-y-4">
             <Card>
                <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                        <Sparkles className="text-primary" />
                        Asistente de Precios con IA
                    </CardTitle>
                    <CardDescription>Obtén una sugerencia de precios con IA basada en tus materiales.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                    <Textarea 
                        placeholder="Introduce materiales, ej., 2kg PLA, 0.5L Resina, 1 hora de corte láser"
                        value={materialListForAI}
                        onChange={(e) => setMaterialListForAI(e.target.value)}
                    />
                    <Button type="button" className="w-full" onClick={handleSuggestPricing} disabled={isPricingLoading}>
                        {isPricingLoading ? 'Generando...' : 'Sugerir Precio'}
                    </Button>
                    {pricingSuggestion && (
                        <Alert>
                            <Sparkles className="h-4 w-4" />
                            <AlertTitle>Sugerencia</AlertTitle>
                            <AlertDescription>{pricingSuggestion}</AlertDescription>
                        </Alert>
                    )}
                </CardContent>
            </Card>
          </div>
        </div>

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
