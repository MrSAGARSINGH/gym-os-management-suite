"use client";

import { useState } from "react";

import {
  Layers,
  Plus,
  Pencil,
  CheckCircle2,
  CalendarDays,
  Users,
  IndianRupee,
  Power,
  X,
  Crown,
  Search,
} from "lucide-react";

import { useGymData } from "@/store/useGymStore";
import { formatMoney } from "@/lib/gym";
import { getMemberRecords } from "@/lib/members";

import {
  createPlan,
  updatePlan,
  togglePlanStatus,
  useGymToday,
} from "@/lib/memberships";

/* ==================== PLAN EDITOR ==================== */

function PlanEditor({
  plan,
  hasHistory,
  onClose,
  onSuccess,
}) {
  const [form, setForm] = useState({
    name: plan?.name || "",
    durationMonths: String(
      plan?.durationMonths || 1
    ),
    price: plan
      ? String(plan.price / 100)
      : "",
  });

  const [error, setError] = useState("");

  function updateField(key, value) {
    setError("");

    setForm((previous) => ({
      ...previous,
      [key]: value,
    }));
  }

  function handleSubmit(event) {
    event.preventDefault();

    try {
      if (plan) {
        updatePlan(plan.id, form);

        onSuccess(
          "Membership plan updated successfully."
        );
      } else {
        createPlan(form);

        onSuccess(
          "New membership plan created."
        );
      }

      onClose();
    } catch (error) {
      setError(error.message);
    }
  }

  return (
    <section className="gym-sub-editor">
      <div className="gym-sub-panel-heading">
        <div>
          <h2>
            {plan ? "Edit plan" : "Create membership plan"}
          </h2>

          <p>Configure membership pricing and duration.</p>
        </div>

        <button
          type="button"
          className="icon-btn"
          aria-label="Close editor"
          onClick={onClose}
        >
          <X size={19} />
        </button>
      </div>

      <form
        className="gym-sub-form"
        onSubmit={handleSubmit}
      >
        <div className="gym-sub-form-grid">
          <label className="form-group">
            <span className="form-label">
              Plan name
            </span>

            <input
              className="form-input"
              value={form.name}
              maxLength={60}
              minLength={2}
              required
              readOnly={hasHistory}
              placeholder="e.g. Premium Monthly"
              onChange={(event) =>
                updateField(
                  "name",
                  event.target.value
                )
              }
            />

            {hasHistory && (
              <span className="form-hint">
                Plan name is locked to preserve history.
              </span>
            )}
          </label>

          <label className="form-group">
            <span className="form-label">
              Duration (months)
            </span>

            <input
              type="number"
              className="form-input"
              min="1"
              max="36"
              step="1"
              required
              value={form.durationMonths}
              onChange={(event) =>
                updateField(
                  "durationMonths",
                  event.target.value
                )
              }
            />
          </label>

          <label className="form-group">
            <span className="form-label">
              Membership price (₹)
            </span>

            <input
              type="number"
              inputMode="decimal"
              className="form-input"
              min="0.01"
              max="9999999"
              step="0.01"
              required
              value={form.price}
              placeholder="1500"
              onChange={(event) =>
                updateField(
                  "price",
                  event.target.value
                )
              }
            />
          </label>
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
          >
            <CheckCircle2 size={17} />

            {plan ? "Save changes" : "Create plan"}
          </button>
        </div>
      </form>
    </section>
  );
}

/* ==================== PLAN CARD ==================== */

function PlanCard({
  plan,
  memberCount,
  onEdit,
  onToggle,
}) {
  const premium = /premium|annual/i.test(
    plan.name
  );

  const Icon = premium ? Crown : Layers;

  return (
    <article
      className={`gym-plan-card ${
        premium ? "gym-plan-premium" : ""
      }`}
    >
      <div className="gym-plan-top">
        <div className="gym-plan-icon">
          <Icon size={24} strokeWidth={1.8} />
        </div>

        <span
          className={`status-badge ${
            plan.active
              ? "status-active"
              : "status-inactive"
          }`}
        >
          {plan.active ? "Active" : "Disabled"}
        </span>
      </div>

      <h2>{plan.name}</h2>

      <div className="gym-plan-price">
        <strong>{formatMoney(plan.price)}</strong>

        <span>
          / {plan.durationMonths}{" "}
          {plan.durationMonths === 1
            ? "month"
            : "months"}
        </span>
      </div>

      <div className="gym-plan-details">
        <div>
          <CalendarDays size={17} />

          <span>
            {plan.durationMonths} month membership
          </span>
        </div>

        <div>
          <Users size={17} />

          <span>
            {memberCount} current active members
          </span>
        </div>
      </div>

      <div className="gym-plan-actions">
        <button
          type="button"
          className="btn btn-secondary"
          onClick={onEdit}
        >
          <Pencil size={16} />
          Edit plan
        </button>

        <button
          type="button"
          className={`btn ${
            plan.active
              ? "btn-danger"
              : "btn-primary"
          }`}
          onClick={onToggle}
        >
          <Power size={16} />

          {plan.active ? "Disable" : "Enable"}
        </button>
      </div>
    </article>
  );
}

