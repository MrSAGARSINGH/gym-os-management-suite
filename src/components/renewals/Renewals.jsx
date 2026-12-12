"use client";

import { useState } from "react";
import Link from "next/link";

import {
  RefreshCw,
  CalendarClock,
  UserX,
  CalendarCheck,
  CheckCircle2,
  Search,
  X,
  Wallet,
  ArrowRight,
} from "lucide-react";

import { useGymData } from "@/store/useGymStore";

import {
  formatMoney,
  formatDate,
} from "@/lib/gym";

import {
  PAYMENT_METHODS,
  rupeesToPaise,
} from "@/lib/members";

import {
  getRenewalRecords,
  getRenewalPeriod,
  renewMembership,
  useGymToday,
} from "@/lib/memberships";

const FILTERS = [
  ["all", "All members"],
  ["upcoming", "Expiring soon"],
  ["expired", "Expired"],
  ["scheduled", "Scheduled renewals"],
  ["active", "Active"],
  ["inactive", "Inactive"],
];

const STATUS = {
  upcoming: {
    label: "Expiring soon",
    className: "status-expiring",
  },

  expired: {
    label: "Expired",
    className: "status-expired",
  },

  scheduled: {
    label: "Renewed",
    className: "status-paid",
  },

  active: {
    label: "Active",
    className: "status-active",
  },

  inactive: {
    label: "Inactive",
    className: "status-inactive",
  },
};

function getInitials(name) {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((word) => word.charAt(0))
    .join("")
    .toUpperCase();
}

/* ==================== RENEWAL FORM ==================== */

function RenewalEditor({
  member,
  plans,
  today,
  onClose,
  onSuccess,
}) {
  const activePlans = plans.filter(
    (plan) => plan.active
  );

  const defaultPlan =
    activePlans.find(
      (plan) =>
        plan.id === member.membership?.planId
    ) || activePlans[0];

  const [form, setForm] = useState({
    planId: defaultPlan?.id || "",

    amount: defaultPlan
      ? String(defaultPlan.price / 100)
      : "0",

    method: "UPI",
  });

  const [error, setError] = useState("");

  const selectedPlan = activePlans.find(
    (plan) => plan.id === form.planId
  );

  const period = selectedPlan
    ? getRenewalPeriod(
        member,
        selectedPlan,
        today
      )
    : null;

  let received = 0;

  try {
    received = rupeesToPaise(
      form.amount || "0"
    );
  } catch {
    received = 0;
  }

  const pending = Math.max(
    0,
    (selectedPlan?.price || 0) - received
  );

  function updateField(key, value) {
    setError("");

    setForm((previous) => ({
      ...previous,
      [key]: value,
    }));
  }

  function changePlan(planId) {
    const plan = activePlans.find(
      (item) => item.id === planId
    );

    setError("");

    setForm((previous) => ({
      ...previous,
      planId,

      amount: plan
        ? String(plan.price / 100)
        : "0",
    }));
  }

  function handleSubmit(event) {
    event.preventDefault();
    setError("");

    try {
      const membership = renewMembership({
        memberId: member.id,
        ...form,
      });

      onSuccess(
        `${member.name} renewed successfully. New expiry: ${formatDate(
          membership.endDate
        )}.`
      );

      onClose();
    } catch (error) {
      setError(error.message);
    }
  }

  return (
    <section className="gym-sub-editor">
      <div className="gym-sub-panel-heading">
        <div>
          <h2>Renew membership</h2>

          <p>
            {member.name} · {member.id}
          </p>
        </div>

        <button
          type="button"
          className="icon-btn"
          aria-label="Close renewal"
          onClick={onClose}
        >
          <X size={19} />
        </button>
      </div>

      {!activePlans.length ? (
        <div className="empty-state">
          <h3>No active membership plans</h3>

          <Link
            href="/memberships"
            className="btn btn-primary"
          >
            Manage plans
          </Link>
        </div>
      ) : (
        <form
          className="gym-sub-form"
          onSubmit={handleSubmit}
        >
          <div className="gym-sub-form-grid">
            <label className="form-group">
              <span className="form-label">
                Membership plan
              </span>

              <select
                className="form-select"
                value={form.planId}
                required
                onChange={(event) =>
                  changePlan(event.target.value)
                }
              >
                {activePlans.map((plan) => (
                  <option
                    key={plan.id}
                    value={plan.id}
                  >
                    {plan.name} — {formatMoney(plan.price)}
                  </option>
                ))}
              </select>
            </label>

            <label className="form-group">
              <span className="form-label">
                Amount received (₹)
              </span>

              <input
                type="number"
                inputMode="decimal"
                className="form-input"
                min="0"
                max={
                  (selectedPlan?.price || 0) / 100
                }
                step="0.01"
                required
                value={form.amount}
                onChange={(event) =>
                  updateField(
                    "amount",
                    event.target.value
                  )
                }
              />
            </label>

            <label className="form-group">
              <span className="form-label">
                Payment method
              </span>

              <select
                className="form-select"
                value={form.method}
                onChange={(event) =>
                  updateField(
                    "method",
                    event.target.value
                  )
                }
              >
                {PAYMENT_METHODS.map((method) => (
                  <option key={method} value={method}>
                    {method}
                  </option>
                ))}
              </select>
            </label>
          </div>

          {period && (
            <div className="gym-renew-period">
              <div>
                <span>New start date</span>

                <strong>
                  {formatDate(period.startDate)}
                </strong>
              </div>

              <ArrowRight size={21} />

              <div>
                <span>New expiry date</span>

                <strong>
                  {formatDate(period.endDate)}
                </strong>
              </div>
            </div>
          )}

          <div className="gym-renew-fees">
            <div>
              <span>Renewal fee</span>

              <strong>
                {formatMoney(
                  selectedPlan?.price || 0
                )}
              </strong>
            </div>

            <div>
              <span>Amount received</span>

              <strong className="text-success">
                {formatMoney(received)}
              </strong>
            </div>

            <div>
              <span>New pending balance</span>

              <strong className="text-warning">
                {formatMoney(pending)}
              </strong>
            </div>

            <div>
              <span>Previous outstanding</span>

              <strong>
                {formatMoney(member.pending)}
              </strong>
            </div>
          </div>

          {error && (
            <div className="gym-sub-error" role="alert">
              {error}
            </div>
          )}

          <div className="gym-sub-form-actions">
            <button
              type="button"
              className="btn btn-secondary"
              onClick={onClose}
            >
              Cancel
            </button>

            <button
              type="submit"
              className="btn btn-primary"
              disabled={!selectedPlan}
            >
              <RefreshCw size={17} />
              Confirm renewal
            </button>
          </div>
        </form>
      )}
    </section>
  );
}

