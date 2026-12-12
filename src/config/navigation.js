
import {
  LayoutDashboard,
  Users,
  Layers,
  RefreshCw,
  Wallet,
  Receipt,
  Banknote,
  Dumbbell,
  IndianRupee,
  BellRing,
  BarChart3,
  Settings,
} from "lucide-react";

export const APP_CONFIG = {
  name: "GYM OS",
  shortName: "GO",
  tagline: "Intelligent Gym Management",
  version: "1.0.0",
  currency: "INR",
  locale: "en-IN",
  timezone: "Asia/Kolkata",
  defaultRoute: "/dashboard",
};

export const NAVIGATION = [
  {
    id: "overview",
    title: "Overview",
    items: [
      {
        id: "dashboard",
        label: "Dashboard",
        href: "/dashboard",
        icon: LayoutDashboard,
        description: "Business overview and insights",
        keywords: ["home", "overview", "revenue", "summary"],
      },
    ],
  },

  {
    id: "management",
    title: "Management",
    items: [
      {
        id: "members",
        label: "Members",
        href: "/members",
        icon: Users,
        description: "Manage gym members",
        keywords: ["customer", "registration", "profile", "member"],
      },
      {
        id: "memberships",
        label: "Memberships",
        href: "/memberships",
        icon: Layers,
        description: "Manage membership plans",
        keywords: ["plans", "monthly", "yearly", "subscription"],
      },
      {
        id: "renewals",
        label: "Renewals",
        href: "/renewals",
        icon: RefreshCw,
        description: "Upcoming and expired memberships",
        keywords: ["expiry", "expired", "renew", "due"],
      },
    ],
  },

  {
    id: "finance",
    title: "Finance",
    items: [
      {
        id: "payments",
        label: "Payments",
        href: "/payments",
        icon: Wallet,
        description: "Collect and track membership fees",
        keywords: ["fees", "pending", "cash", "upi", "collection"],
      },
      {
        id: "invoices",
        label: "Invoices",
        href: "/invoices",
        icon: Receipt,
        description: "Payment receipts and invoices",
        keywords: ["receipt", "bill", "pdf", "download"],
      },
      {
        id: "expenses",
        label: "Expenses",
        href: "/expenses",
        icon: Banknote,
        description: "Manage operational expenses",
        keywords: ["rent", "electricity", "cost", "expense"],
      },
    ],
  },

  {
    id: "staff",
    title: "Staff",
    items: [
      {
        id: "trainers",
        label: "Trainers",
        href: "/trainers",
        icon: Dumbbell,
        description: "Manage gym trainers",
        keywords: ["staff", "employee", "coach", "trainer"],
      },
      {
        id: "salaries",
        label: "Salaries",
        href: "/salaries",
        icon: IndianRupee,
        description: "Staff salary management",
        keywords: ["salary", "payroll", "commission"],
      },
    ],
  },

  {
    id: "business",
    title: "Business",
    items: [
      {
        id: "automation",
        label: "Automation",
        href: "/automation",
        icon: BellRing,
        description: "Reminders and automated workflows",
        keywords: ["whatsapp", "notification", "reminder", "automatic"],
      },
      {
        id: "reports",
        label: "Reports",
        href: "/reports",
        icon: BarChart3,
        description: "Financial and business analytics",
        keywords: ["analytics", "profit", "income", "performance"],
      },
    ],
  },

  {
    id: "administration",
    title: "Administration",
    items: [
      {
        id: "settings",
        label: "Settings",
        href: "/settings",
        icon: Settings,
        description: "Manage gym and application preferences",
        keywords: ["theme", "profile", "preferences", "configuration"],
      },
    ],
  },
];

// Flatten navigation for global search and breadcrumbs
export const NAVIGATION_ITEMS = NAVIGATION.flatMap(
  (group) =>
    group.items.map((item) => ({
      ...item,
      groupId: group.id,
      groupTitle: group.title,
    }))
);

// Identify active sidebar navigation item
export function isActiveRoute(pathname, href) {
  if (!pathname || !href) {
    return false;
  }

  return (
    pathname === href ||
    pathname.startsWith(`${href}/`)
  );
}

// Find current page navigation details
export function getActiveNavigation(pathname) {
  return (
    NAVIGATION_ITEMS.find((item) =>
      isActiveRoute(pathname, item.href)
    ) || null
  );
}

// Search all application modules
export function searchNavigation(query = "") {
  const normalizedQuery = String(query)
    .trim()
    .toLowerCase();

  if (!normalizedQuery) {
    return NAVIGATION_ITEMS;
  }

  const searchTerms = normalizedQuery.split(/\s+/);

  return NAVIGATION_ITEMS.filter((item) => {
    const searchableText = [
      item.label,
      item.description,
      item.groupTitle,
      ...item.keywords,
    ]
      .join(" ")
      .toLowerCase();

    return searchTerms.every((term) =>
      searchableText.includes(term)
    );
  });
}
