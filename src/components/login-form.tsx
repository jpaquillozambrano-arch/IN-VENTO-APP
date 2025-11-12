'use client';

import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { useAuth } from '@/contexts/auth-context';
import type { UserRole } from '@/lib/types';

export function LoginForm() {
  const [role, setRole] = useState<UserRole>('admin');
  const { login } = useAuth();
  const [isLoggingIn, setIsLoggingIn] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoggingIn(true);
    // Simulate network delay
    setTimeout(() => {
      login(role);
    }, 500);
  };

  return (
    <Card className="w-full max-w-md">
      <CardHeader>
        <CardTitle className="text-2xl font-headline">Bienvenido a InventoManager</CardTitle>
        <CardDescription>Selecciona tu rol para iniciar sesión en tu panel de control.</CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="email">Correo electrónico</Label>
              <Input id="email" type="email" placeholder="usuario@example.com" defaultValue="admin@invento.com" required />
            </div>
            <div className="space-y-2">
              <Label htmlFor="password">Contraseña</Label>
              <Input id="password" type="password" defaultValue="password" required />
            </div>
          </div>
          <RadioGroup defaultValue="admin" onValueChange={(value: UserRole) => setRole(value)} className="grid grid-cols-3 gap-4">
            <div>
              <RadioGroupItem value="admin" id="admin" className="peer sr-only" />
              <Label
                htmlFor="admin"
                className="flex flex-col items-center justify-between rounded-md border-2 border-muted bg-popover p-4 hover:bg-accent hover:text-accent-foreground peer-data-[state=checked]:border-primary [&:has([data-state=checked])]:border-primary"
              >
                Admin
              </Label>
            </div>
            <div>
              <RadioGroupItem value="shop" id="shop" className="peer sr-only" />
              <Label
                htmlFor="shop"
                className="flex flex-col items-center justify-between rounded-md border-2 border-muted bg-popover p-4 hover:bg-accent hover:text-accent-foreground peer-data-[state=checked]:border-primary [&:has([data-state=checked])]:border-primary"
              >
                Tienda
              </Label>
            </div>
            <div>
              <RadioGroupItem value="workshop" id="workshop" className="peer sr-only" />
              <Label
                htmlFor="workshop"
                className="flex flex-col items-center justify-between rounded-md border-2 border-muted bg-popover p-4 hover:bg-accent hover:text-accent-foreground peer-data-[state=checked]:border-primary [&:has([data-state=checked])]:border-primary"
              >
                Taller
              </Label>
            </div>
          </RadioGroup>
          <Button type="submit" className="w-full" disabled={isLoggingIn}>
            {isLoggingIn ? 'Iniciando sesión...' : 'Iniciar Sesión'}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
