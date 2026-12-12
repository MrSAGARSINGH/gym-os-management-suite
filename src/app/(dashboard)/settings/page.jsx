import Settings from "@/components/settings/Settings";

import "@/components/operations/Operations.scss";
import "@/components/settings/Settings.scss";

export const metadata = {
  title: "Settings",
  description: "Gym workspace settings and configuration.",
};

export default function SettingsPage() {
  return <Settings />;
}