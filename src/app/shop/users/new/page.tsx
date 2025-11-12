import { PageHeader } from "@/components/page-header";
import { UserForm } from "@/components/shop/user-form";

export default function NewUserPage() {
  return (
    <>
      <PageHeader
        title="Añadir Nuevo Usuario"
        description="Completa el formulario para registrar un nuevo miembro en la organización."
      />
      <UserForm />
    </>
  );
}
