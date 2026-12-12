import Payments from "@/components/payments/Payments";

import "@/components/payments/Payments.scss";

export const metadata = {
  title: "Payments",

  description:
    "Manage gym membership fees, outstanding balances and transactions.",
};

export default function PaymentsPage() {
  return <Payments />;
}