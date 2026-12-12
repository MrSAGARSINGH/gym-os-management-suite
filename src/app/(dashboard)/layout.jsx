
import Sidebar from "@/components/layout/Sidebar";
import Header from "@/components/layout/Header";
import MobileNavigation from "@/components/layout/MobileNavigation";

import "@/components/layout/Header.scss";
import "@/components/layout/DashboardLayout.scss";

export default function DashboardLayout({ children }) {
  return (
    <div className="app-shell">
      <a
        href="#main-content"
        className="gym-skip-link"
      >
        Skip to main content
      </a>

      <Sidebar />

      <div className="app-main">
        <Header />

        <div
          className="app-content"
          id="main-content"
          tabIndex={-1}
        >
          <div className="workspace-content">
            {children}
          </div>
        </div>

        <MobileNavigation />
      </div>
    </div>
  );
}