/* ==================== MEMBER RENEWAL CARD ==================== */

function RenewalCard({
  member,
  onRenew,
}) {
  const status = STATUS[member.renewalStatus];

  const scheduled = Boolean(
    member.scheduledMembership
  );

  let description = "Membership active";

  if (scheduled) {
    description = "Advance renewal scheduled";
  } else if (member.renewalStatus === "inactive") {
    description = "No membership assigned";
  } else if (member.renewalStatus === "expired") {
    description =
      member.daysRemaining === 0
        ? "Expired today"
        : `Expired ${Math.abs(
            member.daysRemaining
          )} days ago`;
  } else if (member.daysRemaining !== null) {
    description =
      `${member.daysRemaining} days remaining`;
  }

  return (
    <article className="gym-renew-card">
      <div className="gym-renew-person">
        <div className="gym-renew-avatar">
          {getInitials(member.name)}
        </div>

        <div>
          <strong>{member.name}</strong>
          <span>{member.id}</span>
        </div>

        <span
          className={`status-badge ${status.className}`}
        >
          {status.label}
        </span>
      </div>

      <div className="gym-renew-card-details">
        <div>
          <span>Current plan</span>
          <strong>{member.planName}</strong>
        </div>

        <div>
          <span>Expiry date</span>

          <strong>
            {formatDate(
              member.membership?.endDate
            )}
          </strong>
        </div>

        <div>
          <span>Outstanding fees</span>

          <strong
            className={
              member.pending
                ? "text-warning"
                : "text-success"
            }
          >
            {formatMoney(member.pending)}
          </strong>
        </div>

        <div>
          <span>Membership status</span>
          <strong>{description}</strong>
        </div>
      </div>

      {scheduled ? (
        <div className="gym-renew-scheduled">
          <CalendarCheck size={18} />

          <div>
            <strong>Next membership confirmed</strong>

            <span>
              {formatDate(
                member.scheduledMembership.startDate
              )}
              {" — "}
              {formatDate(
                member.scheduledMembership.endDate
              )}
            </span>
          </div>
        </div>
      ) : (
        <button
          type="button"
          className="btn btn-primary btn-full"
          onClick={onRenew}
        >
          <RefreshCw size={16} />
          Renew membership
        </button>
      )}
    </article>
  );
}

/* ==================== MAIN RENEWAL CENTER ==================== */

