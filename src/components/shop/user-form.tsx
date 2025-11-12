'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useRouter } from 'next/navigation';
import type { User } from '@/lib/types';
import { useAuth } from '@/contexts/auth-context';

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { useToast } from '@/hooks/use-toast';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Checkbox } from '../ui/checkbox';

const userFormSchema = z.object({
  name: z.string().min(1, 'El nombre es obligatorio'),
  email: z.string().email('Dirección de correo electrónico no válida'),
  password: z.string().min(8, 'La contraseña debe tener al menos 8 caracteres').optional().or(z.literal('')),
  role: z.enum(['admin', 'shop', 'workshop'], { required_error: 'El rol es obligatorio' }),
  designations: z.array(z.string()).refine((value) => value.some((item) => item), {
    message: "Debes seleccionar al menos una designación.",
  }),
});

type UserFormValues = z.infer<typeof userFormSchema>;

const designationItems = [
    {
      id: "tienda",
      label: "Tienda",
    },
    {
      id: "taller",
      label: "Taller",
    },
]

type UserFormProps = {
  user?: User;
}

export function UserForm({ user }: UserFormProps) {
  const router = useRouter();
  const { toast } = useToast();
  const { addUser, updateUser } = useAuth();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const isEditMode = !!user;

  const form = useForm<UserFormValues>({
    resolver: zodResolver(userFormSchema),
    defaultValues: {
      name: user?.name || '',
      email: user?.email || '',
      password: '',
      role: user?.role || 'workshop',
      designations: user?.designations || []
    },
  });

  const onSubmit = (data: UserFormValues) => {
    setIsSubmitting(true);
    if (isEditMode) {
        // If password is not provided in edit mode, don't update it
        const userDataToUpdate: any = { ...user, ...data };
        if (!data.password) {
            delete userDataToUpdate.password;
        }
        updateUser(userDataToUpdate);
    } else {
        if (!data.password) {
            toast({
                variant: 'destructive',
                title: 'Error',
                description: 'La contraseña es obligatoria para nuevos usuarios.'
            });
            setIsSubmitting(false);
            return;
        }
        addUser(data);
    }
    
    toast({
      title: isEditMode ? 'Usuario Actualizado' : 'Usuario Creado',
      description: `El usuario ${data.name} ha sido ${isEditMode ? 'actualizado' : 'creado'}.`,
    });
    
    setTimeout(() => {
      setIsSubmitting(false);
      router.push('/shop/users');
      router.refresh();
    }, 500);
  };

  return (
    <Card className="max-w-2xl mx-auto">
        <CardHeader>
            <CardTitle>{isEditMode ? 'Editar' : 'Crear'} Detalles del Usuario</CardTitle>
            <CardDescription>
              {isEditMode ? 'Actualiza la información del usuario.' : 'Introduce la información del nuevo usuario y asígnale un rol y designación.'}
            </CardDescription>
        </CardHeader>
        <CardContent>
            <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <FormField control={form.control} name="name" render={({ field }) => (
                    <FormItem>
                        <FormLabel>Nombre Completo</FormLabel>
                        <FormControl><Input placeholder="John Doe" {...field} /></FormControl>
                        <FormMessage />
                    </FormItem>
                    )} />
                    <FormField control={form.control} name="email" render={({ field }) => (
                    <FormItem>
                        <FormLabel>Email</FormLabel>
                        <FormControl><Input type="email" placeholder="usuario@example.com" {...field} /></FormControl>
                        <FormMessage />
                    </FormItem>
                    )} />
                    <FormField control={form.control} name="password" render={({ field }) => (
                    <FormItem>
                        <FormLabel>Contraseña</FormLabel>
                        <FormControl><Input type="password" placeholder="********" {...field} /></FormControl>
                        <FormDescription>{isEditMode ? "Déjalo en blanco para no cambiar la contraseña." : "Debe tener al menos 8 caracteres."}</FormDescription>
                        <FormMessage />
                    </FormItem>
                    )} />
                     <FormField control={form.control} name="role" render={({ field }) => (
                        <FormItem>
                            <FormLabel>Tipo de Usuario</FormLabel>
                            <Select onValueChange={field.onChange} defaultValue={field.value}>
                                <FormControl>
                                <SelectTrigger>
                                    <SelectValue placeholder="Selecciona un tipo" />
                                </SelectTrigger>
                                </FormControl>
                                <SelectContent>
                                    <SelectItem value="admin">Super Administrador</SelectItem>
                                    <SelectItem value="shop">Administrador</SelectItem>
                                    <SelectItem value="workshop">Usuario</SelectItem>
                                </SelectContent>
                            </Select>
                            <FormMessage />
                        </FormItem>
                    )} />
                    <FormField
                        control={form.control}
                        name="designations"
                        render={() => (
                            <FormItem>
                            <div className="mb-4">
                                <FormLabel className="text-base">Designación</FormLabel>
                                <FormDescription>
                                    Selecciona a qué áreas tendrá acceso el usuario.
                                </FormDescription>
                            </div>
                            <div className="flex space-x-4">
                            {designationItems.map((item) => (
                                <FormField
                                key={item.id}
                                control={form.control}
                                name="designations"
                                render={({ field }) => {
                                    return (
                                    <FormItem
                                        key={item.id}
                                        className="flex flex-row items-start space-x-3 space-y-0"
                                    >
                                        <FormControl>
                                        <Checkbox
                                            checked={field.value?.includes(item.id)}
                                            onCheckedChange={(checked) => {
                                            return checked
                                                ? field.onChange([...field.value, item.id])
                                                : field.onChange(
                                                    field.value?.filter(
                                                    (value) => value !== item.id
                                                    )
                                                )
                                            }}
                                        />
                                        </FormControl>
                                        <FormLabel className="font-normal">
                                        {item.label}
                                        </FormLabel>
                                    </FormItem>
                                    )
                                }}
                                />
                            ))}
                            </div>
                            <FormMessage />
                            </FormItem>
                        )}
                        />
                </div>
                
                <div className="flex justify-end gap-2 pt-4">
                    <Button type="button" variant="outline" onClick={() => router.back()}>Cancelar</Button>
                    <Button type="submit" disabled={isSubmitting}>
                        {isSubmitting ? 'Guardando...' : (isEditMode ? 'Guardar Cambios' : 'Crear Usuario')}
                    </Button>
                </div>
            </form>
            </Form>
        </CardContent>
    </Card>
  );
}
