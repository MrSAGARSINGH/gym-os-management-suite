
"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import {
  LayoutDashboard,
  Users,
  Wallet,
  RefreshCw,
  Settings,
} from "lucide-react";

import { isActiveRoute } from "@/config/navigation";

const mobileNavigation = [
  {
    label: "Home",
    href: "/dashboard",
    icon: LayoutDashboard,
  },
  {
    label: "Members",
    href: "/members",
    icon: Users,
  },
  {
    label: "Payments",
    href: "/payments",
    icon: Wallet,
  },
  {
    label: "Renewals",
    href: "/renewals",
    icon: RefreshCw,
  },
  {
    label: "Settings",
    href: "/settings",
    icon: Settings,
  },
];

export default function MobileNavigation() {
  const pathname = usePathname();

  return (
    <nav
      className="gym-mobile-nav"
      aria-label="Quick mobile navigation"
    >
      {mobileNavigation.map((item) => {
        const Icon = item.icon;

        const active = isActiveRoute(
          pathname,
          item.href
        );

        return (
          <Link
            key={item.href}
            href={item.href}
            className={[
              "gym-mobile-nav-item",
              active
                ? "gym-mobile-nav-item--active"
                : "",
            ]
              .filter(Boolean)
              .join(" ")}
            aria-current={active ? "page" : undefined}
          >
            <div className="gym-mobile-nav-icon">
              <Icon
                size={21}
                strokeWidth={active ? 2.3 : 1.8}
                aria-hidden="true"
              />
            </div>

            <span>{item.label}</span>
          </Link>
        );
      })}
    </nav>
  );
}
