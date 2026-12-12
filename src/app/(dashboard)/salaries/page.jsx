import Salaries from "@/components/salaries/Salaries";

import "@/components/operations/Operations.scss";

export const metadata = {
  title: "Salaries",
  description: "Manage monthly payroll and salary payments.",
};

export default function SalariesPage() {
  return <Salaries />;
}