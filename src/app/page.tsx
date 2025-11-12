'use client';
import { InventoLogo } from '@/components/icons';
import { LoginForm } from '@/components/login-form';
import { useAuth } from '@/contexts/auth-context';

export default function LoginPage() {
  const { user, loading } = useAuth();

  if (loading || user) {
    return (
      <div className="flex h-screen w-full items-center justify-center bg-background">
        <p>Cargando...</p>
      </div>
    );
  }

  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-background p-4">
      <div className="flex flex-col items-center gap-4 mb-8">
        <InventoLogo className="h-16 w-16" />
        <h1 className="text-4xl font-headline font-bold text-primary">IN_VENTO</h1>
      </div>
      <LoginForm />
    </main>
  );
}
