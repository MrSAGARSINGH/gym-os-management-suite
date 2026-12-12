"use client";

import { useState } from "react";

import {
  Building2,
  BellRing,
  Database,
  Download,
  Save,
  ShieldCheck,
  RotateCcw,
  CalendarClock,
  Wallet,
  UserX,
  Cake,
} from "lucide-react";

import {
  useGymData,
  useGymStore,
} from "@/store/useGymStore";

import {
  DEFAULT_SETTINGS,
  getWorkspaceSettings,
  saveWorkspaceSettings,
  downloadWorkspaceBackup,
} from "@/lib/automation";

import {
  OpsHeader,
  OpsError,
  OpsNotice,
  OpsLoading,
} from "@/components/operations/OperationsUI";

const AUTOMATION_OPTIONS = [
  {
    key: "renewalReminders",
    title: "Membership renewal reminders",
    description: "Detect memberships expiring within seven days.",
    icon: CalendarClock,
  },
  {
    key: "expiredReminders",
    title: "Expired membership reminders",
    description: "Identify expired memberships without scheduled renewal.",
    icon: UserX,
  },
  {
    key: "paymentReminders",
    title: "Outstanding fee reminders",
    description: "Prepare messages for unpaid membership balances.",
    icon: Wallet,
  },
  {
    key: "birthdayReminders",
    title: "Birthday wishes",
    description: "Prepare wishes for configured member birthdays.",
    icon: Cake,
  },
];

/* ==================== SETTING TOGGLE ==================== */

function SettingToggle({
  title,
  description,
  icon: Icon,
  checked,
  onChange,
}) {
  return (
    <label className="gym-setting-toggle">
      <div className="gym-setting-toggle-icon">
        <Icon size={20} />
      </div>

      <div className="gym-setting-toggle-text">
        <strong>{title}</strong>
        <span>{description}</span>
      </div>

      <input
        type="checkbox"
        role="switch"
        checked={checked}
        onChange={(event) =>
          onChange(event.target.checked)
        }
      />

      <span className="gym-setting-switch" aria-hidden="true" />
    </label>
  );
}

/* ==================== SETTINGS WORKSPACE ==================== */