export default function Renewals() {
  const data = useGymData();
  const today = useGymToday();

  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState("all");

  const [selectedId, setSelectedId] = useState(null);
  const [notice, setNotice] = useState("");

  if (!data || !today) {
    return (
      <main className="gym-subscriptions" aria-busy="true">
        <p role="status">Loading renewal records...</p>
        <div className="skeleton gym-sub-loading" />
      </main>
    );
  }

  const records = getRenewalRecords(
    data,
    today
  );

  const upcoming = records.filter(
    (member) => member.renewalStatus === "upcoming"
  );

  const expired = records.filter(
    (member) => member.renewalStatus === "expired"
  );

  const scheduled = records.filter(
    (member) => member.renewalStatus === "scheduled"
  );

  const outstanding = records.reduce(
    (sum, member) => sum + member.pending,
    0
  );

  const selectedMember = records.find(
    (member) => member.id === selectedId
  );

  const filtered = records.filter((member) => {
    const searchable = [
      member.name,
      member.id,
      member.phone,
      member.planName,
    ]
      .join(" ")
      .toLowerCase();

    return (
      searchable.includes(
        query.trim().toLowerCase()
      ) &&
      (
        filter === "all" ||
        member.renewalStatus === filter
      )
    );
  });

  const stats = [
    {
      label: "Upcoming renewals",
      value: upcoming.length,
      icon: CalendarClock,
      filter: "upcoming",
    },
    {
      label: "Expired memberships",
      value: expired.length,
      icon: UserX,
      filter: "expired",
    },
    {
      label: "Scheduled renewals",
      value: scheduled.length,
      icon: CalendarCheck,
      filter: "scheduled",
    },
  ];

  return (
    <main className="gym-subscriptions page-container">
      <section className="gym-sub-heading">
        <div>
          <span className="gym-sub-eyebrow">
            MEMBERSHIP LIFECYCLE
          </span>

          <h1>Renewal center</h1>

          <p>
            Manage upcoming expiries and renew memberships.
          </p>
        </div>

        <Link
          href="/memberships"
          className="btn btn-secondary"
        >
          Manage plans
          <ArrowRight size={16} />
        </Link>
      </section>

      <section className="gym-sub-stats">
        {stats.map((item) => {
          const Icon = item.icon;

          return (
            <button
              type="button"
              className={`gym-sub-stat gym-renew-stat ${
                filter === item.filter
                  ? "is-active"
                  : ""
              }`}
              key={item.label}
              aria-pressed={filter === item.filter}
              onClick={() =>
                setFilter((previous) =>
                  previous === item.filter
                    ? "all"
                    : item.filter
                )
              }
            >
              <Icon size={22} />

              <span>{item.label}</span>
              <strong>{item.value}</strong>
            </button>
          );
        })}

        <Link
          href="/payments"
          className="gym-sub-stat gym-renew-stat"
        >
          <Wallet size={22} />

          <span>Outstanding fees</span>
          <strong>{formatMoney(outstanding)}</strong>
        </Link>
      </section>

      {notice && (
        <div className="gym-sub-success" role="status">
          <CheckCircle2 size={19} />

          {notice}

          <button
            type="button"
            aria-label="Dismiss notification"
            onClick={() => setNotice("")}
          >
            <X size={18} />
          </button>
        </div>
      )}

      {selectedMember &&
        !selectedMember.scheduledMembership && (
          <RenewalEditor
            key={selectedMember.id}
            member={selectedMember}
            plans={data.plans}
            today={today}
            onClose={() => setSelectedId(null)}
            onSuccess={(message) => {
              setNotice(message);
              setFilter("all");
            }}
          />
        )}

      <section className="gym-sub-toolbar">
        <div className="search-box">
          <Search size={18} />

          <input
            type="search"
            aria-label="Search members for renewal"
            placeholder="Search member name or ID..."
            value={query}
            onChange={(event) =>
              setQuery(event.target.value)
            }
          />
        </div>

        <select
          className="form-select"
          aria-label="Filter renewal records"
          value={filter}
          onChange={(event) =>
            setFilter(event.target.value)
          }
        >
          {FILTERS.map(([value, label]) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </select>
      </section>

      <p className="gym-renew-result-count">
        {filtered.length} membership records
      </p>

      <section className="gym-renew-grid">
        {filtered.map((member) => (
          <RenewalCard
            key={member.id}
            member={member}
            onRenew={() => {
              setSelectedId(member.id);
              setNotice("");
            }}
          />
        ))}
      </section>

      {!filtered.length && (
        <div className="card empty-state">
          <CalendarCheck size={40} />
          <h3>No matching membership records</h3>
          <p>Try a different search or filter.</p>

          <button
            type="button"
            className="btn btn-secondary"
            onClick={() => {
              setFilter("all");
              setQuery("");
            }}
          >
            Clear filters
          </button>
        </div>
      )}
    </main>
  );
}