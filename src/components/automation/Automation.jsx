"use client";

import { useState } from "react";

import Link from "next/link";

import {
  Zap,
  CalendarClock,
  UserX,
  Wallet,
  Cake,
  CheckCircle2,
  MessageCircle,
  Copy,
  Search,
  RotateCcw,
  History,
  Save,
} from "lucide-react";

import { useGymData } from "@/store/useGymStore";
import { useGymToday } from "@/lib/memberships";

import {
  getAutomationRecords,
  getReminderHistory,
  markReminderHandled,
  reopenReminder,
  getWhatsAppUrl,
  saveMemberBirthday,
} from "@/lib/automation";

import {
  OpsHeader,
  OpsStat,
  OpsIdentity,
  OpsNotice,
  OpsError,
  OpsEmpty,
  OpsLoading,
} from "@/components/operations/OperationsUI";

const TYPES = {
  renewal: {
    label: "Renewal",
    icon: CalendarClock,
    tone: "blue",
  },
  expired: {
    label: "Expired",
    icon: UserX,
    tone: "red",
  },
  payment: {
    label: "Pending fees",
    icon: Wallet,
    tone: "orange",
  },
  birthday: {
    label: "Birthday",
    icon: Cake,
    tone: "purple",
  },
};

/* ==================== REMINDER CARD ==================== */

function ReminderCard({
  reminder,
  onCopy,
  onToggle,
}) {
  const type = TYPES[reminder.type];

  const Icon = type.icon;

  const whatsapp = getWhatsAppUrl(
    reminder.phone,
    reminder.message
  );

  return (
    <article className="gym-auto-card">
      <div className="gym-auto-card-top">
        <div className={`gym-auto-icon tone-${type.tone}`}>
          <Icon size={22} />
        </div>

        <span
          className={`status-badge ${
            reminder.handled
              ? "status-paid"
              : "status-pending"
          }`}
        >
          {reminder.handled ? "Handled" : "Pending"}
        </span>
      </div>

      <OpsIdentity
        name={reminder.memberName}
        description={`${reminder.memberId} · ${type.label}`}
      />

      <div className="gym-auto-details">
        <strong>{reminder.title}</strong>
        <span>{reminder.description}</span>
      </div>

      <div className="gym-auto-message">
        <span>MESSAGE PREVIEW</span>
        <p>{reminder.message}</p>
      </div>

      {!whatsapp && (
        <p className="gym-ops-hint">
          Mobile number not available. Update the member
          profile to enable WhatsApp.
        </p>
      )}

      <div className="gym-auto-actions">
        {whatsapp && (
          <a
            href={whatsapp}
            target="_blank"
            rel="noopener noreferrer"
            className="btn gym-auto-whatsapp"
          >
            <MessageCircle size={17} />
            WhatsApp
          </a>
        )}

        <button
          type="button"
          className="btn btn-secondary"
          onClick={() => onCopy(reminder.message)}
        >
          <Copy size={16} />
          Copy message
        </button>

        <button
          type="button"
          className="btn btn-secondary"
          onClick={() => onToggle(reminder)}
        >
          {reminder.handled ? (
            <>
              <RotateCcw size={16} />
              Reopen
            </>
          ) : (
            <>
              <CheckCircle2 size={16} />
              Mark handled
            </>
          )}
        </button>
      </div>
    </article>
  );
}

/* ==================== BIRTHDAY SETTINGS ==================== */

function BirthdayEditor({ members, onSuccess }) {
  const [memberId, setMemberId] = useState("");
  const [birthday, setBirthday] = useState("");
  const [error, setError] = useState("");

  function submit(event) {
    event.preventDefault();

    setError("");

    try {
      saveMemberBirthday(memberId, birthday);

      onSuccess(
        birthday
          ? "Birthday reminder configured."
          : "Birthday information removed."
      );
    } catch (error) {
      setError(error.message);
    }
  }

  return (
    <section className="gym-ops-panel">
      <header className="gym-ops-panel-header">
        <div>
          <h2>Birthday reminders</h2>
          <p>Optionally configure member birthday wishes.</p>
        </div>

        <Cake size={24} />
      </header>

      <form className="gym-auto-birthday" onSubmit={submit}>
        <label className="form-group">
          <span className="form-label">Select member</span>

          <select
            className="form-select"
            value={memberId}
            required
            onChange={(event) => {
              const id = event.target.value;

              setMemberId(id);
              setError("");

              setBirthday(
                members.find((item) => item.id === id)
                  ?.birthday || ""
              );
            }}
          >
            <option value="">Choose a member</option>

            {members.map((member) => (
              <option key={member.id} value={member.id}>
                {member.name} — {member.id}
              </option>
            ))}
          </select>
        </label>

        <label className="form-group">
          <span className="form-label">Birthday (MM-DD)</span>

          <input
            className="form-input"
            placeholder="12-13"
            maxLength={5}
            pattern="[0-9]{2}-[0-9]{2}"
            value={birthday}
            disabled={!memberId}
            onChange={(event) => {
              setBirthday(event.target.value);
              setError("");
            }}
          />

          <span className="form-hint">
            Leave blank to remove birthday information.
          </span>
        </label>

        <button
          type="submit"
          className="btn btn-primary"
          disabled={!memberId}
        >
          <Save size={17} />
          Save birthday
        </button>
      </form>

      <OpsError message={error} />
    </section>
  );
}

/* ==================== MAIN AUTOMATION PAGE ==================== */

