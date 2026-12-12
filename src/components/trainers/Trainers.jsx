"use client";

import { useState } from "react";
import Link from "next/link";

import {
  Users,
  UserCheck,
  UserX,
  Wallet,
  Plus,
  Search,
  Pencil,
  Phone,
  CalendarDays,
  Power,
  CheckCircle2,
  ArrowRight,
} from "lucide-react";

import { useGymData } from "@/store/useGymStore";
import { useGymToday } from "@/lib/memberships";

import {
  formatMoney,
  formatDate,
} from "@/lib/gym";

import {
  TRAINER_ROLES,
  addTrainer,
  updateTrainer,
  toggleTrainerStatus,
  loadDemoStaff,
} from "@/lib/operations";

import {
  OpsHeader,
  OpsStat,
  OpsDialog,
  OpsError,
  OpsNotice,
  OpsIdentity,
  OpsEmpty,
  OpsLoading,
} from "@/components/operations/OperationsUI";

/* ==================== TRAINER FORM ==================== */

function TrainerForm({
  trainer,
  today,
  onClose,
  onSuccess,
}) {
  const [form, setForm] = useState({
    name: trainer?.name || "",
    phone: trainer?.phone || "",
    role: trainer?.role || TRAINER_ROLES[0],

    salary: trainer
      ? String(trainer.salary / 100)
      : "",

    joinedAt: trainer?.joinedAt || today,
  });

  const [error, setError] = useState("");

  function change(key, value) {
    setError("");

    setForm((previous) => ({
      ...previous,
      [key]: value,
    }));
  }

  function submit(event) {
    event.preventDefault();

    try {
      if (trainer) {
        updateTrainer(trainer.id, form);
        onSuccess("Staff details updated.");
      } else {
        addTrainer(form);
        onSuccess("New staff member registered.");
      }

      onClose();
    } catch (error) {
      setError(error.message);
    }
  }

  return (
    <OpsDialog
      title={trainer ? "Edit staff member" : "Add staff member"}
      description="Manage employee information and monthly salary."
      onClose={onClose}
    >
      <form className="gym-ops-form" onSubmit={submit}>
        <label className="form-group">
          <span className="form-label">Full name</span>

          <input
            className="form-input"
            required
            minLength={2}
            maxLength={80}
            value={form.name}
            placeholder="Enter full name"
            onChange={(event) =>
              change("name", event.target.value)
            }
          />
        </label>

        <div className="gym-ops-form-grid">
          <label className="form-group">
            <span className="form-label">Mobile number</span>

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
            <span className="form-label">Staff role</span>

            <select
              className="form-select"
              value={form.role}
              onChange={(event) =>
                change("role", event.target.value)
              }
            >
              {TRAINER_ROLES.map((role) => (
                <option key={role} value={role}>
                  {role}
                </option>
              ))}
            </select>
          </label>

          <label className="form-group">
            <span className="form-label">Monthly salary (₹)</span>

            <input
              type="number"
              inputMode="decimal"
              className="form-input"
              min="0.01"
              max="9999999.99"
              step="0.01"
              required
              value={form.salary}
              placeholder="15000"
              onChange={(event) =>
                change("salary", event.target.value)
              }
            />
          </label>

          <label className="form-group">
            <span className="form-label">Joining date</span>

            <input
              type="date"
              className="form-input"
              required
              max={today}
              readOnly={Boolean(trainer)}
              value={form.joinedAt}
              onChange={(event) =>
                change("joinedAt", event.target.value)
              }
            />
          </label>
        </div>

        <p className="gym-ops-hint">
          Salary changes apply only to payroll records
          that have not yet been generated.
        </p>

        <OpsError message={error} />

        <footer className="gym-ops-form-actions">
          <button
            type="button"
            className="btn btn-secondary"
            onClick={onClose}
          >
            Cancel
          </button>

          <button type="submit" className="btn btn-primary">
            <CheckCircle2 size={17} />

            {trainer ? "Save changes" : "Add staff member"}
          </button>
        </footer>
      </form>
    </OpsDialog>
  );
}

/* ==================== TRAINER CARD ==================== */

function TrainerCard({
  trainer,
  onEdit,
  onToggle,
}) {
  return (
    <article className="gym-staff-card">
      <div className="gym-staff-card-top">
        <OpsIdentity
          name={trainer.name}
          description={trainer.role}
        />

        <span
          className={`status-badge ${
            trainer.active
              ? "status-active"
              : "status-inactive"
          }`}
        >
          {trainer.active ? "Active" : "Inactive"}
        </span>
      </div>

      <div className="gym-staff-salary">
        <span>Monthly salary</span>
        <strong>{formatMoney(trainer.salary)}</strong>
      </div>

      <div className="gym-staff-details">
        <div>
          <Phone size={16} />
          <span>{trainer.phone || "Not provided"}</span>
        </div>

        <div>
          <CalendarDays size={16} />

          <span>
            Joined {formatDate(trainer.joinedAt)}
          </span>
        </div>
      </div>

      <div className="gym-staff-actions">
        <button
          type="button"
          className="btn btn-secondary"
          onClick={onEdit}
        >
          <Pencil size={16} />
          Edit
        </button>

        <button
          type="button"
          className={`btn ${
            trainer.active
              ? "btn-danger"
              : "btn-primary"
          }`}
          onClick={onToggle}
        >
          <Power size={16} />

          {trainer.active ? "Deactivate" : "Activate"}
        </button>
      </div>
    </article>
  );
}