/* ==================== MAIN MEMBERSHIPS ==================== */

export default function Memberships() {
  const data = useGymData();
  const today = useGymToday();

  const [editor, setEditor] = useState(null);
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState("all");

  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");

  if (!data || !today) {
    return (
      <main className="gym-subscriptions" aria-busy="true">
        <p role="status">Loading membership plans...</p>
        <div className="skeleton gym-sub-loading" />
      </main>
    );
  }

  const records = getMemberRecords(data, today);

  const activePlans = data.plans.filter(
    (plan) => plan.active
  );

  const activeMembers = records.filter(
    (member) =>
      !member.archivedAt &&
      member.actualStatus === "active"
  );

  const filteredPlans = data.plans.filter((plan) => {
    const matchesSearch = plan.name
      .toLowerCase()
      .includes(query.trim().toLowerCase());

    const matchesFilter =
      filter === "all" ||
      (filter === "active" && plan.active) ||
      (filter === "disabled" && !plan.active);

    return matchesSearch && matchesFilter;
  });

  const selectedPlan = data.plans.find(
    (plan) => plan.id === editor?.id
  );

  function handleToggle(plan) {
    setError("");
    setNotice("");

    try {
      togglePlanStatus(plan.id);

      setNotice(
        plan.active
          ? `${plan.name} has been disabled.`
          : `${plan.name} has been enabled.`
      );
    } catch (error) {
      setError(error.message);
    }
  }

  return (
    <main className="gym-subscriptions page-container">
      <section className="gym-sub-heading">
        <div>
          <span className="gym-sub-eyebrow">
            MEMBERSHIP MANAGEMENT
          </span>

          <h1>Membership plans</h1>

          <p>
            Create flexible packages and manage membership pricing.
          </p>
        </div>

        <button
          type="button"
          className="btn btn-primary"
          onClick={() => {
            setEditor({ type: "create" });
            setNotice("");
          }}
        >
          <Plus size={19} />
          New plan
        </button>
      </section>

      <section className="gym-sub-stats">
        <div className="gym-sub-stat">
          <Layers size={22} />
          <span>Total plans</span>
          <strong>{data.plans.length}</strong>
        </div>

        <div className="gym-sub-stat">
          <CheckCircle2 size={22} />
          <span>Active plans</span>
          <strong>{activePlans.length}</strong>
        </div>

        <div className="gym-sub-stat">
          <Users size={22} />
          <span>Active members</span>
          <strong>{activeMembers.length}</strong>
        </div>

        <div className="gym-sub-stat">
          <IndianRupee size={22} />
          <span>Starting price</span>

          <strong>
            {activePlans.length
              ? formatMoney(
                  Math.min(
                    ...activePlans.map(
                      (plan) => plan.price
                    )
                  )
                )
              : "—"}
          </strong>
        </div>
      </section>

      {notice && (
        <div className="gym-sub-success" role="status">
          <CheckCircle2 size={19} />
          {notice}

          <button
            type="button"
            aria-label="Dismiss message"
            onClick={() => setNotice("")}
          >
            <X size={18} />
          </button>
        </div>
      )}

      {error && (
        <div className="gym-sub-error" role="alert">
          {error}
        </div>
      )}

      {editor && (
        <PlanEditor
          key={editor.id || "create"}
          plan={selectedPlan}
          hasHistory={Boolean(
            selectedPlan &&
            data.memberships.some(
              (item) =>
                item.planId === selectedPlan.id
            )
          )}
          onClose={() => setEditor(null)}
          onSuccess={setNotice}
        />
      )}

      <section className="gym-sub-toolbar">
        <div className="search-box">
          <Search size={18} />

          <input
            type="search"
            aria-label="Search membership plans"
            placeholder="Search membership plans..."
            value={query}
            onChange={(event) =>
              setQuery(event.target.value)
            }
          />
        </div>

        <select
          className="form-select"
          aria-label="Filter membership plans"
          value={filter}
          onChange={(event) =>
            setFilter(event.target.value)
          }
        >
          <option value="all">All plans</option>
          <option value="active">Active plans</option>
          <option value="disabled">Disabled plans</option>
        </select>
      </section>

      <section className="gym-plan-grid">
        {filteredPlans.map((plan) => (
          <PlanCard
            key={plan.id}
            plan={plan}
            memberCount={
              activeMembers.filter(
                (member) =>
                  member.membership?.planId === plan.id
              ).length
            }
            onEdit={() => {
              setEditor({
                type: "edit",
                id: plan.id,
              });

              setNotice("");
            }}
            onToggle={() => handleToggle(plan)}
          />
        ))}
      </section>

      {!filteredPlans.length && (
        <div className="card empty-state">
          <Layers size={40} />
          <h3>No membership plans found</h3>
          <p>Create a plan or change your filters.</p>
        </div>
      )}
    </main>
  );
}