function SettingsWorkspace({ data }) {
  const [form, setForm] = useState(
    () => getWorkspaceSettings(data)
  );

  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");

  const [resetOpen, setResetOpen] = useState(false);
  const [resetText, setResetText] = useState("");

  const saved = getWorkspaceSettings(data);

  const hasChanges = Object.keys(DEFAULT_SETTINGS).some(
    (key) => form[key] !== saved[key]
  );

  function change(key, value) {
    setError("");
    setNotice("");

    setForm((previous) => ({
      ...previous,
      [key]: value,
    }));
  }

  function submit(event) {
    event.preventDefault();

    setError("");
    setNotice("");

    try {
      saveWorkspaceSettings(form);

      setForm(
        getWorkspaceSettings(
          useGymStore.getState().data
        )
      );

      setNotice("Workspace settings saved.");
    } catch (error) {
      setError(error.message);
    }
  }

  function backup() {
    setError("");

    try {
      downloadWorkspaceBackup();
      setNotice("Backup download requested.");
    } catch (error) {
      setError(error.message || "Unable to export backup.");
    }
  }

  function reset() {
    if (resetText !== "RESET") return;

    setError("");

    try {
      useGymStore.getState().resetDemo();

      setForm(
        getWorkspaceSettings(
          useGymStore.getState().data
        )
      );

      setResetOpen(false);
      setResetText("");
      setNotice("Demo workspace reset to sample data.");
    } catch (error) {
      setError(error.message || "Unable to reset workspace.");
    }
  }

  return (
    <main className="gym-operations gym-settings page-container">
      <OpsHeader
        eyebrow="WORKSPACE CONFIGURATION"
        title="Settings"
        description="Customize your gym workspace and automation preferences."
      />

      <section className="gym-ops-briefing">
        <div>
          <span>YOUR WORKSPACE</span>
          <h2>{saved.gymName}</h2>

          <p>
            Configure your business identity and control
            your reminder workflow.
          </p>
        </div>

        <div className="gym-ops-briefing-icon">
          <Building2 size={34} />
        </div>
      </section>

      <OpsNotice
        message={notice}
        onClose={() => setNotice("")}
      />

      <OpsError message={error} />

      <form className="gym-settings-form" onSubmit={submit}>
        <section className="gym-ops-panel">
          <header className="gym-ops-panel-header">
            <div>
              <h2>Gym information</h2>

              <p>
                Your gym name is used in reminder messages
                and CSV reports.
              </p>
            </div>

            <Building2 size={23} />
          </header>

          <div className="gym-ops-form-grid">
            <label className="form-group">
              <span className="form-label">Gym name</span>

              <input
                className="form-input"
                value={form.gymName}
                minLength={2}
                maxLength={80}
                required
                onChange={(event) =>
                  change("gymName", event.target.value)
                }
              />
            </label>

            <label className="form-group">
              <span className="form-label">Contact number</span>

              <input
                type="tel"
                className="form-input"
                value={form.phone}
                maxLength={16}
                placeholder="Optional mobile number"
                onChange={(event) =>
                  change("phone", event.target.value)
                }
              />
            </label>

            <label className="form-group">
              <span className="form-label">Email address</span>

              <input
                type="email"
                className="form-input"
                value={form.email}
                maxLength={254}
                placeholder="gym@example.com"
                onChange={(event) =>
                  change("email", event.target.value)
                }
              />
            </label>

            <label className="form-group">
              <span className="form-label">Currency</span>

              <input
                className="form-input"
                value="INR — Indian Rupee"
                readOnly
              />
            </label>

            <label className="form-group gym-settings-full">
              <span className="form-label">Gym address</span>

              <textarea
                className="form-textarea"
                rows={3}
                maxLength={250}
                value={form.address}
                placeholder="Enter your gym address"
                onChange={(event) =>
                  change("address", event.target.value)
                }
              />
            </label>

            <label className="form-group gym-settings-full">
              <span className="form-label">Workspace timezone</span>

              <input
                className="form-input"
                value="Asia/Kolkata (IST)"
                readOnly
              />
            </label>
          </div>
        </section>

        <section className="gym-ops-panel">
          <header className="gym-ops-panel-header">
            <div>
              <h2>Automation preferences</h2>

              <p>
                Select the reminders that appear in your
                automation center.
              </p>
            </div>

            <BellRing size={23} />
          </header>

          <div className="gym-setting-list">
            {AUTOMATION_OPTIONS.map((item) => (
              <SettingToggle
                key={item.key}
                title={item.title}
                description={item.description}
                icon={item.icon}
                checked={Boolean(form[item.key])}
                onChange={(value) =>
                  change(item.key, value)
                }
              />
            ))}
          </div>
        </section>

        <div className="gym-settings-save">
          <span>
            {hasChanges
              ? "You have unsaved changes."
              : "All settings are up to date."}
          </span>

          <button
            type="button"
            className="btn btn-secondary"
            disabled={!hasChanges}
            onClick={() => {
              setForm(saved);
              setError("");
              setNotice("");
            }}
          >
            Discard changes
          </button>

          <button
            type="submit"
            className="btn btn-primary"
            disabled={!hasChanges}
          >
            <Save size={17} />
            Save settings
          </button>
        </div>
      </form>

      <section className="gym-ops-panel">
        <header className="gym-ops-panel-header">
          <div>
            <h2>Workspace data</h2>

            <p>
              Download a backup of your current demo records.
            </p>
          </div>

          <Database size={23} />
        </header>

        <div className="gym-settings-data-grid">
          {[
            ["Members", data.members.length],
            ["Memberships", data.memberships.length],
            ["Payments", data.payments.length],
            ["Expenses", data.expenses.length],
            ["Staff", data.trainers.length],
            ["Salary records", data.salaries.length],
          ].map(([label, value]) => (
            <div key={label}>
              <span>{label}</span>
              <strong>{value}</strong>
            </div>
          ))}
        </div>

        <div className="gym-settings-backup">
          <div>
            <strong>Download workspace backup</strong>

            <p>
              JSON backup includes member details and financial
              records. Keep it private and secure.
            </p>
          </div>

          <button
            type="button"
            className="btn btn-secondary"
            onClick={backup}
          >
            <Download size={17} />
            Export backup
          </button>
        </div>
      </section>

      <section className="gym-settings-security">
        <ShieldCheck size={24} />

        <div>
          <h3>Local demo environment</h3>

          <p>
            Records are stored in this browser. This workspace
            does not yet include server authentication, cloud
            backup, encryption at rest or multi-user access.
          </p>
        </div>
      </section>

      <section className="gym-ops-panel gym-settings-danger">
        <header className="gym-ops-panel-header">
          <div>
            <h2>Reset demo workspace</h2>

            <p>
              Delete current local records and restore the
              original sample dataset.
            </p>
          </div>

          <RotateCcw size={22} />
        </header>

        {!resetOpen ? (
          <button
            type="button"
            className="btn btn-danger"
            onClick={() => setResetOpen(true)}
          >
            Reset demo data
          </button>
        ) : (
          <div className="gym-settings-reset">
            <p>
              This permanently removes your current local
              workspace records. Download a backup first.
            </p>

            <label className="form-group">
              <span className="form-label">
                Type RESET to confirm
              </span>

              <input
                className="form-input"
                value={resetText}
                autoComplete="off"
                onChange={(event) =>
                  setResetText(event.target.value)
                }
              />
            </label>

            <div>
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => {
                  setResetOpen(false);
                  setResetText("");
                }}
              >
                Cancel
              </button>

              <button
                type="button"
                className="btn btn-danger"
                disabled={resetText !== "RESET"}
                onClick={reset}
              >
                Confirm reset
              </button>
            </div>
          </div>
        )}
      </section>

      <footer className="gym-settings-footer">
        <strong>GYM OS</strong>
        <span>Management Suite · v1.0.0</span>
      </footer>
    </main>
  );
}

export default function Settings() {
  const data = useGymData();

  if (!data) {
    return <OpsLoading />;
  }

  return <SettingsWorkspace data={data} />;
}