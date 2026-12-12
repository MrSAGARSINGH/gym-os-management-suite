
import "./globals.scss";
import "@/components/layout/Sidebar.scss";

export const metadata = {
  title: {
    default: "GYM OS — Intelligent Gym Management",
    template: "%s | GYM OS",
  },

  description:
    "Premium gym management software for members, memberships, payments, renewals and business automation.",

  applicationName: "GYM OS",

  robots: {
    index: false,
    follow: false,
  },
};

export const viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#F5F5F7",
  colorScheme: "light",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" data-theme="light">
      <body suppressHydrationWarning>
        {children}
      </body>
    </html>
  );
}
