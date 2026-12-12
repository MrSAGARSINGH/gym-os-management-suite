import Automation from "@/components/automation/Automation";

import "@/components/operations/Operations.scss";
import "@/components/automation/Automation.scss";

export const metadata = {
  title: "Automation",
  description: "Smart gym reminders and membership automation.",
};

export default function AutomationPage() {
  return <Automation />;
}