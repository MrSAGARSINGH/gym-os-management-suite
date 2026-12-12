"use client";

import { useEffect, useRef } from "react";

import {
  X,
  CheckCircle2,
  Inbox,
} from "lucide-react";

/* ==================== PAGE HEADER ==================== */

export function OpsHeader({
  eyebrow,
  title,
  description,
  children,
}) {
  return (
    <header className="gym-ops-heading">
      <div>
        <span className="gym-ops-eyebrow">
          {eyebrow}
        </span>

        <h1>{title}</h1>
        <p>{description}</p>
      </div>

      {children && (
        <div className="gym-ops-heading-actions">
          {children}
        </div>
      )}
    </header>
  );
}

/* ==================== STAT CARD ==================== */

export function OpsStat({
  label,
  value,
  icon: Icon,
  tone = "blue",
}) {
  return (
    <article className={`gym-ops-stat tone-${tone}`}>
      <div className="gym-ops-stat-icon">
        <Icon size={21} strokeWidth={1.8} />
      </div>

      <span>{label}</span>
      <strong>{value}</strong>
    </article>
  );
}

/* ==================== PERSON IDENTITY ==================== */

export function OpsIdentity({ name, description }) {
  const initials = String(name || "?")
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((word) => word.charAt(0))
    .join("")
    .toUpperCase();

  return (
    <div className="gym-ops-identity">
      <div className="gym-ops-avatar">
        {initials}
      </div>

      <div>
        <strong>{name}</strong>
        <span>{description}</span>
      </div>
    </div>
  );
}

/* ==================== DIALOG ==================== */

export function OpsDialog({
  title,
  description,
  onClose,
  children,
}) {
  const ref = useRef(null);

  useEffect(() => {
    const dialog = ref.current;

    if (dialog && !dialog.open) {
      dialog.showModal();
    }

    return () => {
      if (dialog?.open) {
        dialog.close();
      }
    };
  }, []);

  return (
    <dialog
      ref={ref}
      className="gym-ops-dialog"
      aria-labelledby="gym-ops-dialog-title"
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
    >
      <header className="gym-ops-dialog-header">
        <div>
          <h2 id="gym-ops-dialog-title">
            {title}
          </h2>

          <p>{description}</p>
        </div>

        <button
          type="button"
          className="icon-btn"
          aria-label="Close dialog"
          onClick={onClose}
        >
          <X size={20} />
        </button>
      </header>

      {children}
    </dialog>
  );
}

/* ==================== FEEDBACK ==================== */

export function OpsError({ message }) {
  if (!message) return null;

  return (
    <div className="gym-ops-error" role="alert">
      {message}
    </div>
  );
}

export function OpsNotice({ message, onClose }) {
  if (!message) return null;

  return (
    <div className="gym-ops-notice" role="status">
      <CheckCircle2 size={21} />

      <span>{message}</span>

      <button
        type="button"
        className="icon-btn"
        aria-label="Dismiss notification"
        onClick={onClose}
      >
        <X size={17} />
      </button>
    </div>
  );
}

/* ==================== EMPTY STATE ==================== */

export function OpsEmpty({ title, description, children }) {
  return (
    <div className="empty-state gym-ops-empty">
      <Inbox size={38} />

      <h3>{title}</h3>
      <p>{description}</p>

      {children}
    </div>
  );
}

/* ==================== LOADING ==================== */

export function OpsLoading() {
  return (
    <main className="gym-operations" aria-busy="true">
      <p role="status">Loading workspace...</p>

      <div className="skeleton gym-ops-loading" />
    </main>
  );
}

/* ==================== MONTH FILTER ==================== */

export function OpsMonth({ value, max, onChange }) {
  return (
    <label className="gym-ops-month">
      <span>Selected month</span>

      <input
        type="month"
        className="form-input"
        value={value}
        max={max}
        required
        onChange={(event) => {
          const month = event.target.value;

          if (
            /^\d{4}-(0[1-9]|1[0-2])$/.test(month) &&
            month <= max
          ) {
            onChange(month);
          }
        }}
      />
    </label>
  );
}