/* ==================== MAIN TRAINERS PAGE ==================== */

export default function Trainers() {
  const data = useGymData();
  const today = useGymToday();

  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState("all");

  const [editor, setEditor] = useState(null);
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");

  if (!data || !today) {
    return <OpsLoading />;
  }

  const active = data.trainers.filter(
    (trainer) => trainer.active
  );

  const salaryBudget = active.reduce(
    (sum, trainer) => sum + trainer.salary,
    0
  );

  const visible = data.trainers.filter((trainer) => {
    const matchesSearch = [
      trainer.name,
      trainer.role,
      trainer.phone,
    ]
      .join(" ")
      .toLowerCase()
      .includes(query.trim().toLowerCase());

    const matchesFilter =
      filter === "all" ||
      (filter === "active" && trainer.active) ||
      (filter === "inactive" && !trainer.active);

    return matchesSearch && matchesFilter;
  });

  const selectedTrainer = data.trainers.find(
    (trainer) => trainer.id === editor?.id
  );

  function handleToggle(trainer) {
    if (
      trainer.active &&
      !window.confirm(
        `Deactivate ${trainer.name}? Existing payroll records will be preserved.`
      )
    ) {
      return;
    }

    setError("");

    try {
      toggleTrainerStatus(trainer.id);

      setNotice(
        trainer.active
          ? "Staff member deactivated."
          : "Staff member activated."
      );
    } catch (error) {
      setError(error.message);
    }
  }

  function handleDemoStaff() {
    setError("");

    try {
      const count = loadDemoStaff();

      setNotice(`${count} sample staff records added.`);
    } catch (error) {
      setError(error.message);
    }
  }

  return (
    <main className="gym-operations page-container">
      <OpsHeader
        eyebrow="TEAM MANAGEMENT"
        title="Trainers & staff"
        description="Manage your gym's team and salary commitments."
      >
        <button
          type="button"
          className="btn btn-primary"
          onClick={() => setEditor({ type: "create" })}
        >
          <Plus size={19} />
          Add staff
        </button>
      </OpsHeader>

      <section className="gym-ops-stats">
        <OpsStat
          label="Total staff"
          value={data.trainers.length}
          icon={Users}
        />

        <OpsStat
          label="Active staff"
          value={active.length}
          icon={UserCheck}
          tone="green"
        />

        <OpsStat
          label="Inactive staff"
          value={data.trainers.length - active.length}
          icon={UserX}
          tone="orange"
        />

        <OpsStat
          label="Monthly salary budget"
          value={formatMoney(salaryBudget)}
          icon={Wallet}
          tone="purple"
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
            <h2>Staff directory</h2>
            <p>{visible.length} staff records</p>
          </div>

          <Link
            href="/salaries"
            className="btn btn-secondary"
          >
            Manage payroll
            <ArrowRight size={16} />
          </Link>
        </header>

        <div className="gym-ops-toolbar">
          <div className="search-box">
            <Search size={18} />

            <input
              type="search"
              aria-label="Search staff"
              placeholder="Search name, role or mobile..."
              value={query}
              onChange={(event) =>
                setQuery(event.target.value)
              }
            />
          </div>

          <select
            className="form-select"
            value={filter}
            aria-label="Staff status"
            onChange={(event) =>
              setFilter(event.target.value)
            }
          >
            <option value="all">All staff</option>
            <option value="active">Active staff</option>
            <option value="inactive">Inactive staff</option>
          </select>
        </div>

        {!visible.length ? (
          <OpsEmpty
            title="No staff records found"
            description={
              data.trainers.length
                ? "Try changing your search or filters."
                : "Add your first staff member or load sample demo records."
            }
          >
            {!data.trainers.length && (
              <button
                type="button"
                className="btn btn-secondary"
                onClick={handleDemoStaff}
              >
                Load demo staff
              </button>
            )}
          </OpsEmpty>
        ) : (
          <div className="gym-staff-grid">
            {visible.map((trainer) => (
              <TrainerCard
                key={trainer.id}
                trainer={trainer}
                onEdit={() =>
                  setEditor({
                    type: "edit",
                    id: trainer.id,
                  })
                }
                onToggle={() => handleToggle(trainer)}
              />
            ))}
          </div>
        )}
      </section>

      {editor && (
        <TrainerForm
          key={editor.id || "new"}
          trainer={selectedTrainer}
          today={today}
          onClose={() => setEditor(null)}
          onSuccess={setNotice}
        />
      )}
    </main>
  );
}