export default function Automation() {
  const data = useGymData();
  const today = useGymToday();

  const [query, setQuery] = useState("");
  const [type, setType] = useState("all");
  const [status, setStatus] = useState("pending");

  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");

  if (!data || !today) {
    return <OpsLoading />;
  }

  const records = getAutomationRecords(data, today);

  const history = getReminderHistory(data);

  const pending = records.filter(
    (item) => !item.handled
  );

  const visible = records.filter((item) => {
    const searchable = [
      item.memberName,
      item.memberId,
      item.title,
      item.description,
    ].join(" ").toLowerCase();

    return (
      searchable.includes(query.trim().toLowerCase()) &&
      (type === "all" || item.type === type) &&
      (
        status === "all" ||
        (status === "pending" && !item.handled) ||
        (status === "handled" && item.handled)
      )
    );
  });

  async function copyMessage(message) {
    setError("");

    try {
      await navigator.clipboard.writeText(message);
      setNotice("Message copied to clipboard.");
    } catch {
      setError(
        "Unable to copy automatically. Select and copy the message preview."
      );
    }
  }

  function toggleReminder(reminder) {
    setError("");

    try {
      if (reminder.handled) {
        reopenReminder(reminder.id);
        setNotice("Reminder reopened.");
      } else {
        markReminderHandled(reminder.id);
        setNotice("Reminder marked as handled.");
      }
    } catch (error) {
      setError(error.message);
    }
  }

  return (
    <main className="gym-operations gym-automation page-container">
      <OpsHeader
        eyebrow="INTELLIGENT BUSINESS AUTOMATION"
        title="Automation center"
        description="Manage automatically detected business reminders."
      >
        <Link href="/settings" className="btn btn-secondary">
          Automation settings
        </Link>
      </OpsHeader>

      <section className="gym-ops-briefing">
        <div>
          <span>SMART AUTOMATION</span>

          <h2>Never miss a renewal.</h2>

          <p>
            Your workspace has {pending.length} reminders
            that require attention.
          </p>

          <p>
            Messages are prepared automatically and sent
            manually through WhatsApp.
          </p>
        </div>

        <div className="gym-ops-briefing-icon">
          <Zap size={36} />
        </div>
      </section>

      <section className="gym-ops-stats">
        <OpsStat
          label="Upcoming renewal alerts"
          value={pending.filter(
            (item) => item.type === "renewal"
          ).length}
          icon={CalendarClock}
        />

        <OpsStat
          label="Expired membership alerts"
          value={pending.filter(
            (item) => item.type === "expired"
          ).length}
          icon={UserX}
          tone="red"
        />

        <OpsStat
          label="Outstanding fee alerts"
          value={pending.filter(
            (item) => item.type === "payment"
          ).length}
          icon={Wallet}
          tone="orange"
        />

        <OpsStat
          label="Handled reminders"
          value={history.length}
          icon={CheckCircle2}
          tone="green"
        />
      </section>

      <OpsNotice
        message={notice}
        onClose={() => setNotice("")}
      />

      <OpsError message={error} />

      <section className="gym-ops-panel">
        <header className="gym-ops-panel-header">
          <div>
            <h2>Action center</h2>
            <p>{visible.length} matching reminders</p>
          </div>

          <Zap size={22} />
        </header>

        <div className="gym-ops-toolbar">
          <div className="search-box">
            <Search size={18} />

            <input
              type="search"
              value={query}
              aria-label="Search reminders"
              placeholder="Search member or reminder..."
              onChange={(event) =>
                setQuery(event.target.value)
              }
            />
          </div>

          <select
            className="form-select"
            aria-label="Reminder type"
            value={type}
            onChange={(event) =>
              setType(event.target.value)
            }
          >
            <option value="all">All types</option>

            {Object.entries(TYPES).map(([key, item]) => (
              <option key={key} value={key}>
                {item.label}
              </option>
            ))}
          </select>

          <select
            className="form-select"
            aria-label="Reminder status"
            value={status}
            onChange={(event) =>
              setStatus(event.target.value)
            }
          >
            <option value="pending">Pending</option>
            <option value="handled">Handled</option>
            <option value="all">All statuses</option>
          </select>
        </div>

        {!visible.length ? (
          <OpsEmpty
            title="No matching reminders"
            description="Your reminders are up to date or hidden by the selected filters."
          />
        ) : (
          <div className="gym-auto-grid">
            {visible.map((reminder) => (
              <ReminderCard
                key={reminder.id}
                reminder={reminder}
                onCopy={copyMessage}
                onToggle={toggleReminder}
              />
            ))}
          </div>
        )}
      </section>

      <BirthdayEditor
        members={data.members.filter(
          (member) => !member.archivedAt
        )}
        onSuccess={setNotice}
      />

      <section className="gym-ops-panel">
        <header className="gym-ops-panel-header">
          <div>
            <h2>Reminder history</h2>
            <p>Latest 20 manually handled reminders.</p>
          </div>

          <History size={22} />
        </header>

        {!history.length ? (
          <OpsEmpty
            title="No reminder history"
            description="Handled reminders will appear here."
          />
        ) : (
          <div className="gym-auto-history">
            {history.slice(0, 20).map((item) => (
              <div
                key={item.id}
                className="gym-auto-history-row"
              >
                <CheckCircle2 size={19} />

                <div>
                  <strong>{item.title}</strong>

                  <span>
                    {item.memberId} ·{" "}
                    {new Date(item.createdAt).toLocaleString(
                      "en-IN",
                      { timeZone: "Asia/Kolkata" }
                    )}
                  </span>
                </div>

                <span className="status-badge status-paid">
                  Handled
                </span>
              </div>
            ))}
          </div>
        )}
      </section>

      <p className="gym-ops-hint">
        Marking a reminder as handled does not confirm
        WhatsApp delivery. Contact only members who have
        agreed to receive gym communications.
      </p>
    </main>
  );
}