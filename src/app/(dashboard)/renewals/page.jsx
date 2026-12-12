import Renewals from "@/components/renewals/Renewals";

import "@/components/memberships/Memberships.scss";
import "@/components/renewals/Renewals.scss";

export const metadata = {
  title: "Renewals",
  description: "Manage gym membership renewals and expiries.",
};

export default function RenewalsPage() {
  return <Renewals />;
}