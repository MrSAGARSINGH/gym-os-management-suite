
import Memberships from "@/components/memberships/Memberships";
import "@/components/memberships/Memberships.scss";

export const metadata = {
  title: "Memberships",
  description: "Manage gym membership plans and pricing.",
};

export default function MembershipsPage() {
  return <Memberships />;
}
