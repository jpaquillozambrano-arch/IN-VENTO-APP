import { PageHeader } from "@/components/page-header";
import { QuotationForm } from "@/components/shop/quotation-form";

export default function NewQuotationPage() {
  return (
    <>
      <PageHeader
        title="Nueva Cotización"
        description="Completa el formulario a continuación para crear una nueva cotización de proyecto."
      />
      <QuotationForm />
    </>
  );
}
