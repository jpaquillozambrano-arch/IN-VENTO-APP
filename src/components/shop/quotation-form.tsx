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
import { useToast } from '@/hooks/use-toast';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Label } from '../ui/label';

const quotationFormSchema = z.object({
  clientName: z.string().min(1, 'Client name is required'),
  clientEmail: z.string().email('Invalid email address'),
  clientPhone: z.string().min(1, 'Client phone is required'),
  projectDescription: z.string().min(10, 'Description must be at least 10 characters'),
  materials: z.array(z.object({
    item: z.string().min(1, 'Item name is required'),
    cost: z.coerce.number().min(0, 'Cost must be positive'),
  })).min(1, 'At least one material is required'),
  deliveryDate: z.date({ required_error: 'Delivery date is required' }),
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
      title: 'Quotation Created',
      description: `A new quotation for ${data.clientName} has been saved.`,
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
        description: 'Please enter a list of materials to get a suggestion.',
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
        title: 'AI Error',
        description: 'Could not generate a pricing suggestion.',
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
                <CardTitle>Client Information</CardTitle>
                <CardDescription>Enter the details of the client requesting the quote.</CardDescription>
              </CardHeader>
              <CardContent className="grid md:grid-cols-2 gap-4">
                <FormField control={form.control} name="clientName" render={({ field }) => (
                  <FormItem>
                    <FormLabel>Full Name</FormLabel>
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
                    <FormLabel>Phone</FormLabel>
                    <FormControl><Input type="tel" placeholder="555-123-4567" {...field} /></FormControl>
                    <FormMessage />
                  </FormItem>
                )} />
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Project Details</CardTitle>
                <CardDescription>Describe the project and specify materials and costs.</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <FormField control={form.control} name="projectDescription" render={({ field }) => (
                  <FormItem>
                    <FormLabel>Project Description</FormLabel>
                    <FormControl><Textarea placeholder="e.g., Custom 3D printed phone case with logo..." {...field} rows={4} /></FormControl>
                    <FormMessage />
                  </FormItem>
                )} />
                
                <div>
                  <h3 className="text-sm font-medium mb-2">Materials</h3>
                  <div className="space-y-2">
                    {fields.map((field, index) => (
                      <div key={field.id} className="flex gap-2 items-start">
                        <FormField control={form.control} name={`materials.${index}.item`} render={({ field }) => (
                          <FormItem className="flex-1">
                            <FormControl><Input placeholder="e.g., PLA Filament" {...field} /></FormControl>
                            <FormMessage />
                          </FormItem>
                        )} />
                        <FormField control={form.control} name={`materials.${index}.cost`} render={({ field }) => (
                          <FormItem className="w-28">
                             <FormControl><Input type="number" placeholder="Cost" {...field} /></FormControl>
                             <FormMessage />
                          </FormItem>
                        )} />
                        <Button type="button" variant="destructive" size="icon" onClick={() => remove(index)}><Trash2 /></Button>
                      </div>
                    ))}
                  </div>
                  <Button type="button" variant="outline" size="sm" className="mt-2" onClick={() => append({ item: '', cost: 0 })}>
                    Add Material
                  </Button>
                </div>

                <FormField control={form.control} name="deliveryDate" render={({ field }) => (
                  <FormItem className="flex flex-col">
                    <FormLabel>Estimated Delivery Date</FormLabel>
                    <Popover>
                      <PopoverTrigger asChild>
                        <FormControl>
                          <Button variant="outline" className={cn("pl-3 text-left font-normal", !field.value && "text-muted-foreground")}>
                            {field.value ? format(field.value, 'PPP') : <span>Pick a date</span>}
                            <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                          </Button>
                        </FormControl>
                      </PopoverTrigger>
                      <PopoverContent className="w-auto p-0" align="start">
                        <Calendar mode="single" selected={field.value} onSelect={field.onChange} initialFocus />
                      </PopoverContent>
                    </Popover>
                    <FormMessage />
                  </FormItem>
                )} />

                <div className="space-y-2">
                  <Label htmlFor="files">Project Files</Label>
                  <Input id="files" type="file" multiple />
                  <p className="text-xs text-muted-foreground">Upload any relevant images, blueprints, or 3D models.</p>
                </div>
              </CardContent>
            </Card>
          </div>

          <div className="lg:col-span-1 space-y-4">
             <Card>
                <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                        <Sparkles className="text-primary" />
                        AI Pricing Assistant
                    </CardTitle>
                    <CardDescription>Get an AI-powered pricing suggestion based on your materials.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                    <Textarea 
                        placeholder="Enter materials, e.g., 2kg PLA, 0.5L Resin, 1 hour laser cutting"
                        value={materialListForAI}
                        onChange={(e) => setMaterialListForAI(e.target.value)}
                    />
                    <Button type="button" className="w-full" onClick={handleSuggestPricing} disabled={isPricingLoading}>
                        {isPricingLoading ? 'Generating...' : 'Suggest Price'}
                    </Button>
                    {pricingSuggestion && (
                        <Alert>
                            <Sparkles className="h-4 w-4" />
                            <AlertTitle>Suggestion</AlertTitle>
                            <AlertDescription>{pricingSuggestion}</AlertDescription>
                        </Alert>
                    )}
                </CardContent>
            </Card>
          </div>
        </div>

        <div className="flex justify-end gap-2">
          <Button type="button" variant="outline" onClick={() => router.back()}>Cancel</Button>
          <Button type="submit" disabled={isSubmitting}>
            {isSubmitting ? 'Saving...' : 'Create Quotation'}
          </Button>
        </div>
      </form>
    </Form>
  );
}
