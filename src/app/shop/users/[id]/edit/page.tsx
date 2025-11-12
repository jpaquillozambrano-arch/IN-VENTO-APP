'use client';

import { PageHeader } from "@/components/page-header";
import { UserForm } from "@/components/shop/user-form";
import { useAuth } from "@/contexts/auth-context";
import { useParams } from "next/navigation";
import { Button } from "@/components/ui/button";
import { ArrowLeft } from "lucide-react";
import Link from "next/link";

export default function EditUserPage() {
  const params = useParams();
  const { users } = useAuth();
  const userId = typeof params.id === 'string' ? params.id : '';
  const user = users.find(u => u.id === userId);

  if (!user) {
    return (
      <div className="flex flex-col items-center justify-center h-full text-center">
        <h2 className="text-2xl font-bold">Usuario no Encontrado</h2>
        <p className="text-muted-foreground">El usuario con ID "{userId}" no se pudo encontrar.</p>
        <Button asChild className="mt-4">
          <Link href="/shop/users"><ArrowLeft className="mr-2" />Volver a Usuarios</Link>
        </Button>
      </div>
    );
  }

  return (
    <>
      <PageHeader
        title="Editar Usuario"
        description="Actualiza la información del usuario y sus permisos."
      />
      <UserForm user={user} />
    </>
  );
}
