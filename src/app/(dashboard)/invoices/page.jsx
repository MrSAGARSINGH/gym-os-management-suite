import Invoices from "@/components/invoices/Invoices";

import "@/components/payments/Payments.scss";
import "@/components/invoices/Invoices.scss";

export const metadata = {
  title: "Invoices",

  description:
    "Manage membership billing records and download invoices.",
};

export default function InvoicesPage() {
  return <Invoices />;
}