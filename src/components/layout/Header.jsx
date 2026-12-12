
"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";

import {
  Search,
  Bell,
  Plus,
  CalendarDays,
  ChevronRight,
  ArrowUpRight,
  Command,
  X,
  SearchX,
} from "lucide-react";

import {
  getActiveNavigation,
  searchNavigation,
} from "@/config/navigation";

export default function Header() {
  const pathname = usePathname();
  const router = useRouter();

  const dialogRef = useRef(null);
  const searchInputRef = useRef(null);

  const [query, setQuery] = useState("");
  const [currentDate, setCurrentDate] = useState("");

  const activePage = getActiveNavigation(pathname);
  const results = searchNavigation(query);

  const pageTitle = activePage?.label || "Dashboard";
  const groupTitle = activePage?.groupTitle || "Workspace";

  /* Current date */

  useEffect(() => {
    const updateDate = () => {
      const formattedDate = new Intl.DateTimeFormat("en-IN", {
        weekday: "short",
        day: "numeric",
        month: "short",
        year: "numeric",
        timeZone: "Asia/Kolkata",
      }).format(new Date());

      setCurrentDate(formattedDate);
    };

    updateDate();

    const timer = window.setInterval(updateDate, 60000);

    return () => window.clearInterval(timer);
  }, []);

  /* Open Spotlight Search */

  const openSearch = () => {
    const dialog = dialogRef.current;

    if (!dialog || dialog.open) return;

    dialog.showModal();
    searchInputRef.current?.focus();
  };

  /* Close Spotlight Search */

  const closeSearch = () => {
    dialogRef.current?.close();
    setQuery("");
  };

  /* Keyboard Shortcut */

  useEffect(() => {
    const handleKeyDown = (event) => {
      if (
        (event.ctrlKey || event.metaKey) &&
        event.key.toLowerCase() === "k"
      ) {
        event.preventDefault();

        if (dialogRef.current?.open) {
          dialogRef.current.close();
        } else {
          dialogRef.current?.showModal();
          searchInputRef.current?.focus();
        }
      }
    };

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  /* Search Submit */

  const handleSearchSubmit = (event) => {
    event.preventDefault();

    if (!results.length) return;

    const destination = results[0].href;

    closeSearch();
    router.push(destination);
  };

  return (
    <>
      <header className="gym-header glass">
        {/* Left Section */}

        <div className="gym-header-left">
          <nav
            className="gym-header-breadcrumb"
            aria-label="Breadcrumb"
          >
            <span>{groupTitle}</span>

            <ChevronRight size={14} />

            <strong aria-current="page">
              {pageTitle}
            </strong>
          </nav>

          <div className="gym-header-date">
            <CalendarDays size={14} />

            <span>{currentDate || "Today"}</span>
          </div>
        </div>

        {/* Right Section */}

        <div className="gym-header-actions">
          {/* Spotlight Search */}

          <button
            type="button"
            className="gym-header-search"
            onClick={openSearch}
            aria-label="Search application"
            aria-haspopup="dialog"
            aria-keyshortcuts="Control+K Meta+K"
          >
            <Search size={19} strokeWidth={1.8} />

            <span className="gym-header-search-label">
              Search anything...
            </span>

            <kbd className="gym-header-shortcut">
              Ctrl K
            </kbd>
          </button>

          {/* Notifications */}

          <Link
            href="/automation"
            className="gym-header-icon"
            aria-label="Notifications and automation"
            title="Notifications and automation"
          >
            <Bell size={20} strokeWidth={1.8} />
          </Link>

          <div className="gym-header-divider" />

          {/* Add Member */}

          <Link
            href="/members?new=1"
            className="gym-header-add"
            aria-label="Add member"
          >
            <Plus size={19} strokeWidth={2.2} />

            <span>Add Member</span>
          </Link>

          {/* Admin Profile */}

          <Link
            href="/settings"
            className="gym-header-profile"
            aria-label="Account settings"
            title="Account settings"
          >
            <span>GA</span>
          </Link>
        </div>
      </header>

      {/* Spotlight Search Modal */}

      <dialog
        ref={dialogRef}
        className="gym-spotlight"
        aria-labelledby="gym-spotlight-title"
        onClose={() => setQuery("")}
        onClick={(event) => {
          if (event.target === event.currentTarget) {
            const bounds =
              event.currentTarget.getBoundingClientRect();

            if (
              event.clientX < bounds.left ||
              event.clientX > bounds.right ||
              event.clientY < bounds.top ||
              event.clientY > bounds.bottom
            ) {
              closeSearch();
            }
          }
        }}
      >
        <div className="gym-spotlight-content">
          <h2
            id="gym-spotlight-title"
            className="sr-only"
          >
            Search GYM OS
          </h2>

          <form
            className="gym-spotlight-search"
            onSubmit={handleSearchSubmit}
          >
            <Search size={24} strokeWidth={1.7} />

            <input
              ref={searchInputRef}
              type="search"
              value={query}
              onChange={(event) =>
                setQuery(event.target.value)
              }
              placeholder="Search members, payments..."
              aria-label="Search application modules"
              autoComplete="off"
            />

            <button
              type="button"
              className="gym-spotlight-close"
              onClick={closeSearch}
              aria-label="Close search"
            >
              <X size={20} />
            </button>
          </form>

          <div className="gym-spotlight-results">
            <div className="gym-spotlight-label">
              {query.trim()
                ? `${results.length} Search Results`
                : "Quick Navigation"}
            </div>

            {results.length > 0 ? (
              results.map((item) => {
                const Icon = item.icon;

                return (
                  <Link
                    key={item.id}
                    href={item.href}
                    className="gym-spotlight-item"
                    onClick={closeSearch}
                  >
                    <div className="gym-spotlight-icon">
                      <Icon
                        size={20}
                        strokeWidth={1.8}
                      />
                    </div>

                    <div className="gym-spotlight-text">
                      <strong>{item.label}</strong>

                      <span>
                        {item.description}
                      </span>
                    </div>

                    <ArrowUpRight
                      size={16}
                      className="gym-spotlight-arrow"
                    />
                  </Link>
                );
              })
            ) : (
              <div className="gym-spotlight-empty">
                <SearchX size={36} />

                <h3>No results found</h3>

                <p>Try a different search term.</p>
              </div>
            )}
          </div>

          <div className="gym-spotlight-footer">
            <span>
              <Command size={13} />
              GYM OS Spotlight
            </span>

            <span>
              <kbd>Enter</kbd> Open first result
            </span>

            <span>
              <kbd>Esc</kbd> Close
            </span>
          </div>
        </div>
      </dialog>
    </>
  );
}
