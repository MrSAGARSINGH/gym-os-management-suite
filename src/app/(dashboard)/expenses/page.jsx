import Expenses from "@/components/expenses/Expenses";

import "@/components/operations/Operations.scss";

export const metadata = {
  title: "Expenses",
  description: "Manage gym expenses and operating costs.",
};

export default function ExpensesPage() {
  return <Expenses />;
}