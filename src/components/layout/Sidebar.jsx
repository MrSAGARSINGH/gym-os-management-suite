
"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";

import {
  Dumbbell,
  PanelLeftClose,
  PanelLeftOpen,
  ChevronRight,
  ChevronsUpDown,
  Menu,
  X,
} from "lucide-react";

import {
  APP_CONFIG,
  NAVIGATION,
  isActiveRoute,
} from "@/config/navigation";

export default function Sidebar() {
  const pathname = usePathname();

  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <aside
      className={[
        "sidebar",
        "glass",
        collapsed ? "sidebar--collapsed" : "",
        mobileOpen ? "sidebar--mobile-open" : "",
      ]
        .filter(Boolean)
        .join(" ")}
    >
      {/* Brand */}

      <div className="sidebar-brand">
        <Link
          href="/dashboard"
          className="sidebar-brand-link"
          aria-label="GYM OS Dashboard"
          onClick={() => setMobileOpen(false)}
        >
          <div className="sidebar-logo">
            <Dumbbell size={24} strokeWidth={2.4} />
          </div>

          <div className="sidebar-brand-text">
            <h2>{APP_CONFIG.name}</h2>
            <span>Management Suite</span>
          </div>
        </Link>

        <button
          type="button"
          className="sidebar-toggle"
          onClick={() => setCollapsed((value) => !value)}
          aria-label={
            collapsed ? "Expand sidebar" : "Collapse sidebar"
          }
          aria-expanded={!collapsed}
          title={
            collapsed ? "Expand sidebar" : "Collapse sidebar"
          }
        >
          {collapsed ? (
            <PanelLeftOpen size={18} />
          ) : (
            <PanelLeftClose size={18} />
          )}
        </button>

        <button
          type="button"
          className="sidebar-mobile-toggle"
          onClick={() => setMobileOpen((value) => !value)}
          aria-label={
            mobileOpen ? "Close navigation" : "Open navigation"
          }
          aria-expanded={mobileOpen}
          aria-controls="sidebar-navigation"
        >
          {mobileOpen ? <X size={22} /> : <Menu size={22} />}
        </button>
      </div>

      {/* Navigation */}

      <nav
        id="sidebar-navigation"
        className="sidebar-navigation"
        aria-label="Main navigation"
      >
        {NAVIGATION.map((group) => (
          <div className="sidebar-group" key={group.id}>
            <span className="sidebar-group-title">
              {group.title}
            </span>

            <ul className="sidebar-menu">
              {group.items.map((item) => {
                const Icon = item.icon;

                const active = isActiveRoute(
                  pathname,
                  item.href
                );

                return (
                  <li key={item.id}>
                    <Link
                      href={item.href}
                      className={`sidebar-link ${
                        active ? "sidebar-link--active" : ""
                      }`}
                      aria-current={active ? "page" : undefined}
                      aria-label={item.label}
                      title={collapsed ? item.label : undefined}
                      onClick={() => setMobileOpen(false)}
                    >
                      <Icon size={19} strokeWidth={1.8} />

                      <span className="sidebar-link-label">
                        {item.label}
                      </span>

                      {active && (
                        <ChevronRight
                          size={15}
                          className="sidebar-link-arrow"
                        />
                      )}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </nav>

      {/* Footer */}

      <div className="sidebar-footer">
        <div className="sidebar-workspace">
          <span className="sidebar-online-dot" />

          <div className="sidebar-workspace-text">
            <strong>Demo Workspace</strong>
            <span>Local environment</span>
          </div>
        </div>

        <Link
          href="/settings"
          className="sidebar-profile"
          aria-label="Gym Admin settings"
          title={collapsed ? "Account Settings" : undefined}
          onClick={() => setMobileOpen(false)}
        >
          <div className="sidebar-profile-avatar">GA</div>

          <div className="sidebar-profile-text">
            <strong>Gym Admin</strong>
            <span>Owner Account</span>
          </div>

          <ChevronsUpDown
            size={16}
            className="sidebar-profile-arrow"
          />
        </Link>

        <div className="sidebar-version">
          GYM OS · v{APP_CONFIG.version}
        </div>
      </div>
    </aside>
  );
}
