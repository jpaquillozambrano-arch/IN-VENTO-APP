import { PageHeader } from "@/components/page-header";
import { QuotationForm } from "@/components/shop/quotation-form";

export default function NewQuotationPage() {
  return (
    <>
      <PageHeader
        title="New Quotation"
        description="Fill out the form below to create a new project quotation."
      />
      <QuotationForm />
    </>
  );
}
