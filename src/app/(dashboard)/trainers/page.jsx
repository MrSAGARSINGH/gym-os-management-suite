import Trainers from "@/components/trainers/Trainers";

import "@/components/operations/Operations.scss";

export const metadata = {
  title: "Trainers",
  description: "Manage gym trainers and staff members.",
};

export default function TrainersPage() {
  return <Trainers />;
}