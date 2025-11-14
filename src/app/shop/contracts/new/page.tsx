import { PageHeader } from "@/components/page-header";
import { ContractForm } from "@/components/shop/contract-form";

export default function NewContractPage() {
  return (
    <>
      <PageHeader
        title="Nuevo Contrato"
        description="Completa el formulario para crear un nuevo contrato directamente."
      />
      <ContractForm />
    </>
  );
}
